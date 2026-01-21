import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createHmac } from "crypto";
import StudioLayoutClient from "./layout-client";

function verifySignedToken(token: string, secret: string) {
  const parts = token.split(".");
  if (parts.length !== 3) return false;
  const [userId, exp, signature] = parts;
  const expMs = Number(exp);
  if (!userId || !expMs || Number.isNaN(expMs)) return false;
  if (Date.now() > expMs) return false;
  const data = `${userId}.${exp}`;
  const expected = createHmac("sha256", secret)
    .update(data)
    .digest("base64url");
  return signature === expected;
}

export default async function StudioLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const cookieStore = await cookies();
  const pending2FA = cookieStore.get("pending_2fa")?.value;
  const verified2FA = cookieStore.get("2fa_verified")?.value;

  if (pending2FA === "true") {
    const secret = process.env.AUTH_COOKIE_SECRET || "dev-change-me";
    const isVerified = verified2FA
      ? verifySignedToken(verified2FA, secret)
      : false;
    if (!isVerified) {
      redirect("/login?redirect=/studio");
    }
  }

  return <StudioLayoutClient>{children}</StudioLayoutClient>;
}

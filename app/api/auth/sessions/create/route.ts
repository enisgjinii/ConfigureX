import { NextResponse } from "next/server";
import { cookies, headers } from "next/headers";
import { randomUUID } from "crypto";

function parseUserAgent(ua: string) {
  const lower = ua.toLowerCase();
  let browser = "Unknown";
  let os = "Unknown";
  let deviceType = "Desktop";

  if (lower.includes("edg")) browser = "Edge";
  else if (lower.includes("chrome")) browser = "Chrome";
  else if (lower.includes("safari")) browser = "Safari";
  else if (lower.includes("firefox")) browser = "Firefox";

  if (lower.includes("windows")) os = "Windows";
  else if (lower.includes("mac os")) os = "macOS";
  else if (lower.includes("android")) os = "Android";
  else if (lower.includes("iphone") || lower.includes("ipad")) os = "iOS";

  if (lower.includes("mobile") || lower.includes("android")) deviceType = "Mobile";
  else if (lower.includes("tablet") || lower.includes("ipad")) deviceType = "Tablet";

  return { browser, os, deviceType };
}

async function getAdmin() {
  const admin = await import("firebase-admin");
  if (!admin.apps.length) {
    const clientEmail = process.env.FIREBASE_ADMIN_EMAIL || "";
    const projectId = clientEmail.split("@")[1]?.split(".")[0] || "";
    admin.initializeApp({
      credential: admin.credential.cert({
        projectId,
        clientEmail,
        privateKey: process.env.FIREBASE_ADMIN_KEY?.replace(/\\n/g, "\n"),
      }),
    });
  }
  return admin;
}

export async function POST(request: Request) {
  try {
    const authHeader = request.headers.get("authorization") || "";
    const tokenMatch = authHeader.match(/^Bearer\s+(.+)$/i);
    const idToken = tokenMatch?.[1];

    if (!idToken) {
      return NextResponse.json({ error: "Missing authorization token" }, { status: 401 });
    }

    const admin = await getAdmin();
    const decoded = await admin.auth().verifyIdToken(idToken);
    const userId = decoded.uid;

    const cookieStore = await cookies();
    const existingSessionId = cookieStore.get("session_id")?.value || null;

    const db = admin.firestore();
    const sessionsRef = db.collection("user_sessions");

    if (existingSessionId) {
      const existingSnap = await sessionsRef.doc(existingSessionId).get();
      const existingData = existingSnap.data();

      if (existingSnap.exists && existingData?.userId === userId) {
        if (existingData?.status !== "active") {
          const response = NextResponse.json({
            status: "logged_out",
            shouldLogout: true,
          });
          response.cookies.set("session_id", "", {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "strict",
            maxAge: 0,
            path: "/",
          });
          return response;
        }

        await sessionsRef.doc(existingSessionId).update({
          lastActive: admin.firestore.FieldValue.serverTimestamp(),
        });

        return NextResponse.json({
          sessionId: existingSessionId,
          status: "active",
        });
      }
    }

    const sessionId = randomUUID();
    const requestHeaders = await headers();
    const userAgent = requestHeaders.get("user-agent") || "";
    const ip = requestHeaders.get("x-forwarded-for")?.split(",")[0]?.trim() || "";
    const device = parseUserAgent(userAgent);

    await sessionsRef.doc(sessionId).set({
      userId,
      sessionId,
      status: "active",
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
      lastActive: admin.firestore.FieldValue.serverTimestamp(),
      loggedOutAt: null,
      hidden: false,
      ip,
      userAgent,
      device,
    });

    // Auto-hide logged-out sessions from the same device
    try {
      const previousSessions = await sessionsRef
        .where("userId", "==", userId)
        .where("userAgent", "==", userAgent)
        .get();

      const updates: Promise<FirebaseFirestore.WriteResult>[] = [];
      previousSessions.forEach((doc) => {
        if (doc.id === sessionId) return;
        const data = doc.data();
        if (data.status === "logged_out" && data.hidden !== true) {
          updates.push(doc.ref.update({ hidden: true }));
        }
      });

      if (updates.length) {
        await Promise.all(updates);
      }
    } catch (error) {
      console.error("Failed to auto-hide previous sessions:", error);
    }

    const response = NextResponse.json({ sessionId, status: "active" });
    response.cookies.set("session_id", sessionId, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: 30 * 24 * 60 * 60,
      path: "/",
    });

    return response;
  } catch (error) {
    console.error("Create session error:", error);
    return NextResponse.json({ error: "Failed to create session" }, { status: 500 });
  }
}

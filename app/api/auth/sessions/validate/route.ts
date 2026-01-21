import { NextResponse } from "next/server";
import { cookies } from "next/headers";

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
    const sessionId = cookieStore.get("session_id")?.value || null;

    if (!sessionId) {
      return NextResponse.json({ valid: true, reason: "no_session" });
    }

    const db = admin.firestore();
    const sessionSnap = await db.collection("user_sessions").doc(sessionId).get();
    const sessionData = sessionSnap.data();

    if (!sessionSnap.exists || sessionData?.userId !== userId) {
      return NextResponse.json({ valid: false, reason: "session_missing" });
    }

    if (sessionData?.status !== "active") {
      return NextResponse.json({ valid: false, reason: "session_logged_out" });
    }

    return NextResponse.json({ valid: true });
  } catch (error) {
    console.error("Validate session error:", error);
    return NextResponse.json({ error: "Failed to validate session" }, { status: 500 });
  }
}

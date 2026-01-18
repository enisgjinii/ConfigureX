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
    const { sessionId } = await request.json();

    if (!sessionId) {
      return NextResponse.json({ error: "Missing sessionId" }, { status: 400 });
    }

    const authHeader = request.headers.get("authorization") || "";
    const tokenMatch = authHeader.match(/^Bearer\s+(.+)$/i);
    const idToken = tokenMatch?.[1];

    if (!idToken) {
      return NextResponse.json({ error: "Missing authorization token" }, { status: 401 });
    }

    const admin = await getAdmin();
    const decoded = await admin.auth().verifyIdToken(idToken);
    const userId = decoded.uid;

    const db = admin.firestore();
    const sessionRef = db.collection("user_sessions").doc(sessionId);
    const sessionSnap = await sessionRef.get();

    if (!sessionSnap.exists || sessionSnap.data()?.userId !== userId) {
      return NextResponse.json({ error: "Session not found" }, { status: 404 });
    }

    await sessionRef.update({
      status: "logged_out",
      loggedOutAt: admin.firestore.FieldValue.serverTimestamp(),
    });

    const cookieStore = await cookies();
    const currentSessionId = cookieStore.get("session_id")?.value || null;

    if (currentSessionId && currentSessionId === sessionId) {
      const response = NextResponse.json({ success: true, shouldSignOut: true });
      response.cookies.set("session_id", "", {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "strict",
        maxAge: 0,
        path: "/",
      });
      return response;
    }

    return NextResponse.json({ success: true, shouldSignOut: false });
  } catch (error) {
    console.error("Logout session error:", error);
    return NextResponse.json({ error: "Failed to log out session" }, { status: 500 });
  }
}

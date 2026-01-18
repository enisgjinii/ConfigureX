import { NextResponse } from "next/server";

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

    const db = admin.firestore();
    const snapshot = await db
      .collection("user_sessions")
      .where("userId", "==", userId)
      .where("hidden", "==", true)
      .get();

    const deletions: Promise<FirebaseFirestore.WriteResult>[] = [];
    snapshot.forEach((doc) => {
      deletions.push(doc.ref.delete());
    });

    if (deletions.length) {
      await Promise.all(deletions);
    }

    return NextResponse.json({ success: true, cleared: deletions.length });
  } catch (error) {
    console.error("Clear hidden sessions error:", error);
    return NextResponse.json({ error: "Failed to clear hidden sessions" }, { status: 500 });
  }
}

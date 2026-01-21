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
    const { includeHidden } = await request.json().catch(() => ({ includeHidden: false }));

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
    const currentSessionId = cookieStore.get("session_id")?.value || null;

    const db = admin.firestore();
    const snapshot = await db.collection("user_sessions").where("userId", "==", userId).get();

    const sessions = snapshot.docs
      .map((doc) => {
        const data = doc.data();
        const createdAt = data.createdAt?.toDate?.()?.toISOString?.() || null;
        const lastActive = data.lastActive?.toDate?.()?.toISOString?.() || null;
        const loggedOutAt = data.loggedOutAt?.toDate?.()?.toISOString?.() || null;

        return {
          sessionId: data.sessionId || doc.id,
          status: data.status || "active",
          hidden: data.hidden === true,
          createdAt,
          lastActive,
          loggedOutAt,
          ip: data.ip || "",
          userAgent: data.userAgent || "",
          device: data.device || {},
          isCurrent: currentSessionId ? (data.sessionId || doc.id) === currentSessionId : false,
        };
      })
      .filter((session) => (includeHidden ? true : !session.hidden));

    sessions.sort((a, b) => {
      if (a.isCurrent && !b.isCurrent) return -1;
      if (!a.isCurrent && b.isCurrent) return 1;
      if (a.status === "active" && b.status !== "active") return -1;
      if (a.status !== "active" && b.status === "active") return 1;
      const aTime = a.lastActive ? new Date(a.lastActive).getTime() : 0;
      const bTime = b.lastActive ? new Date(b.lastActive).getTime() : 0;
      return bTime - aTime;
    });

    return NextResponse.json({ sessions });
  } catch (error) {
    console.error("List sessions error:", error);
    return NextResponse.json({ error: "Failed to load sessions" }, { status: 500 });
  }
}

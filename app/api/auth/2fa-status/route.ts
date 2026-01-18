import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  try {
    const authHeader = request.headers.get('authorization') || '';
    const tokenMatch = authHeader.match(/^Bearer\s+(.+)$/i);
    const idToken = tokenMatch?.[1];

    if (!idToken) {
      return NextResponse.json(
        { error: 'Missing authorization token' },
        { status: 401 }
      );
    }

    const admin = await import('firebase-admin');

    if (!admin.apps.length) {
      const clientEmail = process.env.FIREBASE_ADMIN_EMAIL || '';
      const projectId = clientEmail.split('@')[1]?.split('.')[0] || '';

      admin.initializeApp({
        credential: admin.credential.cert({
          projectId,
          clientEmail,
          privateKey: process.env.FIREBASE_ADMIN_KEY?.replace(/\\n/g, '\n'),
        }),
      });
    }

    const decoded = await admin.auth().verifyIdToken(idToken);
    const userId = decoded.uid;

    const db = admin.firestore();
    const docSnap = await db.collection('twoFactorAuth').doc(userId).get();
    const data = docSnap.data();

    return NextResponse.json({
      enabled: data?.enabled === true,
    });
  } catch (error) {
    console.error('2FA status check error:', error);
    return NextResponse.json(
      { error: 'Failed to check 2FA status' },
      { status: 500 }
    );
  }
}

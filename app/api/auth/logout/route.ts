import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';

async function getAdmin() {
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
  return admin;
}

export async function POST() {
  try {
    const cookieStore = await cookies();
    const sessionId = cookieStore.get('session_id')?.value || null;
    
    // Clear all 2FA-related cookies
    const clearCookie = (name: string) => {
      cookieStore.delete(name);
    };

    clearCookie('2fa_verified');
    clearCookie('pending_2fa');
    clearCookie('2fa_session');
    clearCookie('2fa_csrf');
    clearCookie('session_id');

    if (sessionId) {
      try {
        const admin = await getAdmin();
        const db = admin.firestore();
        await Promise.race([
          db.collection('user_sessions').doc(sessionId).update({
            status: 'logged_out',
            loggedOutAt: admin.firestore.FieldValue.serverTimestamp(),
          }),
          new Promise((_, reject) => {
            const timeout = setTimeout(() => {
              reject(new Error('Session update timeout'));
            }, 900);
            timeout.unref?.();
          }),
        ]);
      } catch (error) {
        console.error('Failed to update session on logout:', error);
      }
    }

    return NextResponse.json({
      success: true,
      message: 'Logged out successfully',
    });
  } catch (error) {
    console.error('Logout error:', error);
    return NextResponse.json(
      { error: 'Failed to logout' },
      { status: 500 }
    );
  }
}

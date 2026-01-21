import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { createHmac } from 'crypto';

function signToken(payload: string, secret: string) {
  return createHmac('sha256', secret).update(payload).digest('base64url');
}

export async function POST(request: Request) {
  try {
    const { userId, sessionToken } = await request.json();

    if (!userId || !sessionToken) {
      return Response.json(
        { error: 'Missing userId or sessionToken' },
        { status: 400 }
      );
    }

    const cookieStore = await cookies();
    const pendingCookie = cookieStore.get('pending_2fa')?.value;
    const sessionCookie = cookieStore.get('2fa_session')?.value;

    if (pendingCookie !== 'true' || !sessionCookie) {
      return NextResponse.json(
        { error: 'No pending 2FA session' },
        { status: 401 }
      );
    }

    let parsedSession: { userId: string; sessionToken: string } | null = null;
    try {
      parsedSession = JSON.parse(sessionCookie);
    } catch {
      return NextResponse.json(
        { error: 'Invalid 2FA session' },
        { status: 401 }
      );
    }

    if (parsedSession.userId !== userId || parsedSession.sessionToken !== sessionToken) {
      return NextResponse.json(
        { error: 'Session mismatch' },
        { status: 401 }
      );
    }

    const secret = process.env.AUTH_COOKIE_SECRET || 'dev-change-me';
    const exp = Date.now() + 24 * 60 * 60 * 1000; // 24h
    const payload = `${userId}.${exp}`;
    const signature = signToken(payload, secret);
    const signedToken = `${payload}.${signature}`;

    // Create a response with success
    const response = NextResponse.json({
      success: true,
      message: '2FA verification complete',
      userId,
    });

    // Set a cookie to maintain the session
    // This will be used by the client to maintain authentication
    response.cookies.set('2fa_verified', signedToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 24 * 60 * 60,
      path: '/',
    });
    response.cookies.set('pending_2fa', '', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 0,
      path: '/',
    });
    response.cookies.set('2fa_session', '', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 0,
      path: '/',
    });
    response.cookies.set('2fa_csrf', '', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 0,
      path: '/',
    });

    return response;
  } catch (error) {
    console.error('Complete 2FA login error:', error);
    return NextResponse.json(
      { error: 'Failed to complete login' },
      { status: 500 }
    );
  }
}

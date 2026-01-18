import { NextRequest, NextResponse } from 'next/server';
import { generateCSRFToken, storeCSRFToken } from '@/lib/csrf-protection';

export async function POST(request: NextRequest) {
  try {
    const { userId, sessionToken } = await request.json();

    if (!userId || !sessionToken) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Generate and store CSRF token in Firestore
    const csrfToken = generateCSRFToken(userId);
    console.log('[init-2fa-session] Generated CSRF token for user:', userId);
    
    try {
      await storeCSRFToken(userId, csrfToken);
      console.log('[init-2fa-session] Successfully stored CSRF token in Firestore');
    } catch (storeError) {
      console.error('[init-2fa-session] Failed to store CSRF token:', storeError);
      // Continue anyway - token is also in cookie
    }

    // Set HttpOnly cookie for security
    const response = NextResponse.json({ 
      success: true,
      csrfToken // Send to client for backup (may not persist due to HMR)
    });
    
    // Store both session and CSRF in cookies
    response.cookies.set('2fa_session', JSON.stringify({ userId, sessionToken }), {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 10 * 60, // 10 minutes
      path: '/'
    });
    
    response.cookies.set('2fa_csrf', csrfToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 15 * 60, // 15 minutes
      path: '/'
    });

    // Mark 2FA as pending to prevent bypass of protected routes
    response.cookies.set('pending_2fa', 'true', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 15 * 60, // 15 minutes
      path: '/'
    });

    return response;
  } catch (error) {
    console.error('Error initializing 2FA session:', error);
    return NextResponse.json(
      { error: 'Failed to initialize session' },
      { status: 500 }
    );
  }
}

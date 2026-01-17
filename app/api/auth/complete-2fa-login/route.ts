import { isTwoFAEnabled } from '@/lib/2fa-firestore';

export async function POST(request: Request) {
  try {
    const { userId, sessionToken } = await request.json();

    if (!userId || !sessionToken) {
      return Response.json(
        { error: 'Missing userId or sessionToken' },
        { status: 400 }
      );
    }

    // Create a response with success
    const response = Response.json({
      success: true,
      message: '2FA verification complete',
      userId,
    });

    // Set a cookie to maintain the session
    // This will be used by the client to maintain authentication
    response.headers.set(
      'Set-Cookie',
      `2fa_verified=${sessionToken}; Path=/; HttpOnly; SameSite=Strict; Max-Age=86400`
    );

    return response;
  } catch (error) {
    console.error('Complete 2FA login error:', error);
    return Response.json(
      { error: 'Failed to complete login' },
      { status: 500 }
    );
  }
}

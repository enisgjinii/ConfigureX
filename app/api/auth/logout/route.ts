import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';

export async function POST() {
  try {
    const cookieStore = await cookies();
    
    // Clear all 2FA-related cookies
    const clearCookie = (name: string) => {
      cookieStore.delete(name);
    };

    clearCookie('2fa_verified');
    clearCookie('pending_2fa');
    clearCookie('2fa_session');
    clearCookie('2fa_csrf');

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

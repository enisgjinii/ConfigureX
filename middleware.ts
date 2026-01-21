import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

function base64UrlEncode(bytes: Uint8Array) {
  let binary = '';
  bytes.forEach((b) => (binary += String.fromCharCode(b)));
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

async function verifySignedToken(token: string, secret: string) {
  const parts = token.split('.');
  if (parts.length !== 3) return false;
  const [userId, exp, signature] = parts;
  const expMs = Number(exp);
  if (!userId || !expMs || Number.isNaN(expMs)) return false;
  if (Date.now() > expMs) return false;

  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey(
    'raw',
    encoder.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const data = `${userId}.${exp}`;
  const sigBuffer = await crypto.subtle.sign('HMAC', key, encoder.encode(data));
  const expected = base64UrlEncode(new Uint8Array(sigBuffer));
  return signature === expected;
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const pending2FA = request.cookies.get('pending_2fa')?.value;
  const verified2FA = request.cookies.get('2fa_verified')?.value;

  const protectedRoutes = ['/studio', '/admin', '/settings'];
  const isProtectedRoute = protectedRoutes.some((route) => pathname.startsWith(route));

  if (isProtectedRoute && pending2FA === 'true') {
    const secret = process.env.AUTH_COOKIE_SECRET;
    
    // Fail-safe: if secret is not set, redirect to login
    if (!secret || secret === 'dev-change-me') {
      console.error('AUTH_COOKIE_SECRET not properly configured!');
      const url = request.nextUrl.clone();
      url.pathname = '/login';
      return NextResponse.redirect(url);
    }
    
    const isVerified = verified2FA ? await verifySignedToken(verified2FA, secret) : false;
    if (!isVerified) {
    const url = request.nextUrl.clone();
      url.pathname = '/login';
      url.searchParams.set('redirect', pathname);
    return NextResponse.redirect(url);
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/studio/:path*', '/admin/:path*', '/settings/:path*'],
};

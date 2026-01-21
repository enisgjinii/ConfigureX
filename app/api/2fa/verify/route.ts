import { verifyToken, verifyBackupCode } from '@/lib/2fa';
import { cookies } from 'next/headers';
import { clearCSRFToken, validateCSRFToken } from '@/lib/csrf-protection';

// Rate limiting: Track verification attempts per user
const verificationAttempts = new Map<string, { count: number; lastAttempt: number; lockUntil: number }>();

export async function POST(request: Request) {
  try {
    const { userId, code, useBackupCode, sessionToken, csrfToken } = await request.json();

    if (!userId || !code) {
      return Response.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Get session and CSRF from HttpOnly cookies FIRST
    const cookieStore = await cookies();
    const sessionCookie = cookieStore.get('2fa_session');
    const csrfCookie = cookieStore.get('2fa_csrf');
    let validSessionToken = sessionToken;
    let validCSRFToken = csrfToken;
    
    if (sessionCookie) {
      try {
        const sessionData = JSON.parse(sessionCookie.value);
        validSessionToken = sessionData.sessionToken;
        
        // Validate userId matches
        if (sessionData.userId !== userId) {
          return Response.json(
            { error: 'Session mismatch' },
            { status: 401 }
          );
        }
      } catch (error) {
        console.error('Invalid session cookie:', error);
      }
    }
    
    // Prefer CSRF from request body (setup flow), fall back to cookie (login flow)
    if (!validCSRFToken && csrfCookie?.value) {
      validCSRFToken = csrfCookie.value;
    }
    
    // Validate CSRF token exists
    if (!validCSRFToken || validCSRFToken.length < 32) {
      console.warn('No valid CSRF token for user:', userId);
      return Response.json(
        { error: 'Session expired. Please refresh and try again.' },
        { status: 401 }
      );
    }

    // Initialize Firebase Admin SDK first to check if this is setup vs login
    const admin = await import('firebase-admin');
    const { FieldValue } = await import('firebase-admin/firestore');
    
    // Check if already initialized
    if (!admin.apps.length) {
      // Extract project_id from client_email (format: firebase-adminsdk-xxx@PROJECT_ID.iam.gserviceaccount.com)
      const clientEmail = process.env.FIREBASE_ADMIN_EMAIL || '';
      const projectId = clientEmail.split('@')[1]?.split('.')[0] || '';
      
      admin.initializeApp({
        credential: admin.credential.cert({
          projectId: projectId,
          clientEmail: clientEmail,
          privateKey: process.env.FIREBASE_ADMIN_KEY?.replace(/\\n/g, '\n'),
        }),
      });
    }

    const db = admin.firestore();
    const userDocRef = db.collection('twoFactorAuth').doc(userId);
    const userDocSnap = await userDocRef.get();
    const twoFAData = userDocSnap.data();
    const isAlreadyEnabled = twoFAData?.enabled === true;

    // Validate CSRF token against Firestore (now async)
    let isValidCSRF = await validateCSRFToken(userId, validCSRFToken);
    if (!isValidCSRF && csrfCookie?.value && csrfCookie.value === validCSRFToken) {
      // Fallback: if Firestore token is missing but cookie matches, allow
      isValidCSRF = true;
    }
    if (!isValidCSRF) {
      console.error('Invalid CSRF token for user:', userId);
      return Response.json(
        { error: 'Invalid request. Please try again.' },
        { status: 403 }
      );
    }

    // Validate session token is provided (required for login, not for setup)
    if (!validSessionToken && isAlreadyEnabled) {
      console.error('No session token for user:', userId);
      return Response.json(
        { error: 'Invalid or expired session. Please log in again.' },
        { status: 401 }
      );
    }

    // Rate limiting
    const now = Date.now();
    const attempts = verificationAttempts.get(userId) || { count: 0, lastAttempt: 0, lockUntil: 0 };

    // Check if user is locked out
    if (attempts.lockUntil > now) {
      const minutesLeft = Math.ceil((attempts.lockUntil - now) / 60000);
      return Response.json(
        { error: `Too many failed attempts. Try again in ${minutesLeft} minute(s).` },
        { status: 429 }
      );
    }

    // Reset counter after 15 minutes of inactivity
    if (now - attempts.lastAttempt > 15 * 60 * 1000) {
      attempts.count = 0;
      attempts.lockUntil = 0;
    }

    if (!userDocSnap.exists) {
      console.error('No 2FA data found for user:', userId);
      return Response.json(
        { error: '2FA not set up for this user' },
        { status: 400 }
      );
    }

    console.log('2FA Data retrieved:', { userId, hasSecret: !!twoFAData?.secret, enabled: twoFAData?.enabled });

    if (!twoFAData?.secret) {
      console.error('No 2FA secret found for user:', userId);
      return Response.json(
        { error: '2FA not set up for this user' },
        { status: 400 }
      );
    }

    const cleanCode = code.replace(/\s/g, '');
    // DO NOT LOG SENSITIVE DATA
    console.log('Verifying 2FA for user:', userId);

    let verificationSuccess = false;

    // Try TOTP verification first
    if (!useBackupCode) {
      const isValid = verifyToken(twoFAData.secret, cleanCode);
      if (isValid) {
        verificationSuccess = true;
        // Enable 2FA on first successful verification
        if (!twoFAData.enabled) {
          console.log('Enabling 2FA on first successful verification');
          await userDocRef.update({
            enabled: true,
            verifiedAt: new Date(),
          });
        }
      }
    } else {
      // Try backup code verification
      const backupCodes = twoFAData.backupCodes || [];
      const backupCodesUsed = twoFAData.backupCodesUsed || [];
      
      if (verifyBackupCode(cleanCode, backupCodes, backupCodesUsed)) {
        verificationSuccess = true;
        // Normalize the code before storing as used
        const normalizedCode = cleanCode.replace(/[^a-zA-Z0-9]/g, '').toUpperCase();
        
        // Mark backup code as used
        await userDocRef.update({
          backupCodesUsed: FieldValue.arrayUnion(normalizedCode),
        });
      }
    }

    if (verificationSuccess) {
      // Clear rate limiting on success
      verificationAttempts.delete(userId);

      // Clear CSRF token after successful verification
      await clearCSRFToken(userId);
      
      const response = Response.json({
        success: true,
        verified: true,
        usedBackupCode: useBackupCode || false,
        warning: useBackupCode ? 'You used a backup code. Consider setting up a new authenticator and backup codes.' : undefined
      });

      console.log('2FA verification successful for user:', userId);
      return response;
    }

    // Verification failed - increment rate limit counter
    attempts.count++;
    attempts.lastAttempt = now;
    
    // Lock after 5 failed attempts for 15 minutes
    if (attempts.count >= 5) {
      attempts.lockUntil = now + 15 * 60 * 1000;
      verificationAttempts.set(userId, attempts);
      return Response.json(
        { error: 'Too many failed attempts. Account locked for 15 minutes.' },
        { status: 429 }
      );
    }
    
    verificationAttempts.set(userId, attempts);
    
    console.log('All verification methods failed for user:', userId, `(attempt ${attempts.count}/5)`);
    return Response.json(
      { error: 'Invalid verification code', attemptsRemaining: 5 - attempts.count },
      { status: 401 }
    );
  } catch (error) {
    console.error('2FA verification error:', error);
    return Response.json(
      { error: 'Verification failed' },
      { status: 500 }
    );
  }
}

/**
 * CSRF protection for 2FA operations
 * Stores tokens in Firestore for persistence across server restarts and HMR
 */

import { getFirestoreAdmin } from '@/lib/firestore-admin';

/**
 * Generate a cryptographically secure CSRF token
 */
export function generateCSRFToken(userId: string): string {
  const array = new Uint8Array(32);
  crypto.getRandomValues(array);
  return Array.from(array, byte => byte.toString(16).padStart(2, '0')).join('');
}

/**
 * Store CSRF token in Firestore (persistent storage)
 */
export async function storeCSRFToken(userId: string, token: string): Promise<void> {
  try {
    console.log('[storeCSRFToken] Storing token for user:', userId);
    const db = await getFirestoreAdmin();
    console.log('[storeCSRFToken] Got Firestore admin instance');
    await db.collection('twoFactorAuth').doc(userId).set({
      csrfToken: token,
      csrfCreatedAt: Date.now()
    }, { merge: true });
    console.log('[storeCSRFToken] Successfully stored token');
  } catch (error) {
    console.error('[storeCSRFToken] Error storing CSRF token:', error);
    throw error;
  }
}

/**
 * Validate a CSRF token against Firestore
 */
export async function validateCSRFToken(userId: string, token: string): Promise<boolean> {
  try {
    console.log('[validateCSRFToken] Validating token for user:', userId);
    const db = await getFirestoreAdmin();
    const userDoc = await db.collection('twoFactorAuth').doc(userId).get();
    const data = userDoc.data();
    
    console.log('[validateCSRFToken] Document exists:', userDoc.exists);
    console.log('[validateCSRFToken] Has csrfToken:', !!data?.csrfToken);
    
    if (!data?.csrfToken) {
      console.error('No CSRF token found for user:', userId);
      return false;
    }
    
    // Check if expired (15 minutes)
    const age = Date.now() - (data.csrfCreatedAt || 0);
    if (age > 15 * 60 * 1000) {
      console.error('CSRF token expired for user:', userId);
      // Clean up expired token
      await db.collection('twoFactorAuth').doc(userId).update({
        csrfToken: null,
        csrfCreatedAt: null
      });
      return false;
    }
    
    // Constant-time comparison to prevent timing attacks
    const stored = data.csrfToken;
    if (stored.length !== token.length) {
      return false;
    }
    
    let result = 0;
    for (let i = 0; i < stored.length; i++) {
      result |= stored.charCodeAt(i) ^ token.charCodeAt(i);
    }
    
    const isValid = result === 0;
    
    // Delete token after use (one-time use for security)
    if (isValid) {
      await db.collection('twoFactorAuth').doc(userId).update({
        csrfToken: null,
        csrfCreatedAt: null
      });
    }
    
    return isValid;
  } catch (error) {
    console.error('Error validating CSRF token:', error);
    return false;
  }
}

/**
 * Clear CSRF token for a user
 */
export async function clearCSRFToken(userId: string): Promise<void> {
  try {
    const db = await getFirestoreAdmin();
    await db.collection('twoFactorAuth').doc(userId).update({
      csrfToken: null,
      csrfCreatedAt: null
    });
  } catch (error) {
    console.error('Error clearing CSRF token:', error);
  }
}

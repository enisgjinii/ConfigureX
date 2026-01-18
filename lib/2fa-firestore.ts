import { db } from './firebase';
import {
  doc,
  setDoc,
  getDoc,
  updateDoc,
  deleteDoc,
  serverTimestamp,
  FieldValue,
} from 'firebase/firestore';
import type { TwoFAVerification } from './2fa';

const TWO_FA_COLLECTION = 'twoFactorAuth';

/**
 * Store 2FA secret for a user
 * @param userId - Firebase user ID
 * @param secret - Base32 encoded secret
 * @param backupCodes - Array of backup codes
 */
export async function storeTwoFASecret(
  userId: string,
  secret: string,
  backupCodes: string[]
): Promise<void> {
  try {
    const docRef = doc(db, TWO_FA_COLLECTION, userId);
    await setDoc(docRef, {
      secret,
      backupCodes,
      enabled: false, // Not enabled until user verifies first code
      createdAt: serverTimestamp(),
      verifiedAt: null,
      backupCodesUsed: [],
    });
  } catch (error) {
    console.error('Error storing 2FA secret:', error);
    throw error;
  }
}

/**
 * Enable 2FA for a user
 * @param userId - Firebase user ID
 */
export async function enableTwoFA(userId: string): Promise<void> {
  try {
    const docRef = doc(db, TWO_FA_COLLECTION, userId);
    await updateDoc(docRef, {
      enabled: true,
      verifiedAt: serverTimestamp(),
    });
  } catch (error) {
    console.error('Error enabling 2FA:', error);
    throw error;
  }
}

/**
 * Disable 2FA for a user
 * @param userId - Firebase user ID
 */
export async function disableTwoFA(userId: string): Promise<void> {
  try {
    const docRef = doc(db, TWO_FA_COLLECTION, userId);
    await deleteDoc(docRef);
  } catch (error) {
    console.error('Error disabling 2FA:', error);
    throw error;
  }
}

/**
 * Get 2FA data for a user
 * @param userId - Firebase user ID
 * @returns 2FA data or null if not set up
 */
export async function getTwoFAData(
  userId: string
): Promise<(TwoFAVerification & { secret?: string; backupCodes?: string[] }) | null> {
  try {
    const docRef = doc(db, TWO_FA_COLLECTION, userId);
    const docSnap = await getDoc(docRef);

    if (!docSnap.exists()) {
      return null;
    }

    return docSnap.data() as TwoFAVerification & {
      secret?: string;
      backupCodes?: string[];
    };
  } catch (error) {
    console.error('Error getting 2FA data:', error);
    throw error;
  }
}

/**
 * Mark a backup code as used
 * @param userId - Firebase user ID
 * @param backupCode - The backup code that was used
 */
export async function markBackupCodeUsed(
  userId: string,
  backupCode: string
): Promise<void> {
  try {
    const docRef = doc(db, TWO_FA_COLLECTION, userId);
    const normalizedCode = backupCode.replace(/\s/g, '').toUpperCase();

    await updateDoc(docRef, {
      backupCodesUsed: (await getDoc(docRef)).data()?.backupCodesUsed || [],
    });

    // Get the current used codes
    const docSnap = await getDoc(docRef);
    const currentUsedCodes = docSnap.data()?.backupCodesUsed || [];

    if (!currentUsedCodes.includes(normalizedCode)) {
      await updateDoc(docRef, {
        backupCodesUsed: [...currentUsedCodes, normalizedCode],
      });
    }
  } catch (error) {
    console.error('Error marking backup code as used:', error);
    throw error;
  }
}

/**
 * Check if 2FA is enabled for a user
 * @param userId - Firebase user ID
 * @returns True if 2FA is enabled
 */
export async function isTwoFAEnabled(userId: string): Promise<boolean> {
  try {
    const data = await getTwoFAData(userId);
    return data?.enabled ?? false;
  } catch (error) {
    console.error('Error checking 2FA status:', error);
    return false;
  }
}
/**
 * Generate and store a CSRF token for 2FA verification
 * @param userId - Firebase user ID
 * @returns The generated CSRF token
 */
export async function generateAndStoreCSRFToken(userId: string): Promise<string> {
  try {
    // Generate a secure random token
    const array = new Uint8Array(32);
    crypto.getRandomValues(array);
    const token = Array.from(array, byte => byte.toString(16).padStart(2, '0')).join('');

    const docRef = doc(db, TWO_FA_COLLECTION, userId);
    
    // Update Firestore with the token
    await updateDoc(docRef, {
      csrfToken: token,
      csrfCreatedAt: Date.now(),
    });

    return token;
  } catch (error) {
    console.error('Error storing CSRF token:', error);
    throw error;
  }
}

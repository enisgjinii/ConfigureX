import type { Firestore } from 'firebase-admin/firestore';
import { FieldValue } from 'firebase-admin/firestore';
import type { TwoFAVerification } from './2fa';

const TWO_FA_COLLECTION = 'twoFactorAuth';

/**
 * Get 2FA data for a user (Admin)
 */
export async function getTwoFAData(db: Firestore, userId: string): Promise<any> {
  try {
    const docRef = db.collection(TWO_FA_COLLECTION).doc(userId);
    const doc = await docRef.get();
    
    if (!doc.exists) {
      return null;
    }
    
    const data = doc.data();
    return {
      secret: data?.secret,
      enabled: data?.enabled,
      backupCodes: data?.backupCodes || [],
      backupCodesUsed: data?.backupCodesUsed || [],
      createdAt: data?.createdAt,
      verifiedAt: data?.verifiedAt,
    };
  } catch (error) {
    console.error('Error getting 2FA data (admin):', error);
    throw error;
  }
}

export async function markBackupCodeUsed(db: Firestore, userId: string, code: string): Promise<void> {
  try {
    const docRef = db.collection(TWO_FA_COLLECTION).doc(userId);
    await docRef.update({
      backupCodesUsed: FieldValue.arrayUnion(code),
    });
  } catch (error) {
    console.error('Error marking backup code as used:', error);
    throw error;
  }
}

/**
 * Store 2FA secret (for setup)
 */
export async function storeTwoFASecret(
  db: Firestore,
  userId: string,
  secret: string,
  backupCodes: string[]
): Promise<void> {
  try {
    const docRef = db.collection(TWO_FA_COLLECTION).doc(userId);
    await docRef.set({
      secret,
      backupCodes,
      enabled: false,
      createdAt: new Date(),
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
 */
export async function enableTwoFA(db: Firestore, userId: string): Promise<void> {
  try {
    const docRef = db.collection(TWO_FA_COLLECTION).doc(userId);
    await docRef.update({
      enabled: true,
      verifiedAt: new Date(),
    });
  } catch (error) {
    console.error('Error enabling 2FA:', error);
    throw error;
  }
}

/**
 * Disable 2FA for a user
 */
export async function disableTwoFA(db: Firestore, userId: string): Promise<void> {
  try {
    const docRef = db.collection(TWO_FA_COLLECTION).doc(userId);
    await docRef.update({
      enabled: false,
    });
  } catch (error) {
    console.error('Error disabling 2FA:', error);
    throw error;
  }
}

/**
 * Check if 2FA is enabled for a user
 */
export async function isTwoFAEnabled(db: Firestore, userId: string): Promise<boolean> {
  try {
    const data = await getTwoFAData(db, userId);
    return data?.enabled === true;
  } catch (error) {
    console.error('Error checking 2FA status:', error);
    return false;
  }
}

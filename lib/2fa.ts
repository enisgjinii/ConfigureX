import speakeasy from 'speakeasy';
import QRCode from 'qrcode';

export interface TwoFASetup {
  secret: string;
  qrCode: string;
  backupCodes: string[];
}

export interface TwoFAVerification {
  enabled: boolean;
  createdAt?: number;
  backupCodesUsed?: string[];
}

/**
 * Generate a new 2FA secret and QR code
 * @param userEmail - The user's email address
 * @param appName - Application name (for authenticator app display)
 * @returns Setup data with secret, QR code, and backup codes
 */
export async function generateTwoFASecret(
  userEmail: string,
  appName: string = 'ConfigureX'
): Promise<TwoFASetup> {
  // Generate the secret
  const secret = speakeasy.generateSecret({
    name: `${appName} (${userEmail})`,
    issuer: appName,
    length: 32,
  });

  if (!secret.base32) {
    throw new Error('Failed to generate 2FA secret');
  }

  // Generate QR code as data URL
  const qrCode = await QRCode.toDataURL(secret.otpauth_url || '');

  // Generate backup codes (10 codes for emergency access)
  const backupCodes = generateBackupCodes(10);

  return {
    secret: secret.base32,
    qrCode,
    backupCodes,
  };
}

/**
 * Verify a TOTP token
 * @param secret - The user's 2FA secret (base32 encoded)
 * @param token - The 6-digit code from authenticator app
 * @returns True if token is valid
 */
export function verifyToken(secret: string, token: string): boolean {
  try {
    const verified = speakeasy.totp.verify({
      secret,
      encoding: 'base32',
      token,
      window: 2, // Allow 2 time windows for clock skew (±60 seconds)
    });

    return verified === true;
  } catch (error) {
    console.error('Token verification error:', error);
    return false;
  }
}

/**
 * Verify a backup code and mark it as used
 * @param backupCode - The backup code to verify
 * @param usedBackupCodes - Array of already used backup codes
 * @returns True if backup code is valid and unused
 */
export function verifyBackupCode(
  backupCode: string,
  validBackupCodes: string[] = [],
  usedBackupCodes: string[] = []
): boolean {
  // Normalize: remove non-alphanumeric (dashes, spaces), uppercase
  const normalizedInput = backupCode.replace(/[^a-zA-Z0-9]/g, '').toUpperCase();
  
  // Normalize all valid codes
  const normalizedValidCodes = validBackupCodes.map(c => c.replace(/[^a-zA-Z0-9]/g, '').toUpperCase());
  
  // Normalize all used codes
  const normalizedUsedCodes = usedBackupCodes.map(c => c.replace(/[^a-zA-Z0-9]/g, '').toUpperCase());
  
  // Check if code is valid and not already used
  return normalizedValidCodes.includes(normalizedInput) && !normalizedUsedCodes.includes(normalizedInput);
}

/**
 * Generate random backup codes
 * @param count - Number of backup codes to generate
 * @returns Array of backup codes
 */
function generateBackupCodes(count: number): string[] {
  const codes: string[] = [];
  for (let i = 0; i < count; i++) {
    const code = Math.random()
      .toString(36)
      .substring(2, 10)
      .toUpperCase()
      .padEnd(8, '0');
    codes.push(code);
  }
  return codes;
}

/**
 * Format backup codes for display (4-4 format)
 * @param code - The backup code
 * @returns Formatted code
 */
export function formatBackupCode(code: string): string {
  const cleaned = code.replace(/\s/g, '');
  return cleaned.substring(0, 4) + '-' + cleaned.substring(4, 8);
}

/**
 * Generate a secure temporary token for 2FA setup verification
 * This token is used during setup to verify the user can access their authenticator
 * @returns Temporary token
 */
export function generateSetupToken(): string {
  return Math.random().toString(36).substring(2, 15) +
    Math.random().toString(36).substring(2, 15);
}

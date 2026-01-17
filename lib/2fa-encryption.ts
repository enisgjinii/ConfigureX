/**
 * Encryption utilities for securing 2FA secrets at rest
 * Uses AES-256-GCM for authenticated encryption
 */

// Derive a key from environment variable
async function getEncryptionKey(): Promise<CryptoKey> {
  const keyMaterial = process.env.ENCRYPTION_KEY || 'default-dev-key-change-in-production';
  const encoder = new TextEncoder();
  const keyData = encoder.encode(keyMaterial);
  
  // Hash the key material to get consistent 256-bit key
  const hashBuffer = await crypto.subtle.digest('SHA-256', keyData);
  
  return crypto.subtle.importKey(
    'raw',
    hashBuffer,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt']
  );
}

/**
 * Encrypts a 2FA secret using AES-256-GCM
 * @param secret The plaintext secret to encrypt
 * @returns Encrypted data as base64 string (format: iv:ciphertext:authTag)
 */
export async function encryptSecret(secret: string): Promise<string> {
  const key = await getEncryptionKey();
  const encoder = new TextEncoder();
  const data = encoder.encode(secret);
  
  // Generate random IV (12 bytes for GCM)
  const iv = crypto.getRandomValues(new Uint8Array(12));
  
  // Encrypt with authenticated encryption
  const encrypted = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv },
    key,
    data
  );
  
  // Combine IV and ciphertext
  const combined = new Uint8Array(iv.length + encrypted.byteLength);
  combined.set(iv, 0);
  combined.set(new Uint8Array(encrypted), iv.length);
  
  // Return as base64
  return Buffer.from(combined).toString('base64');
}

/**
 * Decrypts a 2FA secret
 * @param encryptedData The encrypted data from encryptSecret()
 * @returns Decrypted plaintext secret
 */
export async function decryptSecret(encryptedData: string): Promise<string> {
  const key = await getEncryptionKey();
  const combined = Buffer.from(encryptedData, 'base64');
  
  // Extract IV (first 12 bytes)
  const iv = combined.slice(0, 12);
  const ciphertext = combined.slice(12);
  
  // Decrypt
  const decrypted = await crypto.subtle.decrypt(
    { name: 'AES-GCM', iv },
    key,
    ciphertext
  );
  
  const decoder = new TextDecoder();
  return decoder.decode(decrypted);
}

/**
 * Check if a secret is encrypted (vs plaintext legacy)
 */
export function isEncrypted(data: string): boolean {
  // Encrypted data is base64 and longer than typical secrets
  try {
    const decoded = Buffer.from(data, 'base64');
    return decoded.length > 20; // Encrypted data is IV(12) + ciphertext + tag
  } catch {
    return false;
  }
}

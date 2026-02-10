import * as Crypto from 'expo-crypto';

/**
 * Generate a cryptographic key pair for device authentication
 * In production, this would use the Secure Enclave / TEE
 */
export async function generateKeyPair(): Promise<{
  privateKey: string;
  publicKey: string;
}> {
  // Generate random bytes for key simulation
  // In production, use platform-specific secure key generation
  const randomBytes = await Crypto.getRandomBytesAsync(32);
  const privateKeyBase64 = btoa(String.fromCharCode(...randomBytes));
  
  // Derive a "public key" (simplified for demo)
  const publicKeyHash = await Crypto.digestStringAsync(
    Crypto.CryptoDigestAlgorithm.SHA256,
    privateKeyBase64
  );
  
  return {
    privateKey: privateKeyBase64,
    publicKey: publicKeyHash,
  };
}

/**
 * Generate a random challenge nonce
 */
export async function generateChallenge(): Promise<string> {
  const randomBytes = await Crypto.getRandomBytesAsync(32);
  const challenge = btoa(String.fromCharCode(...randomBytes));
  return challenge;
}

/**
 * Sign a challenge with the private key
 * In production, this would use the Secure Enclave
 */
export async function signChallenge(
  challenge: string,
  privateKey: string
): Promise<string> {
  // Combine challenge with private key and hash
  const dataToSign = `${challenge}:${privateKey}`;
  const signature = await Crypto.digestStringAsync(
    Crypto.CryptoDigestAlgorithm.SHA256,
    dataToSign
  );
  return signature;
}

/**
 * Verify a signature against a public key
 * In production, this would use proper asymmetric verification
 */
export async function verifySignature(
  challenge: string,
  signature: string,
  publicKey: string,
  privateKey: string
): Promise<boolean> {
  // Recreate the expected signature
  const expectedSignature = await signChallenge(challenge, privateKey);
  return signature === expectedSignature;
}

/**
 * Generate a unique device ID
 */
export async function generateDeviceId(): Promise<string> {
  const randomBytes = await Crypto.getRandomBytesAsync(16);
  const deviceId = Array.from(randomBytes)
    .map(b => b.toString(16).padStart(2, '0'))
    .join('');
  return `device_${deviceId}`;
}

/**
 * Hash sensitive data before transmission
 */
export async function hashData(data: string): Promise<string> {
  return Crypto.digestStringAsync(
    Crypto.CryptoDigestAlgorithm.SHA256,
    data
  );
}

/**
 * Generate a random token
 */
export async function generateToken(): Promise<string> {
  const randomBytes = await Crypto.getRandomBytesAsync(48);
  return btoa(String.fromCharCode(...randomBytes));
}

/**
 * Mock Server - Simulates cloud authentication server
 * 
 * In production, replace with actual API calls to your backend.
 * This mock demonstrates the full authentication flow.
 */

import { generateChallenge, generateToken, signChallenge } from './crypto';

// In-memory user database (simulates cloud storage)
interface StoredUser {
  email: string;
  name: string;
  publicKey: string;
  deviceId: string;
  registeredAt: string;
  lastLogin?: string;
}

const userDatabase: Map<string, StoredUser> = new Map();
const pendingChallenges: Map<string, { challenge: string; timestamp: number }> = new Map();

// Challenge expiry time (5 minutes)
const CHALLENGE_EXPIRY_MS = 5 * 60 * 1000;

/**
 * Register a new user with their public key
 */
export async function registerUser(data: {
  email: string;
  name: string;
  publicKey: string;
  deviceId: string;
}): Promise<{ success: boolean; error?: string }> {
  // Simulate network delay
  await simulateNetworkDelay();

  const { email, name, publicKey, deviceId } = data;

  // Check if user already exists
  if (userDatabase.has(email.toLowerCase())) {
    return { success: false, error: 'User already registered' };
  }

  // Validate input
  if (!email || !name || !publicKey) {
    return { success: false, error: 'Missing required fields' };
  }

  // Store user
  userDatabase.set(email.toLowerCase(), {
    email: email.toLowerCase(),
    name,
    publicKey,
    deviceId,
    registeredAt: new Date().toISOString(),
  });

  console.log('[MockServer] User registered:', email);
  return { success: true };
}

/**
 * Request a login challenge for a user
 */
export async function requestChallenge(email: string): Promise<{
  success: boolean;
  challenge?: string;
  error?: string;
}> {
  await simulateNetworkDelay();

  const user = userDatabase.get(email.toLowerCase());
  if (!user) {
    return { success: false, error: 'User not found' };
  }

  // Generate a new challenge
  const challenge = await generateChallenge();
  
  // Store challenge with timestamp
  pendingChallenges.set(email.toLowerCase(), {
    challenge,
    timestamp: Date.now(),
  });

  console.log('[MockServer] Challenge issued for:', email);
  return { success: true, challenge };
}

/**
 * Verify a signed challenge and issue auth token
 */
export async function verifyChallenge(data: {
  email: string;
  signature: string;
  privateKey: string; // In real implementation, server never sees this
}): Promise<{
  success: boolean;
  token?: string;
  user?: { name: string; email: string };
  error?: string;
}> {
  await simulateNetworkDelay();

  const { email, signature, privateKey } = data;
  const user = userDatabase.get(email.toLowerCase());
  
  if (!user) {
    return { success: false, error: 'User not found' };
  }

  const pendingChallenge = pendingChallenges.get(email.toLowerCase());
  if (!pendingChallenge) {
    return { success: false, error: 'No pending challenge' };
  }

  // Check challenge expiry
  if (Date.now() - pendingChallenge.timestamp > CHALLENGE_EXPIRY_MS) {
    pendingChallenges.delete(email.toLowerCase());
    return { success: false, error: 'Challenge expired' };
  }

  // Verify signature
  // In production: verify signature against stored public key
  // Here we're simulating by recreating the signature
  const expectedSignature = await signChallenge(pendingChallenge.challenge, privateKey);
  
  if (signature !== expectedSignature) {
    return { success: false, error: 'Invalid signature' };
  }

  // Clean up used challenge
  pendingChallenges.delete(email.toLowerCase());

  // Update last login
  user.lastLogin = new Date().toISOString();

  // Generate auth token
  const token = await generateToken();

  console.log('[MockServer] User authenticated:', email);
  return {
    success: true,
    token,
    user: { name: user.name, email: user.email },
  };
}

/**
 * Check if a user exists
 */
export async function checkUserExists(email: string): Promise<boolean> {
  await simulateNetworkDelay(100);
  return userDatabase.has(email.toLowerCase());
}

/**
 * Get user info (for authenticated requests)
 */
export async function getUserInfo(email: string): Promise<StoredUser | null> {
  await simulateNetworkDelay(100);
  return userDatabase.get(email.toLowerCase()) || null;
}

/**
 * Delete user (for testing/reset)
 */
export async function deleteUser(email: string): Promise<void> {
  userDatabase.delete(email.toLowerCase());
  pendingChallenges.delete(email.toLowerCase());
}

/**
 * Simulate network delay
 */
function simulateNetworkDelay(ms: number = 500): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

// Export for debugging
export function getDebugState() {
  return {
    users: Array.from(userDatabase.entries()),
    challenges: Array.from(pendingChallenges.entries()),
  };
}

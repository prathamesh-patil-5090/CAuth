import * as SecureStore from 'expo-secure-store';

const KEYS = {
  PRIVATE_KEY: 'cauth_private_key',
  PUBLIC_KEY: 'cauth_public_key',
  USER_DATA: 'cauth_user_data',
  AUTH_TOKEN: 'cauth_auth_token',
  DEVICE_ID: 'cauth_device_id',
};

/**
 * Store a value securely in the device keychain/keystore
 */
export async function setSecureItem(key: string, value: string): Promise<void> {
  try {
    await SecureStore.setItemAsync(key, value, {
      keychainAccessible: SecureStore.WHEN_UNLOCKED,
    });
  } catch (error) {
    console.error(`Error storing ${key}:`, error);
    throw new Error(`Failed to store secure data`);
  }
}

/**
 * Retrieve a value from secure storage
 */
export async function getSecureItem(key: string): Promise<string | null> {
  try {
    return await SecureStore.getItemAsync(key);
  } catch (error) {
    console.error(`Error retrieving ${key}:`, error);
    return null;
  }
}

/**
 * Delete a value from secure storage
 */
export async function deleteSecureItem(key: string): Promise<void> {
  try {
    await SecureStore.deleteItemAsync(key);
  } catch (error) {
    console.error(`Error deleting ${key}:`, error);
  }
}

/**
 * Store user credentials securely
 */
export async function storeUserCredentials(userData: {
  email: string;
  name: string;
  publicKey: string;
  registeredAt: string;
}): Promise<void> {
  await setSecureItem(KEYS.USER_DATA, JSON.stringify(userData));
}

/**
 * Get stored user credentials
 */
export async function getUserCredentials(): Promise<{
  email: string;
  name: string;
  publicKey: string;
  registeredAt: string;
} | null> {
  const data = await getSecureItem(KEYS.USER_DATA);
  if (data) {
    try {
      return JSON.parse(data);
    } catch {
      return null;
    }
  }
  return null;
}

/**
 * Store key pair
 */
export async function storeKeyPair(privateKey: string, publicKey: string): Promise<void> {
  await Promise.all([
    setSecureItem(KEYS.PRIVATE_KEY, privateKey),
    setSecureItem(KEYS.PUBLIC_KEY, publicKey),
  ]);
}

/**
 * Get stored private key
 */
export async function getPrivateKey(): Promise<string | null> {
  return getSecureItem(KEYS.PRIVATE_KEY);
}

/**
 * Get stored public key
 */
export async function getPublicKey(): Promise<string | null> {
  return getSecureItem(KEYS.PUBLIC_KEY);
}

/**
 * Store auth token
 */
export async function storeAuthToken(token: string): Promise<void> {
  await setSecureItem(KEYS.AUTH_TOKEN, token);
}

/**
 * Get auth token
 */
export async function getAuthToken(): Promise<string | null> {
  return getSecureItem(KEYS.AUTH_TOKEN);
}

/**
 * Clear all stored credentials (logout)
 */
export async function clearAllCredentials(): Promise<void> {
  await Promise.all([
    deleteSecureItem(KEYS.PRIVATE_KEY),
    deleteSecureItem(KEYS.PUBLIC_KEY),
    deleteSecureItem(KEYS.USER_DATA),
    deleteSecureItem(KEYS.AUTH_TOKEN),
  ]);
}

/**
 * Check if user is registered on this device
 */
export async function isUserRegistered(): Promise<boolean> {
  const userData = await getUserCredentials();
  const privateKey = await getPrivateKey();
  return userData !== null && privateKey !== null;
}

export { KEYS };

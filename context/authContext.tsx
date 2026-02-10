import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import {
  storeUserCredentials,
  storeKeyPair,
  storeAuthToken,
  getUserCredentials,
  getPrivateKey,
  clearAllCredentials,
  isUserRegistered,
} from '../services/secureStore';
import { generateKeyPair, signChallenge } from '../services/crypto';
import { registerUser, requestChallenge, verifyChallenge } from '../services/mockServer';
import { useBiometrics } from '../hooks/useBiometrics';

interface User {
  email: string;
  name: string;
  publicKey: string;
  registeredAt: string;
}

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  
  // Auth methods
  register: (name: string, email: string) => Promise<{ success: boolean; error?: string }>;
  login: (email: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => Promise<void>;
  
  // Biometric info
  biometricType: string;
  isBiometricAvailable: boolean;
  
  // Clear error
  clearError: () => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  const { 
    isAvailable: isBiometricAvailable, 
    authenticate, 
    getBiometricTypeName,
    isLoading: biometricLoading,
  } = useBiometrics();

  // Check for existing session on mount
  useEffect(() => {
    checkExistingSession();
  }, []);

  const checkExistingSession = async () => {
    try {
      setIsLoading(true);
      const registered = await isUserRegistered();
      if (registered) {
        const userData = await getUserCredentials();
        if (userData) {
          setUser(userData);
        }
      }
    } catch (err) {
      console.error('Error checking session:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const register = useCallback(async (name: string, email: string): Promise<{ success: boolean; error?: string }> => {
    try {
      setIsLoading(true);
      setError(null);

      // Check biometric availability
      if (!isBiometricAvailable) {
        return { success: false, error: 'Biometric authentication not available on this device' };
      }

      // Request biometric authentication
      const authResult = await authenticate({
        promptMessage: 'Register your fingerprint for secure authentication',
        cancelLabel: 'Cancel',
      });

      if (!authResult.success) {
        return { success: false, error: 'Biometric authentication cancelled' };
      }

      // Generate key pair
      const keyPair = await generateKeyPair();

      // Register with server
      const registerResult = await registerUser({
        email,
        name,
        publicKey: keyPair.publicKey,
        deviceId: 'device_001', // In production, use actual device ID
      });

      if (!registerResult.success) {
        return { success: false, error: registerResult.error };
      }

      // Store credentials locally
      const userData: User = {
        email,
        name,
        publicKey: keyPair.publicKey,
        registeredAt: new Date().toISOString(),
      };

      await storeKeyPair(keyPair.privateKey, keyPair.publicKey);
      await storeUserCredentials(userData);

      setUser(userData);
      return { success: true };
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Registration failed';
      setError(errorMessage);
      return { success: false, error: errorMessage };
    } finally {
      setIsLoading(false);
    }
  }, [isBiometricAvailable, authenticate]);

  const login = useCallback(async (email: string): Promise<{ success: boolean; error?: string }> => {
    try {
      setIsLoading(true);
      setError(null);

      // Check biometric availability
      if (!isBiometricAvailable) {
        return { success: false, error: 'Biometric authentication not available' };
      }

      // Request challenge from server
      const challengeResult = await requestChallenge(email);
      if (!challengeResult.success || !challengeResult.challenge) {
        return { success: false, error: challengeResult.error || 'Failed to get challenge' };
      }

      // Request biometric authentication
      const authResult = await authenticate({
        promptMessage: 'Authenticate with your fingerprint',
        cancelLabel: 'Cancel',
      });

      if (!authResult.success) {
        return { success: false, error: 'Biometric authentication cancelled' };
      }

      // Get private key and sign challenge
      const privateKey = await getPrivateKey();
      if (!privateKey) {
        return { success: false, error: 'No credentials found on this device' };
      }

      const signature = await signChallenge(challengeResult.challenge, privateKey);

      // Verify with server
      const verifyResult = await verifyChallenge({
        email,
        signature,
        privateKey, // In production, server never sees this
      });

      if (!verifyResult.success || !verifyResult.token) {
        return { success: false, error: verifyResult.error || 'Authentication failed' };
      }

      // Store auth token
      await storeAuthToken(verifyResult.token);

      // Update user state
      const userData = await getUserCredentials();
      if (userData) {
        setUser(userData);
      }

      return { success: true };
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Login failed';
      setError(errorMessage);
      return { success: false, error: errorMessage };
    } finally {
      setIsLoading(false);
    }
  }, [isBiometricAvailable, authenticate]);

  const logout = useCallback(async () => {
    try {
      setIsLoading(true);
      await clearAllCredentials();
      setUser(null);
    } catch (err) {
      console.error('Logout error:', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  const value: AuthContextType = {
    user,
    isAuthenticated: user !== null,
    isLoading: isLoading || biometricLoading,
    error,
    register,
    login,
    logout,
    biometricType: getBiometricTypeName(),
    isBiometricAvailable,
    clearError,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

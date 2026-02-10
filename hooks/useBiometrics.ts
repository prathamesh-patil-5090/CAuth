import * as LocalAuthentication from 'expo-local-authentication';
import { useState, useEffect, useCallback } from 'react';

export type BiometricType = 'fingerprint' | 'facial' | 'iris' | 'none';

interface BiometricResult {
  isAvailable: boolean;
  biometricType: BiometricType;
  isEnrolled: boolean;
  supportedTypes: LocalAuthentication.AuthenticationType[];
}

interface AuthenticateOptions {
  promptMessage?: string;
  cancelLabel?: string;
  fallbackLabel?: string;
  disableDeviceFallback?: boolean;
}

export function useBiometrics() {
  const [biometricInfo, setBiometricInfo] = useState<BiometricResult>({
    isAvailable: false,
    biometricType: 'none',
    isEnrolled: false,
    supportedTypes: [],
  });
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    checkBiometricAvailability();
  }, []);

  const checkBiometricAvailability = async () => {
    try {
      setIsLoading(true);

      // Check hardware support
      const hasHardware = await LocalAuthentication.hasHardwareAsync();
      
      // Check supported types
      const supportedTypes = await LocalAuthentication.supportedAuthenticationTypesAsync();
      
      // Check if user has enrolled biometrics
      const isEnrolled = await LocalAuthentication.isEnrolledAsync();

      // Determine primary biometric type
      let biometricType: BiometricType = 'none';
      if (supportedTypes.includes(LocalAuthentication.AuthenticationType.FINGERPRINT)) {
        biometricType = 'fingerprint';
      } else if (supportedTypes.includes(LocalAuthentication.AuthenticationType.FACIAL_RECOGNITION)) {
        biometricType = 'facial';
      } else if (supportedTypes.includes(LocalAuthentication.AuthenticationType.IRIS)) {
        biometricType = 'iris';
      }

      setBiometricInfo({
        isAvailable: hasHardware && isEnrolled,
        biometricType,
        isEnrolled,
        supportedTypes,
      });
    } catch (error) {
      console.error('Error checking biometric availability:', error);
      setBiometricInfo({
        isAvailable: false,
        biometricType: 'none',
        isEnrolled: false,
        supportedTypes: [],
      });
    } finally {
      setIsLoading(false);
    }
  };

  const authenticate = useCallback(async (options: AuthenticateOptions = {}) => {
    const {
      promptMessage = 'Authenticate with your fingerprint',
      cancelLabel = 'Cancel',
      fallbackLabel = 'Use Passcode',
      disableDeviceFallback = false,
    } = options;

    try {
      const result = await LocalAuthentication.authenticateAsync({
        promptMessage,
        cancelLabel,
        fallbackLabel,
        disableDeviceFallback,
      });

      return {
        success: result.success,
        error: result.error,
        warning: result.warning,
      };
    } catch (error) {
      console.error('Authentication error:', error);
      return {
        success: false,
        error: 'authentication_failed',
        warning: undefined,
      };
    }
  }, []);

  const getBiometricTypeName = useCallback(() => {
    switch (biometricInfo.biometricType) {
      case 'fingerprint':
        return 'Fingerprint';
      case 'facial':
        return 'Face ID';
      case 'iris':
        return 'Iris Scan';
      default:
        return 'Biometric';
    }
  }, [biometricInfo.biometricType]);

  return {
    ...biometricInfo,
    isLoading,
    authenticate,
    getBiometricTypeName,
    refresh: checkBiometricAvailability,
  };
}

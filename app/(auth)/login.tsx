import React, { useState } from 'react';
import { View, Text, KeyboardAvoidingView, Platform, TouchableOpacity, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';

import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Card } from '../../components/ui/Card';
import { FingerprintScanner } from '../../components/FingerprintScanner';
import { useAuth } from '../../context/authContext';

type Step = 'email' | 'biometric';

export default function LoginScreen() {
  const { login, isLoading, biometricType } = useAuth();
  const insets = useSafeAreaInsets();
  
  const [step, setStep] = useState<Step>('email');
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isScanning, setIsScanning] = useState(false);

  const handleBack = () => {
    if (step === 'email') {
      router.back();
    } else {
      setStep('email');
      setError(null);
    }
  };

  const handleContinue = () => {
    if (!email.trim() || !email.includes('@')) {
      setError('Please enter a valid email');
      return;
    }
    setError(null);
    setStep('biometric');
  };

  const handleLogin = async () => {
    setIsScanning(true);
    setError(null);

    const result = await login(email.trim().toLowerCase());

    setIsScanning(false);

    if (result.success) {
      router.replace('/(main)/dashboard');
    } else {
      setError(result.error || 'Authentication failed');
    }
  };

  return (
    <LinearGradient
      colors={['#0a0a0f', '#12121a', '#0a0a0f']}
      style={styles.container}
    >
      <View style={{ flex: 1, paddingTop: insets.top, paddingBottom: insets.bottom }}>
        <KeyboardAvoidingView 
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.container}
        >
          {/* Header */}
          <View className="flex-row items-center px-6 py-4">
            <TouchableOpacity onPress={handleBack} className="p-2 -ml-2">
              <Ionicons name="arrow-back" size={24} color="#f8fafc" />
            </TouchableOpacity>
            <Text className="text-text-primary text-lg font-semibold ml-4">
              Welcome Back
            </Text>
          </View>

          {/* Content */}
          <View className="flex-1 px-6 justify-center">
            {step === 'email' && (
              <View>
                <View className="items-center mb-10">
                  <FingerprintScanner size={100} />
                </View>

                <Text className="text-2xl font-bold text-text-primary mb-2 text-center">
                  Sign in
                </Text>
                <Text className="text-text-secondary mb-8 text-center">
                  Enter your email to continue
                </Text>

                <Input
                  label="Email Address"
                  placeholder="john@example.com"
                  leftIcon="mail-outline"
                  value={email}
                  onChangeText={setEmail}
                  keyboardType="email-address"
                  autoCapitalize="none"
                />

                {error && (
                  <View className="mt-4 flex-row items-center bg-status-error/20 p-3 rounded-xl">
                    <Ionicons name="alert-circle" size={20} color="#ef4444" />
                    <Text className="text-status-error ml-2 flex-1">{error}</Text>
                  </View>
                )}
              </View>
            )}

            {step === 'biometric' && (
              <View className="items-center">
                <Text className="text-2xl font-bold text-text-primary mb-2 text-center">
                  Authenticate
                </Text>
                <Text className="text-text-secondary mb-12 text-center">
                  Use your {biometricType.toLowerCase()} to sign in
                </Text>

                <FingerprintScanner 
                  size={160} 
                  isScanning={isScanning}
                />

                <Text className="text-text-muted text-center mt-8">
                  {email}
                </Text>

                {error && (
                  <View className="mt-6 flex-row items-center bg-status-error/20 p-3 rounded-xl w-full">
                    <Ionicons name="alert-circle" size={20} color="#ef4444" />
                    <Text className="text-status-error ml-2 flex-1">{error}</Text>
                    <TouchableOpacity onPress={() => setStep('email')}>
                      <Text className="text-primary font-medium">Try again</Text>
                    </TouchableOpacity>
                  </View>
                )}

                <Card className="mt-8 w-full" variant="outlined">
                  <View className="flex-row items-center">
                    <Ionicons name="information-circle" size={20} color="#818cf8" />
                    <Text className="text-text-muted text-sm ml-2 flex-1">
                      Your fingerprint is verified locally on your device
                    </Text>
                  </View>
                </Card>
              </View>
            )}
          </View>

          {/* Bottom Actions */}
          <View className="px-6 pb-8 pt-4">
            {step === 'email' && (
              <Button
                title="Continue"
                onPress={handleContinue}
                loading={isLoading}
              />
            )}
            
            {step === 'biometric' && (
              <Button
                title={isScanning ? 'Authenticating...' : `Sign in with ${biometricType}`}
                onPress={handleLogin}
                loading={isScanning}
                icon={!isScanning && <Ionicons name="finger-print" size={20} color="white" />}
              />
            )}

            <TouchableOpacity 
              className="mt-4 py-3"
              onPress={() => router.push('/(auth)/register')}
            >
              <Text className="text-text-secondary text-center">
                Don't have an account? <Text className="text-primary font-medium">Sign up</Text>
              </Text>
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});

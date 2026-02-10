import React, { useState } from 'react';
import { View, Text, ScrollView, KeyboardAvoidingView, Platform, TouchableOpacity, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';

import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Card } from '../../components/ui/Card';
import { FingerprintScanner } from '../../components/FingerprintScanner';
import { useAuth } from '../../context/authContext';

type Step = 'info' | 'biometric' | 'success';

export default function RegisterScreen() {
  const { register, isLoading, biometricType } = useAuth();
  const insets = useSafeAreaInsets();
  
  const [step, setStep] = useState<Step>('info');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isScanning, setIsScanning] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const handleBack = () => {
    if (step === 'info') {
      router.back();
    } else {
      setStep('info');
    }
  };

  const handleContinue = () => {
    if (!name.trim()) {
      setError('Please enter your name');
      return;
    }
    if (!email.trim() || !email.includes('@')) {
      setError('Please enter a valid email');
      return;
    }
    setError(null);
    setStep('biometric');
  };

  const handleRegister = async () => {
    setIsScanning(true);
    setError(null);

    const result = await register(name.trim(), email.trim().toLowerCase());

    if (result.success) {
      setIsScanning(false);
      setIsSuccess(true);
      setStep('success');
      
      // Navigate to dashboard after delay
      setTimeout(() => {
        router.replace('/(main)/dashboard');
      }, 2000);
    } else {
      setIsScanning(false);
      setError(result.error || 'Registration failed');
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
              Create Account
            </Text>
          </View>

          {/* Progress */}
          <View className="flex-row px-6 gap-2 mb-6">
            <View className={`flex-1 h-1 rounded-full ${step === 'info' || step === 'biometric' || step === 'success' ? 'bg-primary' : 'bg-surface-border'}`} />
            <View className={`flex-1 h-1 rounded-full ${step === 'biometric' || step === 'success' ? 'bg-primary' : 'bg-surface-border'}`} />
            <View className={`flex-1 h-1 rounded-full ${step === 'success' ? 'bg-status-success' : 'bg-surface-border'}`} />
          </View>

          <ScrollView 
            className="flex-1 px-6"
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            {step === 'info' && (
              <View className="flex-1">
                <Text className="text-2xl font-bold text-text-primary mb-2">
                  Let's get started
                </Text>
                <Text className="text-text-secondary mb-8">
                  Enter your details to create your secure account
                </Text>

                <View className="gap-5">
                  <Input
                    label="Full Name"
                    placeholder="John Doe"
                    leftIcon="person-outline"
                    value={name}
                    onChangeText={setName}
                    autoCapitalize="words"
                  />
                  
                  <Input
                    label="Email Address"
                    placeholder="john@example.com"
                    leftIcon="mail-outline"
                    value={email}
                    onChangeText={setEmail}
                    keyboardType="email-address"
                    autoCapitalize="none"
                  />
                </View>

                {error && (
                  <View className="mt-4 flex-row items-center bg-status-error/20 p-3 rounded-xl">
                    <Ionicons name="alert-circle" size={20} color="#ef4444" />
                    <Text className="text-status-error ml-2 flex-1">{error}</Text>
                  </View>
                )}

                <Card className="mt-8" variant="outlined">
                  <View className="flex-row items-center">
                    <View className="w-10 h-10 rounded-full bg-primary/20 items-center justify-center">
                      <Ionicons name="shield-checkmark" size={20} color="#818cf8" />
                    </View>
                    <View className="ml-3 flex-1">
                      <Text className="text-text-primary font-medium">Your data is secure</Text>
                      <Text className="text-text-muted text-sm">
                        We never store your fingerprint data
                      </Text>
                    </View>
                  </View>
                </Card>
              </View>
            )}

            {step === 'biometric' && (
              <View className="flex-1 items-center">
                <Text className="text-2xl font-bold text-text-primary mb-2 text-center">
                  Register your {biometricType}
                </Text>
                <Text className="text-text-secondary mb-12 text-center">
                  Touch the sensor to enroll your fingerprint
                </Text>

                <FingerprintScanner 
                  size={160} 
                  isScanning={isScanning}
                  isSuccess={isSuccess}
                />

                <Text className="text-text-muted text-center mt-8 px-4">
                  Your fingerprint never leaves this device.{'\n'}
                  Only a secure cryptographic key is generated.
                </Text>

                {error && (
                  <View className="mt-6 flex-row items-center bg-status-error/20 p-3 rounded-xl">
                    <Ionicons name="alert-circle" size={20} color="#ef4444" />
                    <Text className="text-status-error ml-2">{error}</Text>
                  </View>
                )}
              </View>
            )}

            {step === 'success' && (
              <View className="flex-1 items-center justify-center py-12">
                <View className="w-24 h-24 rounded-full bg-status-success/20 items-center justify-center mb-6">
                  <Ionicons name="checkmark-circle" size={60} color="#10b981" />
                </View>
                
                <Text className="text-2xl font-bold text-text-primary mb-2 text-center">
                  You're all set!
                </Text>
                <Text className="text-text-secondary text-center px-8">
                  Your account has been created with fingerprint authentication
                </Text>
              </View>
            )}
          </ScrollView>

          {/* Bottom Actions */}
          <View className="px-6 pb-8 pt-4">
            {step === 'info' && (
              <Button
                title="Continue"
                onPress={handleContinue}
                loading={isLoading}
              />
            )}
            
            {step === 'biometric' && (
              <Button
                title={isScanning ? 'Scanning...' : `Register with ${biometricType}`}
                onPress={handleRegister}
                loading={isScanning}
                icon={!isScanning && <Ionicons name="finger-print" size={20} color="white" />}
              />
            )}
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

import React, { useEffect, useRef } from 'react';
import { View, Text, Animated, Easing, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';

import { Button } from '../components/ui/Button';
import { FingerprintScanner } from '../components/FingerprintScanner';
import { useAuth } from '../context/authContext';
import { StatusBadge } from '../components/ui/StatusBadge';

export default function WelcomeScreen() {
  const { isAuthenticated, isLoading, isBiometricAvailable, biometricType } = useAuth();
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;
  const insets = useSafeAreaInsets();

  useEffect(() => {
    // Entry animation
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 1000,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 800,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  useEffect(() => {
    // Redirect authenticated users to dashboard
    if (!isLoading && isAuthenticated) {
      router.replace('/(main)/dashboard');
    }
  }, [isAuthenticated, isLoading]);

  const handleGetStarted = () => {
    router.push('/(auth)/register');
  };

  const handleLogin = () => {
    router.push('/(auth)/login');
  };

  return (
    <LinearGradient
      colors={['#0a0a0f', '#12121a', '#0a0a0f']}
      style={styles.container}
    >
      <View style={{ flex: 1, paddingHorizontal: 24, paddingTop: insets.top, paddingBottom: insets.bottom }}>
        {/* Header */}
        <View className="items-center mt-8">
          <StatusBadge 
            status={isBiometricAvailable ? 'success' : 'warning'} 
            text={isBiometricAvailable ? `${biometricType} Available` : 'Biometrics Unavailable'} 
          />
        </View>

        {/* Main Content */}
        <Animated.View 
          className="flex-1 items-center justify-center"
          style={{
            opacity: fadeAnim,
            transform: [{ translateY: slideAnim }],
          }}
        >
          {/* Fingerprint Icon */}
          <FingerprintScanner size={140} isScanning={false} />

          {/* Title */}
          <View className="mt-10 items-center">
            <Text className="text-4xl font-bold text-text-primary text-center">
              CAuth
            </Text>
            <Text className="text-lg text-text-secondary text-center mt-3 px-4">
              Cloud-Based Fingerprint Authentication
            </Text>
          </View>

          {/* Features */}
          <View className="mt-10 w-full max-w-xs">
            <FeatureItem 
              icon="finger-print" 
              text="No passwords to remember" 
            />
            <FeatureItem 
              icon="shield-checkmark" 
              text="Bank-level security" 
            />
            <FeatureItem 
              icon="cloud-done" 
              text="Access from any device" 
            />
          </View>
        </Animated.View>

        {/* Bottom Actions */}
        <Animated.View 
          className="pb-8 gap-4"
          style={{ opacity: fadeAnim }}
        >
          <Button
            title="Get Started"
            onPress={handleGetStarted}
            disabled={!isBiometricAvailable}
            icon={<Ionicons name="arrow-forward" size={20} color="white" />}
          />
          <Button
            title="I already have an account"
            variant="ghost"
            onPress={handleLogin}
          />
          
          {!isBiometricAvailable && (
            <Text className="text-status-warning text-center text-sm mt-2">
              Please enable fingerprint on your device to continue
            </Text>
          )}
        </Animated.View>
      </View>
    </LinearGradient>
  );
}

function FeatureItem({ icon, text }: { icon: keyof typeof Ionicons.glyphMap; text: string }) {
  return (
    <View className="flex-row items-center py-3">
      <View className="w-10 h-10 rounded-full bg-primary/20 items-center justify-center">
        <Ionicons name={icon} size={20} color="#818cf8" />
      </View>
      <Text className="text-text-secondary ml-4 flex-1">{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});


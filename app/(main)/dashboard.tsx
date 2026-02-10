import React, { useState, useEffect, useRef } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Animated, Easing, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';

import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { useAuth } from '../../context/authContext';
import { useBiometrics } from '../../hooks/useBiometrics';

export default function DashboardScreen() {
  const { user, logout, isLoading, biometricType } = useAuth();
  const { authenticate } = useBiometrics();
  const [showPaymentSuccess, setShowPaymentSuccess] = useState(false);
  const insets = useSafeAreaInsets();
  
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 500,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  const handleLogout = async () => {
    await logout();
    router.replace('/');
  };

  const handlePaymentDemo = async () => {
    const result = await authenticate({
      promptMessage: 'Authorize payment of ₹1,000',
      cancelLabel: 'Cancel',
    });

    if (result.success) {
      setShowPaymentSuccess(true);
      setTimeout(() => setShowPaymentSuccess(false), 3000);
    }
  };

  return (
    <LinearGradient
      colors={['#0a0a0f', '#12121a', '#0a0a0f']}
      style={styles.container}
    >
      <View style={{ flex: 1, paddingTop: insets.top, paddingBottom: insets.bottom }}>
        {/* Header */}
        <View className="flex-row items-center justify-between px-6 py-4">
          <View>
            <Text className="text-text-muted text-sm">Welcome back</Text>
            <Text className="text-text-primary text-xl font-bold">
              {user?.name || 'User'}
            </Text>
          </View>
          <TouchableOpacity 
            onPress={() => router.push('/(main)/settings')}
            className="w-10 h-10 rounded-full bg-surface items-center justify-center"
          >
            <Ionicons name="settings-outline" size={22} color="#f8fafc" />
          </TouchableOpacity>
        </View>

        <ScrollView 
          className="flex-1 px-6"
          showsVerticalScrollIndicator={false}
        >
          <Animated.View
            style={{
              opacity: fadeAnim,
              transform: [{ translateY: slideAnim }],
            }}
          >
            {/* Security Status */}
            <Card className="mb-6" variant="elevated">
              <View className="flex-row items-center justify-between">
                <View className="flex-row items-center">
                  <View className="w-12 h-12 rounded-full bg-status-success/20 items-center justify-center">
                    <Ionicons name="shield-checkmark" size={24} color="#10b981" />
                  </View>
                  <View className="ml-4">
                    <Text className="text-text-primary font-semibold">Account Secured</Text>
                    <Text className="text-text-muted text-sm">{biometricType} authentication active</Text>
                  </View>
                </View>
                <StatusBadge status="success" text="Active" size="sm" />
              </View>
            </Card>

            {/* Quick Actions */}
            <Text className="text-text-secondary text-sm font-medium mb-3">
              Quick Actions
            </Text>
            <View className="flex-row gap-3 mb-6">
              <TouchableOpacity 
                className="flex-1"
                onPress={handlePaymentDemo}
                activeOpacity={0.8}
              >
                <Card variant="default" className="items-center py-6">
                  <View className="w-12 h-12 rounded-full bg-primary/20 items-center justify-center mb-3">
                    <Ionicons name="card" size={24} color="#6366f1" />
                  </View>
                  <Text className="text-text-primary font-medium">Pay</Text>
                  <Text className="text-text-muted text-xs">Demo Payment</Text>
                </Card>
              </TouchableOpacity>
              
              <TouchableOpacity className="flex-1" activeOpacity={0.8}>
                <Card variant="default" className="items-center py-6">
                  <View className="w-12 h-12 rounded-full bg-accent-cyan/20 items-center justify-center mb-3">
                    <Ionicons name="scan" size={24} color="#22d3ee" />
                  </View>
                  <Text className="text-text-primary font-medium">Scan</Text>
                  <Text className="text-text-muted text-xs">QR Code</Text>
                </Card>
              </TouchableOpacity>
              
              <TouchableOpacity className="flex-1" activeOpacity={0.8}>
                <Card variant="default" className="items-center py-6">
                  <View className="w-12 h-12 rounded-full bg-accent-purple/20 items-center justify-center mb-3">
                    <Ionicons name="people" size={24} color="#a855f7" />
                  </View>
                  <Text className="text-text-primary font-medium">Send</Text>
                  <Text className="text-text-muted text-xs">To Contact</Text>
                </Card>
              </TouchableOpacity>
            </View>

            {/* Payment Success Toast */}
            {showPaymentSuccess && (
              <Card className="mb-6 border border-status-success" variant="default">
                <View className="flex-row items-center">
                  <Ionicons name="checkmark-circle" size={24} color="#10b981" />
                  <View className="ml-3">
                    <Text className="text-status-success font-semibold">Payment Authorized!</Text>
                    <Text className="text-text-muted text-sm">₹1,000 approved with fingerprint</Text>
                  </View>
                </View>
              </Card>
            )}

            {/* Recent Activity */}
            <Text className="text-text-secondary text-sm font-medium mb-3">
              Recent Activity
            </Text>
            <Card variant="default" className="mb-6">
              <ActivityItem 
                icon="log-in"
                iconColor="#10b981"
                title="Signed in"
                subtitle="Just now"
              />
              <View className="h-px bg-surface-border my-3" />
              <ActivityItem 
                icon="finger-print"
                iconColor="#6366f1"
                title="Fingerprint registered"
                subtitle={user?.registeredAt ? new Date(user.registeredAt).toLocaleDateString() : 'Recently'}
              />
              <View className="h-px bg-surface-border my-3" />
              <ActivityItem 
                icon="shield"
                iconColor="#22d3ee"
                title="Account created"
                subtitle={user?.registeredAt ? new Date(user.registeredAt).toLocaleDateString() : 'Recently'}
              />
            </Card>

            {/* Device Info */}
            <Text className="text-text-secondary text-sm font-medium mb-3">
              Security Info
            </Text>
            <Card variant="outlined" className="mb-6">
              <View className="flex-row items-center">
                <Ionicons name="information-circle" size={20} color="#818cf8" />
                <Text className="text-text-muted text-sm ml-2 flex-1">
                  Your fingerprint data is stored securely on this device only. 
                  The cloud server only stores a public key for verification.
                </Text>
              </View>
            </Card>
          </Animated.View>
        </ScrollView>

        {/* Bottom Action */}
        <View className="px-6 pb-6">
          <Button
            title="Sign Out"
            variant="secondary"
            onPress={handleLogout}
            loading={isLoading}
            icon={<Ionicons name="log-out-outline" size={20} color="#f8fafc" />}
          />
        </View>
      </View>
    </LinearGradient>
  );
}

function ActivityItem({ 
  icon, 
  iconColor, 
  title, 
  subtitle 
}: { 
  icon: keyof typeof Ionicons.glyphMap; 
  iconColor: string;
  title: string; 
  subtitle: string;
}) {
  return (
    <View className="flex-row items-center">
      <View 
        className="w-10 h-10 rounded-full items-center justify-center"
        style={{ backgroundColor: `${iconColor}20` }}
      >
        <Ionicons name={icon} size={18} color={iconColor} />
      </View>
      <View className="ml-3 flex-1">
        <Text className="text-text-primary font-medium">{title}</Text>
        <Text className="text-text-muted text-sm">{subtitle}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});

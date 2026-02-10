import React from 'react';
import { View, Text, ScrollView, TouchableOpacity, Alert, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';

import { Card } from '../../components/ui/Card';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { useAuth } from '../../context/authContext';

export default function SettingsScreen() {
  const { user, logout, biometricType } = useAuth();
  const insets = useSafeAreaInsets();

  const handleLogout = async () => {
    Alert.alert(
      'Sign Out',
      'Are you sure you want to sign out? You will need to authenticate again to access your account.',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Sign Out', 
          style: 'destructive',
          onPress: async () => {
            await logout();
            router.replace('/');
          }
        },
      ]
    );
  };

  const handleReenroll = () => {
    Alert.alert(
      'Re-enroll Fingerprint',
      'This feature would allow you to update your biometric registration. In production, this would trigger a re-enrollment flow.',
      [{ text: 'OK' }]
    );
  };

  return (
    <LinearGradient
      colors={['#0a0a0f', '#12121a', '#0a0a0f']}
      style={styles.container}
    >
      <View style={{ flex: 1, paddingTop: insets.top, paddingBottom: insets.bottom }}>
        {/* Header */}
        <View className="flex-row items-center px-6 py-4">
          <TouchableOpacity onPress={() => router.back()} className="p-2 -ml-2">
            <Ionicons name="arrow-back" size={24} color="#f8fafc" />
          </TouchableOpacity>
          <Text className="text-text-primary text-lg font-semibold ml-4">
            Settings
          </Text>
        </View>

        <ScrollView 
          className="flex-1 px-6"
          showsVerticalScrollIndicator={false}
        >
          {/* Profile Section */}
          <Card className="mb-6" variant="elevated">
            <View className="flex-row items-center">
              <View className="w-16 h-16 rounded-full bg-primary items-center justify-center">
                <Text className="text-white text-2xl font-bold">
                  {user?.name?.charAt(0).toUpperCase() || 'U'}
                </Text>
              </View>
              <View className="ml-4 flex-1">
                <Text className="text-text-primary text-lg font-semibold">
                  {user?.name || 'User'}
                </Text>
                <Text className="text-text-muted">
                  {user?.email || 'No email'}
                </Text>
              </View>
              <StatusBadge status="success" text="Verified" size="sm" />
            </View>
          </Card>

          {/* Security Section */}
          <Text className="text-text-secondary text-sm font-medium mb-3 uppercase tracking-wide">
            Security
          </Text>
          <Card variant="default" className="mb-6">
            <SettingsItem
              icon="finger-print"
              iconColor="#6366f1"
              title="Biometric Authentication"
              subtitle={`${biometricType} enabled`}
              rightElement={<StatusBadge status="success" text="Active" size="sm" />}
            />
            <View className="h-px bg-surface-border my-3" />
            <SettingsItem
              icon="refresh"
              iconColor="#22d3ee"
              title="Re-enroll Fingerprint"
              subtitle="Update your biometric data"
              onPress={handleReenroll}
            />
            <View className="h-px bg-surface-border my-3" />
            <SettingsItem
              icon="key"
              iconColor="#a855f7"
              title="Device Key"
              subtitle={`Created: ${user?.registeredAt ? new Date(user.registeredAt).toLocaleDateString() : 'Unknown'}`}
            />
          </Card>

          {/* Devices Section */}
          <Text className="text-text-secondary text-sm font-medium mb-3 uppercase tracking-wide">
            Devices
          </Text>
          <Card variant="default" className="mb-6">
            <View className="flex-row items-center">
              <View className="w-10 h-10 rounded-full bg-status-success/20 items-center justify-center">
                <Ionicons name="phone-portrait" size={18} color="#10b981" />
              </View>
              <View className="ml-3 flex-1">
                <Text className="text-text-primary font-medium">This Device</Text>
                <Text className="text-text-muted text-sm">Currently active</Text>
              </View>
              <StatusBadge status="success" text="Current" size="sm" />
            </View>
          </Card>

          {/* Info Section */}
          <Text className="text-text-secondary text-sm font-medium mb-3 uppercase tracking-wide">
            About
          </Text>
          <Card variant="outlined" className="mb-6">
            <SettingsItem
              icon="shield-checkmark"
              iconColor="#10b981"
              title="Security Model"
              subtitle="FIDO2/WebAuthn compliant"
            />
            <View className="h-px bg-surface-border my-3" />
            <SettingsItem
              icon="lock-closed"
              iconColor="#f59e0b"
              title="Encryption"
              subtitle="AES-256 encrypted storage"
            />
            <View className="h-px bg-surface-border my-3" />
            <SettingsItem
              icon="cloud-done"
              iconColor="#22d3ee"
              title="Cloud Sync"
              subtitle="Public key only - no biometrics"
            />
          </Card>

          {/* Danger Zone */}
          <Text className="text-status-error text-sm font-medium mb-3 uppercase tracking-wide">
            Danger Zone
          </Text>
          <Card variant="default" className="mb-8 border border-status-error/30">
            <TouchableOpacity 
              className="flex-row items-center"
              onPress={handleLogout}
              activeOpacity={0.7}
            >
              <View className="w-10 h-10 rounded-full bg-status-error/20 items-center justify-center">
                <Ionicons name="log-out" size={18} color="#ef4444" />
              </View>
              <View className="ml-3 flex-1">
                <Text className="text-status-error font-medium">Sign Out</Text>
                <Text className="text-text-muted text-sm">Remove account from this device</Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color="#64748b" />
            </TouchableOpacity>
          </Card>
        </ScrollView>
      </View>
    </LinearGradient>
  );
}

function SettingsItem({ 
  icon, 
  iconColor, 
  title, 
  subtitle,
  rightElement,
  onPress,
}: { 
  icon: keyof typeof Ionicons.glyphMap; 
  iconColor: string;
  title: string; 
  subtitle: string;
  rightElement?: React.ReactNode;
  onPress?: () => void;
}) {
  const Wrapper = onPress ? TouchableOpacity : View;
  
  return (
    <Wrapper 
      className="flex-row items-center"
      onPress={onPress}
      activeOpacity={0.7}
    >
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
      {rightElement || (onPress && (
        <Ionicons name="chevron-forward" size={20} color="#64748b" />
      ))}
    </Wrapper>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});

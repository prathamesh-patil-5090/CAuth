import React from 'react';
import { View, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface StatusBadgeProps {
  status: 'success' | 'error' | 'warning' | 'info' | 'pending';
  text: string;
  size?: 'sm' | 'md';
}

export function StatusBadge({ status, text, size = 'md' }: StatusBadgeProps) {
  const statusConfig = {
    success: {
      bg: 'bg-status-success/20',
      text: 'text-status-success',
      icon: 'checkmark-circle' as const,
      iconColor: '#10b981',
    },
    error: {
      bg: 'bg-status-error/20',
      text: 'text-status-error',
      icon: 'close-circle' as const,
      iconColor: '#ef4444',
    },
    warning: {
      bg: 'bg-status-warning/20',
      text: 'text-status-warning',
      icon: 'warning' as const,
      iconColor: '#f59e0b',
    },
    info: {
      bg: 'bg-primary/20',
      text: 'text-primary-light',
      icon: 'information-circle' as const,
      iconColor: '#818cf8',
    },
    pending: {
      bg: 'bg-text-muted/20',
      text: 'text-text-secondary',
      icon: 'time' as const,
      iconColor: '#94a3b8',
    },
  };

  const config = statusConfig[status];
  const sizeStyles = size === 'sm' ? 'px-2 py-1' : 'px-3 py-2';
  const iconSize = size === 'sm' ? 14 : 16;
  const textSize = size === 'sm' ? 'text-xs' : 'text-sm';

  return (
    <View className={`flex-row items-center rounded-full ${config.bg} ${sizeStyles}`}>
      <Ionicons name={config.icon} size={iconSize} color={config.iconColor} />
      <Text className={`${config.text} ${textSize} ml-1 font-medium`}>{text}</Text>
    </View>
  );
}

import React from 'react';
import { 
  TouchableOpacity, 
  Text, 
  ActivityIndicator,
  TouchableOpacityProps,
  View,
} from 'react-native';

interface ButtonProps extends TouchableOpacityProps {
  title: string;
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
  icon?: React.ReactNode;
  fullWidth?: boolean;
}

export function Button({
  title,
  variant = 'primary',
  size = 'md',
  loading = false,
  icon,
  fullWidth = true,
  disabled,
  ...props
}: ButtonProps) {
  const baseStyles = 'flex-row items-center justify-center rounded-2xl';
  
  const variantStyles = {
    primary: 'bg-primary',
    secondary: 'bg-surface-light border border-surface-border',
    ghost: 'bg-transparent',
    danger: 'bg-status-error',
  };

  const sizeStyles = {
    sm: 'px-4 py-2',
    md: 'px-6 py-4',
    lg: 'px-8 py-5',
  };

  const textSizeStyles = {
    sm: 'text-sm',
    md: 'text-base',
    lg: 'text-lg',
  };

  const textColorStyles = {
    primary: 'text-white',
    secondary: 'text-text-primary',
    ghost: 'text-primary',
    danger: 'text-white',
  };

  const disabledStyles = disabled || loading ? 'opacity-50' : '';
  const widthStyles = fullWidth ? 'w-full' : '';

  return (
    <TouchableOpacity
      className={`${baseStyles} ${variantStyles[variant]} ${sizeStyles[size]} ${disabledStyles} ${widthStyles}`}
      disabled={disabled || loading}
      activeOpacity={0.8}
      {...props}
    >
      {loading ? (
        <ActivityIndicator 
          color={variant === 'secondary' || variant === 'ghost' ? '#6366f1' : '#ffffff'} 
          size="small" 
        />
      ) : (
        <View className="flex-row items-center gap-2">
          {icon}
          <Text className={`font-semibold ${textSizeStyles[size]} ${textColorStyles[variant]}`}>
            {title}
          </Text>
        </View>
      )}
    </TouchableOpacity>
  );
}

import React, { useEffect, useRef } from 'react';
import { View, Animated, Easing } from 'react-native';
import Svg, { Path, Circle, G, Defs, LinearGradient, Stop } from 'react-native-svg';

interface FingerprintScannerProps {
  size?: number;
  isScanning?: boolean;
  isSuccess?: boolean;
  isError?: boolean;
}

export function FingerprintScanner({
  size = 120,
  isScanning = false,
  isSuccess = false,
  isError = false,
}: FingerprintScannerProps) {
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const rotateAnim = useRef(new Animated.Value(0)).current;
  const glowAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (isScanning) {
      // Pulse animation
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 1.1,
            duration: 800,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
          Animated.timing(pulseAnim, {
            toValue: 1,
            duration: 800,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
        ])
      ).start();

      // Glow animation
      Animated.loop(
        Animated.sequence([
          Animated.timing(glowAnim, {
            toValue: 1,
            duration: 1000,
            useNativeDriver: true,
          }),
          Animated.timing(glowAnim, {
            toValue: 0,
            duration: 1000,
            useNativeDriver: true,
          }),
        ])
      ).start();
    } else {
      pulseAnim.setValue(1);
      glowAnim.setValue(0);
    }
  }, [isScanning]);

  useEffect(() => {
    if (isSuccess) {
      Animated.spring(pulseAnim, {
        toValue: 1.2,
        friction: 3,
        useNativeDriver: true,
      }).start(() => {
        Animated.spring(pulseAnim, {
          toValue: 1,
          friction: 3,
          useNativeDriver: true,
        }).start();
      });
    }
  }, [isSuccess]);

  const getColor = () => {
    if (isSuccess) return '#10b981';
    if (isError) return '#ef4444';
    return '#6366f1';
  };

  const color = getColor();

  return (
    <Animated.View
      style={{
        transform: [{ scale: pulseAnim }],
      }}
    >
      <View 
        className="items-center justify-center rounded-full"
        style={{
          width: size + 40,
          height: size + 40,
          backgroundColor: `${color}15`,
        }}
      >
        <View 
          className="items-center justify-center rounded-full"
          style={{
            width: size + 20,
            height: size + 20,
            backgroundColor: `${color}25`,
          }}
        >
          <View
            className="items-center justify-center rounded-full"
            style={{
              width: size,
              height: size,
              backgroundColor: `${color}35`,
            }}
          >
            <Svg width={size * 0.6} height={size * 0.6} viewBox="0 0 24 24" fill="none">
              <Path
                d="M12 1C6.477 1 2 5.477 2 11c0 2.1.7 4.1 1.9 5.7L12 23l8.1-6.3A10.9 10.9 0 0 0 22 11c0-5.523-4.477-10-10-10z"
                stroke={color}
                strokeWidth={0.5}
                fill="none"
              />
              <Path
                d="M12 3c-4.418 0-8 3.582-8 8 0 1.7.5 3.3 1.5 4.6"
                stroke={color}
                strokeWidth={1.5}
                strokeLinecap="round"
                fill="none"
              />
              <Path
                d="M18.5 15.6A7.93 7.93 0 0 0 20 11c0-4.418-3.582-8-8-8"
                stroke={color}
                strokeWidth={1.5}
                strokeLinecap="round"
                fill="none"
              />
              <Path
                d="M12 5c-3.314 0-6 2.686-6 6 0 1.2.4 2.3 1 3.2"
                stroke={color}
                strokeWidth={1.5}
                strokeLinecap="round"
                fill="none"
              />
              <Path
                d="M17 14.2c.6-.9 1-2 1-3.2 0-3.314-2.686-6-6-6"
                stroke={color}
                strokeWidth={1.5}
                strokeLinecap="round"
                fill="none"
              />
              <Path
                d="M12 7c-2.21 0-4 1.79-4 4 0 .8.2 1.5.6 2.1"
                stroke={color}
                strokeWidth={1.5}
                strokeLinecap="round"
                fill="none"
              />
              <Path
                d="M15.4 13.1c.4-.6.6-1.3.6-2.1 0-2.21-1.79-4-4-4"
                stroke={color}
                strokeWidth={1.5}
                strokeLinecap="round"
                fill="none"
              />
              <Path
                d="M12 9c-1.1 0-2 .9-2 2s.9 2 2 2"
                stroke={color}
                strokeWidth={1.5}
                strokeLinecap="round"
                fill="none"
              />
              <Path
                d="M14 11c0-1.1-.9-2-2-2"
                stroke={color}
                strokeWidth={1.5}
                strokeLinecap="round"
                fill="none"
              />
              <Circle cx="12" cy="11" r="1" fill={color} />
            </Svg>
          </View>
        </View>
      </View>
    </Animated.View>
  );
}

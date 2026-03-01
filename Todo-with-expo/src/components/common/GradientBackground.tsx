import React from 'react';
import {StyleSheet, ViewStyle} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import {COLORS} from '../../constants/theme';

interface GradientBackgroundProps {
  children: React.ReactNode;
  style?: ViewStyle;
  // You can customize gradient colors per screen
  colors?: string[];
}

export default function GradientBackground({
  children,
  style,
  colors,
}: GradientBackgroundProps) {
  return (
    <LinearGradient
      colors={colors || [COLORS.background, COLORS.gradientEnd, COLORS.background]}
      start={{x: 0, y: 0}} // Top-left
      end={{x: 1, y: 1}} // Bottom-right (diagonal gradient)
      style={[styles.gradient, style]}>
      {children}
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  gradient: {
    flex: 1,
  },
});

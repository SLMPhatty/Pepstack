import React from 'react';
import { TouchableOpacity, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import { fonts } from '../theme';

interface Props {
  title: string;
  onPress: () => void;
  disabled?: boolean;
  loading?: boolean;
  variant?: 'filled' | 'outlined';
}

export function GoldButton({ title, onPress, disabled, loading, variant = 'filled' }: Props) {
  const handlePress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onPress();
  };

  if (variant === 'outlined') {
    return (
      <TouchableOpacity
        style={[styles.outlined, disabled && styles.disabledOutlined]}
        onPress={handlePress}
        disabled={disabled || loading}
        activeOpacity={0.7}
      >
        {loading ? (
          <ActivityIndicator color="#D4A854" />
        ) : (
          <Text style={[styles.outlinedText, disabled && styles.disabledText]}>{title}</Text>
        )}
      </TouchableOpacity>
    );
  }

  return (
    <TouchableOpacity
      onPress={handlePress}
      disabled={disabled || loading}
      activeOpacity={0.85}
      style={disabled ? styles.disabledWrapper : undefined}
    >
      <LinearGradient
        colors={disabled ? ['#555', '#444'] : ['#D4A854', '#C9963B']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.gradient}
      >
        {loading ? (
          <ActivityIndicator color="#0A0A0A" />
        ) : (
          <Text style={[styles.text, disabled && styles.disabledFilledText]}>{title}</Text>
        )}
      </LinearGradient>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  gradient: {
    borderRadius: 28,
    paddingVertical: 16,
    paddingHorizontal: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: {
    fontFamily: fonts.sans,
    fontWeight: '600',
    fontSize: 16,
    color: '#0A0A0A',
    letterSpacing: 0.3,
  },
  disabledWrapper: {
    opacity: 0.5,
  },
  disabledFilledText: {
    color: '#333',
  },
  outlined: {
    borderRadius: 28,
    paddingVertical: 16,
    paddingHorizontal: 32,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: '#D4A854',
  },
  outlinedText: {
    fontFamily: fonts.sans,
    fontWeight: '600',
    fontSize: 16,
    color: '#D4A854',
    letterSpacing: 0.3,
  },
  disabledOutlined: {
    borderColor: '#555',
    opacity: 0.5,
  },
  disabledText: {
    color: '#555',
  },
});

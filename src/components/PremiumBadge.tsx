import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Lock } from 'lucide-react-native';
import { colors, fonts } from '../theme';

interface Props {
  variant?: 'badge' | 'lock';
}

export function PremiumBadge({ variant = 'badge' }: Props) {
  if (variant === 'lock') {
    return (
      <View style={styles.lockContainer} accessibilityLabel="Premium feature" accessibilityRole="image">
        <Lock size={14} color={colors.accent} />
      </View>
    );
  }

  return (
    <View style={styles.badge} accessibilityLabel="Pro member" accessibilityRole="text">
      <Text style={styles.badgeText}>PRO</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    backgroundColor: colors.accent,
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  badgeText: {
    fontFamily: fonts.sans,
    fontWeight: '700',
    fontSize: 10,
    color: '#0A0A0A',
    letterSpacing: 1,
  },
  lockContainer: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: colors.accentSurface,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

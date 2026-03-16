import React from 'react';
import { TouchableOpacity, View, Text, StyleSheet } from 'react-native';
import { ChevronRight } from 'lucide-react-native';
import { Peptide } from '../types';
import { GoalChip } from './GoalChip';
import { colors, fonts } from '../theme';

interface Props {
  peptide: Peptide;
  onPress: () => void;
  reason?: string;
  compact?: boolean;
}

export function PeptideCard({ peptide, onPress, reason, compact }: Props) {
  return (
    <TouchableOpacity
      style={[styles.card, compact && styles.cardCompact]}
      onPress={onPress}
      activeOpacity={0.7}
      accessibilityRole="button"
      accessibilityLabel={`${peptide.name}. ${peptide.shortDescription}`}
      accessibilityHint="View peptide details"
    >
      <View style={styles.content}>
        <View style={styles.header}>
          <Text style={[styles.name, compact && styles.nameCompact]} numberOfLines={1}>
            {peptide.name}
          </Text>
          <ChevronRight size={compact ? 18 : 20} color={colors.textTertiary} />
        </View>
        {reason && (
          <Text style={styles.reason}>{reason}</Text>
        )}
        <Text style={styles.description} numberOfLines={compact ? 1 : 2}>
          {peptide.shortDescription}
        </Text>
        {!compact && (
          <View style={styles.chips}>
            {peptide.goals.slice(0, 3).map((g) => (
              <GoalChip key={g} goalId={g} />
            ))}
            {peptide.goals.length > 3 && (
              <Text style={styles.moreChips}>+{peptide.goals.length - 3}</Text>
            )}
          </View>
        )}
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.bgCard,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 20,
    marginBottom: 12,
  },
  cardCompact: {
    padding: 16,
    marginBottom: 8,
  },
  content: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  name: {
    fontFamily: fonts.serif,
    fontSize: 20,
    color: colors.accent,
  },
  nameCompact: {
    fontSize: 18,
  },
  reason: {
    fontFamily: fonts.sans,
    fontSize: 12,
    fontStyle: 'italic',
    color: colors.accentLight,
    marginBottom: 6,
  },
  description: {
    fontFamily: fonts.sans,
    fontSize: 14,
    color: colors.textSecondary,
    lineHeight: 20,
    marginBottom: 12,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    alignItems: 'center',
  },
  moreChips: {
    fontFamily: fonts.sans,
    fontSize: 11,
    color: colors.textTertiary,
  },
});

import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { goals as allGoals } from '../data/goals';
import { GoalId } from '../types';
import { fonts } from '../theme';

interface Props {
  goalId: GoalId;
  size?: 'small' | 'medium';
}

export function GoalChip({ goalId, size = 'small' }: Props) {
  const goal = allGoals.find((g) => g.id === goalId);
  if (!goal) return null;

  const isSmall = size === 'small';

  return (
    <View
      style={[
        styles.chip,
        { backgroundColor: goal.color + '18' },
        isSmall ? styles.chipSmall : styles.chipMedium,
      ]}
      accessibilityLabel={`${goal.label} goal`}
      accessibilityRole="text"
    >
      <Text
        style={[
          styles.label,
          { color: goal.color },
          isSmall ? styles.labelSmall : styles.labelMedium,
        ]}
      >
        {goal.label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  chip: {
    borderRadius: 12,
    alignSelf: 'flex-start',
  },
  chipSmall: {
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  chipMedium: {
    paddingHorizontal: 12,
    paddingVertical: 5,
  },
  label: {
    fontFamily: fonts.sans,
    fontWeight: '500',
  },
  labelSmall: {
    fontSize: 11,
  },
  labelMedium: {
    fontSize: 13,
  },
});

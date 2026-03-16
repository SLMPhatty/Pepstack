import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Dimensions,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import * as Haptics from 'expo-haptics';
import {
  ArrowLeft,
  Dumbbell,
  Moon,
  Flame,
  Zap,
  Sun,
  Atom,
  Shield,
  Heart,
  Cross,
  Brain,
  Hourglass,
  HeartPulse,
  Wind,
  Sparkles,
  Droplets,
} from 'lucide-react-native';

import { GradientBackground } from '../../components/GradientBackground';
import { GoldButton } from '../../components/GoldButton';
import { AnimatedCard } from '../../components/AnimatedCard';
import { colors, fonts, spacing } from '../../theme';
import { goals } from '../../data/goals';
import { setSelectedGoals } from '../../utils/storage';
import { GoalId } from '../../types';

type QuizStackParamList = {
  GoalSelection: undefined;
  Results: { selectedGoals: GoalId[]; experienceLevel: string };
  PeptideDetail: { peptideId: string };
  Paywall: undefined;
};

type Props = NativeStackScreenProps<QuizStackParamList, 'GoalSelection'>;

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const CARD_GAP = 12;
const HORIZONTAL_PADDING = spacing.lg ?? 24;
const CARD_WIDTH = (SCREEN_WIDTH - HORIZONTAL_PADDING * 2 - CARD_GAP) / 2;

const iconMap: Record<string, React.ComponentType<{ size?: number; color?: string }>> = {
  Dumbbell,
  Moon,
  Flame,
  Zap,
  Sun,
  Atom,
  Shield,
  Heart,
  Cross,
  Brain,
  Hourglass,
  HeartPulse,
  Wind,
  Sparkles,
  Droplets,
};

export function GoalSelectionScreen({ navigation }: Props) {
  const canGoBack = navigation.canGoBack();
  const [selected, setSelected] = useState<GoalId[]>([]);

  const toggleGoal = useCallback(
    (goalId: GoalId) => {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      setSelected((prev) => {
        if (prev.includes(goalId)) {
          return prev.filter((id) => id !== goalId);
        }
        if (prev.length >= 5) {
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
          Alert.alert('Maximum Reached', 'You can select up to 5 goals. Remove one to add another.');
          return prev;
        }
        return [...prev, goalId];
      });
    },
    [],
  );

  const handleContinue = useCallback(async () => {
    await setSelectedGoals(selected);
    navigation.navigate('Results', { selectedGoals: selected, experienceLevel: 'advanced' as const });
  }, [selected, navigation]);

  const isSelected = (goalId: GoalId) => selected.includes(goalId);

  return (
    <GradientBackground>
      <SafeAreaView style={styles.container} edges={['top']}>
        <View style={styles.header}>
          {canGoBack && (
            <TouchableOpacity
              style={styles.backBtn}
              onPress={() => navigation.goBack()}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              <ArrowLeft size={22} color={colors.text} />
            </TouchableOpacity>
          )}
          <Text style={styles.title}>What are your goals?</Text>
          <Text style={styles.subtitle}>
            Select 2–5 goals in priority order{' '}
            <Text style={styles.count}>({selected.length} selected)</Text>
          </Text>
        </View>

        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.grid}>
            {goals.map((goal, index) => {
              const Icon = iconMap[goal.icon];
              const active = isSelected(goal.id);

              return (
                <AnimatedCard key={goal.id} index={index}>
                  <TouchableOpacity
                    style={[
                      styles.card,
                      active && styles.cardSelected,
                      active && { backgroundColor: 'rgba(212, 168, 84, 0.08)' },
                    ]}
                    onPress={() => toggleGoal(goal.id)}
                    activeOpacity={0.7}
                  >
                    {/* Faint goal-color tint overlay */}
                    <View
                      style={[
                        StyleSheet.absoluteFill,
                        {
                          backgroundColor: goal.color + '10',
                          borderRadius: 16,
                        },
                      ]}
                    />

                    {/* Priority number badge */}
                    {active && (
                      <View style={styles.checkBadge}>
                        <Text style={styles.priorityNumber}>
                          {selected.indexOf(goal.id) + 1}
                        </Text>
                      </View>
                    )}

                    {Icon && <Icon size={24} color={active ? colors.accent : goal.color} />}
                    <Text
                      style={[styles.cardLabel, active && styles.cardLabelSelected]}
                      numberOfLines={2}
                    >
                      {goal.label}
                    </Text>
                  </TouchableOpacity>
                </AnimatedCard>
              );
            })}
          </View>
        </ScrollView>

        <View style={styles.footer}>
          <GoldButton
            title="Continue"
            onPress={handleContinue}
            disabled={selected.length < 2}
          />
        </View>
      </SafeAreaView>
    </GradientBackground>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  backBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.bgCard,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  header: {
    paddingHorizontal: HORIZONTAL_PADDING,
    paddingTop: spacing.lg ?? 24,
    paddingBottom: spacing.md ?? 16,
  },
  title: {
    fontFamily: fonts.serif,
    fontSize: 28,
    color: colors.text,
    marginBottom: 8,
  },
  subtitle: {
    fontFamily: fonts.sans,
    fontSize: 15,
    color: colors.text,
  },
  count: {
    color: colors.textSecondary,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: HORIZONTAL_PADDING,
    paddingBottom: 24,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: CARD_GAP,
  },
  card: {
    width: CARD_WIDTH,
    height: 120,
    backgroundColor: colors.bgCard,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    overflow: 'hidden',
  },
  cardSelected: {
    borderColor: colors.accent,
  },
  checkBadge: {
    position: 'absolute',
    top: 10,
    right: 10,
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  priorityNumber: {
    fontFamily: fonts.sans,
    fontWeight: '700',
    fontSize: 11,
    color: '#0A0A0A',
  },
  cardLabel: {
    fontFamily: fonts.sans,
    fontSize: 13,
    color: colors.text,
    marginTop: 12,
    textAlign: 'center',
  },
  cardLabelSelected: {
    color: colors.accent,
  },
  footer: {
    paddingHorizontal: HORIZONTAL_PADDING,
    paddingTop: 12,
    paddingBottom: spacing.lg ?? 24,
  },
});

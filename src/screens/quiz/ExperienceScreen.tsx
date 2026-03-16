import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import * as Haptics from 'expo-haptics';
import { ArrowLeft, Sparkles, Zap, Atom } from 'lucide-react-native';

import { GradientBackground } from '../../components/GradientBackground';
import { GoldButton } from '../../components/GoldButton';
import { AnimatedCard } from '../../components/AnimatedCard';
import { colors, fonts, spacing } from '../../theme';
import { setExperienceLevel } from '../../utils/storage';
import { GoalId, ExperienceLevel } from '../../types';

type QuizStackParamList = {
  GoalSelection: undefined;
  Experience: { selectedGoals: GoalId[] };
  Results: { selectedGoals: GoalId[]; experienceLevel: ExperienceLevel };
  PeptideDetail: { peptideId: string };
  Paywall: undefined;
};

type Props = NativeStackScreenProps<QuizStackParamList, 'Experience'>;

interface LevelOption {
  level: ExperienceLevel;
  title: string;
  subtitle: string;
  description: string;
  icon: React.ComponentType<{ size?: number; color?: string }>;
}

const levels: LevelOption[] = [
  {
    level: 'beginner',
    title: 'Beginner',
    subtitle: 'New to Peptides',
    description: 'Get safe, well-researched starter protocols',
    icon: Sparkles,
  },
  {
    level: 'intermediate',
    title: 'Intermediate',
    subtitle: 'Some Experience',
    description: 'Access intermediate compounds and stacking',
    icon: Zap,
  },
  {
    level: 'advanced',
    title: 'Advanced',
    subtitle: 'Experienced Researcher',
    description: 'Full access to advanced protocols',
    icon: Atom,
  },
];

export function ExperienceScreen({ navigation, route }: Props) {
  const { selectedGoals } = route.params;
  const [selected, setSelected] = useState<ExperienceLevel | null>(null);

  const handleSelect = useCallback((level: ExperienceLevel) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setSelected(level);
  }, []);

  const handleContinue = useCallback(async () => {
    if (!selected) return;
    await setExperienceLevel(selected);
    navigation.navigate('Results', { selectedGoals, experienceLevel: selected });
  }, [selected, selectedGoals, navigation]);

  return (
    <GradientBackground>
      <SafeAreaView style={styles.container} edges={['top']}>
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backBtn}
            onPress={() => navigation.goBack()}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <ArrowLeft size={22} color={colors.text} />
          </TouchableOpacity>
          <Text style={styles.title}>Your experience level</Text>
          <Text style={styles.subtitle}>
            This helps us tailor recommendations to you
          </Text>
        </View>

        <View style={styles.options}>
          {levels.map((item, index) => {
            const active = selected === item.level;
            const Icon = item.icon;

            return (
              <AnimatedCard key={item.level} index={index}>
                <TouchableOpacity
                  style={[styles.card, active && styles.cardSelected]}
                  onPress={() => handleSelect(item.level)}
                  activeOpacity={0.7}
                >
                  <View style={styles.cardRow}>
                    <View style={styles.iconContainer}>
                      <Icon
                        size={24}
                        color={active ? colors.accent : colors.textSecondary}
                      />
                    </View>
                    <View style={styles.cardText}>
                      <Text style={[styles.cardTitle, active && styles.cardTitleActive]}>
                        {item.title}
                      </Text>
                      <Text style={styles.cardSubtitle}>{item.subtitle}</Text>
                      <Text style={styles.cardDescription}>{item.description}</Text>
                    </View>
                  </View>
                </TouchableOpacity>
              </AnimatedCard>
            );
          })}
        </View>

        <View style={styles.footer}>
          <GoldButton
            title="See My Stack"
            onPress={handleContinue}
            disabled={!selected}
          />
        </View>
      </SafeAreaView>
    </GradientBackground>
  );
}

const HORIZONTAL_PADDING = spacing.lg ?? 24;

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
    color: colors.textSecondary,
    lineHeight: 22,
  },
  options: {
    flex: 1,
    paddingHorizontal: HORIZONTAL_PADDING,
    paddingTop: 8,
    gap: 14,
  },
  card: {
    backgroundColor: colors.bgCard,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 20,
  },
  cardSelected: {
    borderColor: colors.accentBorder,
    backgroundColor: colors.accentSurface,
  },
  cardRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  iconContainer: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: colors.bgElevated,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  cardText: {
    flex: 1,
  },
  cardTitle: {
    fontFamily: fonts.serif,
    fontSize: 20,
    color: colors.text,
    marginBottom: 2,
  },
  cardTitleActive: {
    color: colors.accent,
  },
  cardSubtitle: {
    fontFamily: fonts.sans,
    fontSize: 14,
    color: colors.textSecondary,
    marginBottom: 6,
  },
  cardDescription: {
    fontFamily: fonts.sans,
    fontSize: 13,
    color: colors.textTertiary,
    lineHeight: 18,
  },
  footer: {
    paddingHorizontal: HORIZONTAL_PADDING,
    paddingTop: 12,
    paddingBottom: spacing.lg ?? 24,
  },
});

import React, { useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Lock, Check } from 'lucide-react-native';

import { GradientBackground } from '../../components/GradientBackground';
import { GoldButton } from '../../components/GoldButton';
import { PeptideCard } from '../../components/PeptideCard';
import { AnimatedCard } from '../../components/AnimatedCard';
import { GoalChip } from '../../components/GoalChip';
import { colors, fonts, spacing } from '../../theme';
import { getRecommendedPeptides, type Recommendation } from '../../data/recommendations';
import { GoalId, ExperienceLevel } from '../../types';

type QuizStackParamList = {
  GoalSelection: undefined;
  Experience: { selectedGoals: GoalId[] };
  Results: { selectedGoals: GoalId[]; experienceLevel: ExperienceLevel };
  PeptideDetail: { peptideId: string };
  Paywall: undefined;
};

type Props = NativeStackScreenProps<any, 'Results'>;

const UPSELL_FEATURES = [
  'Dosing & cycling details',
  'Stacking recommendations',
  'Side effects & timing',
];

export function ResultsScreen({ navigation, route }: Props) {
  const { selectedGoals, experienceLevel } = route.params as { selectedGoals: GoalId[]; experienceLevel: ExperienceLevel };

  const recommendations = useMemo(
    () => getRecommendedPeptides(selectedGoals, experienceLevel),
    [selectedGoals, experienceLevel],
  );

  return (
    <GradientBackground>
      <SafeAreaView style={styles.container} edges={['top']}>
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.title}>Your Personalized Stack</Text>
            <View style={styles.goalsRow}>
              {selectedGoals.map((goalId: GoalId) => (
                <GoalChip key={goalId} goalId={goalId} size="small" />
              ))}
            </View>
            <Text style={styles.subtitle}>
              {recommendations.length} peptide{recommendations.length !== 1 ? 's' : ''} curated
              for your {experienceLevel} profile
            </Text>
          </View>

          {/* Peptide cards */}
          <View style={styles.cards}>
            {recommendations.map((rec, index) => (
              <AnimatedCard key={rec.peptide.id} index={index}>
                <PeptideCard
                  peptide={rec.peptide}
                  reason={rec.reason}
                  onPress={() =>
                    navigation.navigate('PeptideDetail', { peptideId: rec.peptide.id })
                  }
                />
              </AnimatedCard>
            ))}
          </View>

          {/* Upsell card */}
          <AnimatedCard index={recommendations.length}>
            <View style={styles.upsellCard}>
              <View style={styles.upsellIconRow}>
                <Lock size={20} color={colors.accent} />
                <Text style={styles.upsellTitle}>Unlock Full Protocols</Text>
              </View>
              <Text style={styles.upsellDescription}>
                Get complete dosing guides, cycling schedules, and expert insights
                for every peptide in your stack.
              </Text>
              <View style={styles.upsellFeatures}>
                {UPSELL_FEATURES.map((feature) => (
                  <View key={feature} style={styles.featureRow}>
                    <View style={styles.featureCheck}>
                      <Check size={12} color={colors.bg} />
                    </View>
                    <Text style={styles.featureText}>{feature}</Text>
                  </View>
                ))}
              </View>
              <View style={styles.upsellButton}>
                <GoldButton
                  title="Unlock Now"
                  onPress={() => navigation.navigate('Paywall', { context: 'results' })}
                />
              </View>
            </View>
          </AnimatedCard>

          {/* Free access link */}
          <AnimatedCard index={recommendations.length + 1}>
            <TouchableOpacity
              style={styles.freeAccessButton}
              onPress={() => navigation.navigate('Home')}
              activeOpacity={0.6}
            >
              <Text style={styles.freeAccessText}>
                Continue with free access
              </Text>
            </TouchableOpacity>
          </AnimatedCard>
        </ScrollView>
      </SafeAreaView>
    </GradientBackground>
  );
}

const HORIZONTAL_PADDING = spacing.lg ?? 24;

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: HORIZONTAL_PADDING,
    paddingTop: spacing.lg ?? 24,
    paddingBottom: 48,
  },
  header: {
    marginBottom: 24,
  },
  title: {
    fontFamily: fonts.serif,
    fontSize: 28,
    color: colors.text,
    marginBottom: 12,
  },
  goalsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: 12,
  },
  subtitle: {
    fontFamily: fonts.sans,
    fontSize: 14,
    color: colors.textSecondary,
    lineHeight: 20,
  },
  cards: {
    marginBottom: 24,
  },
  // Upsell
  upsellCard: {
    backgroundColor: colors.bgElevated,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.accentBorder,
    padding: 24,
    marginBottom: 16,
  },
  upsellIconRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 12,
  },
  upsellTitle: {
    fontFamily: fonts.serif,
    fontSize: 22,
    color: colors.text,
  },
  upsellDescription: {
    fontFamily: fonts.sans,
    fontSize: 14,
    color: colors.textSecondary,
    lineHeight: 21,
    marginBottom: 16,
  },
  upsellFeatures: {
    gap: 10,
    marginBottom: 20,
  },
  featureRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  featureCheck: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  featureText: {
    fontFamily: fonts.sans,
    fontSize: 14,
    color: colors.text,
  },
  upsellButton: {
    marginTop: 4,
  },
  // Free access
  freeAccessButton: {
    alignItems: 'center',
    paddingVertical: 16,
  },
  freeAccessText: {
    fontFamily: fonts.sans,
    fontSize: 14,
    color: colors.textTertiary,
    textDecorationLine: 'underline',
  },
});

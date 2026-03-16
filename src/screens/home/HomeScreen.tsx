import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Animated, { FadeIn, FadeInUp } from 'react-native-reanimated';
import { Search, RefreshCw, Lock, Check, ChevronRight, Layers } from 'lucide-react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useNavigation } from '@react-navigation/native';
import { colors, fonts, spacing } from '../../theme';
import { GradientBackground } from '../../components/GradientBackground';
import { GoldButton } from '../../components/GoldButton';
import { PeptideCard } from '../../components/PeptideCard';
import { GoalChip } from '../../components/GoalChip';
import { AnimatedCard } from '../../components/AnimatedCard';
import { getUserProfile } from '../../utils/storage';
import { usePremium } from '../../hooks/usePremium';
import { getRecommendedPeptides, type Recommendation } from '../../data/recommendations';
import { peptides } from '../../data/peptides';
import { GoalId } from '../../types';

type Props = NativeStackScreenProps<any>;

const HORIZONTAL_PADDING = spacing.lg;

const UPSELL_FEATURES = [
  'Complete dosing protocols',
  'Stacking recommendations',
  'Cycling schedules',
];

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

function getDailySpotlightId(excludeIds: string[]): string | null {
  const available = peptides.filter((p) => !excludeIds.includes(p.id));
  if (available.length === 0) return null;
  const today = new Date();
  const dayOfYear = Math.floor(
    (today.getTime() - new Date(today.getFullYear(), 0, 0).getTime()) / 86400000,
  );
  return available[dayOfYear % available.length].id;
}

export function HomeScreen({ navigation }: Props) {
  const [selectedGoals, setSelectedGoals] = useState<GoalId[]>([]);
  const [recommended, setRecommended] = useState<Recommendation[]>([]);
  const [savedStack, setSavedStack] = useState<string[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const { isPremium } = usePremium();
  const parentNav = useNavigation<any>();

  const loadProfile = useCallback(async () => {
    const profile = await getUserProfile();
    setSelectedGoals(profile.selectedGoals);
    setSavedStack(profile.savedStack);

    if (profile.selectedGoals.length > 0) {
      const recs = getRecommendedPeptides(profile.selectedGoals, profile.experienceLevel);
      setRecommended(recs);
    }

    setLoaded(true);
  }, []);

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', loadProfile);
    return unsubscribe;
  }, [navigation, loadProfile]);

  const spotlightPeptide = useMemo(() => {
    const excludeIds = recommended.map((r) => r.peptide.id);
    const id = getDailySpotlightId(excludeIds);
    return id ? peptides.find((p) => p.id === id) ?? null : null;
  }, [recommended]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadProfile();
    setRefreshing(false);
  }, [loadProfile]);

  if (!loaded) {
    return (
      <GradientBackground>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.accent} />
        </View>
      </GradientBackground>
    );
  }

  const hasGoals = selectedGoals.length > 0;

  return (
    <GradientBackground>
      <SafeAreaView style={styles.container} edges={['top']}>
        {!hasGoals ? (
          <Animated.View
            entering={FadeIn.duration(800)}
            style={styles.emptyState}
          >
            <View style={styles.emptyContent}>
              <Animated.Text
                entering={FadeIn.duration(800)}
                style={styles.logoText}
              >
                PepStack
              </Animated.Text>

              <Animated.Text
                entering={FadeInUp.delay(300).duration(600)}
                style={styles.tagline}
              >
                Discover your ideal peptide protocol
              </Animated.Text>
            </View>

            <Animated.View
              entering={FadeInUp.delay(600).duration(600)}
              style={styles.buttonContainer}
            >
              <GoldButton
                title="Take the Quiz"
                onPress={() => navigation.navigate('GoalSelection')}
              />
            </Animated.View>
          </Animated.View>
        ) : (
          <Animated.ScrollView
            entering={FadeIn.duration(600)}
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={onRefresh}
                tintColor={colors.accent}
              />
            }
          >
            {/* Header with greeting + quick actions */}
            <AnimatedCard index={0}>
              <View style={styles.headerRow}>
                <View>
                  <Text style={styles.greeting}>{getGreeting()}</Text>
                  <Text style={styles.brandName}>PepStack</Text>
                </View>
                <View style={styles.headerActions}>
                  <TouchableOpacity
                    style={styles.headerBtn}
                    activeOpacity={0.7}
                    onPress={() => parentNav.navigate('DatabaseTab')}
                    accessibilityLabel="Search peptides"
                    accessibilityRole="button"
                  >
                    <Search size={20} color={colors.accent} />
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.headerBtn}
                    activeOpacity={0.7}
                    onPress={() => navigation.navigate('GoalSelection')}
                    accessibilityLabel="Retake quiz"
                    accessibilityRole="button"
                  >
                    <RefreshCw size={20} color={colors.accent} />
                  </TouchableOpacity>
                </View>
              </View>
              <View style={styles.goalsRow}>
                {selectedGoals.map((goalId) => (
                  <GoalChip key={goalId} goalId={goalId} size="small" />
                ))}
              </View>
            </AnimatedCard>

            {/* My Stack summary card */}
            <AnimatedCard index={1}>
              <TouchableOpacity
                style={styles.stackCard}
                activeOpacity={0.7}
                onPress={() => navigation.navigate('MyStack')}
              >
                <View style={styles.stackLeft}>
                  <Layers size={20} color={colors.accent} />
                  <View style={styles.stackInfo}>
                    <Text style={styles.stackTitle}>My Stack</Text>
                    <Text style={styles.stackCount}>
                      {savedStack.length === 0
                        ? 'No peptides saved yet'
                        : `${savedStack.length} peptide${savedStack.length === 1 ? '' : 's'} saved`}
                    </Text>
                  </View>
                </View>
                <ChevronRight size={18} color={colors.textTertiary} />
              </TouchableOpacity>
            </AnimatedCard>

            {/* Spotlight — moved higher */}
            {spotlightPeptide && (
              <AnimatedCard index={2}>
                <TouchableOpacity
                  style={styles.spotlightCard}
                  activeOpacity={0.7}
                  onPress={() =>
                    navigation.navigate('PeptideDetail', {
                      peptideId: spotlightPeptide.id,
                    })
                  }
                >
                  <View style={styles.spotlightAccent} />
                  <Text style={styles.spotlightLabel}>Today's Spotlight</Text>
                  <Text style={styles.spotlightName}>{spotlightPeptide.name}</Text>
                  <Text style={styles.spotlightDesc} numberOfLines={2}>
                    {spotlightPeptide.shortDescription}
                  </Text>
                  <Text style={styles.spotlightLink}>Learn more</Text>
                </TouchableOpacity>
              </AnimatedCard>
            )}

            {/* Premium Upsell (free users only) */}
            {!isPremium && (
              <AnimatedCard index={3}>
                <View style={styles.upsellCard}>
                  <View style={styles.upsellIconRow}>
                    <Lock size={18} color={colors.accent} />
                    <Text style={styles.upsellTitle}>Unlock Full Protocols</Text>
                  </View>
                  <Text style={styles.upsellDescription}>
                    Get complete dosing guides, cycling schedules, and expert
                    stacking recommendations.
                  </Text>
                  <View style={styles.upsellFeatures}>
                    {UPSELL_FEATURES.map((feature) => (
                      <View key={feature} style={styles.featureRow}>
                        <View style={styles.featureCheck}>
                          <Check size={11} color={colors.bg} />
                        </View>
                        <Text style={styles.featureText}>{feature}</Text>
                      </View>
                    ))}
                  </View>
                  <GoldButton
                    title="Unlock Now"
                    onPress={() => navigation.navigate('Paywall', { context: 'home' })}
                  />
                </View>
              </AnimatedCard>
            )}

            {/* Recommended For You */}
            <AnimatedCard index={isPremium ? 3 : 4}>
              <View style={styles.recHeader}>
                <Text style={styles.subHeading}>Recommended For You</Text>
                <TouchableOpacity
                  style={styles.retakeBtn}
                  activeOpacity={0.7}
                  onPress={() => navigation.navigate('GoalSelection')}
                >
                  <RefreshCw size={14} color={colors.accent} />
                  <Text style={styles.retakeBtnText}>Retake Quiz</Text>
                </TouchableOpacity>
              </View>
            </AnimatedCard>

            {recommended.map((rec, index) => (
              <AnimatedCard key={rec.peptide.id} index={index + (isPremium ? 4 : 5)}>
                <PeptideCard
                  peptide={rec.peptide}
                  reason={rec.reason}
                  compact
                  onPress={() =>
                    navigation.navigate('PeptideDetail', { peptideId: rec.peptide.id })
                  }
                />
              </AnimatedCard>
            ))}
          </Animated.ScrollView>
        )}
      </SafeAreaView>
    </GradientBackground>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  // Empty state
  emptyState: {
    flex: 1,
    justifyContent: 'space-between',
  },
  emptyContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoText: {
    fontFamily: fonts.serif,
    fontSize: 36,
    color: colors.accent,
    textAlign: 'center',
  },
  tagline: {
    fontFamily: fonts.sans,
    fontSize: 16,
    color: colors.textSecondary,
    textAlign: 'center',
    marginTop: spacing.md,
  },
  buttonContainer: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.lg,
  },
  // Dashboard
  scrollContent: {
    paddingHorizontal: HORIZONTAL_PADDING,
    paddingTop: spacing.base,
    paddingBottom: 100,
  },
  // Header
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: spacing.md,
  },
  greeting: {
    fontFamily: fonts.sans,
    fontSize: 14,
    color: colors.textSecondary,
    marginBottom: 2,
  },
  brandName: {
    fontFamily: fonts.serif,
    fontSize: 28,
    color: colors.accent,
  },
  headerActions: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 4,
  },
  headerBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.bgCard,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  goalsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: spacing.sm,
  },
  // My Stack card
  stackCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.bgCard,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 16,
    marginBottom: spacing.md,
  },
  stackLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  stackInfo: {
    gap: 2,
  },
  stackTitle: {
    fontFamily: fonts.serif,
    fontSize: 16,
    color: colors.text,
  },
  stackCount: {
    fontFamily: fonts.sans,
    fontSize: 13,
    color: colors.textSecondary,
  },
  // Recommendations header
  recHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  subHeading: {
    fontFamily: fonts.serif,
    fontSize: 18,
    color: colors.text,
  },
  retakeBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.accent,
  },
  retakeBtnText: {
    fontFamily: fonts.sans,
    fontSize: 12,
    fontWeight: '600',
    color: colors.accent,
  },
  // Upsell
  upsellCard: {
    backgroundColor: colors.bgElevated,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.accentBorder,
    padding: 20,
    marginBottom: spacing.md,
  },
  upsellIconRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 8,
  },
  upsellTitle: {
    fontFamily: fonts.serif,
    fontSize: 18,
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
  // Spotlight
  spotlightCard: {
    backgroundColor: colors.accentSurface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.accentBorder,
    padding: 20,
    marginBottom: spacing.md,
  },
  spotlightAccent: {
    position: 'absolute',
    left: 0,
    top: 12,
    bottom: 12,
    width: 3,
    borderRadius: 2,
    backgroundColor: colors.accent,
  },
  spotlightLabel: {
    fontFamily: fonts.sans,
    fontSize: 11,
    fontWeight: '600',
    color: colors.accent,
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 8,
  },
  spotlightName: {
    fontFamily: fonts.serif,
    fontSize: 20,
    color: colors.accent,
    marginBottom: 6,
  },
  spotlightDesc: {
    fontFamily: fonts.sans,
    fontSize: 14,
    color: colors.textSecondary,
    lineHeight: 20,
    marginBottom: 12,
  },
  spotlightLink: {
    fontFamily: fonts.sans,
    fontSize: 13,
    fontWeight: '500',
    color: colors.accent,
  },
});

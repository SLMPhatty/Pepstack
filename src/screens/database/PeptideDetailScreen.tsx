import React, { useCallback, useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Animated, { FadeIn, FadeInUp } from 'react-native-reanimated';
import { ChevronLeft, Plus, Check, CalendarDays } from 'lucide-react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { colors, fonts, spacing } from '../../theme';
import * as Haptics from 'expo-haptics';
import { GradientBackground } from '../../components/GradientBackground';
import { GoldButton } from '../../components/GoldButton';
import { GoalChip } from '../../components/GoalChip';
import { PremiumBadge } from '../../components/PremiumBadge';
import { peptides } from '../../data/peptides';
import { getUserProfile, addToStack, removeFromStack } from '../../utils/storage';
import { usePremium } from '../../hooks/usePremium';

type Props = NativeStackScreenProps<any, 'PeptideDetail'>;


function LockedSection({ title }: { title: string }) {
  return (
    <View style={styles.section}>
      <View style={styles.sectionTitleRow}>
        <Text style={styles.sectionTitle}>{title}</Text>
        <PremiumBadge variant="lock" />
      </View>
      <Text style={styles.lockedHint}>Unlock to view</Text>
    </View>
  );
}

export function PeptideDetailScreen({ route, navigation }: Props) {
  const { peptideId } = route.params as { peptideId: string };
  const peptide = peptides.find((p) => p.id === peptideId);
  const { isPremium } = usePremium();
  const [inStack, setInStack] = useState(false);
  const [hasProtocol, setHasProtocol] = useState(false);
  const [stackLoading, setStackLoading] = useState(false);

  const checkStack = useCallback(async () => {
    const profile = await getUserProfile();
    setInStack(profile.savedStack.includes(peptideId));
    setHasProtocol(profile.protocols.some((p) => p.peptideId === peptideId));
  }, [peptideId]);

  useEffect(() => {
    checkStack();
    const unsubscribe = navigation.addListener('focus', checkStack);
    return unsubscribe;
  }, [checkStack, navigation]);

  const handleToggleStack = useCallback(async () => {
    setStackLoading(true);
    try {
      if (inStack) {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        await removeFromStack(peptideId);
        setInStack(false);
      } else {
        const added = await addToStack(peptideId);
        if (added) {
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          setInStack(true);
        } else {
          navigation.navigate('Paywall' as any, { context: 'detail', peptideName: peptide?.name });
        }
      }
    } finally {
      setStackLoading(false);
    }
  }, [inStack, peptideId, navigation]);

  if (!peptide) {
    return (
      <GradientBackground>
        <SafeAreaView style={styles.container}>
          <View style={styles.notFoundContainer}>
            <Text style={styles.notFoundTitle}>Peptide not found</Text>
            <Text style={styles.notFoundMessage}>
              This peptide may have been removed or is unavailable.
            </Text>
            <TouchableOpacity
              style={styles.notFoundButton}
              onPress={() => navigation.goBack()}
              activeOpacity={0.7}
            >
              <ChevronLeft size={18} color={colors.accent} />
              <Text style={styles.notFoundButtonText}>Go Back</Text>
            </TouchableOpacity>
          </View>
        </SafeAreaView>
      </GradientBackground>
    );
  }

  const stacksWithNames = peptide.stacksWith
    .map((id) => peptides.find((p) => p.id === id)?.name)
    .filter(Boolean) as string[];


  return (
    <GradientBackground>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <SafeAreaView edges={['top']}>
          <Animated.View entering={FadeIn.duration(500)}>
            {/* Top bar */}
            <View style={styles.topBar}>
              <TouchableOpacity
                style={styles.backButton}
                onPress={() => navigation.goBack()}
                activeOpacity={0.7}
                accessibilityLabel="Go back"
                accessibilityRole="button"
              >
                <ChevronLeft size={28} color={colors.text} />
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.stackPill, inStack && styles.stackPillActive]}
                onPress={handleToggleStack}
                activeOpacity={0.7}
                disabled={stackLoading}
                accessibilityLabel={inStack ? 'Remove from stack' : 'Add to stack'}
                accessibilityRole="button"
              >
                {inStack ? (
                  <Check size={14} color={colors.bg} />
                ) : (
                  <Plus size={14} color={colors.accent} />
                )}
                <Text style={[styles.stackPillText, inStack && styles.stackPillTextActive]}>
                  {inStack ? 'In Stack' : 'Add to Stack'}
                </Text>
              </TouchableOpacity>
            </View>

            {/* Header */}
            <Animated.View entering={FadeInUp.delay(100).duration(500)}>
              <Text style={styles.name}>{peptide.name}</Text>

              <View style={styles.badges}>
                <View style={styles.categoryBadge}>
                  <Text style={styles.categoryText}>{peptide.category}</Text>
                </View>
              </View>

              <Text style={styles.description}>{peptide.shortDescription}</Text>
            </Animated.View>

            <View style={styles.divider} />

            {/* FREE: About */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>About</Text>
              <Text style={styles.bodyText}>{peptide.fullDescription}</Text>
            </View>

            {/* FREE: Primary Uses */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Primary Uses</Text>
              <View style={styles.goalsRow}>
                {peptide.goals.map((g) => (
                  <GoalChip key={g} goalId={g} size="medium" />
                ))}
              </View>
            </View>

            <View style={styles.divider} />

            {/* PREMIUM sections */}
            {isPremium ? (
              <>
                <View style={styles.section}>
                  <Text style={styles.sectionTitle}>Dosing Protocol</Text>
                  <Text style={styles.bodyText}>{peptide.dosingProtocol}</Text>
                </View>

                <View style={styles.section}>
                  <Text style={styles.sectionTitle}>Frequency</Text>
                  <Text style={styles.bodyText}>{peptide.frequency}</Text>
                </View>

                <View style={styles.section}>
                  <Text style={styles.sectionTitle}>Cycle Length</Text>
                  <Text style={styles.bodyText}>{peptide.cycleLength}</Text>
                </View>

                <View style={styles.section}>
                  <Text style={styles.sectionTitle}>Reconstitution</Text>
                  <Text style={styles.bodyText}>{peptide.reconstitution}</Text>
                </View>

                {stacksWithNames.length > 0 && (
                  <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Stacking</Text>
                    <Text style={styles.bodyText}>
                      {stacksWithNames.join(', ')}
                    </Text>
                  </View>
                )}

                {peptide.sideEffects.length > 0 && (
                  <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Side Effects</Text>
                    {peptide.sideEffects.map((effect, i) => (
                      <Text key={i} style={styles.bulletItem}>
                        {'\u2022'}  {effect}
                      </Text>
                    ))}
                  </View>
                )}

                <View style={styles.section}>
                  <Text style={styles.sectionTitle}>Timing</Text>
                  <Text style={styles.bodyText}>{peptide.timing}</Text>
                </View>

                <View style={styles.stackButtonContainer}>
                  <GoldButton
                    title={inStack ? 'Remove from Stack' : 'Add to My Stack'}
                    variant="outlined"
                    onPress={handleToggleStack}
                    loading={stackLoading}
                  />
                  <TouchableOpacity
                    style={styles.setupProtocolBtn}
                    onPress={() =>
                      navigation.navigate('SetupProtocol' as any, { peptideId: peptide.id })
                    }
                    activeOpacity={0.7}
                  >
                    <CalendarDays size={16} color={colors.accent} />
                    <Text style={styles.setupProtocolText}>
                      {inStack
                        ? hasProtocol
                          ? 'Edit Protocol'
                          : 'Set Up Protocol'
                        : 'Add & Set Up Protocol'}
                    </Text>
                  </TouchableOpacity>
                </View>
              </>
            ) : (
              <>
                <LockedSection title="Dosing Protocol" />
                <LockedSection title="Frequency" />
                <LockedSection title="Cycle Length" />
                <LockedSection title="Reconstitution" />
                <LockedSection title="Stacking" />
                <LockedSection title="Timing" />

                {peptide.sideEffects.length > 0 && (
                  <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Side Effects</Text>
                    {peptide.sideEffects.map((effect, i) => (
                      <Text key={i} style={styles.bulletItem}>
                        {'\u2022'}  {effect}
                      </Text>
                    ))}
                  </View>
                )}

                <View style={styles.unlockButtonContainer}>
                  <GoldButton
                    title="Unlock Full Protocol"
                    onPress={() => navigation.navigate('Paywall', { context: 'detail', peptideName: peptide.name })}
                  />
                </View>
              </>
            )}
          </Animated.View>
        </SafeAreaView>
      </ScrollView>
    </GradientBackground>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  notFoundContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
  },
  notFoundTitle: {
    fontFamily: fonts.serif,
    fontSize: 22,
    color: colors.text,
    marginBottom: 8,
  },
  notFoundMessage: {
    fontFamily: fonts.sans,
    fontSize: 15,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 24,
  },
  notFoundButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.accent,
    backgroundColor: colors.accentSurface,
  },
  notFoundButtonText: {
    fontFamily: fonts.sans,
    fontSize: 15,
    fontWeight: '600',
    color: colors.accent,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingBottom: spacing.xxl + 20,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: spacing.sm,
    marginBottom: spacing.base,
  },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.bgElevated,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stackPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 10,
    minHeight: 44,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: colors.accent,
    backgroundColor: 'transparent',
  },
  stackPillActive: {
    backgroundColor: colors.accent,
    borderColor: colors.accent,
  },
  stackPillText: {
    fontFamily: fonts.sans,
    fontSize: 13,
    fontWeight: '600',
    color: colors.accent,
  },
  stackPillTextActive: {
    color: colors.bg,
  },
  name: {
    fontFamily: fonts.serif,
    fontSize: 32,
    color: colors.accent,
    marginBottom: spacing.md,
  },
  badges: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: spacing.base,
  },
  categoryBadge: {
    backgroundColor: colors.bgElevated,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 12,
  },
  categoryText: {
    fontFamily: fonts.sans,
    fontSize: 12,
    fontWeight: '500',
    color: colors.textSecondary,
  },
  description: {
    fontFamily: fonts.sans,
    fontSize: 15,
    color: colors.textSecondary,
    lineHeight: 24,
    marginBottom: spacing.lg,
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
    marginVertical: spacing.lg,
  },
  section: {
    marginBottom: spacing.lg,
  },
  sectionTitle: {
    fontFamily: fonts.serif,
    fontSize: 20,
    color: colors.text,
    marginBottom: spacing.sm,
  },
  sectionTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.sm,
  },
  bodyText: {
    fontFamily: fonts.sans,
    fontSize: 15,
    color: colors.textSecondary,
    lineHeight: 24,
  },
  goalsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  bulletItem: {
    fontFamily: fonts.sans,
    fontSize: 15,
    color: colors.textSecondary,
    lineHeight: 24,
    marginBottom: 4,
  },
  lockedHint: {
    fontFamily: fonts.sans,
    fontSize: 13,
    color: colors.textTertiary,
    fontStyle: 'italic',
  },
  unlockButtonContainer: {
    marginTop: spacing.lg,
  },
  stackButtonContainer: {
    marginTop: spacing.base,
    gap: 12,
  },
  setupProtocolBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.accent,
    backgroundColor: colors.accentSurface,
  },
  setupProtocolText: {
    fontFamily: fonts.sans,
    fontSize: 14,
    fontWeight: '600',
    color: colors.accent,
  },
});

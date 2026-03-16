import React, { useState, useMemo, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  TextInput,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Animated, { FadeInUp } from 'react-native-reanimated';
import { ArrowLeft, Sun, Sunset, Moon, Minus, Plus, Trash2 } from 'lucide-react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import * as Haptics from 'expo-haptics';
import { GradientBackground } from '../../components/GradientBackground';
import { GoldButton } from '../../components/GoldButton';
import { colors, fonts, spacing } from '../../theme';
import { peptides } from '../../data/peptides';
import { addProtocol, addToStack, getUserProfile, removeProtocol } from '../../utils/storage';
import type { TimeOfDay, DayOfWeek, ProtocolEntry } from '../../types';

type Props = NativeStackScreenProps<any, 'SetupProtocol'>;

const TIME_OPTIONS: { value: TimeOfDay; label: string; icon: typeof Sun }[] = [
  { value: 'morning', label: 'Morning', icon: Sun },
  { value: 'evening', label: 'Evening', icon: Sunset },
  { value: 'bedtime', label: 'Bedtime', icon: Moon },
];

const DAY_LABELS: { value: DayOfWeek; short: string; full: string }[] = [
  { value: 1, short: 'M', full: 'Mon' },
  { value: 2, short: 'T', full: 'Tue' },
  { value: 3, short: 'W', full: 'Wed' },
  { value: 4, short: 'T', full: 'Thu' },
  { value: 5, short: 'F', full: 'Fri' },
  { value: 6, short: 'S', full: 'Sat' },
  { value: 0, short: 'S', full: 'Sun' },
];

function parseCycleWeeks(cycleLength: string): number {
  const lower = cycleLength.toLowerCase();
  const weekMatch = lower.match(/(\d+)\s*(?:–|-|to)\s*(\d+)\s*weeks?/);
  if (weekMatch) return parseInt(weekMatch[2], 10);
  const singleWeek = lower.match(/(\d+)\s*weeks?/);
  if (singleWeek) return parseInt(singleWeek[1], 10);
  const monthMatch = lower.match(/(\d+)\s*months?/);
  if (monthMatch) return parseInt(monthMatch[1], 10) * 4;
  if (lower.includes('ongoing') || lower.includes('indefinite')) return 12;
  return 8;
}

function guessTimeOfDay(timing: string): TimeOfDay {
  const lower = timing.toLowerCase();
  if (lower.includes('bedtime') || lower.includes('before bed') || lower.includes('night')) return 'bedtime';
  if (lower.includes('evening')) return 'evening';
  return 'morning';
}

function extractDoseAmount(dosingProtocol: string): string {
  const match = dosingProtocol.match(/(\d+[\s–-]*\d*\s*(?:mcg|mg|iu|units?))/i);
  return match ? match[1].trim() : '';
}

function guessScheduledDays(frequency: string): DayOfWeek[] {
  const lower = frequency.toLowerCase();
  if (lower.includes('daily') || lower.includes('every day') || lower.includes('per day')) {
    return [0, 1, 2, 3, 4, 5, 6];
  }
  if (lower.includes('every other day') || lower.includes('eod')) {
    return [1, 3, 5, 0]; // Mon, Wed, Fri, Sun
  }
  if (lower.includes('3') && lower.includes('week')) {
    return [1, 3, 5]; // Mon, Wed, Fri
  }
  if (lower.includes('twice') && lower.includes('week')) {
    return [1, 4]; // Mon, Thu
  }
  if ((lower.includes('once') && lower.includes('week')) || lower.includes('weekly')) {
    return [1]; // Monday
  }
  if (lower.includes('5') && lower.includes('week')) {
    return [1, 2, 3, 4, 5]; // Weekdays
  }
  return [1, 2, 3, 4, 5, 6, 0]; // Default daily
}

export function SetupProtocolScreen({ navigation, route }: Props) {
  const params = route.params as { peptideId: string };
  const peptide = peptides.find((p) => p.id === params.peptideId);
  const [existingProtocol, setExistingProtocol] = useState<ProtocolEntry | null>(null);
  const [loaded, setLoaded] = useState(false);

  const defaults = useMemo(() => {
    if (!peptide) return { time: 'morning' as TimeOfDay, days: [1] as DayOfWeek[], cycle: 8, dose: '' };
    return {
      time: guessTimeOfDay(peptide.timing),
      days: guessScheduledDays(peptide.frequency),
      cycle: parseCycleWeeks(peptide.cycleLength),
      dose: extractDoseAmount(peptide.dosingProtocol),
    };
  }, [peptide]);

  // Editable state
  const [timeOfDay, setTimeOfDay] = useState<TimeOfDay>(defaults.time);
  const [scheduledDays, setScheduledDays] = useState<DayOfWeek[]>(defaults.days);
  const [doseAmount, setDoseAmount] = useState(defaults.dose);
  const [cycleWeeks, setCycleWeeks] = useState(defaults.cycle);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    getUserProfile().then((p) => {
      const existing = p.protocols.find((e) => e.peptideId === params.peptideId);
      if (existing) {
        setExistingProtocol(existing);
        setTimeOfDay(existing.timeOfDay);
        setScheduledDays(existing.scheduledDays);
        setDoseAmount(existing.doseAmount);
        setCycleWeeks(existing.cycleLengthWeeks);
      }
      setLoaded(true);
    });
  }, [params.peptideId]);

  const toggleDay = useCallback((day: DayOfWeek) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setScheduledDays((prev) => {
      if (prev.includes(day)) {
        if (prev.length <= 1) return prev;
        return prev.filter((d) => d !== day);
      }
      return [...prev, day].sort((a, b) => a - b);
    });
  }, []);

  if (!peptide || !loaded) {
    if (!peptide) {
      return (
        <GradientBackground>
          <SafeAreaView style={styles.safe}>
            <Text style={styles.bodyText}>Peptide not found.</Text>
          </SafeAreaView>
        </GradientBackground>
      );
    }
    return null;
  }

  const isEditing = existingProtocol !== null;

  const handleSave = async () => {
    setLoading(true);
    const today = new Date().toISOString().split('T')[0];

    await addToStack(peptide.id);
    await addProtocol({
      peptideId: peptide.id,
      startDate: existingProtocol?.startDate ?? today,
      timeOfDay,
      doseAmount: doseAmount || defaults.dose || 'See protocol',
      scheduledDays,
      cycleLengthWeeks: cycleWeeks,
      completedDates: existingProtocol?.completedDates ?? [],
    });

    setLoading(false);
    navigation.goBack();
  };

  const handleRemove = () => {
    Alert.alert(
      'Remove Protocol',
      `Stop tracking ${peptide.name}? The peptide will remain in your stack.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: async () => {
            await removeProtocol(peptide.id);
            navigation.goBack();
          },
        },
      ]
    );
  };

  const daysLabel = scheduledDays.length === 7
    ? 'Every day'
    : scheduledDays.length === 5 && !scheduledDays.includes(0) && !scheduledDays.includes(6)
    ? 'Weekdays'
    : `${scheduledDays.length}x per week`;

  return (
    <GradientBackground>
      <SafeAreaView style={styles.safe} edges={['top']}>
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Header */}
          <View style={styles.topBar}>
            <TouchableOpacity
              style={styles.backBtn}
              onPress={() => navigation.goBack()}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              <ArrowLeft size={22} color={colors.text} />
            </TouchableOpacity>
          </View>

          <Animated.View entering={FadeInUp.duration(400)}>
            <Text style={styles.title}>{isEditing ? 'Edit Protocol' : 'Set Up Protocol'}</Text>
            <Text style={styles.peptideName}>{peptide.name}</Text>
          </Animated.View>

          {/* Dose amount — editable */}
          <Animated.View entering={FadeInUp.delay(100).duration(400)}>
            <Text style={styles.sectionTitle}>Dose</Text>
            <View style={styles.inputRow}>
              <TextInput
                style={styles.textInput}
                value={doseAmount}
                onChangeText={setDoseAmount}
                placeholder="e.g. 250 mcg"
                placeholderTextColor={colors.textTertiary}
              />
            </View>
            {peptide.dosingProtocol ? (
              <Text style={styles.inputHint} numberOfLines={2}>
                Recommended: {peptide.dosingProtocol.slice(0, 80)}
                {peptide.dosingProtocol.length > 80 ? '...' : ''}
              </Text>
            ) : null}
          </Animated.View>

          {/* Day of week picker */}
          <Animated.View entering={FadeInUp.delay(200).duration(400)}>
            <Text style={styles.sectionTitle}>Injection Days</Text>
            <Text style={styles.sectionSubtitle}>{daysLabel}</Text>
            <View style={styles.dayRow}>
              {DAY_LABELS.map((day) => {
                const active = scheduledDays.includes(day.value);
                return (
                  <TouchableOpacity
                    key={day.full}
                    style={[styles.dayChip, active && styles.dayChipActive]}
                    onPress={() => toggleDay(day.value)}
                    activeOpacity={0.7}
                  >
                    <Text style={[styles.dayChipText, active && styles.dayChipTextActive]}>
                      {day.short}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </Animated.View>

          {/* Cycle length — editable stepper */}
          <Animated.View entering={FadeInUp.delay(300).duration(400)}>
            <Text style={styles.sectionTitle}>Cycle Length</Text>
            <View style={styles.stepperRow}>
              <TouchableOpacity
                style={styles.stepperBtn}
                onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); setCycleWeeks((w) => Math.max(1, w - 1)); }}
                activeOpacity={0.7}
              >
                <Minus size={18} color={colors.text} />
              </TouchableOpacity>
              <Text style={styles.stepperValue}>{cycleWeeks} weeks</Text>
              <TouchableOpacity
                style={styles.stepperBtn}
                onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); setCycleWeeks((w) => Math.min(52, w + 1)); }}
                activeOpacity={0.7}
              >
                <Plus size={18} color={colors.text} />
              </TouchableOpacity>
            </View>
            <Text style={styles.inputHint}>
              Recommended: {peptide.cycleLength}
            </Text>
          </Animated.View>

          {/* Time of day picker */}
          <Animated.View entering={FadeInUp.delay(400).duration(400)}>
            <Text style={styles.sectionTitle}>Time of Day</Text>
            <View style={styles.timeOptions}>
              {TIME_OPTIONS.map((opt) => {
                const active = timeOfDay === opt.value;
                const Icon = opt.icon;
                return (
                  <TouchableOpacity
                    key={opt.value}
                    style={[styles.timeCard, active && styles.timeCardActive]}
                    onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); setTimeOfDay(opt.value); }}
                    activeOpacity={0.7}
                  >
                    <Icon
                      size={22}
                      color={active ? colors.accent : colors.textSecondary}
                    />
                    <Text style={[styles.timeText, active && styles.timeTextActive]}>
                      {opt.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </Animated.View>

          {/* Timing hint */}
          <Animated.View entering={FadeInUp.delay(500).duration(400)} style={styles.hintCard}>
            <Text style={styles.hintLabel}>Recommended timing</Text>
            <Text style={styles.hintText}>{peptide.timing}</Text>
          </Animated.View>

          {/* Save button */}
          <Animated.View entering={FadeInUp.delay(600).duration(400)} style={styles.footer}>
            <GoldButton
              title={isEditing ? 'Update Protocol' : 'Start Protocol'}
              onPress={handleSave}
              loading={loading}
              disabled={scheduledDays.length === 0}
            />

            {isEditing && (
              <TouchableOpacity
                style={styles.removeBtn}
                onPress={handleRemove}
                activeOpacity={0.7}
              >
                <Trash2 size={16} color={colors.error} />
                <Text style={styles.removeBtnText}>Remove Protocol</Text>
              </TouchableOpacity>
            )}
          </Animated.View>
        </ScrollView>
      </SafeAreaView>
    </GradientBackground>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 24,
    paddingBottom: 40,
  },
  topBar: {
    paddingTop: spacing.sm,
    marginBottom: spacing.base,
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
  },
  title: {
    fontFamily: fonts.sans,
    fontSize: 14,
    color: colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 4,
  },
  peptideName: {
    fontFamily: fonts.serif,
    fontSize: 28,
    color: colors.accent,
    marginBottom: 28,
  },
  // Sections
  sectionTitle: {
    fontFamily: fonts.serif,
    fontSize: 18,
    color: colors.text,
    marginBottom: 4,
  },
  sectionSubtitle: {
    fontFamily: fonts.sans,
    fontSize: 13,
    color: colors.textSecondary,
    marginBottom: 12,
  },
  // Dose input
  inputRow: {
    marginTop: 8,
    marginBottom: 6,
  },
  textInput: {
    backgroundColor: colors.bgCard,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 14,
    fontFamily: fonts.sans,
    fontSize: 15,
    color: colors.text,
  },
  inputHint: {
    fontFamily: fonts.sans,
    fontSize: 12,
    color: colors.textTertiary,
    marginBottom: 24,
    marginTop: 4,
  },
  // Day picker
  dayRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 24,
  },
  dayChip: {
    flex: 1,
    aspectRatio: 1,
    maxWidth: 44,
    borderRadius: 22,
    backgroundColor: colors.bgCard,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dayChipActive: {
    backgroundColor: colors.accent,
    borderColor: colors.accent,
  },
  dayChipText: {
    fontFamily: fonts.sans,
    fontSize: 14,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  dayChipTextActive: {
    color: colors.bg,
  },
  // Stepper
  stepperRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    marginTop: 8,
    marginBottom: 6,
  },
  stepperBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.bgCard,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepperValue: {
    fontFamily: fonts.sans,
    fontSize: 18,
    fontWeight: '600',
    color: colors.text,
    minWidth: 80,
    textAlign: 'center',
  },
  // Time picker
  timeOptions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 8,
    marginBottom: 24,
  },
  timeCard: {
    flex: 1,
    alignItems: 'center',
    gap: 6,
    paddingVertical: 14,
    backgroundColor: colors.bgCard,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
  },
  timeCardActive: {
    borderColor: colors.accent,
    backgroundColor: colors.accentSurface,
  },
  timeText: {
    fontFamily: fonts.sans,
    fontSize: 12,
    fontWeight: '500',
    color: colors.textSecondary,
  },
  timeTextActive: {
    color: colors.accent,
  },
  // Hint
  hintCard: {
    backgroundColor: colors.bgElevated,
    borderRadius: 14,
    padding: 16,
    marginBottom: 32,
  },
  hintLabel: {
    fontFamily: fonts.sans,
    fontSize: 11,
    fontWeight: '600',
    color: colors.textTertiary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 6,
  },
  hintText: {
    fontFamily: fonts.sans,
    fontSize: 14,
    color: colors.textSecondary,
    lineHeight: 21,
  },
  // Footer
  footer: {
    gap: 16,
  },
  removeBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
  },
  removeBtnText: {
    fontFamily: fonts.sans,
    fontSize: 14,
    color: colors.error,
  },
  bodyText: {
    fontFamily: fonts.sans,
    fontSize: 15,
    color: colors.textSecondary,
    padding: 24,
  },
});

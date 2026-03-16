import React, { Component, useCallback, useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import Animated, { FadeIn, FadeInUp } from 'react-native-reanimated';
import {
  CalendarDays,
  Check,
  Circle,
  Syringe,
  ChevronLeft,
  ChevronRight,
  Layers,
  Trophy,
  Pause,
} from 'lucide-react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import * as Haptics from 'expo-haptics';
import { GradientBackground } from '../../components/GradientBackground';
import { GoldButton } from '../../components/GoldButton';
import { colors, fonts, spacing } from '../../theme';
import { peptides } from '../../data/peptides';
import {
  getUserProfile,
  toggleProtocolCompletion,
  isDateScheduled,
  getCycleProgress,
  getTodayString,
} from '../../utils/storage';
import { usePremium } from '../../hooks/usePremium';
import type { ProtocolEntry, Peptide } from '../../types';

type Props = NativeStackScreenProps<any>;
type CalendarView = 'week' | 'month';

const TIME_LABELS: Record<string, string> = {
  morning: 'Morning',
  evening: 'Evening',
  bedtime: 'Bedtime',
};

const TIME_ICONS: Record<string, string> = {
  morning: '🌅',
  evening: '🌆',
  bedtime: '🌙',
};

const TIME_SHORT: Record<string, string> = {
  morning: 'AM',
  evening: 'PM',
  bedtime: 'Night',
};

const TIME_COLORS: Record<string, { bg: string; border: string; text: string }> = {
  morning: {
    bg: 'rgba(212, 168, 84, 0.15)',
    border: 'rgba(212, 168, 84, 0.4)',
    text: '#D4A854',
  },
  evening: {
    bg: 'rgba(91, 141, 239, 0.15)',
    border: 'rgba(91, 141, 239, 0.4)',
    text: '#5B8DEF',
  },
  bedtime: {
    bg: 'rgba(155, 125, 219, 0.15)',
    border: 'rgba(155, 125, 219, 0.4)',
    text: '#9B7DDB',
  },
};

const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];
const SHORT_MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const DAY_HEADERS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

// --- Month grid helper ---
interface CalendarDay {
  date: Date;
  day: number;
  isCurrentMonth: boolean;
  dateStr: string;
}

function getMonthGrid(year: number, month: number): CalendarDay[] {
  const firstDay = new Date(year, month, 1);
  const startDow = firstDay.getDay();
  const grid: CalendarDay[] = [];

  for (let i = startDow - 1; i >= 0; i--) {
    const d = new Date(year, month, -i);
    grid.push({ date: d, day: d.getDate(), isCurrentMonth: false, dateStr: d.toISOString().split('T')[0] });
  }

  const daysInMonth = new Date(year, month + 1, 0).getDate();
  for (let i = 1; i <= daysInMonth; i++) {
    const d = new Date(year, month, i);
    grid.push({ date: d, day: i, isCurrentMonth: true, dateStr: d.toISOString().split('T')[0] });
  }

  const remaining = 7 - (grid.length % 7);
  if (remaining < 7) {
    for (let i = 1; i <= remaining; i++) {
      const d = new Date(year, month + 1, i);
      grid.push({ date: d, day: i, isCurrentMonth: false, dateStr: d.toISOString().split('T')[0] });
    }
  }

  return grid;
}

// --- Week helper ---
function getWeekDates(referenceDate: Date): Date[] {
  const start = new Date(referenceDate);
  start.setDate(start.getDate() - start.getDay()); // Sunday
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(start);
    d.setDate(d.getDate() + i);
    return d;
  });
}

function formatWeekRange(dates: Date[]): string {
  const start = dates[0];
  const end = dates[6];
  if (start.getMonth() === end.getMonth()) {
    return `${SHORT_MONTHS[start.getMonth()]} ${start.getDate()} – ${end.getDate()}`;
  }
  return `${SHORT_MONTHS[start.getMonth()]} ${start.getDate()} – ${SHORT_MONTHS[end.getMonth()]} ${end.getDate()}`;
}

// --- Types ---
interface ScheduledProtocol {
  entry: ProtocolEntry;
  peptide: Peptide;
  isCompleted: boolean;
  cycle: { week: number; total: number; isComplete: boolean };
}

// --- Error Boundary ---
class ProtocolErrorBoundary extends Component<
  { children: React.ReactNode },
  { error: string | null }
> {
  state = { error: null as string | null };

  static getDerivedStateFromError(error: Error) {
    return { error: error.message };
  }

  render() {
    if (this.state.error) {
      return (
        <GradientBackground>
          <SafeAreaView style={styles.safe} edges={['top']}>
            <View style={styles.emptyState}>
              <Text style={styles.emptyTitle}>Something went wrong</Text>
              <Text style={styles.emptyText}>{this.state.error}</Text>
            </View>
          </SafeAreaView>
        </GradientBackground>
      );
    }
    return this.props.children;
  }
}

// --- Main Screen ---
function ProtocolScreenInner({ navigation }: Props) {
  const { isPremium } = usePremium();
  const [protocols, setProtocols] = useState<ProtocolEntry[]>([]);
  const [savedStack, setSavedStack] = useState<string[]>([]);
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [viewYear, setViewYear] = useState(selectedDate.getFullYear());
  const [viewMonth, setViewMonth] = useState(selectedDate.getMonth());
  const [calendarView, setCalendarView] = useState<CalendarView>('week');
  const today = getTodayString();
  const selectedDateStr = selectedDate.toISOString().split('T')[0];
  const monthGrid = getMonthGrid(viewYear, viewMonth);
  const weekDates = getWeekDates(selectedDate);

  // Month navigation
  const goToPrevMonth = () => {
    if (viewMonth === 0) { setViewMonth(11); setViewYear((y) => y - 1); }
    else setViewMonth((m) => m - 1);
  };
  const goToNextMonth = () => {
    if (viewMonth === 11) { setViewMonth(0); setViewYear((y) => y + 1); }
    else setViewMonth((m) => m + 1);
  };
  const goToToday = () => {
    const now = new Date();
    setSelectedDate(now);
    setViewYear(now.getFullYear());
    setViewMonth(now.getMonth());
  };

  // Week navigation
  const goToPrevWeek = () => {
    const prev = new Date(selectedDate);
    prev.setDate(prev.getDate() - 7);
    setSelectedDate(prev);
    setViewYear(prev.getFullYear());
    setViewMonth(prev.getMonth());
  };
  const goToNextWeek = () => {
    const next = new Date(selectedDate);
    next.setDate(next.getDate() + 7);
    setSelectedDate(next);
    setViewYear(next.getFullYear());
    setViewMonth(next.getMonth());
  };

  useFocusEffect(
    useCallback(() => {
      getUserProfile().then((p) => {
        setProtocols(p.protocols);
        setSavedStack(p.savedStack);
      });
    }, [])
  );

  // Get protocols scheduled for the selected date
  const scheduledProtocols: ScheduledProtocol[] = protocols
    .map((entry) => {
      const peptide = peptides.find((p) => p.id === entry.peptideId);
      if (!peptide) return null;
      const scheduled = isDateScheduled(entry, selectedDateStr);
      if (!scheduled) return null;
      const isCompleted = (entry.completedDates ?? []).includes(selectedDateStr);
      const cycle = getCycleProgress(entry);
      return { entry, peptide, isCompleted, cycle };
    })
    .filter((p): p is ScheduledProtocol => p !== null);

  // Group by time of day
  const grouped = {
    morning: scheduledProtocols.filter((p) => p.entry.timeOfDay === 'morning'),
    evening: scheduledProtocols.filter((p) => p.entry.timeOfDay === 'evening'),
    bedtime: scheduledProtocols.filter((p) => p.entry.timeOfDay === 'bedtime'),
  };

  const completedCount = scheduledProtocols.filter((p) => p.isCompleted).length;
  const totalCount = scheduledProtocols.length;
  const isToday = selectedDateStr === today;

  const hasScheduledOnDate = (dateStr: string) =>
    protocols.some((entry) => isDateScheduled(entry, dateStr));

  // Get protocols for a specific date (for week grid cards)
  const getProtocolsForDate = (dateStr: string) =>
    protocols
      .map((entry) => {
        const peptide = peptides.find((p) => p.id === entry.peptideId);
        if (!peptide) return null;
        if (!isDateScheduled(entry, dateStr)) return null;
        const isCompleted = (entry.completedDates ?? []).includes(dateStr);
        return { entry, peptide, isCompleted };
      })
      .filter(Boolean) as { entry: ProtocolEntry; peptide: Peptide; isCompleted: boolean }[];

  const handleToggle = async (peptideId: string, dateStr?: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    const targetDate = dateStr ?? selectedDateStr;
    await toggleProtocolCompletion(peptideId, targetDate);
    const p = await getUserProfile();
    setProtocols(p.protocols);
  };

  const hasProtocols = protocols.length > 0;

  // Completed cycle protocols
  const completedCycles = protocols
    .map((entry) => {
      const peptide = peptides.find((p) => p.id === entry.peptideId);
      if (!peptide) return null;
      const cycle = getCycleProgress(entry);
      if (!cycle.isComplete) return null;
      return { entry, peptide, cycle };
    })
    .filter(Boolean) as { entry: ProtocolEntry; peptide: Peptide; cycle: { week: number; total: number; isComplete: boolean } }[];

  // Stack peptides for "Your Stack" section
  const stackPeptides = useMemo(
    () => savedStack.map((id) => peptides.find((p) => p.id === id)).filter(Boolean) as Peptide[],
    [savedStack]
  );

  return (
    <GradientBackground>
      <SafeAreaView style={styles.safe} edges={['top']}>
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Header */}
          <Animated.View entering={FadeIn.duration(500)}>
            <Text style={styles.title}>My Protocol</Text>
            {hasProtocols && (
              <Text style={styles.subtitle}>
                {isToday
                  ? totalCount > 0
                    ? `${completedCount}/${totalCount} completed today`
                    : 'Rest day — no injections scheduled'
                  : totalCount > 0
                  ? `${completedCount}/${totalCount} on this day`
                  : 'No injections scheduled'}
              </Text>
            )}
          </Animated.View>

          {/* View toggle */}
          <Animated.View entering={FadeInUp.delay(50).duration(400)} style={styles.toggleRow}>
            <TouchableOpacity
              style={[styles.toggleBtn, calendarView === 'week' && styles.toggleBtnActive]}
              onPress={() => setCalendarView('week')}
              activeOpacity={0.7}
            >
              <Text style={[styles.toggleText, calendarView === 'week' && styles.toggleTextActive]}>
                Week
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.toggleBtn, calendarView === 'month' && styles.toggleBtnActive]}
              onPress={() => setCalendarView('month')}
              activeOpacity={0.7}
            >
              <Text style={[styles.toggleText, calendarView === 'month' && styles.toggleTextActive]}>
                Month
              </Text>
            </TouchableOpacity>
          </Animated.View>

          {/* Progress bar (when there are items today) */}
          {hasProtocols && totalCount > 0 && isToday && (
            <Animated.View entering={FadeInUp.delay(80).duration(400)} style={styles.progressContainer}>
              <View style={styles.progressBar}>
                <View
                  style={[
                    styles.progressFill,
                    { width: `${totalCount > 0 ? (completedCount / totalCount) * 100 : 0}%` },
                  ]}
                />
              </View>
            </Animated.View>
          )}

          {calendarView === 'week' ? (
            /* ====== WEEK VIEW ====== */
            <Animated.View entering={FadeInUp.delay(100).duration(400)}>
              {/* Week navigation */}
              <View style={styles.weekNav}>
                <TouchableOpacity onPress={goToPrevWeek} style={styles.monthNavBtn} activeOpacity={0.7}>
                  <ChevronLeft size={20} color={colors.text} />
                </TouchableOpacity>
                <TouchableOpacity onPress={goToToday} activeOpacity={0.7}>
                  <Text style={styles.monthTitle}>{formatWeekRange(weekDates)}</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={goToNextWeek} style={styles.monthNavBtn} activeOpacity={0.7}>
                  <ChevronRight size={20} color={colors.text} />
                </TouchableOpacity>
              </View>

              {/* 7-column week grid */}
              <View style={styles.weekGrid}>
                {weekDates.map((date, colIdx) => {
                  const dateStr = date.toISOString().split('T')[0];
                  const isCurrentDay = dateStr === today;
                  const dayProtocols = getProtocolsForDate(dateStr);

                  return (
                    <View key={dateStr} style={styles.weekColumn}>
                      {/* Day header */}
                      <TouchableOpacity
                        style={[styles.weekDayHeader, isCurrentDay && styles.weekDayHeaderToday]}
                        onPress={() => setSelectedDate(date)}
                        activeOpacity={0.7}
                      >
                        <Text style={[styles.weekDayName, isCurrentDay && styles.weekDayNameToday]}>
                          {DAY_HEADERS[colIdx]}
                        </Text>
                        <Text style={[styles.weekDayNum, isCurrentDay && styles.weekDayNumToday]}>
                          {date.getDate()}
                        </Text>
                      </TouchableOpacity>

                      {/* Stacked protocol cards */}
                      {dayProtocols.map((item) => {
                        const timeColor = TIME_COLORS[item.entry.timeOfDay] ?? TIME_COLORS.morning;
                        return (
                          <TouchableOpacity
                            key={item.peptide.id}
                            style={[
                              styles.weekCard,
                              {
                                backgroundColor: timeColor.bg,
                                borderColor: timeColor.border,
                              },
                              item.isCompleted && styles.weekCardCompleted,
                            ]}
                            onPress={() => handleToggle(item.peptide.id, dateStr)}
                            activeOpacity={0.7}
                          >
                            {item.isCompleted && (
                              <View style={styles.weekCardCheck}>
                                <Check size={8} color={colors.bg} />
                              </View>
                            )}
                            <Text
                              style={[styles.weekCardName, { color: timeColor.text }]}
                              numberOfLines={2}
                            >
                              {item.peptide.name}
                            </Text>
                            <Text style={[styles.weekCardTime, { color: timeColor.text }]}>
                              {TIME_SHORT[item.entry.timeOfDay]}
                            </Text>
                          </TouchableOpacity>
                        );
                      })}
                    </View>
                  );
                })}
              </View>

              {/* Your Stack section (week view only) */}
              {stackPeptides.length > 0 && (
                <View style={styles.stackSection}>
                  <View style={styles.stackSectionHeader}>
                    <Syringe size={16} color={colors.accent} />
                    <Text style={styles.stackSectionTitle}>Your Stack</Text>
                  </View>
                  {stackPeptides.map((pep) => (
                    <TouchableOpacity
                      key={pep.id}
                      style={styles.stackRow}
                      onPress={() => navigation.navigate('PeptideDetail', { peptideId: pep.id })}
                      activeOpacity={0.7}
                    >
                      <Text style={styles.stackRowName}>{pep.name}</Text>
                      <ChevronRight size={16} color={colors.textTertiary} />
                    </TouchableOpacity>
                  ))}
                </View>
              )}

              {savedStack.length === 0 && !hasProtocols && (
                <View style={styles.emptyState}>
                  <CalendarDays size={56} color={colors.textTertiary} />
                  <Text style={styles.emptyTitle}>No protocols set up yet</Text>
                  <Text style={styles.emptyText}>
                    Add peptides to your stack and set up dosing schedules to track your injections here.
                  </Text>
                  <GoldButton
                    title="Explore Peptides"
                    variant="outlined"
                    onPress={() => navigation.getParent()?.navigate('DatabaseTab')}
                  />
                </View>
              )}
            </Animated.View>
          ) : (
            /* ====== MONTH VIEW ====== */
            <>
              <Animated.View entering={FadeInUp.delay(100).duration(400)} style={styles.calendarContainer}>
                {/* Month navigation */}
                <View style={styles.monthNav}>
                  <TouchableOpacity onPress={goToPrevMonth} style={styles.monthNavBtn} activeOpacity={0.7}>
                    <ChevronLeft size={20} color={colors.text} />
                  </TouchableOpacity>
                  <TouchableOpacity onPress={goToToday} activeOpacity={0.7}>
                    <Text style={styles.monthTitle}>
                      {MONTH_NAMES[viewMonth]} {viewYear}
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity onPress={goToNextMonth} style={styles.monthNavBtn} activeOpacity={0.7}>
                    <ChevronRight size={20} color={colors.text} />
                  </TouchableOpacity>
                </View>

                {/* Day-of-week headers */}
                <View style={styles.calendarRow}>
                  {DAY_HEADERS.map((d) => (
                    <View key={d} style={styles.calendarHeaderCell}>
                      <Text style={styles.calendarHeaderText}>{d}</Text>
                    </View>
                  ))}
                </View>

                {/* Date grid */}
                {Array.from({ length: monthGrid.length / 7 }, (_, rowIdx) => (
                  <View key={rowIdx} style={styles.calendarRow}>
                    {monthGrid.slice(rowIdx * 7, rowIdx * 7 + 7).map((cell) => {
                      const isSelected = cell.dateStr === selectedDateStr;
                      const isCurrentDay = cell.dateStr === today;
                      const hasScheduled = hasScheduledOnDate(cell.dateStr);

                      return (
                        <TouchableOpacity
                          key={cell.dateStr}
                          style={[
                            styles.calendarCell,
                            isSelected && styles.calendarCellSelected,
                            isCurrentDay && !isSelected && styles.calendarCellToday,
                          ]}
                          onPress={() => {
                            setSelectedDate(cell.date);
                            if (!cell.isCurrentMonth) {
                              setViewYear(cell.date.getFullYear());
                              setViewMonth(cell.date.getMonth());
                            }
                          }}
                          activeOpacity={0.7}
                        >
                          <Text
                            style={[
                              styles.calendarDayText,
                              !cell.isCurrentMonth && styles.calendarDayOutside,
                              isSelected && styles.calendarDaySelected,
                              isCurrentDay && !isSelected && styles.calendarDayTodayText,
                            ]}
                          >
                            {cell.day}
                          </Text>
                          {hasScheduled && !isSelected && <View style={styles.calendarDot} />}
                          {hasScheduled && isSelected && <View style={styles.calendarDotSelected} />}
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                ))}
              </Animated.View>

              {!hasProtocols ? (
                <Animated.View entering={FadeInUp.delay(200).duration(500)} style={styles.emptyState}>
                  <CalendarDays size={56} color={colors.textTertiary} />
                  <Text style={styles.emptyTitle}>No protocols set up yet</Text>
                  <Text style={styles.emptyText}>
                    Add peptides to your stack and set up dosing schedules to track your injections here.
                  </Text>
                  {savedStack.length > 0 ? (
                    <GoldButton
                      title="Set Up Protocol"
                      variant="outlined"
                      onPress={() => navigation.navigate('MyStack')}
                    />
                  ) : (
                    <GoldButton
                      title="Explore Peptides"
                      variant="outlined"
                      onPress={() => navigation.getParent()?.navigate('DatabaseTab')}
                    />
                  )}
                </Animated.View>
              ) : totalCount === 0 ? (
                <Animated.View entering={FadeIn.duration(400)} style={styles.restDay}>
                  <Pause size={32} color={colors.textTertiary} />
                  <Text style={styles.restDayTitle}>
                    {isToday ? 'Rest Day' : 'No Injections'}
                  </Text>
                  <Text style={styles.restDayText}>
                    {isToday
                      ? 'No injections scheduled today. Enjoy the recovery.'
                      : 'Nothing scheduled for this day.'}
                  </Text>
                </Animated.View>
              ) : (
                <View style={styles.checklistContainer}>
                  {(['morning', 'evening', 'bedtime'] as const).map((timeSlot, groupIndex) => {
                    const items = grouped[timeSlot];
                    if (items.length === 0) return null;

                    return (
                      <Animated.View
                        key={timeSlot}
                        entering={FadeInUp.delay(200 + groupIndex * 100).duration(400)}
                      >
                        <View style={styles.timeHeader}>
                          <Text style={styles.timeEmoji}>{TIME_ICONS[timeSlot]}</Text>
                          <Text style={styles.timeLabel}>{TIME_LABELS[timeSlot]}</Text>
                        </View>

                        {items.map((protocol) => (
                          <TouchableOpacity
                            key={protocol.peptide.id}
                            style={[
                              styles.protocolCard,
                              protocol.isCompleted && styles.protocolCardCompleted,
                            ]}
                            onPress={() => handleToggle(protocol.peptide.id)}
                            activeOpacity={0.7}
                          >
                            <View style={styles.checkCircle}>
                              {protocol.isCompleted ? (
                                <View style={styles.checkCircleFilled}>
                                  <Check size={14} color={colors.bg} />
                                </View>
                              ) : (
                                <Circle size={24} color={colors.textTertiary} />
                              )}
                            </View>
                            <View style={styles.protocolInfo}>
                              <Text
                                style={[
                                  styles.protocolName,
                                  protocol.isCompleted && styles.protocolNameCompleted,
                                ]}
                              >
                                {protocol.peptide.name}
                              </Text>
                              <View style={styles.protocolMeta}>
                                <Syringe size={12} color={colors.textTertiary} />
                                <Text style={styles.protocolDose}>
                                  {protocol.entry.doseAmount}
                                </Text>
                              </View>
                              <View style={styles.cycleRow}>
                                <Text style={styles.cycleText}>
                                  Week {protocol.cycle.week}/{protocol.cycle.total}
                                </Text>
                                <View style={styles.cycleBar}>
                                  <View
                                    style={[
                                      styles.cycleFill,
                                      {
                                        width: `${(protocol.cycle.week / protocol.cycle.total) * 100}%`,
                                      },
                                    ]}
                                  />
                                </View>
                              </View>
                            </View>
                            <TouchableOpacity
                              style={styles.detailBtn}
                              onPress={() =>
                                navigation.navigate('SetupProtocol', {
                                  peptideId: protocol.peptide.id,
                                })
                              }
                              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                            >
                              <ChevronRight size={18} color={colors.textTertiary} />
                            </TouchableOpacity>
                          </TouchableOpacity>
                        ))}
                      </Animated.View>
                    );
                  })}
                </View>
              )}
            </>
          )}

          {/* Completed cycles (both views) */}
          {completedCycles.length > 0 && (
            <Animated.View entering={FadeInUp.delay(400).duration(400)}>
              <View style={styles.completedSection}>
                <View style={styles.completedHeader}>
                  <Trophy size={16} color={colors.accent} />
                  <Text style={styles.completedTitle}>Completed Cycles</Text>
                </View>
                {completedCycles.map((item) => (
                  <View key={item.entry.peptideId} style={styles.completedCard}>
                    <View style={styles.completedInfo}>
                      <Text style={styles.completedName}>{item.peptide.name}</Text>
                      <Text style={styles.completedMeta}>
                        {item.cycle.total} week cycle complete
                      </Text>
                    </View>
                    <TouchableOpacity
                      style={styles.restartBtn}
                      onPress={() =>
                        navigation.navigate('SetupProtocol', {
                          peptideId: item.entry.peptideId,
                        })
                      }
                      activeOpacity={0.7}
                    >
                      <Text style={styles.restartBtnText}>Restart</Text>
                    </TouchableOpacity>
                  </View>
                ))}
              </View>
            </Animated.View>
          )}

          {/* Quick link to My Stack (month view only) */}
          {hasProtocols && calendarView === 'month' && (
            <Animated.View entering={FadeInUp.delay(500).duration(400)}>
              <TouchableOpacity
                style={styles.stackLink}
                onPress={() => navigation.navigate('MyStack')}
                activeOpacity={0.7}
              >
                <Layers size={18} color={colors.accent} />
                <Text style={styles.stackLinkText}>View My Stack</Text>
                <ChevronRight size={16} color={colors.textTertiary} />
              </TouchableOpacity>
            </Animated.View>
          )}

          {/* Premium upsell */}
          {!isPremium && hasProtocols && (
            <Animated.View entering={FadeInUp.delay(600).duration(400)}>
              <View style={styles.upsellBanner}>
                <Text style={styles.upsellText}>
                  Upgrade to track unlimited protocols and get injection reminders.
                </Text>
                <GoldButton
                  title="Unlock Pro"
                  onPress={() => navigation.navigate('Paywall', { context: 'protocol' })}
                />
              </View>
            </Animated.View>
          )}
        </ScrollView>
      </SafeAreaView>
    </GradientBackground>
  );
}

export function ProtocolScreen(props: Props) {
  return (
    <ProtocolErrorBoundary>
      <ProtocolScreenInner {...props} />
    </ProtocolErrorBoundary>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 24,
    paddingTop: 20,
    paddingBottom: 100,
  },
  title: {
    fontFamily: fonts.serif,
    fontSize: 28,
    color: colors.text,
    marginBottom: 4,
  },
  subtitle: {
    fontFamily: fonts.sans,
    fontSize: 14,
    color: colors.textSecondary,
    marginBottom: 4,
  },
  // Toggle
  toggleRow: {
    flexDirection: 'row',
    backgroundColor: colors.bgCard,
    borderRadius: 12,
    padding: 3,
    marginTop: 12,
    borderWidth: 1,
    borderColor: colors.border,
  },
  toggleBtn: {
    flex: 1,
    paddingVertical: 8,
    alignItems: 'center',
    borderRadius: 10,
  },
  toggleBtnActive: {
    backgroundColor: colors.accent,
  },
  toggleText: {
    fontFamily: fonts.sans,
    fontSize: 13,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  toggleTextActive: {
    color: colors.bg,
  },
  // Progress bar
  progressContainer: {
    marginTop: 12,
  },
  progressBar: {
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.bgElevated,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 2,
    backgroundColor: colors.accent,
  },
  // Week view
  weekNav: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 16,
    marginBottom: 12,
  },
  weekGrid: {
    flexDirection: 'row',
    gap: 4,
    marginBottom: 20,
  },
  weekColumn: {
    flex: 1,
    gap: 4,
  },
  weekDayHeader: {
    alignItems: 'center',
    paddingVertical: 8,
    borderRadius: 10,
    marginBottom: 4,
  },
  weekDayHeaderToday: {
    backgroundColor: colors.accentSurface,
    borderWidth: 1,
    borderColor: colors.accentBorder,
  },
  weekDayName: {
    fontFamily: fonts.sans,
    fontSize: 10,
    fontWeight: '500',
    color: colors.textTertiary,
    textTransform: 'uppercase',
    letterSpacing: 0.3,
  },
  weekDayNameToday: {
    color: colors.accent,
  },
  weekDayNum: {
    fontFamily: fonts.sans,
    fontSize: 15,
    fontWeight: '600',
    color: colors.text,
    marginTop: 2,
  },
  weekDayNumToday: {
    color: colors.accent,
  },
  weekCard: {
    borderRadius: 8,
    borderWidth: 1,
    paddingHorizontal: 4,
    paddingVertical: 6,
  },
  weekCardCompleted: {
    opacity: 0.45,
  },
  weekCardCheck: {
    position: 'absolute',
    top: 3,
    right: 3,
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  weekCardName: {
    fontFamily: fonts.sans,
    fontSize: 9,
    fontWeight: '600',
    lineHeight: 12,
  },
  weekCardTime: {
    fontFamily: fonts.sans,
    fontSize: 8,
    marginTop: 2,
    opacity: 0.7,
  },
  // Your Stack section
  stackSection: {
    marginTop: 4,
    marginBottom: 8,
  },
  stackSectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 10,
  },
  stackSectionTitle: {
    fontFamily: fonts.serif,
    fontSize: 16,
    color: colors.text,
  },
  stackRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.bgCard,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    paddingVertical: 14,
    paddingHorizontal: 16,
    marginBottom: 6,
  },
  stackRowName: {
    flex: 1,
    fontFamily: fonts.sans,
    fontSize: 14,
    fontWeight: '500',
    color: colors.accent,
  },
  // Month calendar
  calendarContainer: {
    backgroundColor: colors.bgCard,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 12,
    marginTop: 16,
    marginBottom: 24,
  },
  monthNav: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  monthNavBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  monthTitle: {
    fontFamily: fonts.serif,
    fontSize: 17,
    color: colors.text,
  },
  calendarRow: {
    flexDirection: 'row',
  },
  calendarHeaderCell: {
    flex: 1,
    alignItems: 'center',
    paddingBottom: 8,
  },
  calendarHeaderText: {
    fontFamily: fonts.sans,
    fontSize: 11,
    fontWeight: '500',
    color: colors.textTertiary,
  },
  calendarCell: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 6,
    minHeight: 40,
    borderRadius: 10,
  },
  calendarCellSelected: {
    backgroundColor: colors.accent,
  },
  calendarCellToday: {
    borderWidth: 1,
    borderColor: colors.accent,
  },
  calendarDayText: {
    fontFamily: fonts.sans,
    fontSize: 14,
    fontWeight: '500',
    color: colors.text,
  },
  calendarDayOutside: {
    color: colors.textTertiary,
    opacity: 0.4,
  },
  calendarDaySelected: {
    color: colors.bg,
    fontWeight: '700',
  },
  calendarDayTodayText: {
    color: colors.accent,
    fontWeight: '600',
  },
  calendarDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.accent,
    marginTop: 2,
  },
  calendarDotSelected: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.bg,
    marginTop: 2,
  },
  // Empty states
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
    gap: 12,
  },
  emptyTitle: {
    fontFamily: fonts.serif,
    fontSize: 20,
    color: colors.text,
  },
  emptyText: {
    fontFamily: fonts.sans,
    fontSize: 14,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 21,
    marginBottom: 8,
  },
  // Rest day
  restDay: {
    alignItems: 'center',
    paddingVertical: 48,
    gap: 10,
  },
  restDayTitle: {
    fontFamily: fonts.serif,
    fontSize: 18,
    color: colors.text,
  },
  restDayText: {
    fontFamily: fonts.sans,
    fontSize: 14,
    color: colors.textTertiary,
    textAlign: 'center',
    lineHeight: 20,
  },
  // Checklist
  checklistContainer: {
    gap: 8,
  },
  timeHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
    marginTop: 8,
  },
  timeEmoji: {
    fontSize: 16,
  },
  timeLabel: {
    fontFamily: fonts.serif,
    fontSize: 16,
    color: colors.text,
  },
  protocolCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.bgCard,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 14,
    marginBottom: 8,
  },
  protocolCardCompleted: {
    borderColor: colors.accentBorder,
    backgroundColor: colors.accentSurface,
  },
  checkCircle: {
    marginRight: 12,
  },
  checkCircleFilled: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  protocolInfo: {
    flex: 1,
  },
  protocolName: {
    fontFamily: fonts.serif,
    fontSize: 16,
    color: colors.accent,
    marginBottom: 4,
  },
  protocolNameCompleted: {
    color: colors.textSecondary,
  },
  protocolMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 6,
  },
  protocolDose: {
    fontFamily: fonts.sans,
    fontSize: 12,
    color: colors.textSecondary,
  },
  cycleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  cycleText: {
    fontFamily: fonts.sans,
    fontSize: 11,
    color: colors.textTertiary,
    minWidth: 65,
  },
  cycleBar: {
    flex: 1,
    height: 3,
    borderRadius: 2,
    backgroundColor: colors.bgElevated,
    overflow: 'hidden',
  },
  cycleFill: {
    height: '100%',
    borderRadius: 2,
    backgroundColor: colors.accent,
  },
  detailBtn: {
    padding: 8,
  },
  // Completed cycles
  completedSection: {
    marginTop: 24,
    gap: 10,
  },
  completedHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 4,
  },
  completedTitle: {
    fontFamily: fonts.serif,
    fontSize: 16,
    color: colors.text,
  },
  completedCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.bgCard,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.accentBorder,
    padding: 14,
  },
  completedInfo: {
    flex: 1,
  },
  completedName: {
    fontFamily: fonts.serif,
    fontSize: 15,
    color: colors.accent,
    marginBottom: 2,
  },
  completedMeta: {
    fontFamily: fonts.sans,
    fontSize: 12,
    color: colors.textTertiary,
  },
  restartBtn: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.accent,
  },
  restartBtnText: {
    fontFamily: fonts.sans,
    fontSize: 12,
    fontWeight: '600',
    color: colors.accent,
  },
  // Stack link
  stackLink: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    marginTop: 16,
    backgroundColor: colors.bgCard,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
  },
  stackLinkText: {
    fontFamily: fonts.sans,
    fontSize: 14,
    fontWeight: '500',
    color: colors.accent,
    flex: 1,
  },
  // Upsell
  upsellBanner: {
    backgroundColor: colors.bgElevated,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.accentBorder,
    padding: 20,
    marginTop: 20,
    gap: 16,
  },
  upsellText: {
    fontFamily: fonts.sans,
    fontSize: 14,
    color: colors.textSecondary,
    lineHeight: 21,
    textAlign: 'center',
  },
});

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { FlatList, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Animated, { FadeIn } from 'react-native-reanimated';
import { SearchX } from 'lucide-react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { colors, fonts, spacing } from '../../theme';
import { GradientBackground } from '../../components/GradientBackground';
import { SearchBar } from '../../components/SearchBar';
import { PeptideCard } from '../../components/PeptideCard';
import { peptides } from '../../data/peptides';
import { goals } from '../../data/goals';
import { GoalId, Peptide } from '../../types';

type Props = NativeStackScreenProps<any>;

export function DatabaseScreen({ navigation }: Props) {
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [activeGoal, setActiveGoal] = useState<GoalId | null>(null);
  const debounceTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (debounceTimer.current) clearTimeout(debounceTimer.current);
    debounceTimer.current = setTimeout(() => {
      setDebouncedSearch(search);
    }, 300);
    return () => {
      if (debounceTimer.current) clearTimeout(debounceTimer.current);
    };
  }, [search]);

  const filtered = useMemo(() => {
    let results: Peptide[] = peptides;

    if (debouncedSearch.trim()) {
      const query = debouncedSearch.trim().toLowerCase();
      results = results.filter((p) =>
        p.name.toLowerCase().includes(query),
      );
    }

    if (activeGoal) {
      results = results.filter((p) => p.goals.includes(activeGoal));
    }

    return results;
  }, [debouncedSearch, activeGoal]);

  const renderItem = ({ item }: { item: Peptide }) => (
    <PeptideCard
      peptide={item}
      onPress={() => navigation.navigate('PeptideDetail', { peptideId: item.id })}
    />
  );

  return (
    <GradientBackground>
      <SafeAreaView style={styles.container} edges={['top']}>
        <Animated.View entering={FadeIn.duration(500)} style={styles.inner}>
          <View style={styles.searchContainer}>
            <SearchBar value={search} onChangeText={setSearch} />
          </View>

          <View style={styles.filtersContainer}>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.filtersContent}
            >
              <TouchableOpacity
                style={[styles.chip, !activeGoal && styles.chipActive]}
                onPress={() => setActiveGoal(null)}
                activeOpacity={0.7}
              >
                <Text style={[styles.chipText, !activeGoal && styles.chipTextActive]}>
                  All
                </Text>
              </TouchableOpacity>

              {goals.map((goal) => (
                <TouchableOpacity
                  key={goal.id}
                  style={[styles.chip, activeGoal === goal.id && styles.chipActive]}
                  onPress={() =>
                    setActiveGoal(activeGoal === goal.id ? null : goal.id)
                  }
                  activeOpacity={0.7}
                >
                  <Text
                    style={[
                      styles.chipText,
                      activeGoal === goal.id && styles.chipTextActive,
                    ]}
                  >
                    {goal.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>

          <FlatList
            data={filtered}
            keyExtractor={(item) => item.id}
            renderItem={renderItem}
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
            ListEmptyComponent={
              <View style={styles.emptyContainer}>
                <SearchX size={56} color={colors.textTertiary} />
                <Text style={styles.emptyText}>No peptides found</Text>
                <Text style={styles.emptySubtext}>
                  Try adjusting your search or filters
                </Text>
              </View>
            }
          />
        </Animated.View>
      </SafeAreaView>
    </GradientBackground>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  inner: {
    flex: 1,
  },
  searchContainer: {
    paddingHorizontal: 20,
    paddingTop: spacing.base,
    paddingBottom: spacing.sm,
  },
  filtersContainer: {
    marginBottom: spacing.base,
  },
  filtersContent: {
    paddingHorizontal: 20,
    gap: 8,
  },
  chip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: colors.bgElevated,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  chipActive: {
    backgroundColor: colors.accentSurface,
    borderColor: colors.accentBorder,
  },
  chipText: {
    fontFamily: fonts.sans,
    fontSize: 13,
    color: colors.textSecondary,
    fontWeight: '500',
  },
  chipTextActive: {
    color: colors.accent,
  },
  listContent: {
    paddingHorizontal: 20,
    paddingBottom: 100,
  },
  emptyContainer: {
    paddingTop: spacing.xxl,
    alignItems: 'center',
    gap: 12,
  },
  emptyText: {
    fontFamily: fonts.sans,
    fontSize: 15,
    color: colors.textSecondary,
  },
  emptySubtext: {
    fontFamily: fonts.sans,
    fontSize: 13,
    color: colors.textTertiary,
    textAlign: 'center',
  },
});

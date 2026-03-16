import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { ArrowLeft, Layers, Trash2, CalendarDays, Check } from 'lucide-react-native';
import Animated, { FadeIn, FadeInUp } from 'react-native-reanimated';
import { GradientBackground } from '../../components/GradientBackground';
import { GoldButton } from '../../components/GoldButton';
import { GoalChip } from '../../components/GoalChip';
import { colors, fonts } from '../../theme';
import { peptides } from '../../data/peptides';
import { getUserProfile, removeFromStack, FREE_STACK_LIMIT } from '../../utils/storage';
import { usePremium } from '../../hooks/usePremium';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { Peptide, ProtocolEntry } from '../../types';

type Props = NativeStackScreenProps<any>;

export function MyStackScreen({ navigation, route }: Props) {
  const { isPremium } = usePremium();
  const canGoBack = navigation.canGoBack();
  const [stackPeptides, setStackPeptides] = useState<Peptide[]>([]);
  const [protocols, setProtocols] = useState<ProtocolEntry[]>([]);

  useFocusEffect(
    useCallback(() => {
      getUserProfile().then((p) => {
        const items = p.savedStack
          .map((id) => peptides.find((pep) => pep.id === id))
          .filter(Boolean) as Peptide[];
        setStackPeptides(items);
        setProtocols(p.protocols);
      });
    }, [])
  );

  const handleRemove = (peptide: Peptide) => {
    Alert.alert('Remove', `Remove ${peptide.name} from your stack?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Remove',
        style: 'destructive',
        onPress: async () => {
          await removeFromStack(peptide.id);
          setStackPeptides((prev) => prev.filter((p) => p.id !== peptide.id));
        },
      },
    ]);
  };

  return (
    <GradientBackground>
      <SafeAreaView style={styles.safe}>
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
          <Text style={styles.title}>My Stack</Text>
          <Text style={styles.count}>
            {isPremium
              ? `${stackPeptides.length} peptide${stackPeptides.length !== 1 ? 's' : ''}`
              : `${stackPeptides.length}/${FREE_STACK_LIMIT} free slots used · Upgrade for unlimited`}
          </Text>
        </View>

        {stackPeptides.length === 0 ? (
          <Animated.View entering={FadeIn.duration(600)} style={styles.empty}>
            <Layers size={56} color={colors.textTertiary} />
            <Text style={styles.emptyText}>
              Start building your stack by exploring peptides and tapping "Add to Stack."
            </Text>
            <Text style={styles.emptySubtext}>
              Browse our library of 54+ peptides to find your perfect stack.
            </Text>
            <GoldButton
              title="Explore Peptides"
              variant="outlined"
              onPress={() => navigation.navigate('DatabaseTab')}
            />
          </Animated.View>
        ) : (
          <FlatList
            data={stackPeptides}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.list}
            showsVerticalScrollIndicator={false}
            ListFooterComponent={
              !isPremium ? (
                <View style={styles.upsellBanner}>
                  <Text style={styles.upsellBannerText}>
                    Upgrade to save unlimited peptides and build your complete protocol.
                  </Text>
                  <GoldButton
                    title="Unlock Pro"
                    onPress={() => navigation.navigate('Paywall', { context: 'stack' })}
                  />
                </View>
              ) : null
            }
            renderItem={({ item, index }) => (
              <Animated.View entering={FadeInUp.delay(index * 80).duration(400)}>
                <TouchableOpacity
                  style={styles.card}
                  onPress={() => navigation.navigate('PeptideDetail', { peptideId: item.id })}
                  activeOpacity={0.7}
                >
                  <View style={styles.cardContent}>
                    <Text style={styles.cardName}>{item.name}</Text>
                    <Text style={styles.cardDesc} numberOfLines={1}>
                      {item.shortDescription}
                    </Text>
                    <View style={styles.chips}>
                      {item.goals.slice(0, 3).map((g) => (
                        <GoalChip key={g} goalId={g} />
                      ))}
                    </View>
                  </View>
                  <View style={styles.cardActions}>
                    <TouchableOpacity
                      style={styles.actionBtn}
                      onPress={() =>
                        navigation.navigate('SetupProtocol' as any, { peptideId: item.id })
                      }
                      hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                    >
                      <CalendarDays size={18} color={colors.accent} />
                      {protocols.some((p) => p.peptideId === item.id) && (
                        <View style={styles.protocolDot} />
                      )}
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={styles.actionBtn}
                      onPress={() => handleRemove(item)}
                      hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                    >
                      <Trash2 size={18} color={colors.error} />
                    </TouchableOpacity>
                  </View>
                </TouchableOpacity>
              </Animated.View>
            )}
          />
        )}
      </SafeAreaView>
    </GradientBackground>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
  },
  backHeader: {
    paddingHorizontal: 24,
    paddingTop: 16,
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
  header: {
    paddingHorizontal: 24,
    paddingTop: 20,
    paddingBottom: 16,
  },
  title: {
    fontFamily: fonts.serif,
    fontSize: 28,
    color: colors.text,
    marginBottom: 4,
  },
  count: {
    fontFamily: fonts.sans,
    fontSize: 14,
    color: colors.textSecondary,
  },
  list: {
    paddingHorizontal: 20,
    paddingBottom: 100,
  },
  card: {
    flexDirection: 'row',
    backgroundColor: colors.bgCard,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 16,
    marginBottom: 12,
    alignItems: 'center',
  },
  cardContent: {
    flex: 1,
  },
  cardName: {
    fontFamily: fonts.serif,
    fontSize: 18,
    color: colors.accent,
    marginBottom: 4,
  },
  cardDesc: {
    fontFamily: fonts.sans,
    fontSize: 13,
    color: colors.textSecondary,
    marginBottom: 8,
  },
  chips: {
    flexDirection: 'row',
    gap: 6,
  },
  cardActions: {
    flexDirection: 'column',
    alignItems: 'center',
    gap: 8,
    marginLeft: 8,
  },
  actionBtn: {
    padding: 8,
    position: 'relative',
  },
  protocolDot: {
    position: 'absolute',
    top: 6,
    right: 6,
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: colors.success,
  },
  upsellBanner: {
    backgroundColor: colors.bgElevated,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.accentBorder,
    padding: 20,
    marginTop: 8,
    gap: 16,
  },
  upsellBannerText: {
    fontFamily: fonts.sans,
    fontSize: 14,
    color: colors.textSecondary,
    lineHeight: 21,
    textAlign: 'center',
  },
  empty: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
    gap: 12,
  },
  emptyText: {
    fontFamily: fonts.sans,
    fontSize: 15,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 22,
  },
  emptySubtext: {
    fontFamily: fonts.sans,
    fontSize: 13,
    color: colors.textTertiary,
    textAlign: 'center',
    lineHeight: 19,
    marginBottom: 4,
  },
});

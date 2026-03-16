import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Alert, Linking } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { X, Check, Lock } from 'lucide-react-native';
import Animated, { FadeInUp } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { GradientBackground } from '../../components/GradientBackground';
import { GoldButton } from '../../components/GoldButton';
import { colors, fonts } from '../../theme';
import { setPremium } from '../../utils/storage';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

// Update these URLs after enabling GitHub Pages on your repo
const PRIVACY_POLICY_URL = 'https://slmphatty.github.io/pepstack/privacy-policy.html';
const TERMS_URL = 'https://slmphatty.github.io/pepstack/terms.html';

type Props = NativeStackScreenProps<any>;

const features = [
  { label: 'Peptide names & descriptions', free: true, pro: true },
  { label: 'Goal-based recommendations', free: true, pro: true },
  { label: 'Dosing protocols', free: false, pro: true },
  { label: 'Stacking recommendations', free: false, pro: true },
  { label: 'Reconstitution guides', free: false, pro: true },
  { label: 'Side effects & timing', free: false, pro: true },
  { label: 'Save custom stacks', free: false, pro: true },
];

function getSubtitle(context?: string, peptideName?: string): string {
  switch (context) {
    case 'detail':
      return `Unlock the full ${peptideName ?? 'peptide'} protocol — dosing, timing, and stacking.`;
    case 'results':
      return 'See exactly how to dose and cycle your personalized stack.';
    case 'stack':
      return 'Save unlimited peptides and build your complete protocol.';
    case 'protocol':
      return 'Track unlimited protocols and never miss a dose.';
    default:
      return 'Get full access to dosing protocols, stacking guides, and more.';
  }
}

export function PaywallScreen({ navigation, route }: Props) {
  const params = route.params as { context?: string; peptideName?: string } | undefined;
  const [selected, setSelected] = useState<'monthly' | 'lifetime'>('lifetime');
  const [loading, setLoading] = useState(false);

  const handlePurchase = async () => {
    setLoading(true);
    await setPremium(true);
    setLoading(false);
    navigation.goBack();
  };

  return (
    <GradientBackground>
      <SafeAreaView style={styles.safe}>
        <TouchableOpacity
          style={styles.close}
          onPress={() => navigation.goBack()}
          accessibilityLabel="Close"
          accessibilityRole="button"
        >
          <X size={24} color={colors.textSecondary} />
        </TouchableOpacity>

        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          <Animated.View entering={FadeInUp.duration(500)}>
            <Text style={styles.title}>Unlock Everything</Text>
            <Text style={styles.subtitle}>
              {getSubtitle(params?.context, params?.peptideName)}
            </Text>
          </Animated.View>

          <Animated.View entering={FadeInUp.delay(200).duration(500)} style={styles.table}>
            <View style={styles.tableHeader}>
              <Text style={[styles.tableHeaderText, { flex: 1 }]}>Feature</Text>
              <Text style={[styles.tableHeaderText, styles.tableCol]}>Free</Text>
              <Text style={[styles.tableHeaderText, styles.tableCol, { color: colors.accent }]}>
                Pro
              </Text>
            </View>
            {features.map((f, i) => (
              <View key={i} style={styles.tableRow}>
                <Text style={[styles.featureText, { flex: 1 }]}>{f.label}</Text>
                <View style={styles.tableCol}>
                  {f.free ? (
                    <Check size={16} color={colors.success} />
                  ) : (
                    <Lock size={14} color={colors.textTertiary} />
                  )}
                </View>
                <View style={styles.tableCol}>
                  <Check size={16} color={colors.accent} />
                </View>
              </View>
            ))}
          </Animated.View>

          <Animated.View entering={FadeInUp.delay(400).duration(500)} style={styles.plans}>
            <TouchableOpacity
              style={[styles.planCard, selected === 'monthly' && styles.planSelected]}
              onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); setSelected('monthly'); }}
              activeOpacity={0.7}
            >
              <View style={styles.planRadio}>
                {selected === 'monthly' && <View style={styles.planRadioFill} />}
              </View>
              <View>
                <Text style={styles.planTitle}>Monthly</Text>
                <Text style={styles.planPrice}>$4.99/mo</Text>
              </View>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.planCard, styles.planLifetime, selected === 'lifetime' && styles.planSelected]}
              onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); setSelected('lifetime'); }}
              activeOpacity={0.7}
            >
              <View style={styles.bestValue}>
                <Text style={styles.bestValueText}>BEST VALUE</Text>
              </View>
              <View style={styles.planRadio}>
                {selected === 'lifetime' && <View style={styles.planRadioFill} />}
              </View>
              <View>
                <Text style={styles.planTitle}>Lifetime</Text>
                <Text style={styles.planPrice}>$14.99 once</Text>
              </View>
            </TouchableOpacity>
          </Animated.View>

          <Animated.View entering={FadeInUp.delay(600).duration(500)} style={styles.actions}>
            <GoldButton title="Purchase" onPress={handlePurchase} loading={loading} />

            <Text style={styles.disclosure}>
              {selected === 'monthly'
                ? 'Subscription automatically renews monthly at $4.99/mo unless cancelled at least 24 hours before the end of the current period. Manage subscriptions in your Apple ID settings.'
                : 'One-time purchase. No subscription required.'}
            </Text>

            <TouchableOpacity
              style={styles.restore}
              onPress={() =>
                Alert.alert(
                  'Restore Purchase',
                  'No previous purchases found. If you believe this is an error, please contact support.',
                  [{ text: 'OK' }]
                )
              }
            >
              <Text style={styles.restoreText}>Restore Purchase</Text>
            </TouchableOpacity>

            <View style={styles.legalLinks}>
              <TouchableOpacity onPress={() => Linking.openURL(PRIVACY_POLICY_URL)}>
                <Text style={styles.legalLinkText}>Privacy Policy</Text>
              </TouchableOpacity>
              <Text style={styles.legalSeparator}>·</Text>
              <TouchableOpacity onPress={() => Linking.openURL(TERMS_URL)}>
                <Text style={styles.legalLinkText}>Terms of Use</Text>
              </TouchableOpacity>
            </View>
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
  close: {
    position: 'absolute',
    top: 12,
    right: 20,
    zIndex: 10,
    padding: 8,
  },
  content: {
    paddingHorizontal: 24,
    paddingTop: 60,
    paddingBottom: 40,
  },
  title: {
    fontFamily: fonts.serif,
    fontSize: 34,
    color: colors.accent,
    marginBottom: 10,
  },
  subtitle: {
    fontFamily: fonts.sans,
    fontSize: 16,
    color: colors.textSecondary,
    lineHeight: 24,
    marginBottom: 32,
  },
  table: {
    backgroundColor: colors.bgCard,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 16,
    marginBottom: 28,
  },
  tableHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    marginBottom: 8,
  },
  tableHeaderText: {
    fontFamily: fonts.sans,
    fontWeight: '600',
    fontSize: 13,
    color: colors.textTertiary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  tableCol: {
    width: 50,
    alignItems: 'center',
  },
  tableRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
  },
  featureText: {
    fontFamily: fonts.sans,
    fontSize: 14,
    color: colors.text,
  },
  plans: {
    gap: 12,
    marginBottom: 28,
  },
  planCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.bgCard,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: colors.border,
    padding: 20,
    gap: 16,
  },
  planLifetime: {
    position: 'relative',
    overflow: 'hidden',
  },
  planSelected: {
    borderColor: colors.accent,
    backgroundColor: colors.accentSurface,
  },
  planRadio: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  planRadioFill: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: colors.accent,
  },
  planTitle: {
    fontFamily: fonts.sans,
    fontWeight: '600',
    fontSize: 17,
    color: colors.text,
    marginBottom: 2,
  },
  planPrice: {
    fontFamily: fonts.sans,
    fontSize: 14,
    color: colors.textSecondary,
  },
  bestValue: {
    position: 'absolute',
    top: 0,
    right: 0,
    backgroundColor: colors.accent,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderBottomLeftRadius: 10,
  },
  bestValueText: {
    fontFamily: fonts.sans,
    fontWeight: '700',
    fontSize: 9,
    color: '#0A0A0A',
    letterSpacing: 1,
  },
  actions: {
    gap: 16,
  },
  disclosure: {
    fontFamily: fonts.sans,
    fontSize: 11,
    color: colors.textTertiary,
    textAlign: 'center',
    lineHeight: 16,
    paddingHorizontal: 8,
  },
  restore: {
    alignItems: 'center',
    padding: 8,
  },
  restoreText: {
    fontFamily: fonts.sans,
    fontSize: 14,
    color: colors.textTertiary,
  },
  legalLinks: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },
  legalLinkText: {
    fontFamily: fonts.sans,
    fontSize: 12,
    color: colors.textTertiary,
    textDecorationLine: 'underline',
  },
  legalSeparator: {
    fontFamily: fonts.sans,
    fontSize: 12,
    color: colors.textTertiary,
  },
});

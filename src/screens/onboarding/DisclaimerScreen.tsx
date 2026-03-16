import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Check } from 'lucide-react-native';
import { colors, fonts, spacing } from '../../theme';
import { GoldButton } from '../../components/GoldButton';
import { GradientBackground } from '../../components/GradientBackground';
import { completeOnboarding } from '../../utils/storage';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

type Props = NativeStackScreenProps<any>;

const DISCLAIMER_TEXT =
  'This application is for educational and research purposes only. The information provided does not constitute medical advice, diagnosis, or treatment recommendations.\n\nAlways consult with a qualified healthcare provider before using any peptides or making changes to your health regimen.\n\nThe dosing protocols and information contained within this app are compiled from publicly available research and are intended solely for informational purposes.\n\nBy continuing, you acknowledge that you have read and understood this disclaimer.';

export function DisclaimerScreen({ navigation }: Props) {
  const [accepted, setAccepted] = useState(false);

  const handleComplete = async () => {
    await completeOnboarding();
    navigation.reset({ index: 0, routes: [{ name: 'MainTabs' }] });
  };

  return (
    <GradientBackground>
      <SafeAreaView style={styles.container}>
        <Text style={styles.heading}>Important Notice</Text>
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <Text style={styles.disclaimerText}>{DISCLAIMER_TEXT}</Text>
        </ScrollView>
        <View style={styles.footer}>
          <TouchableOpacity
            style={styles.checkboxRow}
            onPress={() => setAccepted((prev) => !prev)}
            activeOpacity={0.7}
          >
            <View style={[styles.checkbox, accepted && styles.checkboxChecked]}>
              {accepted && <Check size={16} color={colors.bg} strokeWidth={3} />}
            </View>
            <Text style={styles.checkboxLabel}>I understand and accept</Text>
          </TouchableOpacity>
          <GoldButton title="Continue" onPress={handleComplete} disabled={!accepted} />
        </View>
      </SafeAreaView>
    </GradientBackground>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: spacing.lg,
  },
  heading: {
    fontFamily: fonts.serif,
    fontSize: 28,
    color: colors.text,
    marginTop: spacing.lg,
    marginBottom: spacing.md,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 16,
  },
  disclaimerText: {
    fontFamily: fonts.sans,
    fontSize: 14,
    color: colors.textSecondary,
    lineHeight: 22,
  },
  footer: {
    paddingBottom: spacing.lg,
    gap: 20,
  },
  checkboxRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxChecked: {
    backgroundColor: colors.accent,
  },
  checkboxLabel: {
    fontFamily: fonts.sans,
    fontSize: 15,
    color: colors.text,
  },
});

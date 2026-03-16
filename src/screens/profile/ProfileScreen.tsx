import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, Linking } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { ChevronRight, Crown, RotateCcw, FileText, Info, Trash2, Shield } from 'lucide-react-native';
import Animated, { FadeInUp } from 'react-native-reanimated';
import Constants from 'expo-constants';
import { GradientBackground } from '../../components/GradientBackground';
import { PremiumBadge } from '../../components/PremiumBadge';
import { colors, fonts } from '../../theme';
import { getUserProfile, resetAll } from '../../utils/storage';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

// Update these URLs after enabling GitHub Pages on your repo
const PRIVACY_POLICY_URL = 'https://slmphatty.github.io/pepstack/privacy-policy.html';
const TERMS_URL = 'https://slmphatty.github.io/pepstack/terms.html';

type Props = NativeStackScreenProps<any>;

export function ProfileScreen({ navigation }: Props) {
  const [isPremium, setIsPremium] = useState(false);

  useFocusEffect(
    useCallback(() => {
      getUserProfile().then((p) => setIsPremium(p.isPremium));
    }, [])
  );

  const handleDeleteData = () => {
    Alert.alert(
      'Delete All My Data',
      'This will permanently delete your quiz results, saved stack, protocols, and all preferences. This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete Everything',
          style: 'destructive',
          onPress: async () => {
            await resetAll();
            Alert.alert('Data Deleted', 'All your data has been removed. Restart the app for a fresh start.');
          },
        },
      ]
    );
  };

  const sections = [
    {
      title: 'Account',
      items: [
        {
          icon: Crown,
          label: isPremium ? 'Pro Member' : 'Upgrade to Pro',
          right: isPremium ? <PremiumBadge /> : <ChevronRight size={18} color={colors.textTertiary} />,
          onPress: isPremium ? undefined : () => navigation.navigate('Paywall'),
        },
      ],
    },
    {
      title: 'Preferences',
      items: [
        {
          icon: RotateCcw,
          label: 'Retake Quiz',
          right: <ChevronRight size={18} color={colors.textTertiary} />,
          onPress: () => navigation.navigate('HomeTab', { screen: 'GoalSelection' }),
        },
      ],
    },
    {
      title: 'Legal',
      items: [
        {
          icon: FileText,
          label: 'Medical Disclaimer',
          right: <ChevronRight size={18} color={colors.textTertiary} />,
          onPress: () =>
            Alert.alert(
              'Medical Disclaimer',
              'This application is for educational and research purposes only. The information provided does not constitute medical advice, diagnosis, or treatment recommendations. Always consult with a qualified healthcare provider before using any peptides.',
              [{ text: 'OK' }]
            ),
        },
        {
          icon: Shield,
          label: 'Privacy Policy',
          right: <ChevronRight size={18} color={colors.textTertiary} />,
          onPress: () => Linking.openURL(PRIVACY_POLICY_URL),
        },
        {
          icon: FileText,
          label: 'Terms of Use',
          right: <ChevronRight size={18} color={colors.textTertiary} />,
          onPress: () => Linking.openURL(TERMS_URL),
        },
      ],
    },
    {
      title: 'App',
      items: [
        {
          icon: Info,
          label: 'Version',
          right: <Text style={styles.versionText}>{Constants.expoConfig?.version ?? '1.0.0'}</Text>,
          onPress: undefined,
        },
        {
          icon: Trash2,
          label: 'Delete All My Data',
          right: <ChevronRight size={18} color={colors.error} />,
          onPress: handleDeleteData,
          danger: true,
        },
      ],
    },
  ];

  return (
    <GradientBackground>
      <SafeAreaView style={styles.safe}>
        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          <Text style={styles.heading}>Settings</Text>

          {sections.map((section, si) => (
            <Animated.View
              key={section.title}
              entering={FadeInUp.delay(si * 80).duration(400)}
              style={styles.section}
            >
              <Text style={styles.sectionTitle}>{section.title}</Text>
              <View style={styles.sectionCard}>
                {section.items.map((item, ii) => (
                  <TouchableOpacity
                    key={ii}
                    style={[
                      styles.row,
                      ii < section.items.length - 1 && styles.rowBorder,
                    ]}
                    onPress={item.onPress}
                    disabled={!item.onPress}
                    activeOpacity={0.7}
                  >
                    <item.icon
                      size={20}
                      color={(item as any).danger ? colors.error : colors.textSecondary}
                    />
                    <Text
                      style={[
                        styles.rowLabel,
                        (item as any).danger && { color: colors.error },
                      ]}
                    >
                      {item.label}
                    </Text>
                    <View style={styles.rowRight}>{item.right}</View>
                  </TouchableOpacity>
                ))}
              </View>
            </Animated.View>
          ))}
        </ScrollView>
      </SafeAreaView>
    </GradientBackground>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 40,
  },
  heading: {
    fontFamily: fonts.serif,
    fontSize: 28,
    color: colors.text,
    marginBottom: 24,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontFamily: fonts.sans,
    fontWeight: '600',
    fontSize: 12,
    color: colors.textTertiary,
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 10,
    paddingLeft: 4,
  },
  sectionCard: {
    backgroundColor: colors.bgCard,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    gap: 14,
  },
  rowBorder: {
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  rowLabel: {
    flex: 1,
    fontFamily: fonts.sans,
    fontSize: 15,
    color: colors.text,
  },
  rowRight: {
    marginLeft: 'auto',
  },
  versionText: {
    fontFamily: fonts.sans,
    fontSize: 14,
    color: colors.textTertiary,
  },
});

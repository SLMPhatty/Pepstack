import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Animated, { FadeIn, FadeInUp } from 'react-native-reanimated';
import { colors, fonts, spacing } from '../../theme';
import { GoldButton } from '../../components/GoldButton';
import { GradientBackground } from '../../components/GradientBackground';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

type Props = NativeStackScreenProps<any>;

export function WelcomeScreen({ navigation }: Props) {
  return (
    <GradientBackground>
      <SafeAreaView style={styles.container}>
        <View style={styles.content}>
          <Animated.Text entering={FadeIn.duration(800)} style={styles.title}>
            PepStack
          </Animated.Text>
          <Animated.Text
            entering={FadeInUp.delay(300).duration(600)}
            style={styles.tagline}
          >
            Your personal peptide protocol
          </Animated.Text>
        </View>
        <Animated.View
          entering={FadeInUp.delay(600).duration(600)}
          style={styles.buttonContainer}
        >
          <GoldButton title="Get Started" onPress={() => navigation.navigate('Explainer')} />
        </Animated.View>
      </SafeAreaView>
    </GradientBackground>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'space-between',
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    fontFamily: fonts.serif,
    fontSize: 48,
    color: colors.accent,
    textAlign: 'center',
  },
  tagline: {
    fontFamily: fonts.sans,
    fontSize: 18,
    color: colors.textSecondary,
    textAlign: 'center',
    marginTop: spacing.md,
  },
  buttonContainer: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.lg,
  },
});

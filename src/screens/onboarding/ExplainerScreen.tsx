import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Animated, { FadeInUp } from 'react-native-reanimated';
import { Beaker, Target, Shield } from 'lucide-react-native';
import { colors, fonts, spacing } from '../../theme';
import { GoldButton } from '../../components/GoldButton';
import { GradientBackground } from '../../components/GradientBackground';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

type Props = NativeStackScreenProps<any>;

const features = [
  {
    Icon: Beaker,
    heading: 'Personalized Stacks',
    description: 'Get peptide recommendations tailored to your specific goals',
  },
  {
    Icon: Target,
    heading: 'Goal-Driven',
    description: 'Select your health objectives and discover what works',
  },
  {
    Icon: Shield,
    heading: 'Research-Backed',
    description: 'Detailed protocols grounded in published research',
  },
];

export function ExplainerScreen({ navigation }: Props) {
  return (
    <GradientBackground>
      <SafeAreaView style={styles.container}>
        <View style={styles.content}>
          {features.map((feature, index) => (
            <Animated.View
              key={feature.heading}
              entering={FadeInUp.delay(index * 120).duration(600)}
              style={styles.featureCard}
            >
              <View style={styles.iconContainer}>
                <feature.Icon size={32} color={colors.accent} />
              </View>
              <View style={styles.featureText}>
                <Text style={styles.featureHeading}>{feature.heading}</Text>
                <Text style={styles.featureDescription}>{feature.description}</Text>
              </View>
            </Animated.View>
          ))}
        </View>
        <View style={styles.buttonContainer}>
          <GoldButton title="Continue" onPress={() => navigation.navigate('Disclaimer')} />
        </View>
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
    paddingHorizontal: spacing.lg,
    gap: 32,
  },
  featureCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 16,
  },
  iconContainer: {
    width: 56,
    height: 56,
    borderRadius: 16,
    backgroundColor: 'rgba(212, 168, 84, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  featureText: {
    flex: 1,
  },
  featureHeading: {
    fontFamily: fonts.serif,
    fontSize: 20,
    color: colors.text,
    marginBottom: 6,
  },
  featureDescription: {
    fontFamily: fonts.sans,
    fontSize: 14,
    color: colors.textSecondary,
    lineHeight: 20,
  },
  buttonContainer: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.lg,
  },
});

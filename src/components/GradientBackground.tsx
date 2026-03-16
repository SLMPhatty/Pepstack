import React from 'react';
import { StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

interface Props {
  children: React.ReactNode;
  colors?: [string, string, ...string[]];
}

const defaultColors: [string, string, string] = ['#0A0A0A', '#111111', '#0A0A0A'];

export function GradientBackground({ children, colors }: Props) {
  return (
    <LinearGradient
      colors={colors ?? defaultColors}
      style={styles.container}
    >
      {children}
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});

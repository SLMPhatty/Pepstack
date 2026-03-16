import React, { useState, useEffect, useCallback } from 'react';
import { View, StyleSheet } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useFonts } from 'expo-font';
import * as SplashScreen from 'expo-splash-screen';
import { NavigationContainer } from '@react-navigation/native';
import { RootNavigator } from './src/navigation/RootNavigator';
import { PremiumProvider } from './src/context/PremiumContext';
import { ErrorBoundary } from './src/components/ErrorBoundary';
import { getUserProfile } from './src/utils/storage';

SplashScreen.preventAutoHideAsync();

const linking = {
  prefixes: ['pepstack://'],
  config: {
    screens: {
      MainTabs: {
        screens: {
          HomeTab: {
            screens: {
              Home: 'home',
              PeptideDetail: 'peptide/:peptideId',
              GoalSelection: 'quiz',
            },
          },
          DatabaseTab: {
            screens: {
              Database: 'explore',
            },
          },
          ProtocolTab: {
            screens: {
              Protocol: 'protocol',
            },
          },
          ProfileTab: {
            screens: {
              Profile: 'profile',
            },
          },
        },
      },
    },
  },
};

const darkTheme = {
  dark: true,
  colors: {
    primary: '#D4A854',
    background: '#0A0A0A',
    card: '#0A0A0A',
    text: '#F0ECE6',
    border: 'rgba(240, 236, 230, 0.08)',
    notification: '#D4A854',
  },
  fonts: {
    regular: { fontFamily: 'Inter', fontWeight: '400' as const },
    medium: { fontFamily: 'Inter', fontWeight: '500' as const },
    bold: { fontFamily: 'Inter', fontWeight: '700' as const },
    heavy: { fontFamily: 'Inter', fontWeight: '800' as const },
  },
};

export default function App() {
  const [onboardingDone, setOnboardingDone] = useState<boolean | null>(null);

  const [fontsLoaded] = useFonts({
    PlayfairDisplay: require('./assets/fonts/PlayfairDisplay-Regular.ttf'),
    Inter: require('./assets/fonts/Inter-Regular.ttf'),
  });

  useEffect(() => {
    getUserProfile().then((p) => {
      setOnboardingDone(p.onboardingComplete);
    });
  }, []);

  const onLayoutRootView = useCallback(async () => {
    if (fontsLoaded && onboardingDone !== null) {
      await SplashScreen.hideAsync();
    }
  }, [fontsLoaded, onboardingDone]);

  if (!fontsLoaded || onboardingDone === null) return null;

  return (
    <View style={styles.container} onLayout={onLayoutRootView}>
      <StatusBar style="light" />
      <ErrorBoundary>
        <PremiumProvider>
          <NavigationContainer theme={darkTheme as any} linking={linking as any}>
            <RootNavigator onboardingDone={onboardingDone} />
          </NavigationContainer>
        </PremiumProvider>
      </ErrorBoundary>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0A0A0A',
  },
});

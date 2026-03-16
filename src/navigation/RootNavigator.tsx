import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { WelcomeScreen } from '../screens/onboarding/WelcomeScreen';
import { ExplainerScreen } from '../screens/onboarding/ExplainerScreen';
import { DisclaimerScreen } from '../screens/onboarding/DisclaimerScreen';
import { MainTabNavigator } from './MainTabNavigator';

export type RootStackParamList = {
  Welcome: undefined;
  Explainer: undefined;
  Disclaimer: undefined;
  MainTabs: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

interface Props {
  onboardingDone: boolean;
}

export function RootNavigator({ onboardingDone }: Props) {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false, animation: 'fade' }}>
      {!onboardingDone ? (
        <>
          <Stack.Screen name="Welcome" component={WelcomeScreen} />
          <Stack.Screen name="Explainer" component={ExplainerScreen} />
          <Stack.Screen name="Disclaimer" component={DisclaimerScreen} />
          <Stack.Screen name="MainTabs" component={MainTabNavigator} />
        </>
      ) : (
        <Stack.Screen name="MainTabs" component={MainTabNavigator} />
      )}
    </Stack.Navigator>
  );
}

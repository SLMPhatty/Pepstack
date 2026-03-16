import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { HomeScreen } from '../screens/home/HomeScreen';
import { MyStackScreen } from '../screens/stack/MyStackScreen';
import { GoalSelectionScreen } from '../screens/quiz/GoalSelectionScreen';
import { ResultsScreen } from '../screens/quiz/ResultsScreen';
import { PeptideDetailScreen } from '../screens/database/PeptideDetailScreen';
import { SetupProtocolScreen } from '../screens/protocol/SetupProtocolScreen';
import { PaywallScreen } from '../screens/paywall/PaywallScreen';
import { GoalId, ExperienceLevel } from '../types';

export type HomeStackParamList = {
  Home: undefined;
  MyStack: undefined;
  GoalSelection: undefined;
  Results: { selectedGoals: GoalId[]; experienceLevel: ExperienceLevel };
  PeptideDetail: { peptideId: string };
  SetupProtocol: { peptideId: string };
  Paywall: undefined;
};

const Stack = createNativeStackNavigator<HomeStackParamList>();

export function HomeStackNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Home" component={HomeScreen} />
      <Stack.Screen name="MyStack" component={MyStackScreen} />
      <Stack.Screen name="GoalSelection" component={GoalSelectionScreen} />
      <Stack.Screen name="Results" component={ResultsScreen} />
      <Stack.Screen name="PeptideDetail" component={PeptideDetailScreen} />
      <Stack.Screen name="SetupProtocol" component={SetupProtocolScreen} />
      <Stack.Screen
        name="Paywall"
        component={PaywallScreen}
        options={{ presentation: 'modal' }}
      />
    </Stack.Navigator>
  );
}

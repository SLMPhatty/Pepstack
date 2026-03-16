import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { MyStackScreen } from '../screens/stack/MyStackScreen';
import { PeptideDetailScreen } from '../screens/database/PeptideDetailScreen';
import { PaywallScreen } from '../screens/paywall/PaywallScreen';

export type MyStackParamList = {
  MyStack: undefined;
  PeptideDetail: { peptideId: string };
  Paywall: undefined;
};

const Stack = createNativeStackNavigator<MyStackParamList>();

export function StackStackNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="MyStack" component={MyStackScreen} />
      <Stack.Screen name="PeptideDetail" component={PeptideDetailScreen} />
      <Stack.Screen
        name="Paywall"
        component={PaywallScreen}
        options={{ presentation: 'modal' }}
      />
    </Stack.Navigator>
  );
}

import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { DatabaseScreen } from '../screens/database/DatabaseScreen';
import { PeptideDetailScreen } from '../screens/database/PeptideDetailScreen';
import { SetupProtocolScreen } from '../screens/protocol/SetupProtocolScreen';
import { PaywallScreen } from '../screens/paywall/PaywallScreen';

export type DatabaseStackParamList = {
  Database: undefined;
  PeptideDetail: { peptideId: string };
  SetupProtocol: { peptideId: string };
  Paywall: undefined;
};

const Stack = createNativeStackNavigator<DatabaseStackParamList>();

export function DatabaseStackNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Database" component={DatabaseScreen} />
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

import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { ProtocolScreen } from '../screens/protocol/ProtocolScreen';
import { SetupProtocolScreen } from '../screens/protocol/SetupProtocolScreen';
import { MyStackScreen } from '../screens/stack/MyStackScreen';
import { PeptideDetailScreen } from '../screens/database/PeptideDetailScreen';
import { PaywallScreen } from '../screens/paywall/PaywallScreen';

export type ProtocolStackParamList = {
  Protocol: undefined;
  SetupProtocol: { peptideId: string };
  MyStack: undefined;
  PeptideDetail: { peptideId: string };
  Paywall: { context?: string; peptideName?: string } | undefined;
};

const Stack = createNativeStackNavigator<ProtocolStackParamList>();

export function ProtocolStackNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Protocol" component={ProtocolScreen} />
      <Stack.Screen name="SetupProtocol" component={SetupProtocolScreen} />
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

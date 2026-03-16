import React from 'react';
import { StyleSheet } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import * as Haptics from 'expo-haptics';
import { Home, Search, CalendarDays, User } from 'lucide-react-native';
import { HomeStackNavigator } from './HomeStackNavigator';
import { DatabaseStackNavigator } from './DatabaseStackNavigator';
import { ProtocolStackNavigator } from './ProtocolStackNavigator';
import { ProfileStackNavigator } from './ProfileStackNavigator';
import { colors, fonts } from '../theme';

const Tab = createBottomTabNavigator();

export function MainTabNavigator() {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarStyle: styles.tabBar,
        tabBarActiveTintColor: colors.accent,
        tabBarInactiveTintColor: colors.textTertiary,
        tabBarLabelStyle: styles.tabLabel,
      }}
    >
      <Tab.Screen
        name="HomeTab"
        component={HomeStackNavigator}
        options={{
          tabBarLabel: 'Home',
          tabBarIcon: ({ color, size }) => <Home size={size} color={color} />,
        }}
        listeners={({ navigation }) => ({
          tabPress: (e) => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            if (navigation.isFocused()) {
              e.preventDefault();
              navigation.navigate('HomeTab', { screen: 'Home' });
            }
          },
        })}
      />
      <Tab.Screen
        name="DatabaseTab"
        component={DatabaseStackNavigator}
        options={{
          tabBarLabel: 'Explore',
          tabBarIcon: ({ color, size }) => <Search size={size} color={color} />,
        }}
      />
      <Tab.Screen
        name="ProtocolTab"
        component={ProtocolStackNavigator}
        options={{
          tabBarLabel: 'Protocol',
          tabBarIcon: ({ color, size }) => <CalendarDays size={size} color={color} />,
        }}
      />
      <Tab.Screen
        name="ProfileTab"
        component={ProfileStackNavigator}
        options={{
          tabBarLabel: 'Profile',
          tabBarIcon: ({ color, size }) => <User size={size} color={color} />,
        }}
      />
    </Tab.Navigator>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    backgroundColor: '#0A0A0A',
    borderTopColor: 'rgba(240, 236, 230, 0.06)',
    borderTopWidth: 1,
    paddingBottom: 4,
    height: 88,
  },
  tabLabel: {
    fontFamily: fonts.sans,
    fontSize: 11,
    fontWeight: '500',
  },
});

import React, {useMemo} from 'react';
import {
  DarkTheme,
  DefaultTheme,
  NavigationContainer,
  type Theme,
} from '@react-navigation/native';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import {useAppTheme} from '../hooks';
import {
  CollectionDetailScreen,
  NowPlayingScreen,
  PermissionOnboardingScreen,
  SettingsScreen,
} from '../screens';
import {useSettingsStore} from '../store';
import {MainTabNavigator} from './MainTabNavigator';
import type {RootStackParamList} from './types';

const Stack = createNativeStackNavigator<RootStackParamList>();

export const RootNavigator: React.FC = () => {
  const {isDark, colors} = useAppTheme();
  const hasCompletedOnboarding = useSettingsStore(
    state => state.hasCompletedOnboarding,
  );

  const navTheme: Theme = useMemo(() => {
    const base = isDark ? DarkTheme : DefaultTheme;
    return {
      ...base,
      colors: {
        ...base.colors,
        primary: colors.accent,
        background: colors.background,
        card: colors.backgroundElevated,
        text: colors.textPrimary,
        border: colors.border,
        notification: colors.accent,
      },
    };
  }, [isDark, colors]);

  return (
    <NavigationContainer theme={navTheme}>
      <Stack.Navigator
        screenOptions={{
          headerShown: false,
          contentStyle: {backgroundColor: colors.background},
        }}>
        {!hasCompletedOnboarding ? (
          <Stack.Screen
            name="PermissionOnboarding"
            component={PermissionOnboardingScreen}
          />
        ) : (
          <>
            <Stack.Screen name="MainTabs" component={MainTabNavigator} />
            <Stack.Screen
              name="NowPlaying"
              component={NowPlayingScreen}
              options={{
                presentation: 'fullScreenModal',
                animation: 'slide_from_bottom',
              }}
            />
            <Stack.Screen
              name="CollectionDetail"
              component={CollectionDetailScreen}
              options={{animation: 'slide_from_right'}}
            />
            <Stack.Screen
              name="Settings"
              component={SettingsScreen}
              options={{animation: 'slide_from_right'}}
            />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
};

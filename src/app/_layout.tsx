import FontAwesome from '@expo/vector-icons/FontAwesome';
import Ionicons from '@expo/vector-icons/Ionicons';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
// Expo Router bundles its own React Navigation, so the theme pieces must come
// from 'expo-router' (not '@react-navigation/native') or the theme is ignored.
import { DarkTheme, DefaultTheme, Tabs, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';

import { queryClient } from '@/api/queryClient';
import { QueryClientProvider } from '@tanstack/react-query';
import { SignInPrompt } from '../components/SignInPrompt';
import { useAuthStore } from '../store/useAuthStore';
import { useThemeStore } from '../store/useThemeStore';
import { useTheme } from '../theme/useTheme';

// Keep the splash screen up until the saved theme AND the saved login are
// loaded, so the app never flashes the wrong mode or the wrong user on startup.
SplashScreen.preventAutoHideAsync().catch(() => {});

export default function TabLayout() {
  const { colors, isDark } = useTheme();
  const themeHydrated = useThemeStore((s) => s.hydrated);
  const authHydrated = useAuthStore((s) => s.hydrated);
  const hydrated = themeHydrated && authHydrated;

  useEffect(() => {
    if (hydrated) {
      SplashScreen.hideAsync().catch(() => {});
    }
  }, [hydrated]);

  if (!hydrated) {
    return null;
  }

  // Feed our palette to React Navigation so headers, tab bar and
  // screen backgrounds all follow it.
  const base = isDark ? DarkTheme : DefaultTheme;
  const navTheme = {
    ...base,
    colors: {
      ...base.colors,
      primary: colors.primary,
      background: colors.background,
      card: colors.surface,
      text: colors.text,
      border: colors.border,
      notification: colors.accent,
    },
  };

  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider value={navTheme}>
        <StatusBar style="auto" />
        <Tabs
          screenOptions={{
            tabBarActiveTintColor: colors.primary,
            tabBarInactiveTintColor: colors.textMuted,
            headerTitleStyle: { fontWeight: '700' },
          }}
        >
          <Tabs.Screen
            name="index"
            options={{
              title: 'Home',
              tabBarIcon: ({ color }) => <FontAwesome size={28} name="home" color={color} />,
            }}
          />
          <Tabs.Screen
            name="scores"
            options={{
              title: 'Scores',
              tabBarIcon: ({ color }) => <MaterialCommunityIcons size={28} name="scoreboard-outline" color={color} />,
            }}
          />
          <Tabs.Screen
            name="picks"
            options={{
              title: 'Picks',
              tabBarIcon: ({ color }) => <FontAwesome size={28} name="money" color={color} />,
            }}
          />
          <Tabs.Screen
            name="leaderboard"
            options={{
              title: 'Leaderboard',
              tabBarIcon: ({ color }) => <Ionicons size={28} name="podium-outline" color={color} />,
            }}
          />
          <Tabs.Screen
            name="profile"
            options={{
              title: 'Profile',
              tabBarIcon: ({ color }) => <Ionicons size={28} name="person-outline" color={color} />,
            }}
          />
        </Tabs>
        <SignInPrompt />
      </ThemeProvider>
    </QueryClientProvider>
  );
}

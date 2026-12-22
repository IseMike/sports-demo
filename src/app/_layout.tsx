// Expo Router bundles its own React Navigation, so the theme pieces must come
// from 'expo-router' (not '@react-navigation/native') or the theme is ignored.
import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import * as SystemUI from 'expo-system-ui';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';

import { queryClient } from '@/api/queryClient';
import { QueryClientProvider } from '@tanstack/react-query';
import { SignInPrompt } from '@/components/SignInPrompt';
import { useAuthStore } from '@/store/useAuthStore';
import { useThemeStore } from '@/store/useThemeStore';
import { weights } from '@/theme/token';
import { useTheme } from '@/theme/useTheme';

// Keep the splash screen up until the saved theme AND the saved login are
// loaded, so the app never flashes the wrong mode or the wrong user on startup.
SplashScreen.preventAutoHideAsync().catch(() => {});

export default function RootLayout() {
  const { colors, isDark } = useTheme();
  const themeHydrated = useThemeStore((s) => s.hydrated);
  const authHydrated = useAuthStore((s) => s.hydrated);
  const hydrated = themeHydrated && authHydrated;

  useEffect(() => {
    if (hydrated) {
      SplashScreen.hideAsync().catch(() => {});
    }
  }, [hydrated]);

  // The root view sits behind every screen and is white by default, so it
  // flashes through while a screen slides in or out. Paint it the theme's
  // background, and repaint it whenever light/dark mode changes.
  useEffect(() => {
    SystemUI.setBackgroundColorAsync(colors.background).catch(() => {});
  }, [colors.background]);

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
        <Stack
          screenOptions={{
            headerTitleStyle: { fontWeight: weights.bold },
            // Give every screen an opaque themed background during transitions.
            contentStyle: { backgroundColor: colors.background },
          }}
        >
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen name="stats" options={{ title: 'Stats' }} />
        </Stack>
        <SignInPrompt />
      </ThemeProvider>
    </QueryClientProvider>
  );
}

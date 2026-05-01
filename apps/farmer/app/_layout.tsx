import AsyncStorage from '@react-native-async-storage/async-storage';
import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import * as Sentry from '@sentry/react-native';
import { type Href, Redirect, Stack, useNavigationContainerRef, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import 'react-native-reanimated';

import { AuthProvider, useAuth } from '@/contexts/auth';
import { NotificationsProvider } from '@/contexts/notifications';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { initSentry, navigationIntegration } from '@/lib/sentry';

initSentry();

export const unstable_settings = {
  anchor: '(auth)',
};

function RootNavigator() {
  const { token, isLoading } = useAuth();
  const segments = useSegments();
  const colorScheme = useColorScheme();
  const [hasSeenOnboarding, setHasSeenOnboarding] = useState<boolean | null>(null);
  const navRef = useNavigationContainerRef();

  useEffect(() => {
    if (navRef) navigationIntegration.registerNavigationContainer(navRef);
  }, [navRef]);

  useEffect(() => {
    AsyncStorage.getItem('@croply/onboarding_seen').then((val) => {
      setHasSeenOnboarding(val === 'true');
    });
  }, []);

  if (isLoading || hasSeenOnboarding === null) return null;

  const authRedirect: Href = hasSeenOnboarding
    ? ('/(auth)/login' as Href)
    : ('/onboarding' as Href);

  const isPublicSegment =
    segments[0] === '(auth)' || segments[0] === 'onboarding';

  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      <NotificationsProvider>
        <Stack>
          <Stack.Screen name="onboarding" options={{ headerShown: false }} />
          <Stack.Screen name="(auth)" options={{ headerShown: false }} />
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen name="checkout" options={{ title: 'Book Expert', headerBackTitle: 'Back' }} />
          <Stack.Screen name="booking-detail" options={{ title: 'Booking Detail', headerBackTitle: 'Back' }} />
        </Stack>
      </NotificationsProvider>
      {!token && !isPublicSegment && <Redirect href={authRedirect} />}
      <StatusBar style="auto" />
    </ThemeProvider>
  );
}

function RootLayout() {
  return (
    <AuthProvider>
      <RootNavigator />
    </AuthProvider>
  );
}

export default Sentry.wrap(RootLayout);

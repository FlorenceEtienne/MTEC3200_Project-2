import { DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect, useState } from 'react';

import { AnimatedSplashOverlay } from '@/components/animated-icon';
import { loadPersistedEvents } from '../../lib/event-store';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [, setEventsLoaded] = useState(false);

  useEffect(() => {
    loadPersistedEvents().finally(() => setEventsLoaded(true));
  }, []);

  return (
    <ThemeProvider value={DefaultTheme}>
      <AnimatedSplashOverlay />
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="event/[id]" />
        <Stack.Screen name="events/recent" />
        <Stack.Screen name="events/saved" />
        <Stack.Screen name="account" />
        <Stack.Screen name="signup" />
        <Stack.Screen name="login" />
        <Stack.Screen name="organizer/index" />
        <Stack.Screen name="organizer/events" />
        <Stack.Screen name="organizer/editor" />
      </Stack>
    </ThemeProvider>
  );
}

import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { ActivityIndicator, StyleSheet, useColorScheme, View } from 'react-native';

import { Button } from '@/components/button';
import { MessageScreen } from '@/components/message-screen';
import { confirm } from '@/platform/confirm';
import { TeamProvider, useTeamState, useTeamStore } from '@/state/team-provider';
import { useTheme } from '@/theme/theme';

void SplashScreen.preventAutoHideAsync();

/** Puts the tabs under any screen that was opened from a link, so there is always a way back. */
export const unstable_settings = { anchor: '(tabs)' };

export default function RootLayout() {
  return (
    <TeamProvider>
      <StatusBar style="auto" />
      <App />
    </TeamProvider>
  );
}

/** Decides between loading, failed and the real screens, so no screen has to. */
function App() {
  const isDark = useColorScheme() === 'dark';
  const theme = useTheme();
  const { status } = useTeamState();

  useEffect(() => {
    SplashScreen.hide();
  }, []);

  if (status === 'loading') {
    return (
      <View style={[styles.loading, { backgroundColor: theme.background }]}>
        <ActivityIndicator accessibilityLabel="Loading your team" size="large" color={theme.primary} />
      </View>
    );
  }

  if (status === 'failed') return <LoadFailed />;

  const base = isDark ? DarkTheme : DefaultTheme;
  const navigationTheme = {
    ...base,
    colors: {
      ...base.colors,
      primary: theme.primary,
      background: theme.background,
      card: theme.surface,
      text: theme.text,
      border: theme.border,
    },
  };

  return (
    <ThemeProvider value={navigationTheme}>
      <Stack screenOptions={{ headerTransparent: false, headerBackButtonDisplayMode: 'minimal' }}>
        <Stack.Screen name="(tabs)" options={{ headerShown: false, title: 'Team' }} />
        <Stack.Screen name="person/new" options={{ title: 'Add teammate' }} />
        <Stack.Screen name="person/[id]/index" options={{ title: 'Teammate' }} />
        <Stack.Screen name="person/[id]/edit" options={{ title: 'Edit teammate' }} />
        <Stack.Screen name="thank/[personId]" options={{ title: 'Write a thank-you' }} />
        <Stack.Screen name="+not-found" options={{ title: 'Not found' }} />
      </Stack>
    </ThemeProvider>
  );
}

function LoadFailed() {
  const store = useTeamStore();

  async function startFresh() {
    const agreed = await confirm({
      title: 'Start with an empty team?',
      message: 'The saved team and notes will be replaced. This can’t be undone.',
      action: 'Start fresh',
    });
    if (agreed) await store.startFresh().catch(() => store.load());
  }

  return (
    <MessageScreen
      title="Your team didn’t load"
      message="ThankRound couldn’t read what is saved on this phone. Nothing has been deleted.">
      <Button label="Try again" onPress={() => void store.load()} />
      <Button kind="secondary" label="Start fresh" onPress={() => void startFresh()} />
    </MessageScreen>
  );
}

const styles = StyleSheet.create({
  loading: { flex: 1, alignItems: 'center', justifyContent: 'center' },
});

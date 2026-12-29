import Ionicons from '@expo/vector-icons/Ionicons';
import { Tabs, type TabsScreenOptions } from 'expo-router/js-tabs';
import type { ComponentProps } from 'react';
import { Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { enableScreens } from 'react-native-screens';

import { useTheme } from '@/theme/theme';

// Off by default in browsers. Without it, keyboards and screen readers can still reach the tabs you left.
if (Platform.OS === 'web') enableScreens();

type IconName = ComponentProps<typeof Ionicons>['name'];

function tab(title: string, icon: IconName): TabsScreenOptions {
  return {
    title,
    // The theme only uses colour strings, so this never receives a platform colour object.
    tabBarIcon: ({ color, size }) => <Ionicons aria-hidden name={icon} color={color as string} size={size} />,
  };
}

export default function TabsLayout() {
  const theme = useTheme();
  const { bottom } = useSafeAreaInsets();
  return (
    <Tabs
      screenOptions={{
        tabBarInactiveTintColor: theme.textMuted,
        // The default bar is a little too low and cuts off letters such as the g in Settings.
        tabBarStyle: { height: 60 + bottom },
        tabBarLabelStyle: { fontSize: 12, lineHeight: 16 },
      }}>
      <Tabs.Screen name="index" options={tab('Round', 'sync-circle-outline')} />
      <Tabs.Screen name="notes" options={tab('Notes', 'chatbox-outline')} />
      <Tabs.Screen name="settings" options={tab('Settings', 'options-outline')} />
    </Tabs>
  );
}

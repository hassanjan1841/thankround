import Ionicons from '@expo/vector-icons/Ionicons';
import { Tabs, type TabsScreenOptions } from 'expo-router/js-tabs';
import type { ComponentProps } from 'react';

import { useTheme } from '@/theme/theme';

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
  return (
    <Tabs
      screenOptions={{
        tabBarInactiveTintColor: theme.textMuted,
        tabBarLabelStyle: { fontSize: 12, lineHeight: 16 },
      }}>
      <Tabs.Screen name="index" options={tab('Round', 'sync-circle-outline')} />
      <Tabs.Screen name="notes" options={tab('Notes', 'chatbox-outline')} />
      <Tabs.Screen name="settings" options={tab('Settings', 'options-outline')} />
    </Tabs>
  );
}

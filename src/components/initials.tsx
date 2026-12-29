import { StyleSheet, View } from 'react-native';

import { initialsOf } from '@/logic/round';
import { radius, useTheme } from '@/theme/theme';

import { AppText } from './app-text';

/** A plain circle with letters. Hidden from screen readers, because the name is always beside it. */
export function Initials({ name }: { name: string }) {
  const theme = useTheme();
  return (
    <View aria-hidden style={[styles.circle, { backgroundColor: theme.primarySoft }]}>
      <AppText bold color="onPrimarySoft">
        {initialsOf(name)}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  circle: {
    width: 44,
    height: 44,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

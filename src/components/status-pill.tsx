import { StyleSheet, View } from 'react-native';

import { describeEntry, type RoundEntry } from '@/logic/round';
import { radius, spacing, useTheme } from '@/theme/theme';

import { AppText } from './app-text';

/** The words carry the meaning. The colour only repeats it. */
export function StatusPill({ entry }: { entry: RoundEntry }) {
  const theme = useTheme();
  const done = entry.status === 'thanked';

  return (
    <View style={[styles.pill, { backgroundColor: done ? theme.primarySoft : theme.dueSoft }]}>
      <AppText bold size="small" color={done ? 'onPrimarySoft' : 'onDueSoft'}>
        {describeEntry(entry)}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: {
    alignSelf: 'flex-start',
    marginTop: spacing.xs,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderRadius: radius.pill,
  },
});

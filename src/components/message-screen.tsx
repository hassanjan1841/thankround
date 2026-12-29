import type { PropsWithChildren } from 'react';
import { StyleSheet, View } from 'react-native';

import { spacing, useTheme } from '@/theme/theme';

import { AppText } from './app-text';

type Props = PropsWithChildren<{ title: string; message: string }>;

/** A centred title, one sentence and any buttons. Used for empty, error and not found screens. */
export function MessageScreen({ title, message, children }: Props) {
  const theme = useTheme();
  return (
    <View style={[styles.screen, { backgroundColor: theme.background }]}>
      <AppText role="heading" bold size="title" style={styles.centred}>
        {title}
      </AppText>
      <AppText color="textMuted" style={styles.centred}>
        {message}
      </AppText>
      <View style={styles.actions}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xl,
    gap: spacing.md,
  },
  centred: { textAlign: 'center', maxWidth: 360 },
  actions: { width: '100%', maxWidth: 320, gap: spacing.md, marginTop: spacing.md },
});

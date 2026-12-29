import { StyleSheet, View } from 'react-native';

import { SHIFT_LABELS } from '@/data/labels';
import type { RoundLength, Shift } from '@/data/schema';
import type { Progress } from '@/logic/round';
import { radius, spacing, useTheme } from '@/theme/theme';

import { AppText } from './app-text';
import { Card } from './card';

type Props = { progress: Progress; roundDays: RoundLength; missedShifts: Shift[] };

export function ProgressCard({ progress: { thanked, total }, roundDays, missedShifts }: Props) {
  const theme = useTheme();
  const summary = `${thanked} of ${total} thanked in the last ${roundDays} days`;

  return (
    <Card>
      <AppText role="heading" bold size="title">
        {thanked === total ? 'Round complete' : `${total - thanked} still waiting`}
      </AppText>
      <View
        accessible
        role="progressbar"
        accessibilityLabel={summary}
        aria-valuemin={0}
        aria-valuemax={total}
        aria-valuenow={thanked}
        style={[styles.track, { backgroundColor: theme.border }]}>
        <View style={[styles.fill, { flex: thanked, backgroundColor: theme.primary }]} />
        <View style={{ flex: total - thanked }} />
      </View>
      <AppText color="textMuted">{summary}</AppText>
      {missedShifts.length > 0 && (
        <AppText color="onDueSoft" style={[styles.missed, { backgroundColor: theme.dueSoft }]}>
          {`Nobody thanked yet on: ${missedShifts.map((shift) => SHIFT_LABELS[shift]).join(', ')}`}
        </AppText>
      )}
    </Card>
  );
}

const styles = StyleSheet.create({
  track: { height: 10, borderRadius: radius.pill, flexDirection: 'row', overflow: 'hidden' },
  fill: { borderRadius: radius.pill },
  missed: { padding: spacing.md, borderRadius: radius.sm, overflow: 'hidden' },
});

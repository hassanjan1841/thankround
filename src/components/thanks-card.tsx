import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { REASON_LABELS } from '@/data/labels';
import type { Thanks } from '@/data/schema';
import { calendarDaysBetween, describeDaysAgo } from '@/logic/round';
import { confirm } from '@/platform/confirm';
import { shareNote } from '@/platform/share-note';
import { useTeamStore } from '@/state/team-provider';
import { spacing } from '@/theme/theme';

import { AppText } from './app-text';
import { Button } from './button';
import { Card } from './card';

type Props = {
  thanks: Thanks;
  personName: string;
  now: number;
  /** Off on the teammate's own screen, where the name is already at the top. */
  showName?: boolean;
};

export function ThanksCard({ thanks, personName, now, showName = true }: Props) {
  const store = useTeamStore();
  const [problem, setProblem] = useState<string>();
  const reason = REASON_LABELS[thanks.reason];
  const when = describeDaysAgo(calendarDaysBetween(thanks.createdAt, now));

  async function share() {
    const opened = await shareNote(thanks.message);
    setProblem(opened ? undefined : 'Sharing isn’t available on this device.');
  }

  async function remove() {
    const agreed = await confirm({
      title: 'Delete this note?',
      message: `${personName} will count as thanked on the date of the note before it.`,
      action: 'Delete',
    });
    if (!agreed) return;
    try {
      await store.removeThanks(thanks.id);
    } catch {
      setProblem('The note could not be deleted. Try again.');
    }
  }

  return (
    <Card>
      <View>
        <AppText bold>{showName ? personName : reason}</AppText>
        <AppText size="small" color="textMuted">
          {showName ? `${reason} · ${when}` : when}
        </AppText>
      </View>
      <AppText>{thanks.message}</AppText>
      {problem !== undefined && (
        <AppText role="alert" size="small" color="danger">
          {problem}
        </AppText>
      )}
      <View style={styles.actions}>
        <Button kind="secondary" label="Share" accessibilityLabel={`Share note to ${personName}`} onPress={share} />
        <Button kind="secondary" label="Delete" accessibilityLabel={`Delete note to ${personName}`} onPress={remove} />
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  actions: { flexDirection: 'row', gap: spacing.sm },
});

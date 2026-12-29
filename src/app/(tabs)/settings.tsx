import { useState } from 'react';
import { ScrollView, StyleSheet } from 'react-native';

import { AppText } from '@/components/app-text';
import { Button } from '@/components/button';
import { Card } from '@/components/card';
import { ChoiceGroup } from '@/components/choice-group';
import { CONTENT_WIDTH } from '@/components/layout';
import { ROUND_LENGTH_LABELS } from '@/data/labels';
import { isSamplePerson } from '@/data/sample-team';
import { ROUND_LENGTHS } from '@/data/schema';
import { confirm } from '@/platform/confirm';
import { useTeam, useTeamStore } from '@/state/team-provider';
import { spacing } from '@/theme/theme';

const LENGTH_OPTIONS = ROUND_LENGTHS.map((value) => ({ value, label: ROUND_LENGTH_LABELS[value] }));

export default function SettingsScreen() {
  const store = useTeamStore();
  const team = useTeam();
  const [saveFailed, setSaveFailed] = useState(false);

  async function save(change: () => Promise<void>) {
    setSaveFailed(false);
    await change().catch(() => setSaveFailed(true));
  }

  async function deleteEverything() {
    const agreed = await confirm({
      title: 'Delete everything?',
      message: 'Your team and all notes will be deleted from this phone. This can’t be undone.',
      action: 'Delete',
    });
    if (agreed) await save(store.startFresh);
  }

  return (
    <ScrollView contentContainerStyle={styles.content}>
      {saveFailed && (
        <AppText role="alert" color="danger">
          That change could not be saved. Try again.
        </AppText>
      )}
      <Card>
        <ChoiceGroup
          label="How often should everyone be thanked?"
          options={LENGTH_OPTIONS}
          selected={team.roundDays}
          onSelect={(roundDays) => void save(() => store.setRoundDays(roundDays))}
        />
      </Card>
      <Card>
        <AppText role="heading" bold>
          Your data
        </AppText>
        <AppText color="textMuted">
          Names and notes stay on this phone. There is no account, and nothing is sent unless you share a note
          yourself.
        </AppText>
        {team.people.some(isSamplePerson) && (
          <Button
            kind="secondary"
            label="Remove the sample team"
            onPress={() => void save(store.removeSampleTeam)}
          />
        )}
        <Button kind="danger" label="Delete everything" onPress={() => void deleteEverything()} />
      </Card>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: {
    width: '100%',
    maxWidth: CONTENT_WIDTH,
    alignSelf: 'center',
    padding: spacing.lg,
    gap: spacing.lg,
  },
});

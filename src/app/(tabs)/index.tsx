import { useRouter } from 'expo-router';
import { useState } from 'react';
import { FlatList, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { Button } from '@/components/button';
import { ChoiceGroup } from '@/components/choice-group';
import { CONTENT_WIDTH } from '@/components/layout';
import { MessageScreen } from '@/components/message-screen';
import { ProgressCard } from '@/components/progress-card';
import { RoundRow } from '@/components/round-row';
import { SHIFT_LABELS } from '@/data/labels';
import { isSamplePerson } from '@/data/sample-team';
import { SHIFTS, type Shift } from '@/data/schema';
import { buildRound, findMissedShifts, measureProgress } from '@/logic/round';
import { useTeam, useTeamStore } from '@/state/team-provider';
import { useNow } from '@/state/use-now';
import { spacing } from '@/theme/theme';

type Filter = Shift | 'all';

export default function RoundScreen() {
  const router = useRouter();
  const store = useTeamStore();
  const team = useTeam();
  const now = useNow();
  const [filter, setFilter] = useState<Filter>('all');
  const [saveFailed, setSaveFailed] = useState(false);

  const round = buildRound(team, now);
  const usedShifts = SHIFTS.filter((shift) => team.people.some((person) => person.shift === shift));
  // If the last person on the chosen shift was removed, fall back to everyone.
  const activeFilter = filter !== 'all' && usedShifts.includes(filter) ? filter : 'all';
  const visible = activeFilter === 'all' ? round : round.filter(({ person }) => person.shift === activeFilter);

  const addTeammate = () => router.push('/person/new');

  async function trySample() {
    setSaveFailed(false);
    await store.addSampleTeam().catch(() => setSaveFailed(true));
  }

  if (team.people.length === 0) {
    return (
      <MessageScreen
        title="Who is on your team?"
        message="Add the people you work with. ThankRound then shows who has waited longest for a thank-you.">
        <Button label="Add a teammate" onPress={addTeammate} />
        <Button kind="secondary" label="Try a sample team" onPress={() => void trySample()} />
        {saveFailed && (
          <AppText role="alert" color="danger">
            The sample team could not be saved. Try again.
          </AppText>
        )}
      </MessageScreen>
    );
  }

  return (
    <FlatList
      data={visible}
      keyExtractor={(entry) => entry.person.id}
      renderItem={({ item }) => <RoundRow entry={item} />}
      contentContainerStyle={styles.list}
      ListHeaderComponent={
        <View style={styles.header}>
          {team.people.some(isSamplePerson) && (
            <AppText size="small" color="textMuted">
              Sample people are on this list. They are invented. Remove them in Settings.
            </AppText>
          )}
          <ProgressCard
            progress={measureProgress(round)}
            roundDays={team.roundDays}
            missedShifts={findMissedShifts(round)}
          />
          {usedShifts.length > 1 && (
            <ChoiceGroup<Filter>
              hideLabel
              label="Show shift"
              options={[
                { value: 'all', label: 'Everyone' },
                ...usedShifts.map((value) => ({ value, label: SHIFT_LABELS[value] })),
              ]}
              selected={activeFilter}
              onSelect={setFilter}
            />
          )}
        </View>
      }
      ListFooterComponent={<Button kind="secondary" label="Add a teammate" onPress={addTeammate} />}
    />
  );
}

const styles = StyleSheet.create({
  list: {
    width: '100%',
    maxWidth: CONTENT_WIDTH,
    alignSelf: 'center',
    padding: spacing.lg,
    gap: spacing.md,
  },
  header: { gap: spacing.lg, marginBottom: spacing.xs },
});

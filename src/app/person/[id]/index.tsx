import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { FlatList, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { Button } from '@/components/button';
import { Card } from '@/components/card';
import { Initials } from '@/components/initials';
import { CONTENT_WIDTH } from '@/components/layout';
import { PersonMissing } from '@/components/person-missing';
import { StatusPill } from '@/components/status-pill';
import { ThanksCard } from '@/components/thanks-card';
import { SHIFT_LABELS } from '@/data/labels';
import { buildRound, sortNewestFirst } from '@/logic/round';
import { confirm } from '@/platform/confirm';
import { useTeam, useTeamStore } from '@/state/team-provider';
import { useLeave } from '@/state/use-leave';
import { useNow } from '@/state/use-now';
import { spacing } from '@/theme/theme';

export default function PersonScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const leave = useLeave();
  const store = useTeamStore();
  const team = useTeam();
  const now = useNow();
  const [removeFailed, setRemoveFailed] = useState(false);

  const entry = buildRound(team, now).find(({ person }) => person.id === id);
  if (!entry) return <PersonMissing />;

  const { person } = entry;
  const notes = sortNewestFirst(team.thanks.filter((thanks) => thanks.personId === person.id));

  async function remove() {
    const agreed = await confirm({
      title: `Remove ${person.name}?`,
      message: 'The notes you wrote to them will be deleted too. This can’t be undone.',
      action: 'Remove',
    });
    if (!agreed) return;
    try {
      await store.removePerson(person.id);
      leave();
    } catch {
      setRemoveFailed(true);
    }
  }

  return (
    <FlatList
      data={notes}
      keyExtractor={(note) => note.id}
      renderItem={({ item }) => (
        <ThanksCard thanks={item} personName={person.name} now={now} showName={false} />
      )}
      contentContainerStyle={styles.list}
      ListHeaderComponent={
        <View style={styles.header}>
          <Card>
            <View style={styles.person}>
              <Initials name={person.name} />
              <View style={styles.words}>
                <AppText role="heading" bold size="title">
                  {person.name}
                </AppText>
                <AppText color="textMuted">
                  {[person.role, `${SHIFT_LABELS[person.shift]} shift`].filter(Boolean).join(' · ')}
                </AppText>
                <StatusPill entry={entry} />
              </View>
            </View>
            <Button
              label="Write a thank-you"
              onPress={() => router.push({ pathname: '/thank/[personId]', params: { personId: person.id } })}
            />
          </Card>
          <AppText role="heading" bold>
            Notes to {person.name}
          </AppText>
        </View>
      }
      ListEmptyComponent={<AppText color="textMuted">Nothing yet. Your first note will show here.</AppText>}
      ListFooterComponent={
        <View style={styles.footer}>
          {removeFailed && (
            <AppText role="alert" color="danger">
              {person.name} could not be removed. Try again.
            </AppText>
          )}
          <Button
            kind="secondary"
            label="Edit details"
            onPress={() => router.push({ pathname: '/person/[id]/edit', params: { id: person.id } })}
          />
          <Button kind="danger" label="Remove from team" onPress={() => void remove()} />
        </View>
      }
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
  header: { gap: spacing.lg },
  person: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  words: { flex: 1 },
  footer: { gap: spacing.md, marginTop: spacing.lg },
});

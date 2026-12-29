import { FlatList, StyleSheet } from 'react-native';

import { CONTENT_WIDTH } from '@/components/layout';
import { MessageScreen } from '@/components/message-screen';
import { ThanksCard } from '@/components/thanks-card';
import { sortNewestFirst } from '@/logic/round';
import { useTeam } from '@/state/team-provider';
import { useNow } from '@/state/use-now';
import { spacing } from '@/theme/theme';

export default function NotesScreen() {
  const { people, thanks } = useTeam();
  const now = useNow();
  const names = new Map(people.map((person) => [person.id, person.name]));

  if (thanks.length === 0) {
    return (
      <MessageScreen
        title="No notes yet"
        message="Every thank-you you write is kept here, newest first."
      />
    );
  }

  return (
    <FlatList
      data={sortNewestFirst(thanks)}
      keyExtractor={(entry) => entry.id}
      renderItem={({ item }) => (
        <ThanksCard thanks={item} personName={names.get(item.personId) ?? 'Former teammate'} now={now} />
      )}
      contentContainerStyle={styles.list}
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
});

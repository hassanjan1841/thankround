import { Link, useRouter } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { SHIFT_LABELS } from '@/data/labels';
import { describeEntry, type RoundEntry } from '@/logic/round';
import { spacing } from '@/theme/theme';

import { AppText } from './app-text';
import { Button } from './button';
import { Card } from './card';
import { Initials } from './initials';
import { StatusPill } from './status-pill';

export function RoundRow({ entry }: { entry: RoundEntry }) {
  const router = useRouter();
  const { person } = entry;
  const details = [person.role, SHIFT_LABELS[person.shift]].filter(Boolean).join(' · ');

  return (
    <Card style={styles.row}>
      <Link href={{ pathname: '/person/[id]', params: { id: person.id } }} asChild>
        <Pressable
          accessibilityRole="link"
          accessibilityLabel={`${person.name}, ${details}. ${describeEntry(entry)}`}
          style={styles.person}>
          <Initials name={person.name} />
          <View style={styles.words}>
            <AppText bold>{person.name}</AppText>
            <AppText size="small" color="textMuted">
              {details}
            </AppText>
            <StatusPill entry={entry} />
          </View>
        </Pressable>
      </Link>
      <Button
        label="Thank"
        accessibilityLabel={`Thank ${person.name}`}
        kind={entry.status === 'thanked' ? 'secondary' : 'primary'}
        onPress={() => router.push({ pathname: '/thank/[personId]', params: { personId: person.id } })}
      />
    </Card>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center' },
  person: { flex: 1, flexDirection: 'row', gap: spacing.md, alignItems: 'center' },
  words: { flex: 1, gap: 2 },
});

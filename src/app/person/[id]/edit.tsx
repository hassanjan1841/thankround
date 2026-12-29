import { useLocalSearchParams } from 'expo-router';

import { PersonFormScreen } from '@/components/person-form';
import { PersonMissing } from '@/components/person-missing';
import { useTeam, useTeamStore } from '@/state/team-provider';
import { useLeave } from '@/state/use-leave';

export default function EditPersonScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const store = useTeamStore();
  const leave = useLeave();
  const person = useTeam().people.find((candidate) => candidate.id === id);

  if (!person) return <PersonMissing />;

  return (
    <PersonFormScreen
      initial={person}
      submitLabel="Save changes"
      onSubmit={async (form) => {
        await store.updatePerson(person.id, form);
        leave();
      }}
    />
  );
}

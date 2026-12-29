import { PersonFormScreen } from '@/components/person-form';
import { useTeamStore } from '@/state/team-provider';
import { useLeave } from '@/state/use-leave';

export default function NewPersonScreen() {
  const store = useTeamStore();
  const leave = useLeave();

  return (
    <PersonFormScreen
      submitLabel="Add to team"
      onSubmit={async (form) => {
        await store.addPerson(form);
        leave();
      }}
    />
  );
}

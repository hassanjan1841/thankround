import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';

import { AppText } from '@/components/app-text';
import { Button } from '@/components/button';
import { ChoiceGroup } from '@/components/choice-group';
import { FormScreen } from '@/components/form-screen';
import { PersonMissing } from '@/components/person-missing';
import { TextField } from '@/components/text-field';
import { REASON_LABELS } from '@/data/labels';
import {
  fieldErrors,
  MESSAGE_MAX,
  REASONS,
  thanksFormSchema,
  type FieldErrors,
  type Reason,
  type ThanksForm,
} from '@/data/schema';
import { shareNote } from '@/platform/share-note';
import { useTeam, useTeamStore } from '@/state/team-provider';
import { useLeave } from '@/state/use-leave';

const REASON_OPTIONS = REASONS.map((value) => ({ value, label: REASON_LABELS[value] }));

export default function WriteThanksScreen() {
  const { personId } = useLocalSearchParams<{ personId: string }>();
  const store = useTeamStore();
  const leave = useLeave();
  const person = useTeam().people.find((candidate) => candidate.id === personId);

  const [reason, setReason] = useState<Reason>();
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState<FieldErrors<ThanksForm>>({});
  const [saving, setSaving] = useState(false);
  const [saveFailed, setSaveFailed] = useState(false);

  if (!person) return <PersonMissing />;
  const { id, name } = person;

  async function submit({ share }: { share: boolean }) {
    const result = thanksFormSchema.safeParse({ reason, message });
    if (!result.success) {
      setErrors(fieldErrors(result.error));
      return;
    }
    setErrors({});
    setSaveFailed(false);
    setSaving(true);
    try {
      await store.addThanks(id, result.data);
    } catch {
      setSaveFailed(true);
      setSaving(false);
      return;
    }
    if (share) await shareNote(result.data.message);
    leave();
  }

  return (
    <FormScreen>
      <AppText role="heading" bold size="title">
        Thank {name}
      </AppText>
      <ChoiceGroup
        label="What did they do?"
        options={REASON_OPTIONS}
        selected={reason}
        onSelect={(value) => {
          setReason(value);
          setErrors((current) => ({ ...current, reason: undefined }));
        }}
        error={errors.reason}
      />
      <TextField
        multiline
        label="Your note"
        placeholder="Name the moment, and why it mattered"
        hint={`${message.length} of ${MESSAGE_MAX}. Leave out patient details.`}
        value={message}
        onChangeText={(text) => {
          setMessage(text);
          setErrors((current) => ({ ...current, message: undefined }));
        }}
        maxLength={MESSAGE_MAX}
        error={errors.message}
      />
      {saveFailed && (
        <AppText role="alert" color="danger">
          Your note was not saved. Check that your phone has free space, then try again.
        </AppText>
      )}
      <Button
        label={saving ? 'Saving' : 'Save and share'}
        disabled={saving}
        onPress={() => void submit({ share: true })}
      />
      <Button
        kind="secondary"
        label="I said it in person"
        accessibilityLabel="Save without sharing, I said it in person"
        disabled={saving}
        onPress={() => void submit({ share: false })}
      />
    </FormScreen>
  );
}

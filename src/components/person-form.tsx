import { useState } from 'react';

import { SHIFT_LABELS } from '@/data/labels';
import { fieldErrors, personFormSchema, SHIFTS, type FieldErrors, type PersonForm, type Shift } from '@/data/schema';

import { AppText } from './app-text';
import { Button } from './button';
import { ChoiceGroup } from './choice-group';
import { FormScreen } from './form-screen';
import { TextField } from './text-field';

type Props = {
  initial?: PersonForm;
  submitLabel: string;
  /** Saves the person and leaves the screen. If it throws, the form stays open. */
  onSubmit: (form: PersonForm) => Promise<void>;
};

const SHIFT_OPTIONS = SHIFTS.map((value) => ({ value, label: SHIFT_LABELS[value] }));

/** Used for adding and for editing a teammate. */
export function PersonFormScreen({ initial, submitLabel, onSubmit }: Props) {
  const [name, setName] = useState(initial?.name ?? '');
  const [role, setRole] = useState(initial?.role ?? '');
  const [shift, setShift] = useState<Shift | undefined>(initial?.shift);
  const [errors, setErrors] = useState<FieldErrors<PersonForm>>({});
  const [saving, setSaving] = useState(false);
  const [saveFailed, setSaveFailed] = useState(false);

  /** A message about a field goes away as soon as that field is changed. */
  const clearError = (field: keyof PersonForm) => setErrors((current) => ({ ...current, [field]: undefined }));

  async function submit() {
    const result = personFormSchema.safeParse({ name, role, shift });
    if (!result.success) {
      setErrors(fieldErrors(result.error));
      return;
    }
    setErrors({});
    setSaveFailed(false);
    setSaving(true);
    try {
      await onSubmit(result.data);
    } catch {
      setSaveFailed(true);
      setSaving(false);
    }
  }

  return (
    <FormScreen>
      <TextField
        label="Name"
        value={name}
        onChangeText={(text) => {
          setName(text);
          clearError('name');
        }}
        error={errors.name}
        autoCapitalize="words"
        autoComplete="off"
        returnKeyType="next"
      />
      <TextField
        label="Role"
        hint="Optional"
        value={role}
        onChangeText={(text) => {
          setRole(text);
          clearError('role');
        }}
        error={errors.role}
        autoCapitalize="sentences"
        autoComplete="off"
      />
      <ChoiceGroup
        label="Usual shift"
        options={SHIFT_OPTIONS}
        selected={shift}
        onSelect={(value) => {
          setShift(value);
          clearError('shift');
        }}
        error={errors.shift}
      />
      {saveFailed && (
        <AppText role="alert" color="danger">
          Nothing was saved. Check that your phone has free space, then try again.
        </AppText>
      )}
      <Button label={saving ? 'Saving' : submitLabel} disabled={saving} onPress={submit} />
    </FormScreen>
  );
}

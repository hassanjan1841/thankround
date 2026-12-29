import { z } from 'zod';

/**
 * Every shape the app stores or accepts from a form is described here once.
 * The TypeScript types below are derived from these schemas, so the types and
 * the runtime checks can never drift apart.
 */

export const SHIFTS = ['day', 'evening', 'night', 'weekend'] as const;
export const REASONS = ['helped', 'cared', 'solved', 'stepped-up', 'taught'] as const;
export const ROUND_LENGTHS = [7, 14, 30] as const;

export const MESSAGE_MIN = 10;
export const MESSAGE_MAX = 280;

export const shiftSchema = z.enum(SHIFTS, 'Choose a shift');
export const reasonSchema = z.enum(REASONS, 'Choose what they did');
export const roundLengthSchema = z.literal(ROUND_LENGTHS);

export const personFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Enter a name with at least 2 letters')
    .max(40, 'Keep the name under 40 letters'),
  role: z.string().trim().max(40, 'Keep the role under 40 letters'),
  shift: shiftSchema,
});

export const thanksFormSchema = z.object({
  reason: reasonSchema,
  message: z
    .string()
    .trim()
    .min(MESSAGE_MIN, `Say a little more, at least ${MESSAGE_MIN} letters`)
    .max(MESSAGE_MAX, `Keep it under ${MESSAGE_MAX} letters`),
});

export const personSchema = personFormSchema.extend({
  id: z.string().min(1),
  addedAt: z.iso.datetime(),
});

export const thanksSchema = thanksFormSchema.extend({
  id: z.string().min(1),
  personId: z.string().min(1),
  createdAt: z.iso.datetime(),
});

export const teamDataSchema = z.object({
  version: z.literal(1),
  people: z.array(personSchema),
  thanks: z.array(thanksSchema),
  roundDays: roundLengthSchema,
});

export type Shift = z.infer<typeof shiftSchema>;
export type Reason = z.infer<typeof reasonSchema>;
export type RoundLength = z.infer<typeof roundLengthSchema>;
export type PersonForm = z.infer<typeof personFormSchema>;
export type ThanksForm = z.infer<typeof thanksFormSchema>;
export type Person = z.infer<typeof personSchema>;
export type Thanks = z.infer<typeof thanksSchema>;
export type TeamData = z.infer<typeof teamDataSchema>;

export const EMPTY_TEAM: TeamData = {
  version: 1,
  people: [],
  thanks: [],
  roundDays: 14,
};

/** The first problem per field, ready to show under that field. */
export type FieldErrors<Form> = Partial<Record<keyof Form, string>>;

export function fieldErrors<Form>(error: z.ZodError<Form>): FieldErrors<Form> {
  const errors: FieldErrors<Form> = {};
  for (const issue of error.issues) {
    const field = issue.path[0] as keyof Form;
    errors[field] ??= issue.message;
  }
  return errors;
}

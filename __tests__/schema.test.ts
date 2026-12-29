import { createSampleTeam } from '@/data/sample-team';
import {
  EMPTY_TEAM,
  fieldErrors,
  MESSAGE_MAX,
  personFormSchema,
  teamDataSchema,
  thanksFormSchema,
} from '@/data/schema';

const problems = (schema: typeof personFormSchema | typeof thanksFormSchema, value: unknown) => {
  const result = schema.safeParse(value);
  return result.success ? {} : fieldErrors(result.error as never);
};

it('trims a valid teammate and allows an empty role', () => {
  expect(personFormSchema.parse({ name: '  Ana  ', role: ' ', shift: 'night' })).toEqual({
    name: 'Ana',
    role: '',
    shift: 'night',
  });
});

it('gives one clear message per field of an empty teammate form', () => {
  expect(problems(personFormSchema, { name: '   ', role: '', shift: undefined })).toEqual({
    name: 'Enter a name with at least 2 letters',
    shift: 'Choose a shift',
  });
});

it('checks both ends of the note length', () => {
  const check = (message: string) => thanksFormSchema.safeParse({ reason: 'helped', message }).success;
  expect(check('123456789 ')).toBe(false);
  expect(check('1234567890')).toBe(true);
  expect(check('x'.repeat(MESSAGE_MAX))).toBe(true);
  expect(check('x'.repeat(MESSAGE_MAX + 1))).toBe(false);
});

it('gives one clear message per field of an empty note', () => {
  expect(problems(thanksFormSchema, { reason: undefined, message: '' })).toEqual({
    reason: 'Choose what they did',
    message: 'Say a little more, at least 10 letters',
  });
});

it('ships a sample team that passes the same checks as real data', () => {
  const sample = { ...EMPTY_TEAM, ...createSampleTeam(Date.now()) };
  expect(teamDataSchema.safeParse(sample).success).toBe(true);
  expect(sample.people.every((person) => person.name.endsWith('Sample'))).toBe(true);
});

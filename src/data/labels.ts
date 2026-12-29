import type { Reason, RoundLength, Shift } from './schema';

/** The words people read for each stored value. */

export const SHIFT_LABELS: Record<Shift, string> = {
  day: 'Day',
  evening: 'Evening',
  night: 'Night',
  weekend: 'Weekend',
};

export const REASON_LABELS: Record<Reason, string> = {
  helped: 'Helped a teammate',
  cared: 'Showed real care',
  solved: 'Solved a problem',
  'stepped-up': 'Stepped up',
  taught: 'Taught someone',
};

export const ROUND_LENGTH_LABELS: Record<RoundLength, string> = {
  7: 'Every week',
  14: 'Every 2 weeks',
  30: 'Every month',
};

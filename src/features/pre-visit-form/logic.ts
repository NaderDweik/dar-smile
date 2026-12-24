// Pre-visit health form: answers kept on this device as a draft, allergy alerts and the summary for reception.
// This is general information for the dentist. It is not a diagnosis and does not replace a conversation at the desk.

export const KEY = 'dar-smile:pre-visit';
export const NAME_MAX = 60;
export const TEXT_MAX = 300;

export const CONDITIONS = ['heart', 'pressure', 'diabetes', 'bleeding', 'thinner', 'asthma', 'kidney', 'pregnancy'] as const;
export type Condition = (typeof CONDITIONS)[number];
export type Answer = 'yes' | 'no' | 'unsure' | '';

/** These answers need the dentist to see them before treatment starts, so they raise an alert when "yes" or "not sure". */
export const ALERT_CONDITIONS: Condition[] = ['heart', 'bleeding', 'thinner', 'pregnancy', 'kidney', 'pressure', 'diabetes', 'asthma'];

export const ALLERGIES = ['penicillin', 'anaesthetic', 'latex', 'painkillers'] as const;
export type Allergy = (typeof ALLERGIES)[number];

export interface Draft {
  name: string;
  /** Date of birth as YYYY-MM-DD, local calendar. */
  dob: string;
  conditions: Record<Condition, Answer>;
  allergies: Allergy[];
  allergyOther: string;
  medicines: string;
  notes: string;
}

export interface Stored {
  draft: Draft;
  /** Set when the visitor marks the form ready. Any later change clears it. */
  readyOn: string;
  savedAt: string;
}

export type FieldError = 'short' | 'missing' | 'bad' | 'future' | 'old';

const cleanText = (s: string, max: number) => s.replace(/\s+/g, ' ').trim().slice(0, max);
const ANSWERS: readonly string[] = ['yes', 'no', 'unsure', ''];

export function emptyDraft(): Draft {
  return {
    name: '',
    dob: '',
    conditions: Object.fromEntries(CONDITIONS.map((c) => [c, ''])) as Record<Condition, Answer>,
    allergies: [],
    allergyOther: '',
    medicines: '',
    notes: '',
  };
}

/** Accepts only a real calendar day in YYYY-MM-DD form. */
export function parseDay(s: unknown): string | null {
  if (typeof s !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(s)) return null;
  const [y, m, d] = s.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  return dt.getFullYear() === y && dt.getMonth() === m - 1 && dt.getDate() === d ? s : null;
}

/** Anything unexpected in storage is dropped rather than trusted. */
export function parseStored(raw: unknown): Stored {
  const empty: Stored = { draft: emptyDraft(), readyOn: '', savedAt: '' };
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return empty;
  const r = raw as Record<string, unknown>;
  const d = r.draft && typeof r.draft === 'object' ? (r.draft as Record<string, unknown>) : {};
  const base = emptyDraft();
  const cond = (d.conditions && typeof d.conditions === 'object' ? d.conditions : {}) as Record<string, unknown>;
  for (const c of CONDITIONS) {
    const v = cond[c];
    if (typeof v === 'string' && ANSWERS.includes(v)) base.conditions[c] = v as Answer;
  }
  const allergies = Array.isArray(d.allergies) ? [...new Set(d.allergies.filter((a): a is Allergy => (ALLERGIES as readonly string[]).includes(a as string)))] : [];
  const draft: Draft = {
    name: typeof d.name === 'string' ? cleanText(d.name, NAME_MAX) : '',
    dob: parseDay(d.dob) ?? '',
    conditions: base.conditions,
    allergies,
    allergyOther: typeof d.allergyOther === 'string' ? cleanText(d.allergyOther, TEXT_MAX) : '',
    medicines: typeof d.medicines === 'string' ? cleanText(d.medicines, TEXT_MAX) : '',
    notes: typeof d.notes === 'string' ? cleanText(d.notes, TEXT_MAX) : '',
  };
  return {
    draft,
    readyOn: parseDay(r.readyOn) ?? '',
    savedAt: typeof r.savedAt === 'string' ? r.savedAt : '',
  };
}

/** Name needs two letters. Date of birth must be a real day, not in the future, and not more than 120 years ago. */
export function validate(d: Draft, today: string): Partial<Record<'name' | 'dob', FieldError>> {
  const out: Partial<Record<'name' | 'dob', FieldError>> = {};
  const letters = (d.name.match(/\p{L}/gu) || []).length;
  if (!d.name) out.name = 'missing';
  else if (letters < 2) out.name = 'short';
  if (!d.dob) out.dob = 'missing';
  else if (!parseDay(d.dob)) out.dob = 'bad';
  else if (d.dob > today) out.dob = 'future';
  else if (d.dob < `${Number(today.slice(0, 4)) - 120}${today.slice(4)}`) out.dob = 'old';
  return out;
}

export const isReady = (d: Draft, today: string) => Object.keys(validate(d, today)).length === 0;

/** Whole years between a date of birth and a day, counted on the calendar (a birthday that has not come yet does not count). */
export function ageOn(dob: string, today: string): number {
  const [by, bm, bd] = dob.split('-').map(Number);
  const [ty, tm, td] = today.split('-').map(Number);
  let age = ty - by;
  if (tm < bm || (tm === bm && td < bd)) age -= 1;
  return age;
}

/** The alerts reception reads first: every allergy ticked, and any alert condition answered yes or not sure. */
export function alertsOf(d: Draft): string[] {
  const out: string[] = ALLERGIES.filter((a) => d.allergies.includes(a)).map((a) => `allergy:${a}`);
  for (const c of ALERT_CONDITIONS) if (d.conditions[c] === 'yes' || d.conditions[c] === 'unsure') out.push(`condition:${c}`);
  if (d.allergyOther) out.push('allergy:other');
  return out;
}

/** Toggles one allergy and keeps the list in its fixed order. */
export const toggleAllergy = (list: Allergy[], a: Allergy): Allergy[] =>
  list.includes(a) ? list.filter((x) => x !== a) : ALLERGIES.filter((x) => x === a || list.includes(x));

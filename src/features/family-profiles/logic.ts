// Family members saved on this device, so a visit can be booked for someone else without retyping their name.

export const KEY = 'dar-smile:family';
export const MAX_PEOPLE = 8;
export const NAME_MAX = 60;

export const RELATIONS = ['self', 'child', 'partner', 'parent', 'other'] as const;
export type Relation = (typeof RELATIONS)[number];
export const KINDS = ['new', 'returning'] as const;
export type Kind = (typeof KINDS)[number];

export interface Person {
  id: string;
  name: string;
  relation: Relation;
  kind: Kind;
}

export type AddError = 'short' | 'duplicate' | 'full';
export type AddResult = { ok: true; people: Person[] } | { ok: false; error: AddError };

/** Collapses spaces and trims, then enforces the length limit. */
export function cleanName(s: string): string {
  return s.replace(/\s+/g, ' ').trim().slice(0, NAME_MAX);
}

/** Same rule as the booking form: at least two letters, digits and symbols do not count. */
export function nameOk(s: string): boolean {
  return (cleanName(s).match(/\p{L}/gu) || []).length >= 2;
}

/** Names are compared without case and without the extra spaces, so "sara  k" and "Sara K" are one person. */
const sameName = (a: string, b: string) => cleanName(a).toLocaleLowerCase('en') === cleanName(b).toLocaleLowerCase('en');

/** Anything unexpected in storage is dropped rather than trusted. Duplicates and extra people are removed. */
export function parsePeople(raw: unknown): Person[] {
  if (!Array.isArray(raw)) return [];
  const out: Person[] = [];
  const ids = new Set<string>();
  for (const v of raw) {
    if (!v || typeof v !== 'object') continue;
    const r = v as Record<string, unknown>;
    const name = typeof r.name === 'string' ? cleanName(r.name) : '';
    const id = typeof r.id === 'string' ? r.id : '';
    if (!id || ids.has(id) || !nameOk(name)) continue;
    if (out.some((p) => sameName(p.name, name))) continue;
    const relation = (RELATIONS as readonly string[]).includes(r.relation as string) ? (r.relation as Relation) : 'other';
    const kind = (KINDS as readonly string[]).includes(r.kind as string) ? (r.kind as Kind) : 'new';
    ids.add(id);
    out.push({ id, name, relation, kind });
    if (out.length === MAX_PEOPLE) break;
  }
  return out;
}

/** Adds one person. Returns the reason when the name is too short, already saved, or the list is full. */
export function addPerson(list: Person[], input: { name: string; relation: string; kind: string }, id: string): AddResult {
  const name = cleanName(input.name);
  if (!nameOk(name)) return { ok: false, error: 'short' };
  if (list.some((p) => sameName(p.name, name))) return { ok: false, error: 'duplicate' };
  if (list.length >= MAX_PEOPLE) return { ok: false, error: 'full' };
  const relation = (RELATIONS as readonly string[]).includes(input.relation) ? (input.relation as Relation) : 'other';
  const kind = (KINDS as readonly string[]).includes(input.kind) ? (input.kind as Kind) : 'new';
  return { ok: true, people: [...list, { id, name, relation, kind }] };
}

export const removePerson = (list: Person[], id: string): Person[] => list.filter((p) => p.id !== id);

/** The two booking fields a chosen person fills in. The phone stays the household's contact number. */
export const forBooking = (p: Person): { name: string; kind: Kind } => ({ name: p.name, kind: p.kind });

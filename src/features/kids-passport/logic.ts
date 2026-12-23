// A child's tooth passport on this device: visit stickers, and baby teeth that were lost (the tooth-fairy log).

export const KEY = 'dar-smile:passport';
export const NAME_MAX = 40;
export const NOTE_MAX = 120;

/** Baby teeth in FDI numbering: 5 per quarter of the mouth. */
export const BABY_TEETH = [51, 52, 53, 54, 55, 61, 62, 63, 64, 65, 71, 72, 73, 74, 75, 81, 82, 83, 84, 85];
export const isBabyTooth = (n: number) => BABY_TEETH.includes(n);

export interface Lost {
  tooth: number;
  day: string;
  note: string;
}

export interface Passport {
  name: string;
  stickers: string[];
  lost: Lost[];
}

export type PassportError = 'bad' | 'future' | 'duplicate' | 'short';
export type Change = { ok: true; passport: Passport } | { ok: false; error: PassportError };

/** Local calendar day as YYYY-MM-DD. Never toISOString(): that is UTC and can show the wrong day. */
export const dayKey = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

/** Accepts only a real calendar day in YYYY-MM-DD form. */
export function parseDay(s: unknown): string | null {
  if (typeof s !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(s)) return null;
  const [y, m, d] = s.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  return dt.getFullYear() === y && dt.getMonth() === m - 1 && dt.getDate() === d ? s : null;
}

const cleanText = (s: string, max: number) => s.replace(/\s+/g, ' ').trim().slice(0, max);

/** A first name needs at least two letters. Digits or symbols alone are not a name. */
export const nameOk = (s: string) => (cleanText(s, NAME_MAX).match(/\p{L}/gu) || []).length >= 2;

export const emptyPassport = (): Passport => ({ name: '', stickers: [], lost: [] });

/** Anything unexpected in storage is dropped rather than trusted. */
export function parsePassport(raw: unknown): Passport {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return emptyPassport();
  const r = raw as Record<string, unknown>;
  const name = typeof r.name === 'string' ? cleanText(r.name, NAME_MAX) : '';
  const stickers = Array.isArray(r.stickers)
    ? [...new Set(r.stickers.map(parseDay).filter((x): x is string => x !== null))].sort()
    : [];
  const lost: Lost[] = [];
  if (Array.isArray(r.lost)) {
    for (const v of r.lost) {
      if (!v || typeof v !== 'object') continue;
      const e = v as Record<string, unknown>;
      const tooth = typeof e.tooth === 'number' ? e.tooth : NaN;
      const day = parseDay(e.day);
      if (!isBabyTooth(tooth) || !day || lost.some((l) => l.tooth === tooth)) continue;
      lost.push({ tooth, day, note: typeof e.note === 'string' ? cleanText(e.note, NOTE_MAX) : '' });
    }
    lost.sort((a, b) => a.day.localeCompare(b.day) || a.tooth - b.tooth);
  }
  return { name: nameOk(name) ? name : '', stickers, lost };
}

/** Sets the child's name. Empty is allowed (the card then says "your child"). */
export function setName(p: Passport, raw: string): Change {
  const name = cleanText(raw, NAME_MAX);
  if (name && !nameOk(name)) return { ok: false, error: 'short' };
  return { ok: true, passport: { ...p, name } };
}

/** One sticker per visit day. A visit cannot be logged before it happens. */
export function addSticker(p: Passport, day: string, today: string): Change {
  const d = parseDay(day);
  if (!d) return { ok: false, error: 'bad' };
  if (d > today) return { ok: false, error: 'future' };
  if (p.stickers.includes(d)) return { ok: false, error: 'duplicate' };
  return { ok: true, passport: { ...p, stickers: [...p.stickers, d].sort() } };
}

export const removeSticker = (p: Passport, day: string): Passport => ({ ...p, stickers: p.stickers.filter((s) => s !== day) });

/** A baby tooth can be lost once. Only baby teeth are accepted, and the date cannot be in the future. */
export function addLost(p: Passport, tooth: number, day: string, note: string, today: string): Change {
  const d = parseDay(day);
  if (!isBabyTooth(tooth) || !d) return { ok: false, error: 'bad' };
  if (d > today) return { ok: false, error: 'future' };
  if (p.lost.some((l) => l.tooth === tooth)) return { ok: false, error: 'duplicate' };
  const lost = [...p.lost, { tooth, day: d, note: cleanText(note, NOTE_MAX) }].sort((a, b) => a.day.localeCompare(b.day) || a.tooth - b.tooth);
  return { ok: true, passport: { ...p, lost } };
}

export const removeLost = (p: Passport, tooth: number): Passport => ({ ...p, lost: p.lost.filter((l) => l.tooth !== tooth) });

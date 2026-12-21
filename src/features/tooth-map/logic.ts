// Tooth chart: notes per tooth (FDI numbering), and the text that is attached to a booking.

export const KEY = 'dar-smile:teeth';
export const NOTE_MAX = 300;
/** Booking notes are one line; cap the whole thing so a long chart cannot crowd the record. */
export const BOOKING_NOTE_MAX = 500;

export type Quadrant = 'ur' | 'ul' | 'll' | 'lr';

/** Adult permanent teeth, FDI numbering. Each quadrant runs from the front out to the back. */
export const QUADRANTS: { id: Quadrant; teeth: number[] }[] = [
  { id: 'ur', teeth: [18, 17, 16, 15, 14, 13, 12, 11] },
  { id: 'ul', teeth: [21, 22, 23, 24, 25, 26, 27, 28] },
  { id: 'll', teeth: [31, 32, 33, 34, 35, 36, 37, 38] },
  { id: 'lr', teeth: [48, 47, 46, 45, 44, 43, 42, 41] },
];

export const ALL_TEETH = QUADRANTS.flatMap((q) => q.teeth);

export const SYMPTOMS = ['cold', 'hot', 'bite', 'swelling', 'chip', 'stain', 'loose', 'other'] as const;
export type Symptom = (typeof SYMPTOMS)[number];

export interface ToothNote {
  symptoms: Symptom[];
  text: string;
  updatedAt: string;
}

export type Notes = Record<string, ToothNote>;

export const isTooth = (n: number) => ALL_TEETH.includes(n);

/** Keeps the text to one line, trims it and enforces the limit. */
export function cleanText(s: string): string {
  return s.replace(/\s+/g, ' ').trim().slice(0, NOTE_MAX);
}

/** Anything unexpected in storage is dropped rather than trusted. */
export function parseNotes(raw: unknown): Notes {
  const out: Notes = {};
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return out;
  for (const [k, v] of Object.entries(raw as Record<string, unknown>)) {
    const n = Number(k);
    if (!Number.isInteger(n) || !isTooth(n) || !v || typeof v !== 'object') continue;
    const r = v as Record<string, unknown>;
    const symptoms = Array.isArray(r.symptoms)
      ? [...new Set(r.symptoms.filter((x): x is Symptom => (SYMPTOMS as readonly string[]).includes(x as string)))]
      : [];
    const text = typeof r.text === 'string' ? cleanText(r.text) : '';
    if (symptoms.length === 0 && !text) continue;
    out[String(n)] = { symptoms, text, updatedAt: typeof r.updatedAt === 'string' ? r.updatedAt : '' };
  }
  return out;
}

/** Saves a note for one tooth. Nothing selected and no words means the note is removed. */
export function setNote(notes: Notes, tooth: number, symptoms: string[], text: string, now: string): Notes {
  if (!isTooth(tooth)) return notes;
  const next = { ...notes };
  const picked = SYMPTOMS.filter((s) => symptoms.includes(s));
  const words = cleanText(text);
  if (picked.length === 0 && !words) delete next[String(tooth)];
  else next[String(tooth)] = { symptoms: [...picked], text: words, updatedAt: now };
  return next;
}

/** One line for the booking: "Tooth 36: cold, bite. Note: ...". Labels come from the caller so the language matches the page. */
export function noteLine(tooth: number, note: ToothNote, labels: { tooth: string; symptoms: Record<Symptom, string>; note: string }): string {
  const parts: string[] = [];
  if (note.symptoms.length) parts.push(note.symptoms.map((s) => labels.symptoms[s]).join(', '));
  let line = `${labels.tooth} ${tooth}`;
  if (parts.length) line += `: ${parts.join('; ')}`;
  if (note.text) line += `. ${labels.note}: ${note.text}`;
  return line;
}

/** Adds a line to a booking's notes once, keeping the total within the limit. Returns the new notes text. */
export function appendToBooking(existing: string, line: string): string {
  const base = existing.trim();
  if (base.split(' | ').includes(line)) return base;
  const joined = base ? `${base} | ${line}` : line;
  return joined.length <= BOOKING_NOTE_MAX ? joined : joined.slice(0, BOOKING_NOTE_MAX);
}

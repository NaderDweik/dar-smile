// Brushing and flossing journal: two marks a day, a streak, a month view and a 3-month brush-change reminder.
// Pure functions only. Calendar days are YYYY-MM-DD in local time, never toISOString().

export interface DayMark {
  brush: boolean;
  floss: boolean;
}

export interface Journal {
  /** Only days with at least one mark are stored. */
  days: Record<string, DayMark>;
  /** The day the toothbrush was last changed, or null. */
  brushChanged: string | null;
}

export type Which = 'brush' | 'floss';

export const KEY = 'dar-smile:journal';

const KEY_RE = /^\d{4}-\d{2}-\d{2}$/;
const pad = (n: number) => String(n).padStart(2, '0');

export const emptyJournal = (): Journal => ({ days: {}, brushChanged: null });

export const dayKey = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

/** Parses a YYYY-MM-DD key into a local date, or null if it is not a real calendar day. */
export function fromKey(k: string): Date | null {
  if (!KEY_RE.test(k)) return null;
  const [y, m, d] = k.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  return date.getMonth() === m - 1 && date.getDate() === d ? date : null;
}

export const isDayKey = (k: string) => fromKey(k) !== null;

/** Anything unexpected in storage is dropped rather than trusted. */
export function parseJournal(raw: unknown): Journal {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return emptyJournal();
  const r = raw as Record<string, unknown>;
  const days: Record<string, DayMark> = {};
  if (r.days && typeof r.days === 'object' && !Array.isArray(r.days)) {
    for (const [k, v] of Object.entries(r.days as Record<string, unknown>)) {
      if (!isDayKey(k) || !v || typeof v !== 'object') continue;
      const m = v as Record<string, unknown>;
      const mark = { brush: m.brush === true, floss: m.floss === true };
      if (mark.brush || mark.floss) days[k] = mark;
    }
  }
  const brushChanged = typeof r.brushChanged === 'string' && isDayKey(r.brushChanged) ? r.brushChanged : null;
  return { days, brushChanged };
}

/** Sets one mark on a day. Without `on`, it flips. A day with no marks is removed. */
export function mark(j: Journal, day: string, which: Which, on?: boolean): Journal {
  const cur = j.days[day] ?? { brush: false, floss: false };
  const next = { ...cur, [which]: on ?? !cur[which] };
  const days = { ...j.days };
  if (next.brush || next.floss) days[day] = next;
  else delete days[day];
  return { ...j, days };
}

export const isFull = (m?: DayMark) => !!m && m.brush && m.floss;

/** 0 = nothing, 1 = one of the two, 2 = both. */
export function level(m?: DayMark): 0 | 1 | 2 {
  if (isFull(m)) return 2;
  return m && (m.brush || m.floss) ? 1 : 0;
}

function addDays(d: Date, n: number): Date {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
}

/**
 * Days in a row, both marks done, counting back from today.
 * If today is not finished yet, the run is still alive and counts from yesterday.
 */
export function streak(j: Journal, today: string): number {
  const start = fromKey(today);
  if (!start) return 0;
  let d = start;
  if (!isFull(j.days[dayKey(d)])) d = addDays(d, -1);
  let n = 0;
  while (isFull(j.days[dayKey(d)])) {
    n++;
    d = addDays(d, -1);
  }
  return n;
}

/** Adds whole months, keeping the day of month where possible (31 Jan + 1 month = 28 or 29 Feb). */
export function addMonths(k: string, n: number): string {
  const d = fromKey(k);
  if (!d) throw new Error(`not a day: ${k}`);
  const target = new Date(d.getFullYear(), d.getMonth() + n, 1);
  const last = new Date(target.getFullYear(), target.getMonth() + 1, 0).getDate();
  return dayKey(new Date(target.getFullYear(), target.getMonth(), Math.min(d.getDate(), last)));
}

/** Whole days from a to b (b - a), ignoring daylight-saving shifts. */
export function daysBetween(a: string, b: string): number {
  const [ay, am, ad] = a.split('-').map(Number);
  const [by, bm, bd] = b.split('-').map(Number);
  return Math.round((Date.UTC(by, bm - 1, bd) - Date.UTC(ay, am - 1, ad)) / 86400000);
}

export type ReminderState = 'none' | 'ok' | 'soon' | 'due';

/** Brush changes are due three months after the last one. "Soon" means within two weeks. */
export function reminder(j: Journal, today: string): { state: ReminderState; due: string | null; daysLeft: number } {
  if (!j.brushChanged) return { state: 'none', due: null, daysLeft: 0 };
  const due = addMonths(j.brushChanged, 3);
  const daysLeft = daysBetween(today, due);
  const state: ReminderState = daysLeft <= 0 ? 'due' : daysLeft <= 14 ? 'soon' : 'ok';
  return { state, due, daysLeft };
}

/** The grid for one month: null for empty cells before the 1st, then the day keys. Weeks start on `firstDow` (0 = Sunday). */
export function monthCells(year: number, month0: number, firstDow = 0): (string | null)[] {
  const first = new Date(year, month0, 1);
  const lead = (first.getDay() - firstDow + 7) % 7;
  const n = new Date(year, month0 + 1, 0).getDate();
  const cells: (string | null)[] = Array(lead).fill(null);
  for (let d = 1; d <= n; d++) cells.push(dayKey(new Date(year, month0, d)));
  while (cells.length % 7 !== 0) cells.push(null);
  return cells;
}

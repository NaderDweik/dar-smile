// Booking persistence and calendar helpers for the Dar Smile demo.
// Everything stays on this device (localStorage). Every storage call is guarded.

export type BookingStatus = 'booked' | 'cancelled';

export interface Booking {
  ref: string;
  t: string; // treatment id
  doc: string; // dentist id ("any" is resolved to the dentist who got the slot)
  day: string; // YYYY-MM-DD (local)
  time: number; // minutes after midnight (local)
  name: string;
  phone: string;
  kind: 'new' | 'returning';
  notes: string;
  status: BookingStatus;
  createdAt: string;
  updatedAt: string;
}

/** Changes and cancellations are free up to this many hours before the visit. */
export const CHANGE_WINDOW_HOURS = 24;

const KEY = 'dar-smile:bookings';
const pad = (n: number) => String(n).padStart(2, '0');

const isBooking = (v: unknown): v is Booking => {
  if (!v || typeof v !== 'object') return false;
  const b = v as Record<string, unknown>;
  return (
    typeof b.ref === 'string' &&
    typeof b.t === 'string' &&
    typeof b.doc === 'string' &&
    typeof b.day === 'string' &&
    typeof b.time === 'number' &&
    (b.status === 'booked' || b.status === 'cancelled')
  );
};

export function loadBookings(): Booking[] {
  try {
    const raw = window.localStorage.getItem(KEY);
    const list: unknown = raw ? JSON.parse(raw) : [];
    return Array.isArray(list) ? list.filter(isBooking) : [];
  } catch {
    return [];
  }
}

function writeBookings(list: Booking[]): boolean {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(list));
    return true;
  } catch {
    return false;
  }
}

export function saveBooking(b: Booking): boolean {
  const list = loadBookings().filter((x) => x.ref !== b.ref);
  list.push(b);
  return writeBookings(list);
}

export function updateBooking(ref: string, patch: Partial<Booking>): boolean {
  const now = new Date().toISOString();
  return writeBookings(loadBookings().map((b) => (b.ref === ref ? { ...b, ...patch, updatedAt: now } : b)));
}

export function findBooking(ref: string): Booking | undefined {
  return loadBookings().find((b) => b.ref === ref);
}

/** The active booking that holds this dentist's chair at this day and time, if any. */
export function takenBy(doc: string, day: string, time: number): Booking | undefined {
  return loadBookings().find((b) => b.status === 'booked' && b.doc === doc && b.day === day && b.time === time);
}

export const dayKey = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

export function startOf(b: Pick<Booking, 'day' | 'time'>): Date {
  const [y, m, d] = b.day.split('-').map(Number);
  return new Date(y, m - 1, d, Math.floor(b.time / 60), b.time % 60);
}

export function canChange(b: Booking, now = new Date()): boolean {
  return b.status === 'booked' && startOf(b).getTime() - now.getTime() >= CHANGE_WINDOW_HOURS * 3600_000;
}

/** Confirmation code in the form DS-MMDD-XXX, unique among existing refs. */
export function newRef(day: Date, existing: Set<string>): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  for (;;) {
    let rnd = '';
    for (let i = 0; i < 3; i++) rnd += chars[Math.floor(Math.random() * chars.length)];
    const ref = `DS-${pad(day.getMonth() + 1)}${pad(day.getDate())}-${rnd}`;
    if (!existing.has(ref)) return ref;
  }
}

/** Replaces {name} placeholders in a string. */
export const fill = (s: string, v: Record<string, string | number>) => s.replace(/\{(\w+)\}/g, (_, k) => String(v[k] ?? ''));

const esc = (s: string) => s.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');
const stamp = (d: Date) => `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}T${pad(d.getHours())}${pad(d.getMinutes())}00`;

/** Builds an iCalendar event. Times are floating local time, so the phone shows the clinic's wall-clock time. */
export function buildIcs(
  b: Booking,
  o: { summary: string; description: string; location: string; minutes: number }
): string {
  const start = startOf(b);
  const end = new Date(start.getTime() + o.minutes * 60000);
  const dtstamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');
  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Nibnee//Dar Smile demo//EN',
    'CALSCALE:GREGORIAN',
    'BEGIN:VEVENT',
    `UID:${b.ref}@dar-smile.demo`,
    `DTSTAMP:${dtstamp}`,
    `DTSTART:${stamp(start)}`,
    `DTEND:${stamp(end)}`,
    `SUMMARY:${esc(o.summary)}`,
    `LOCATION:${esc(o.location)}`,
    `DESCRIPTION:${esc(o.description)}`,
    'BEGIN:VALARM',
    'ACTION:DISPLAY',
    `DESCRIPTION:${esc(o.summary)}`,
    'TRIGGER:-PT24H',
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');
}

export function downloadFile(name: string, text: string, type: string) {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  document.body.append(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function downloadBookingIcs(
  b: Booking,
  o: { summary: string; description: string; location: string; minutes: number }
) {
  downloadFile(`dar-smile-${b.ref}.ics`, buildIcs(b, o), 'text/calendar;charset=utf-8');
}

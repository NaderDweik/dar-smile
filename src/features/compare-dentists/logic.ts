// Next free visit for each dentist, using the same clinic hours and chair rule as the booking form.

export interface Dentist {
  id: string;
  /** Date.getDay() values: 0 = Sunday … 6 = Saturday. */
  days: number[];
}

/** day is YYYY-MM-DD in local time; time is minutes after midnight. */
export interface Slot {
  day: string;
  time: number;
}

const LUNCH = [810, 840];

const pad = (n: number) => String(n).padStart(2, '0');

export const dayKey = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

export function slotsForWeekday(wd: number): number[] {
  if (wd === 5) return []; // Friday: closed
  const [start, end] = wd === 6 ? [600, 930] : [540, 1110];
  const out: number[] = [];
  for (let m = start; m <= end; m += 30) {
    if (wd !== 6 && LUNCH.includes(m)) continue;
    out.push(m);
  }
  return out;
}

/** Deterministic value in [0, 1) for a dentist, day and time (FNV-1a). Same rule as the booking form. */
export function chairRoll(id: string, day: string, time: number): number {
  let h = 2166136261;
  const s = `${id}|${day}|${time}`;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0) / 4294967295;
}

/** A visit is offered if the dentist works that weekday, the slot is at least an hour away, nobody holds it and the chair rule allows it. */
export function isOffered(doc: Dentist, date: Date, time: number, now: Date, taken: boolean): boolean {
  if (!doc.days.includes(date.getDay())) return false;
  const day = dayKey(date);
  if (day === dayKey(now) && time < now.getHours() * 60 + now.getMinutes() + 60) return false;
  if (taken) return false;
  return chairRoll(doc.id, day, time) > 0.45;
}

/** First offered slot in the next `horizon` days, or null. */
export function nextFreeSlot(doc: Dentist, now: Date, isTaken: (day: string, time: number) => boolean, horizon = 7): Slot | null {
  for (let i = 0; i < horizon; i++) {
    const date = new Date(now.getFullYear(), now.getMonth(), now.getDate() + i);
    const day = dayKey(date);
    for (const time of slotsForWeekday(date.getDay())) {
      if (isOffered(doc, date, time, now, isTaken(day, time))) return { day, time };
    }
  }
  return null;
}

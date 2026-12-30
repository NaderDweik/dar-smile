// Recap of a year: visits, brushing and passport stickers, read from what the visitor really saved on this device.
// Pure, no DOM. Calendar days are YYYY-MM-DD in local time.
import type { Booking } from '../../site/store';
import { daysBetween, isFull, type Journal } from '../smile-journal/logic';
import type { Passport } from '../kids-passport/logic';

export interface Recap {
  year: number;
  visits: number;
  brushDays: number;
  /** Longest run of days with both brushing and flossing, inside the year. */
  streak: number;
  stickers: number;
  /** Full brushing days per month, January first. */
  months: number[];
  /** True when nothing was saved for this year, so the card shows an example instead. */
  sample: boolean;
}

export const YEARS_BACK = 1;

/** The two years a visitor can recap: this year and the one before. */
export const recapYears = (today: Date): number[] => [today.getFullYear(), today.getFullYear() - YEARS_BACK];

const inYear = (day: string, year: number) => day.startsWith(`${year}-`);

/** Longest run of consecutive calendar days in a list of YYYY-MM-DD keys. */
export function longestRun(days: string[]): number {
  const sorted = [...new Set(days)].sort();
  let best = 0;
  let run = 0;
  sorted.forEach((d, i) => {
    run = i > 0 && daysBetween(sorted[i - 1], d) === 1 ? run + 1 : 1;
    best = Math.max(best, run);
  });
  return best;
}

/**
 * The recap for one year. A visit counts when a booking is still booked and its day has come.
 * Stickers are dated visits from the passport, so they count only in their own year.
 */
export function recap(year: number, journal: Journal, bookings: Booking[], passport: Passport, todayKey: string): Recap {
  const full = Object.entries(journal.days).filter(([day, m]) => inYear(day, year) && isFull(m)).map(([day]) => day);
  const visits = bookings.filter((b) => b.status === 'booked' && inYear(b.day, year) && b.day <= todayKey).length;
  const stickers = passport.stickers.filter((d) => inYear(d, year)).length;
  const months = Array.from({ length: 12 }, (_, m) => full.filter((d) => Number(d.slice(5, 7)) === m + 1).length);
  const sample = visits === 0 && full.length === 0 && stickers === 0;
  return { year, visits, brushDays: full.length, streak: longestRun(full), stickers, months, sample };
}

/** Fixed example figures for a visitor with nothing saved yet. Shown with an "Example" label, never as theirs. */
export const EXAMPLE: Omit<Recap, 'year'> = {
  visits: 3,
  brushDays: 180,
  streak: 21,
  stickers: 4,
  months: [14, 15, 16, 14, 15, 16, 15, 16, 14, 15, 16, 14],
  sample: true,
};

export const exampleRecap = (year: number): Recap => ({ ...EXAMPLE, year });

/** The fill of one tooth in the month strip, from 0 (nothing) to 1 (every day of the month). */
export function monthFill(full: number, year: number, month0: number): number {
  const days = new Date(year, month0 + 1, 0).getDate();
  return Math.min(1, full / days);
}

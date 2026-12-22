// Instalment plan for the estimated cost: a deposit at booking, then equal monthly payments.
// Money is kept in fils (1 JOD = 1000 fils) so every schedule adds up to the exact total.

export const FILS = 1000;
export const MONTH_CHOICES = [3, 6, 9, 12] as const;

/** Reads a whole-number percentage from 0 to 100. Arabic-Indic digits are accepted; anything else is refused. */
export function parseDeposit(raw: string): number | null {
  const s = raw.trim().replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660));
  if (!/^\d{1,3}$/.test(s)) return null;
  const n = Number(s);
  return n <= 100 ? n : null;
}

/** Adds whole months to a local date. A day that does not exist in the target month (31 January) moves to its last day. */
export function addMonths(from: Date, n: number): Date {
  const y = from.getFullYear();
  const m = from.getMonth() + n;
  const last = new Date(y, m + 1, 0).getDate();
  return new Date(y, m, Math.min(from.getDate(), last));
}

export interface Row {
  n: number;
  due: Date;
  /** Amount in fils. */
  amount: number;
}

export interface Plan {
  total: number;
  deposit: number;
  rows: Row[];
}

/**
 * Splits a total in JOD into a deposit and monthly payments. The deposit is taken first; the rest is split evenly
 * and the last payment takes any leftover fils, so deposit + payments always equal the total.
 */
export function makePlan(totalJod: number, depositPct: number, months: number, today: Date): Plan {
  const total = Math.max(0, Math.round(totalJod * FILS));
  const deposit = Math.round((total * depositPct) / 100);
  const rest = total - deposit;
  const rows: Row[] = [];
  if (rest > 0 && months > 0) {
    const base = Math.floor(rest / months);
    for (let i = 1; i <= months; i++) {
      const amount = i === months ? rest - base * (months - 1) : base;
      rows.push({ n: i, due: addMonths(today, i), amount });
    }
  }
  return { total, deposit, rows };
}

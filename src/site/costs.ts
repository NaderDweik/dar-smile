// Estimate maths for the Dar Smile cost estimator. Language-independent facts only; labels live in content.ts.
// All figures are demo values, not a real tariff or insurance contract.

export type Cat = 'checkups' | 'cosmetic' | 'ortho' | 'kids';

export interface Insurer {
  id: string;
  /** Yearly cover limit in JOD for this estimate, or null for no limit. */
  cap: number | null;
  /** Share of the starting price the plan pays, per category (0-100). */
  cover: Record<Cat, number>;
}

export const INSURERS: Record<string, Insurer> = {
  none: { id: 'none', cap: null, cover: { checkups: 0, cosmetic: 0, ortho: 0, kids: 0 } },
  noor: { id: 'noor', cap: 600, cover: { checkups: 90, cosmetic: 0, ortho: 50, kids: 100 } },
  levant: { id: 'levant', cap: 400, cover: { checkups: 80, cosmetic: 20, ortho: 60, kids: 90 } },
  petra: { id: 'petra', cap: 200, cover: { checkups: 70, cosmetic: 0, ortho: 0, kids: 80 } },
};

/** Follow-up visits a treatment needs after its chair time. */
export const FOLLOW_UPS: Record<string, number> = { veneers: 1, aligners: 6, braces: 8, retainers: 1 };

export const VISIT_MINUTES = 90;
/** The top of the price range is the starting price times this factor (allowance for extra work). */
export const HIGH_FACTOR = 1.2;

export interface PriceLike {
  id: string;
  cat: string;
  duration: number;
  price: number;
}

export interface Line {
  id: string;
  price: number;
  high: number;
  cover: number;
  covered: number;
  pay: [number, number];
}

export interface Estimate {
  lines: Line[];
  total: [number, number];
  covered: number;
  pay: [number, number];
  visits: number;
  capped: boolean;
}

export function estimate(picks: PriceLike[], ins: Insurer): Estimate {
  const rows = picks.map((p) => {
    const pct = ins.cover[p.cat as Cat] ?? 0;
    return { p, pct, base: (p.price * pct) / 100 };
  });
  const wanted = rows.reduce((s, r) => s + r.base, 0);
  const factor = ins.cap !== null && wanted > ins.cap ? ins.cap / wanted : 1;

  const lines: Line[] = rows.map(({ p, pct, base }) => {
    const high = Math.round(p.price * HIGH_FACTOR);
    const covered = Math.round(base * factor);
    return { id: p.id, price: p.price, high, cover: pct, covered, pay: [p.price - covered, high - covered] };
  });

  const sum = (f: (l: Line) => number) => lines.reduce((s, l) => s + f(l), 0);
  const minutes = picks.reduce((s, p) => s + p.duration, 0);
  const followUps = picks.reduce((s, p) => s + (FOLLOW_UPS[p.id] ?? 0), 0);

  return {
    lines,
    total: [sum((l) => l.price), sum((l) => l.high)],
    covered: sum((l) => l.covered),
    pay: [sum((l) => l.pay[0]), sum((l) => l.pay[1])],
    visits: picks.length ? Math.ceil(minutes / VISIT_MINUTES) + followUps : 0,
    capped: factor < 1,
  };
}

// Staged treatment plans: a path of visits, each with a price and the rest (healing gap) before the next stage.
// Pure, no DOM. Prices come in from the site's treatment list, so every figure matches the costs page.

export const KEY = 'dar-smile:treatment-plan';
export const MAX_NOTE = 500;

export interface StageDef {
  /** Treatment id from the site's treatment list. */
  treatment: string;
  /** Days of healing before the next stage can start. */
  healDays: number;
}

export interface PlanDef {
  id: string;
  stages: StageDef[];
}

/** Example plans. They are general patterns, not a clinical plan: the dentist sets the real stages and gaps. */
export const PLANS: PlanDef[] = [
  {
    id: 'refresh',
    stages: [
      { treatment: 'cleaning', healDays: 14 },
      { treatment: 'bonding', healDays: 7 },
      { treatment: 'whitening', healDays: 0 },
    ],
  },
  {
    id: 'smile',
    stages: [
      { treatment: 'checkup', healDays: 7 },
      { treatment: 'fillings', healDays: 0 },
      { treatment: 'whitening', healDays: 14 },
      { treatment: 'veneers', healDays: 0 },
    ],
  },
  {
    id: 'straight',
    stages: [
      { treatment: 'checkup', healDays: 14 },
      { treatment: 'cleaning', healDays: 7 },
      { treatment: 'aligners', healDays: 0 },
      { treatment: 'retainers', healDays: 0 },
    ],
  },
];

export const planById = (id: string): PlanDef => PLANS.find((p) => p.id === id) ?? PLANS[0];

/** Adds whole days to a local date. Uses the calendar, so a month end or a clock change does not shift the day. */
export function addDays(from: Date, n: number): Date {
  return new Date(from.getFullYear(), from.getMonth(), from.getDate() + n);
}

export interface StageVisit {
  index: number;
  /** Local date of the earliest visit for this stage. */
  when: Date;
}

/** The earliest date for each stage: each visit waits for the healing gap of the stage before it. */
export function schedule(plan: PlanDef, start: Date): StageVisit[] {
  let offset = 0;
  return plan.stages.map((s, index) => {
    const visit = { index, when: addDays(start, offset) };
    offset += s.healDays;
    return visit;
  });
}

/** Total of a plan in JOD and what is still open once the accepted stages are taken out. Prices are whole JOD. */
export function totals(plan: PlanDef, prices: Record<string, number>, accepted: number[]) {
  const cost = (i: number) => prices[plan.stages[i]?.treatment] ?? 0;
  const all = plan.stages.map((_, i) => i);
  const sum = (idx: number[]) => idx.reduce((s, i) => s + cost(i), 0);
  const done = all.filter((i) => accepted.includes(i));
  return { total: sum(all), accepted: sum(done), remaining: sum(all) - sum(done), acceptedCount: done.length };
}

export interface SavedPlan {
  plan: string;
  accepted: number[];
  notes: Record<string, string>;
}

/** Reads what was saved. Anything that does not fit the current plan is dropped, never trusted. */
export function parseSaved(raw: unknown): SavedPlan {
  const fallback: SavedPlan = { plan: PLANS[0].id, accepted: [], notes: {} };
  if (!raw || typeof raw !== 'object') return fallback;
  const v = raw as { plan?: unknown; accepted?: unknown; notes?: unknown };
  const plan = planById(typeof v.plan === 'string' ? v.plan : '');
  const max = plan.stages.length;
  const accepted = Array.isArray(v.accepted)
    ? [...new Set(v.accepted.filter((n): n is number => Number.isInteger(n) && n >= 0 && n < max))].sort((a, b) => a - b)
    : [];
  const notes: Record<string, string> = {};
  if (v.notes && typeof v.notes === 'object') {
    for (const [k, text] of Object.entries(v.notes as Record<string, unknown>)) {
      const i = Number(k);
      if (Number.isInteger(i) && i >= 0 && i < max && typeof text === 'string' && text.trim()) notes[String(i)] = text.slice(0, MAX_NOTE);
    }
  }
  return { plan: plan.id, accepted, notes };
}

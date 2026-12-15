// Pre-approval tracker: one claim per treatment, its status, dates and documents. Pure, no DOM.
// Dates are calendar dates in local time ("YYYY-MM-DD"). Nothing identifying is stored: no card or member numbers.

export const KEY = 'dar-smile:claims';
export const MAX_CLAIMS = 20;
export const MAX_REF = 40;
/** General example only: most insurers reply within a few weeks. Check the terms of your own plan. */
export const REPLY_DAYS = 14;

export const STATUSES = ['draft', 'sent', 'review', 'approved', 'declined', 'more'] as const;
export type Status = (typeof STATUSES)[number];

/** Steps of the tracker, in order. "Decision" covers approved, declined and more information needed. */
export const TRACK = ['draft', 'sent', 'review', 'decision'] as const;

export const trackIndex = (s: Status): number => (s === 'draft' ? 0 : s === 'sent' ? 1 : s === 'review' ? 2 : 3);

/** Documents an insurer usually asks for, by treatment category (the same categories as the cost list). */
export const DOCS: Record<string, string[]> = {
  checkups: ['form', 'xray', 'card'],
  cosmetic: ['form', 'plan', 'photos', 'card'],
  ortho: ['form', 'plan', 'scan', 'xray', 'card'],
  kids: ['form', 'card'],
};

export const docsFor = (cat: string): string[] => DOCS[cat] ?? DOCS.checkups;

export interface Claim {
  id: string;
  treatment: string;
  insurer: string;
  status: Status;
  /** Date the claim went to the insurer, or null while it is a draft. */
  sent: string | null;
  /** Insurer's reference, as they wrote it. */
  ref: string;
  /** Documents ticked, by document id. */
  docs: string[];
}

const DATE = /^(\d{4})-(\d{2})-(\d{2})$/;

/** Reads "YYYY-MM-DD" as a local date. Returns null for anything that is not a real calendar day. */
export function parseDate(s: unknown): Date | null {
  if (typeof s !== 'string') return null;
  const m = DATE.exec(s);
  if (!m) return null;
  const [y, mo, da] = [Number(m[1]), Number(m[2]), Number(m[3])];
  const d = new Date(y, mo - 1, da);
  return d.getFullYear() === y && d.getMonth() === mo - 1 && d.getDate() === da ? d : null;
}

/** Writes a local date as "YYYY-MM-DD". Never toISOString(), which is UTC and can move the day. */
export const ymd = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

/** Whole calendar days from one local date to another (DST safe, as it uses the calendar fields). */
export function daysBetween(from: Date, to: Date): number {
  const a = Date.UTC(from.getFullYear(), from.getMonth(), from.getDate());
  const b = Date.UTC(to.getFullYear(), to.getMonth(), to.getDate());
  return Math.round((b - a) / 86_400_000);
}

/** Days since the claim was sent, and the day the insurer usually replies by. Null until it is sent. */
export function waiting(c: Claim, today: Date) {
  const sent = parseDate(c.sent);
  if (!sent || c.status === 'draft') return null;
  const day = Math.max(0, daysBetween(sent, today));
  const due = new Date(sent.getFullYear(), sent.getMonth(), sent.getDate() + REPLY_DAYS);
  return { day, due, overdue: c.status === 'sent' || c.status === 'review' ? day > REPLY_DAYS : false, share: Math.min(1, day / REPLY_DAYS) };
}

export function progress(c: Claim, all: string[]) {
  const need = all.length;
  const done = all.filter((d) => c.docs.includes(d)).length;
  return { done, need, complete: need > 0 && done === need };
}

const clean = (v: unknown, max: number) => (typeof v === 'string' ? v.replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, max) : '');

/**
 * Reads saved claims. A claim that does not match the treatments, insurers, statuses or documents of this site
 * is dropped, and the list stops at MAX_CLAIMS, so nothing unexpected reaches the page.
 */
export function parseClaims(raw: unknown, treatments: string[], insurers: string[], docsOf: (t: string) => string[]): Claim[] {
  if (!raw || typeof raw !== 'object' || !Array.isArray((raw as { claims?: unknown }).claims)) return [];
  const out: Claim[] = [];
  const seen = new Set<string>();
  for (const item of (raw as { claims: unknown[] }).claims) {
    if (out.length >= MAX_CLAIMS) break;
    if (!item || typeof item !== 'object') continue;
    const v = item as Record<string, unknown>;
    const id = clean(v.id, 40);
    const treatment = typeof v.treatment === 'string' ? v.treatment : '';
    const insurer = typeof v.insurer === 'string' ? v.insurer : '';
    const status = STATUSES.find((s) => s === v.status);
    if (!id || seen.has(id) || !treatments.includes(treatment) || !insurers.includes(insurer) || !status) continue;
    const sent = v.sent === null ? null : parseDate(v.sent) ? (v.sent as string) : undefined;
    if (sent === undefined) continue;
    const allowed = docsOf(treatment);
    const docs = Array.isArray(v.docs) ? [...new Set(v.docs.filter((d): d is string => typeof d === 'string' && allowed.includes(d)))] : [];
    seen.add(id);
    out.push({ id, treatment, insurer, status, sent, ref: clean(v.ref, MAX_REF), docs });
  }
  return out;
}

export const newId = (existing: Claim[], rnd = Math.random) => {
  const taken = new Set(existing.map((c) => c.id));
  let id = '';
  do id = `c${Math.floor(rnd() * 1e9).toString(36)}`; while (taken.has(id));
  return id;
};

// Aftercare guides: pick a treatment, read what to expect hour by hour, and when to call the clinic.
import { strings } from './strings';

export interface Step {
  /** Hours after the visit (0 = right after). Must be one of the keys in strings.when. */
  h: number;
  text: string;
}

export interface Guide {
  id: string;
  steps: Step[];
  call: string[];
}

export type Lang = 'en' | 'ar';

/** Picks the treatment named in the URL, or the first guide when the name is missing or unknown. */
export function pickGuide(guides: Guide[], id: string | null | undefined): Guide {
  return guides.find((g) => g.id === id) ?? guides[0];
}

/** Steps in time order, with duplicate hours removed. */
export function timeline(g: Guide): Step[] {
  const sorted = [...g.steps].sort((a, b) => a.h - b.h);
  return sorted.filter((s, i) => i === 0 || sorted[i - 1].h !== s.h);
}

export const guides = (lang: Lang): Guide[] => strings[lang].guides;

// Site search: normalises English and Arabic text, then ranks pages, treatments, dentists and questions.

export type Kind = 'page' | 'treatment' | 'doctor' | 'question';

export interface Entry {
  kind: Kind;
  title: string;
  /** Extra words searched but not shown as the title, such as a description or answer. */
  text: string;
  href: string;
}

/** Makes Arabic and English comparable: lowercase, no diacritics, one form of alef, ya and ta marbuta, Latin digits. */
export function normalize(s: string): string {
  return s
    .toLowerCase()
    .replace(/[ؐ-ًؚ-ٰٟـ]/g, '') // harakat and tatweel
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660)) // Arabic-Indic digits
    .replace(/[إأآٱ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ة/g, 'ه')
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim();
}

export function tokens(query: string): string[] {
  return normalize(query).split(' ').filter(Boolean);
}

export interface Hit extends Entry {
  score: number;
}

const words = (s: string) => (s ? s.split(' ') : []);

/** Arabic "al-" is attached to the noun, so "سعر" should also find "السعر". */
const stems = (w: string) => (w.length > 3 && w.startsWith('ال') ? [w, w.slice(2)] : [w]);

/** 3 = the whole word, 2 = the start of a word, 0 = not a match. Never matches inside a word ("dr" does not find "address"). */
function wordMatch(hay: string[], w: string): 0 | 2 | 3 {
  let best: 0 | 2 | 3 = 0;
  for (const h of hay) {
    for (const x of stems(h)) {
      if (x === w) return 3;
      if (x.startsWith(w)) best = 2;
    }
  }
  return best;
}

/**
 * Every word typed must match the start of a word in the entry. A whole-word match ranks above a word start,
 * and a match in the title ranks above one in the text, so "dr" finds "Dr. Rana Odeh" before "drilling".
 */
export function search(entries: Entry[], query: string, limit = 8): Hit[] {
  const qs = [...new Set(tokens(query))];
  if (qs.length === 0) return [];
  const hits: Hit[] = [];
  for (const e of entries) {
    const title = words(normalize(e.title));
    const text = words(normalize(e.text));
    let score = 0;
    let ok = true;
    for (const w of qs) {
      const t = wordMatch(title, w);
      const x = wordMatch(text, w);
      if (!t && !x) {
        ok = false;
        break;
      }
      score += t ? t * 3 : x;
    }
    if (!ok) continue;
    if (title.join(' ') === qs.join(' ') || title.join(' ') === normalize(query)) score += 5;
    hits.push({ ...e, score });
  }
  return hits
    .map((h, i) => ({ h, i }))
    .sort((a, b) => b.h.score - a.h.score || a.i - b.i)
    .slice(0, limit)
    .map((x) => x.h);
}

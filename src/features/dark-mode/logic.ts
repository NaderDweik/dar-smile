// Evening theme: which theme to show, the palette, and a contrast check for every text pair.

export type Pref = 'system' | 'light' | 'dark';
export type Theme = 'light' | 'dark';

/** localStorage key. Mirrored in the inline head script in src/layouts/Shell.astro. */
export const KEY = 'dar-smile:theme';

/** Anything unexpected in storage counts as "follow the device". */
export function parsePref(v: unknown): Pref {
  return v === 'light' || v === 'dark' ? v : 'system';
}

export function resolve(pref: Pref, deviceDark: boolean): Theme {
  if (pref === 'system') return deviceDark ? 'dark' : 'light';
  return pref;
}

export type Palette = Record<PaletteKey, string>;
export type PaletteKey =
  | 'paper' | 'white' | 'ink' | 'ink2' | 'teal' | 'tealD' | 'tealDD' | 'mint' | 'mint1' | 'mint2'
  | 'coral' | 'coralD' | 'coralInk' | 'error' | 'line' | 'line2' | 'line3' | 'fill' | 'strong' | 'footer' | 'glass';

/** Light values are the site's own defaults; they are repeated here so the contrast tests can check both themes. */
export const LIGHT: Palette = {
  paper: '#f4f7f2', white: '#fffefb', ink: '#0b2b29', ink2: '#4a625e', teal: '#0f766e', tealD: '#0b5a54', tealDD: '#0a3b37',
  mint: '#d6eee5', mint1: '#e8f4ef', mint2: '#bfe3d6', coral: '#ee8a6f', coralD: '#d4603d', coralInk: '#b04426', error: '#b23d24',
  line: 'rgba(11, 43, 41, 0.1)', line2: 'rgba(11, 43, 41, 0.18)', line3: 'rgba(11, 43, 41, 0.35)', fill: '#0f766e', strong: '#0b2b29',
  footer: '#0b2b29', glass: 'rgba(244, 247, 242, 0.97)',
};

export const DARK: Palette = {
  paper: '#0b1f1d', white: '#12302c', ink: '#e6f1ee', ink2: '#a6bfb9', teal: '#5ec9b9', tealD: '#0b5a54', tealDD: '#0a3b37',
  mint: '#1d4540', mint1: '#16332f', mint2: '#2a5c55', coral: '#ee8a6f', coralD: '#f29a7f', coralInk: '#ffb59e', error: '#ff8a70',
  line: 'rgba(230, 241, 238, 0.12)', line2: 'rgba(230, 241, 238, 0.2)', line3: 'rgba(230, 241, 238, 0.35)', fill: '#0f766e',
  strong: '#0f766e', footer: '#06201e', glass: 'rgba(11, 31, 29, 0.97)',
};

const VAR: Record<PaletteKey, string> = {
  paper: '--ds-paper', white: '--ds-white', ink: '--ds-ink', ink2: '--ds-ink-2', teal: '--ds-teal', tealD: '--ds-teal-d',
  tealDD: '--ds-teal-dd', mint: '--ds-mint', mint1: '--ds-mint-1', mint2: '--ds-mint-2', coral: '--ds-coral', coralD: '--ds-coral-d',
  coralInk: '--ds-coral-ink', error: '--ds-error', line: '--ds-line', line2: '--ds-line-2', line3: '--ds-line-3', fill: '--ds-fill',
  strong: '--ds-strong', footer: '--ds-footer', glass: '--ds-glass',
};

/** The dark overrides, generated from DARK so the CSS and the tested values cannot drift apart. */
export function darkCss(): string {
  const vars = (Object.keys(DARK) as PaletteKey[]).map((k) => `${VAR[k]}: ${DARK[k]};`).join(' ');
  return [
    `:root[data-theme='dark'] .ds-site { color-scheme: dark; ${vars} }`,
    `:root[data-theme='dark'] body:has(.ds-site) { background: ${DARK.paper}; }`,
    // The footer's light button keeps its light look on the dark footer.
    `:root[data-theme='dark'] .ds-footer .ds-btn--light { background: #dcebe6; color: #0b2b29; }`,
  ].join(' ');
}

/** Text and its background, as used on the site. */
export const TEXT_PAIRS: [PaletteKey, PaletteKey][] = [
  ['ink', 'paper'], ['ink', 'white'], ['ink', 'mint'], ['ink', 'mint1'],
  ['ink2', 'paper'], ['ink2', 'white'], ['ink2', 'mint1'],
  ['teal', 'paper'], ['teal', 'white'], ['teal', 'mint1'],
  ['coralInk', 'paper'], ['coralInk', 'white'], ['error', 'paper'], ['error', 'white'],
];

function rgb(hex: string): [number, number, number] {
  const h = hex.replace('#', '');
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)) as [number, number, number];
}

function luminance(hex: string): number {
  const [r, g, b] = rgb(hex).map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** WCAG contrast ratio between two opaque hex colours. */
export function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

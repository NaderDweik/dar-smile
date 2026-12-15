// Shared SVG path data for the Dar Smile demo (one consistent line style: 1.6 stroke, round caps).

/** Tooth silhouette, drawn in a 200 × 220 box. */
export const TOOTH =
  'M100 30C80 14 46 14 34 36C22 58 30 92 40 112C50 134 52 170 60 192C66 208 82 206 86 190C90 172 92 150 100 150C108 150 110 172 114 190C118 206 134 208 140 192C148 170 150 134 160 112C170 92 178 58 166 36C154 14 120 14 100 30Z';

/** 24 × 24 line icons per treatment category (stroke = currentColor). */
export const CAT_ICONS: Record<string, string> = {
  checkups:
    '<circle cx="9" cy="9" r="5.2"/><path d="M12.8 12.8 20.5 20.5"/><path d="M6.8 8.6a2.4 2.4 0 0 1 2-2"/>',
  cosmetic:
    '<path d="M11 3c.6 4.2 2.4 6 6.6 6.6-4.2.6-6 2.4-6.6 6.6-.6-4.2-2.4-6-6.6-6.6C8.6 9 10.4 7.2 11 3Z"/><path d="M18.5 14.5c.3 1.7 1 2.4 2.7 2.7-1.7.3-2.4 1-2.7 2.7-.3-1.7-1-2.4-2.7-2.7 1.7-.3 2.4-1 2.7-2.7Z"/>',
  ortho:
    '<rect x="2.8" y="7.5" width="5.4" height="9" rx="2.2"/><rect x="9.3" y="6.5" width="5.4" height="11" rx="2.2"/><rect x="15.8" y="7.5" width="5.4" height="9" rx="2.2"/><path d="M1.5 12h21"/>',
  kids:
    '<path d="M12 5.6C10.4 4 7 3.6 5.6 5.6 4.2 7.6 5 10.6 5.8 12.4c.9 2 1 5.2 1.8 6.6.6 1.1 1.9 1 2.2-.2.4-1.5.6-3.6 2.2-3.6s1.8 2.1 2.2 3.6c.3 1.2 1.6 1.3 2.2.2.8-1.4.9-4.6 1.8-6.6.8-1.8 1.6-4.8.2-6.8C17 3.6 13.6 4 12 5.6Z"/><path d="M9.6 10.2q2.4 2 4.8 0"/>',
};

export const ARROW =
  '<svg class="ds-arrow" viewBox="0 0 20 20" width="18" height="18" aria-hidden="true" focusable="false"><path d="M4 10h11.5M11 5.5 15.5 10 11 14.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';

export const STAR = 'M8 1.5l1.9 4 4.4.5-3.3 3 .9 4.4L8 11.2 4.1 13.4l.9-4.4-3.3-3 4.4-.5z';

export const QUOTE =
  'M0 32V19C0 9 6 2 16 0l2 5c-6 2-8.5 6-8.5 11H17v16Zm22 0V19C22 9 28 2 38 0l2 5c-6 2-8.5 6-8.5 11H39v16Z';

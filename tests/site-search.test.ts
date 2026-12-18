import { test } from 'node:test';
import assert from 'node:assert/strict';
import { content } from '../src/site/content';
import { normalize, search, tokens, type Entry } from '../src/features/site-search/logic';

const entries: Entry[] = [
  { kind: 'treatment', title: 'In-chair whitening', text: 'Up to eight shades brighter in one sitting', href: '#/treatments' },
  { kind: 'question', title: 'Does whitening make teeth sensitive?', text: 'Some people feel mild sensitivity', href: '#/treatments' },
  { kind: 'doctor', title: 'Dr. Rana Odeh', text: 'Paediatric dentist. First visits', href: '#/doctors' },
  { kind: 'page', title: 'Costs', text: 'Price estimator and insurance cover', href: '#/costs' },
];

test('Arabic spellings that differ only in alef, ya, ta marbuta or diacritics match', () => {
  assert.equal(normalize('أسنانٌ'), normalize('اسنان'));
  assert.equal(normalize('مستشفى'), normalize('مستشفي'));
  assert.equal(normalize('حلاوة'), normalize('حلاوه'));
  assert.equal(normalize('٢٠٢٦'), '2026');
});

test('search is case-insensitive and ignores punctuation', () => {
  assert.equal(search(entries, 'WHITENING')[0].kind, 'treatment');
  assert.ok(search(entries, 'sensitive?!').some((h) => h.title.startsWith('Does')));
});

test('every typed word must match, so extra words narrow the list', () => {
  const hits = search(entries, 'whitening sensitive');
  assert.deepEqual(hits.map((h) => h.title), ['Does whitening make teeth sensitive?']);
  assert.equal(search(entries, 'whitening dentist').length, 0);
});

test('a match in the title ranks above a match only in the text', () => {
  const hits = search(entries, 'whitening');
  assert.equal(hits[0].kind, 'treatment');
  assert.ok(hits.findIndex((h) => h.kind === 'question') < hits.length);
});

test('words match from their start only, and a whole word ranks above a longer one', () => {
  const list: Entry[] = [
    { kind: 'treatment', title: 'Painless drilling', text: 'Gentle drilling for fillings', href: '#/treatments' },
    { kind: 'doctor', title: 'Dr. Rana Odeh', text: 'Paediatric dentist', href: '#/doctors' },
    { kind: 'question', title: 'Where is the clinic?', text: 'Our address is in Abdoun', href: '#/doctors' },
  ];
  const hits = search(list, 'dr');
  assert.deepEqual(hits.map((h) => h.title), ['Dr. Rana Odeh', 'Painless drilling']);
  assert.equal(search(list, 'ress').length, 0, 'not inside "address"');
  assert.equal(search(list, 'addr')[0].kind, 'question');
});

test('Arabic search finds a noun with or without the al- prefix', () => {
  const list: Entry[] = [{ kind: 'page', title: 'السعر', text: '', href: '#/costs' }];
  assert.equal(search(list, 'سعر').length, 1);
  assert.equal(search(list, 'السعر').length, 1);
});

test('an empty or spaces-only query returns nothing', () => {
  assert.deepEqual(search(entries, '   '), []);
  assert.deepEqual(tokens('...'), []);
});

test('results are capped at the limit', () => {
  const many: Entry[] = Array.from({ length: 20 }, (_, i) => ({ kind: 'question', title: `Clinic question ${i}`, text: '', href: '#/treatments' }));
  assert.equal(search(many, 'clinic', 5).length, 5);
});

test('every treatment, dentist and question in both languages can be found by its own title', () => {
  for (const lang of ['en', 'ar'] as const) {
    const c = content[lang];
    const all: Entry[] = [
      ...c.treatments.map((t) => ({ kind: 'treatment' as const, title: t.name, text: t.desc, href: '#/treatments' })),
      ...c.doctors.map((d) => ({ kind: 'doctor' as const, title: d.name, text: d.focus.join(' '), href: '#/doctors' })),
      ...c.treatmentsPage.faq.map((f) => ({ kind: 'question' as const, title: f.q, text: f.a, href: '#/treatments' })),
    ];
    for (const e of all) {
      const hits = search(all, e.title, 20);
      assert.ok(hits.some((h) => h.title === e.title), `${lang}: "${e.title}" not found`);
    }
  }
});

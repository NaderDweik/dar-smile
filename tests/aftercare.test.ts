import { test } from 'node:test';
import assert from 'node:assert/strict';
import { content } from '../src/site/content';
import { guides, pickGuide, timeline, type Lang } from '../src/features/aftercare/logic';
import { strings } from '../src/features/aftercare/strings';

const langs: Lang[] = ['en', 'ar'];

test('every guide names a real treatment, in both languages', () => {
  for (const lang of langs) {
    for (const g of guides(lang)) {
      assert.ok(content[lang].treatments.some((t) => t.id === g.id), `${lang}: ${g.id} is not a treatment`);
    }
  }
});

test('the timeline is in time order, starts right after the visit and has no duplicate hours', () => {
  for (const lang of langs) {
    for (const g of guides(lang)) {
      const tl = timeline(g);
      assert.equal(tl[0].h, 0, `${g.id} should start at 0`);
      for (let i = 1; i < tl.length; i++) assert.ok(tl[i].h > tl[i - 1].h, `${g.id} out of order or duplicated`);
    }
  }
});

test('every hour used has a label in both languages', () => {
  for (const lang of langs) {
    for (const g of guides(lang)) for (const s of g.steps) {
      assert.ok(strings[lang].when[s.h], `${lang}/${g.id}: no label for hour ${s.h}`);
    }
  }
});

test('English and Arabic guides cover the same treatments, hours and warning counts', () => {
  const en = guides('en');
  const ar = guides('ar');
  assert.deepEqual(ar.map((g) => g.id), en.map((g) => g.id));
  for (let i = 0; i < en.length; i++) {
    assert.deepEqual(ar[i].steps.map((s) => s.h), en[i].steps.map((s) => s.h), en[i].id);
    assert.equal(ar[i].call.length, en[i].call.length, en[i].id);
  }
});

test('every guide tells people when to call', () => {
  for (const lang of langs) for (const g of guides(lang)) assert.ok(g.call.length >= 1, `${lang}/${g.id} has no warnings`);
});

test('an unknown or missing treatment falls back to the first guide', () => {
  const all = guides('en');
  assert.equal(pickGuide(all, 'nope').id, all[0].id);
  assert.equal(pickGuide(all, null).id, all[0].id);
  assert.equal(pickGuide(all, 'whitening').id, 'whitening');
});

test('copy has no em dashes', () => {
  const text = JSON.stringify(strings.en);
  assert.ok(!text.includes('—'), 'em dash in English copy');
});

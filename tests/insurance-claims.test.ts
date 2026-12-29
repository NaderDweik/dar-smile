import { test } from 'node:test';
import assert from 'node:assert/strict';
import { daysBetween, docsFor, parseClaims, parseDate, progress, waiting, ymd, MAX_CLAIMS, MAX_REF, REPLY_DAYS, trackIndex, type Claim } from '../src/features/insurance-claims/logic';

const TREATS = ['veneers', 'checkup'];
const INS = ['noor', 'levant'];
const docs = (t: string) => docsFor(t === 'veneers' ? 'cosmetic' : 'checkups');
const good = { id: 'a1', treatment: 'veneers', insurer: 'noor', status: 'sent', sent: '2026-12-01', ref: 'REF-9', docs: ['plan', 'nope'] };

test('a real calendar day is read, an impossible one is refused', () => {
  assert.equal(parseDate('2026-02-30'), null);
  assert.equal(parseDate('2028-02-29')?.getDate(), 29);
  assert.equal(parseDate('2026-1-5'), null);
  assert.equal(parseDate(20261205), null);
});

test('days are counted on the calendar, across a month end', () => {
  assert.equal(daysBetween(new Date(2026, 11, 28), new Date(2027, 0, 3)), 6);
  assert.equal(ymd(new Date(2027, 0, 3)), '2027-01-03');
});

test('the waiting line counts days since sent and flags a reply that is late', () => {
  const c: Claim = { id: 'x', treatment: 'checkup', insurer: 'noor', status: 'sent', sent: '2026-12-01', ref: '', docs: [] };
  const w = waiting(c, new Date(2026, 11, 10))!;
  assert.equal(w.day, 9);
  assert.equal(w.overdue, false);
  assert.equal(waiting({ ...c }, new Date(2026, 11, 1 + REPLY_DAYS + 1))!.overdue, true);
  assert.equal(waiting({ ...c, status: 'draft' }, new Date(2026, 11, 10)), null);
  assert.equal(waiting({ ...c, sent: null }, new Date(2026, 11, 10)), null);
});

test('the tracker shows the step for each status', () => {
  assert.equal(trackIndex('draft'), 0);
  assert.equal(trackIndex('review'), 2);
  assert.equal(trackIndex('declined'), 3);
});

test('only the documents for the treatment count towards progress', () => {
  const c: Claim = { id: 'x', treatment: 'veneers', insurer: 'noor', status: 'draft', sent: null, ref: '', docs: ['plan', 'xray'] };
  assert.deepEqual(progress(c, docsFor('cosmetic')), { done: 1, need: 4, complete: false });
  assert.equal(progress({ ...c, docs: ['form', 'plan', 'photos', 'card'] }, docsFor('cosmetic')).complete, true);
});

test('a saved claim keeps only ticked documents of its own treatment', () => {
  const [c] = parseClaims({ claims: [good] }, TREATS, INS, docs);
  assert.deepEqual(c.docs, ['plan']);
});

test('broken, foreign or duplicated claims are dropped, never shown', () => {
  const raw = {
    claims: [
      good,
      { ...good, id: 'a1' },
      { ...good, id: 'b', treatment: 'implant' },
      { ...good, id: 'c', insurer: 'other' },
      { ...good, id: 'd', status: 'paid' },
      { ...good, id: 'e', sent: '2026-02-30' },
      null,
      'junk',
    ],
  };
  assert.deepEqual(parseClaims(raw, TREATS, INS, docs).map((c) => c.id), ['a1']);
  assert.deepEqual(parseClaims('junk', TREATS, INS, docs), []);
  assert.deepEqual(parseClaims({ claims: 'nope' }, TREATS, INS, docs), []);
});

test('the list stops at the limit and the reference is cut and cleaned', () => {
  const many = Array.from({ length: MAX_CLAIMS + 5 }, (_, i) => ({ ...good, id: `n${i}`, ref: `x\u0007${'r'.repeat(80)}` }));
  const out = parseClaims({ claims: many }, TREATS, INS, docs);
  assert.equal(out.length, MAX_CLAIMS);
  assert.equal(out[0].ref.length, MAX_REF);
  assert.equal(out[0].ref.includes('\u0007'), false);
});

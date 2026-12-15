import { test } from 'node:test';
import assert from 'node:assert/strict';
import { addDays, parseSaved, PLANS, planById, schedule, totals, MAX_NOTE } from '../src/features/treatment-plans/logic';

const prices = { cleaning: 35, bonding: 90, whitening: 180, checkup: 25, fillings: 40 };

test('a stage starts after the healing gap of the stage before it', () => {
  const plan = { id: 't', stages: [{ treatment: 'cleaning', healDays: 14 }, { treatment: 'bonding', healDays: 7 }, { treatment: 'whitening', healDays: 0 }] };
  const days = schedule(plan, new Date(2026, 0, 1)).map((v) => v.when.getDate());
  assert.deepEqual(days, [1, 15, 22]);
});

test('healing gaps cross a month end and a leap day on the calendar', () => {
  assert.equal(addDays(new Date(2028, 1, 27), 2).getDate(), 29);
  assert.equal(addDays(new Date(2027, 1, 27), 2).getMonth(), 2);
  assert.equal(addDays(new Date(2027, 1, 27), 2).getDate(), 1);
  assert.equal(addDays(new Date(2026, 11, 30), 3).getFullYear(), 2027);
});

test('totals split the plan into accepted and still open, and ignore stages that do not exist', () => {
  const plan = planById('refresh');
  const t = totals(plan, prices, [0, 9, 0]);
  assert.equal(t.total, 35 + 90 + 180);
  assert.equal(t.accepted, 35);
  assert.equal(t.remaining, 305 - 35);
  assert.equal(t.acceptedCount, 1);
});

test('an unknown treatment price counts as zero instead of NaN', () => {
  assert.equal(totals(planById('refresh'), {}, [0]).total, 0);
});

test('saved choices from a broken or foreign value fall back to the first plan', () => {
  assert.deepEqual(parseSaved(null), { plan: PLANS[0].id, accepted: [], notes: {} });
  assert.deepEqual(parseSaved('junk'), { plan: PLANS[0].id, accepted: [], notes: {} });
  assert.equal(parseSaved({ plan: 'not-a-plan' }).plan, PLANS[0].id);
});

test('accepted stages keep only real, unique stage numbers of the chosen plan', () => {
  const saved = parseSaved({ plan: 'refresh', accepted: [2, 2, 0, 7, -1, 1.5, '1'] });
  assert.deepEqual(saved.accepted, [0, 2]);
});

test('notes are trimmed in length, and empty or out-of-range notes are dropped', () => {
  const long = 'x'.repeat(MAX_NOTE + 50);
  const saved = parseSaved({ plan: 'refresh', notes: { '0': long, '1': '   ', '9': 'nope', 'a': 'nope' } });
  assert.deepEqual(Object.keys(saved.notes), ['0']);
  assert.equal(saved.notes['0'].length, MAX_NOTE);
});

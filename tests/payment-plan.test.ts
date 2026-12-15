import { test } from 'node:test';
import assert from 'node:assert/strict';
import { MONTH_CHOICES, addMonths, makePlan, parseDeposit } from '../src/features/payment-plan/logic';

const day = (y: number, m: number, d: number) => new Date(y, m - 1, d);
const same = (a: Date, b: Date) => a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();

test('the deposit accepts whole percentages and refuses everything else', () => {
  assert.equal(parseDeposit('20'), 20);
  assert.equal(parseDeposit(' 0 '), 0);
  assert.equal(parseDeposit('100'), 100);
  assert.equal(parseDeposit('٢٠'), 20);
  for (const bad of ['', '101', '-5', '20.5', '1e2', 'abc', '1000', '%']) assert.equal(parseDeposit(bad), null, JSON.stringify(bad));
});

test('adding months keeps the day, or stops at the last day of a shorter month', () => {
  assert.ok(same(addMonths(day(2026, 12, 15), 3), day(2027, 3, 15)), 'rolls over the year');
  assert.ok(same(addMonths(day(2027, 1, 31), 1), day(2027, 2, 28)), 'not a leap year');
  assert.ok(same(addMonths(day(2028, 1, 31), 1), day(2028, 2, 29)), 'leap year');
  assert.ok(same(addMonths(day(2027, 8, 31), 1), day(2027, 9, 30)));
});

test('a plan adds up to the exact total for every deposit and length', () => {
  for (let total = 0; total <= 240; total += 7)
    for (let pct = 0; pct <= 100; pct += 10)
      for (const months of MONTH_CHOICES) {
        const p = makePlan(total, pct, months, day(2026, 12, 15));
        const paid = p.deposit + p.rows.reduce((s, r) => s + r.amount, 0);
        assert.equal(paid, p.total, `total ${total} pct ${pct} months ${months}`);
      }
});

test('the first payments are equal and the last one takes the leftover fils', () => {
  const p = makePlan(100, 20, 3, day(2026, 12, 15));
  assert.equal(p.deposit, 20000);
  assert.deepEqual(p.rows.map((r) => r.amount), [26666, 26666, 26668]);
  const q = makePlan(33.333, 0, 6, day(2026, 12, 15));
  const amounts = q.rows.map((r) => r.amount);
  assert.ok(amounts.slice(0, -1).every((a) => a === amounts[0]));
  assert.ok(amounts[amounts.length - 1] - amounts[0] < 6);
});

test('the due dates move one month at a time from today, in local time', () => {
  const today = day(2027, 1, 31);
  const rows = makePlan(60, 0, 3, today).rows;
  assert.deepEqual(rows.map((r) => r.n), [1, 2, 3]);
  assert.ok(same(rows[0].due, day(2027, 2, 28)));
  assert.ok(same(rows[1].due, day(2027, 3, 31)));
  assert.ok(same(rows[2].due, day(2027, 4, 30)));
});

test('a full deposit leaves no payments, and an empty or negative estimate gives nothing', () => {
  assert.deepEqual(makePlan(80, 100, 6, day(2026, 12, 15)), { total: 80000, deposit: 80000, rows: [] });
  assert.deepEqual(makePlan(0, 20, 6, day(2026, 12, 15)), { total: 0, deposit: 0, rows: [] });
  assert.deepEqual(makePlan(-5, 20, 6, day(2026, 12, 15)), { total: 0, deposit: 0, rows: [] });
});

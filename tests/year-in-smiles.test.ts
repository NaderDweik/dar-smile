import { test } from 'node:test';
import assert from 'node:assert/strict';
import { exampleRecap, longestRun, monthFill, recap, recapYears } from '../src/features/year-in-smiles/logic';
import type { Journal } from '../src/features/smile-journal/logic';
import type { Booking } from '../src/site/store';

const full = { brush: true, floss: true };
const journal = (days: string[], partial: string[] = []): Journal => ({
  days: Object.fromEntries([...days.map((d) => [d, full]), ...partial.map((d) => [d, { brush: true, floss: false }])]),
  brushChanged: null,
});
const booking = (day: string, status: 'booked' | 'cancelled' = 'booked'): Booking =>
  ({ ref: day, t: 'checkup', doc: 'khoury', day, time: 600, name: 'x', phone: '', kind: 'new', notes: '', status, createdAt: '', updatedAt: '' });
const passport = (stickers: string[]) => ({ name: '', stickers, lost: [] });

test('a run crosses a month end and a leap day, and a gap breaks it', () => {
  assert.equal(longestRun(['2028-02-28', '2028-02-29', '2028-03-01', '2028-03-05']), 3);
  assert.equal(longestRun(['2026-12-31', '2027-01-01']), 2);
  assert.equal(longestRun([]), 0);
  assert.equal(longestRun(['2026-05-01', '2026-05-01']), 1);
});

test('only booked visits whose day has come count, and only in their year', () => {
  const r = recap(2026, journal([]), [booking('2026-03-02'), booking('2026-04-01', 'cancelled'), booking('2026-12-20'), booking('2025-06-01')], passport([]), '2026-12-15');
  assert.equal(r.visits, 1);
  assert.equal(r.sample, false);
});

test('a brushing day counts only when both brushing and flossing were marked', () => {
  const r = recap(2026, journal(['2026-01-01', '2026-01-02'], ['2026-01-03']), [], passport([]), '2026-12-15');
  assert.equal(r.brushDays, 2);
  assert.equal(r.streak, 2);
  assert.equal(r.months[0], 2);
});

test('stickers count only in the year they were given', () => {
  const r = recap(2025, journal([]), [], passport(['2025-05-01', '2026-05-01', '2025-09-09']), '2026-12-15');
  assert.equal(r.stickers, 2);
});

test('a year with nothing saved is marked as a sample for the card to label', () => {
  assert.equal(recap(2025, journal([]), [], passport([]), '2026-12-15').sample, true);
  assert.equal(exampleRecap(2025).sample, true);
});

test('the years offered are this year and the one before', () => {
  assert.deepEqual(recapYears(new Date(2026, 11, 15)), [2026, 2025]);
});

test('a month fills by its own number of days, February of a leap year included', () => {
  assert.equal(monthFill(29, 2028, 1), 1);
  assert.equal(monthFill(14, 2026, 1), 14 / 28);
  assert.equal(monthFill(40, 2026, 0), 1);
});

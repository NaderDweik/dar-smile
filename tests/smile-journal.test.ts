import { test } from 'node:test';
import assert from 'node:assert/strict';
import { addMonths, daysBetween, fromKey, level, mark, monthCells, parseJournal, reminder, streak, emptyJournal, type Journal } from '../src/features/smile-journal/logic';

const both = { brush: true, floss: true };
const journalWith = (days: Record<string, { brush: boolean; floss: boolean }>, brushChanged: string | null = null): Journal => ({ days, brushChanged });

test('a streak counts back from today when today is finished', () => {
  const j = journalWith({ '2026-12-12': both, '2026-12-13': both, '2026-12-14': both, '2026-12-15': both });
  assert.equal(streak(j, '2026-12-15'), 4);
});

test('an unfinished today does not break yesterday\'s streak', () => {
  const j = journalWith({ '2026-12-13': both, '2026-12-14': both });
  assert.equal(streak(j, '2026-12-15'), 2);
});

test('a day with only one mark breaks the streak', () => {
  const j = journalWith({ '2026-12-13': both, '2026-12-14': { brush: true, floss: false }, '2026-12-15': both });
  assert.equal(streak(j, '2026-12-15'), 1);
});

test('a gap of one day breaks the streak', () => {
  const j = journalWith({ '2026-12-12': both, '2026-12-14': both, '2026-12-15': both });
  assert.equal(streak(j, '2026-12-15'), 2);
});

test('streak crosses a month boundary and an invalid today gives zero', () => {
  const j = journalWith({ '2026-11-30': both, '2026-12-01': both });
  assert.equal(streak(j, '2026-12-01'), 2);
  assert.equal(streak(j, '2026-02-30'), 0);
});

test('marking a day twice with the same mark clears it, and empty days are removed', () => {
  let j = emptyJournal();
  j = mark(j, '2026-12-15', 'brush');
  assert.deepEqual(j.days['2026-12-15'], { brush: true, floss: false });
  j = mark(j, '2026-12-15', 'brush');
  assert.equal(j.days['2026-12-15'], undefined);
  assert.equal(level(j.days['2026-12-15']), 0);
});

test('level reports none, partial and both', () => {
  assert.equal(level(undefined), 0);
  assert.equal(level({ brush: false, floss: true }), 1);
  assert.equal(level(both), 2);
});

test('stored junk is dropped: bad keys, impossible dates, non-boolean marks', () => {
  const j = parseJournal({
    days: {
      '2026-12-15': { brush: true, floss: 'yes' },
      '2026-02-30': both,
      'tomorrow': both,
      '2026-12-14': { brush: 'true' },
      '2026-12-13': null,
      '2026-12-12': [1, 2],
    },
    brushChanged: '2026-13-01',
  });
  assert.deepEqual(j.days, { '2026-12-15': { brush: true, floss: false } });
  assert.equal(j.brushChanged, null);
});

test('non-objects parse to an empty journal', () => {
  for (const raw of [null, 'x', 42, [], { days: [] }]) assert.deepEqual(parseJournal(raw), emptyJournal());
});

test('month ends clamp, including leap years', () => {
  assert.equal(addMonths('2027-01-31', 1), '2027-02-28');
  assert.equal(addMonths('2028-01-31', 1), '2028-02-29');
  assert.equal(addMonths('2026-12-15', 3), '2027-03-15');
});

test('the brush reminder moves from ok to soon to due', () => {
  const j = journalWith({}, '2026-09-20');
  assert.equal(reminder(j, '2026-11-01').state, 'ok');
  assert.equal(reminder(j, '2026-12-10').state, 'soon');
  assert.equal(reminder(j, '2026-12-20').state, 'due');
  assert.equal(reminder(j, '2026-12-20').due, '2026-12-20');
  assert.equal(reminder(emptyJournal(), '2026-12-20').state, 'none');
});

test('day differences are exact across daylight-saving changes', () => {
  assert.equal(daysBetween('2026-03-27', '2026-03-30'), 3);
  assert.equal(daysBetween('2026-12-15', '2026-12-14'), -1);
});

test('month grid starts on the right weekday and is whole weeks', () => {
  const cells = monthCells(2026, 11, 0);
  assert.equal(cells.length % 7, 0);
  assert.equal(cells.findIndex((c) => c !== null), new Date(2026, 11, 1).getDay());
  assert.equal(cells.filter((c) => c !== null).length, 31);
  assert.equal(cells.find((c) => c !== null), '2026-12-01');
  const sat = monthCells(2026, 11, 6);
  assert.equal(sat.findIndex((c) => c !== null), (new Date(2026, 11, 1).getDay() + 1) % 7);
});

test('fromKey accepts only real local calendar days', () => {
  assert.ok(fromKey('2028-02-29'));
  assert.equal(fromKey('2027-02-29'), null);
  assert.equal(fromKey('2026-12-15T00:00'), null);
});

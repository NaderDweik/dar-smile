import { test } from 'node:test';
import assert from 'node:assert/strict';
import { content } from '../src/site/content';
import { chairRoll, dayKey, isOffered, nextFreeSlot, slotsForWeekday, type Dentist } from '../src/features/compare-dentists/logic';

const noneTaken = () => false;
const dentists: Dentist[] = content.en.doctors.map((d) => ({ id: d.id, days: d.days }));

test('clinic hours: Friday closed, Saturday short day, lunch skipped on weekdays', () => {
  assert.deepEqual(slotsForWeekday(5), []);
  const sat = slotsForWeekday(6);
  assert.equal(sat[0], 600);
  assert.equal(sat.at(-1), 930);
  const mon = slotsForWeekday(1);
  assert.equal(mon[0], 540);
  assert.equal(mon.at(-1), 1110);
  assert.ok(!mon.includes(810) && !mon.includes(840), 'lunch is not bookable');
});

test('every dentist gets a free visit on one of their clinic days, inside the hours', () => {
  const now = new Date(2026, 11, 14, 8, 0); // Monday morning, before opening
  for (const doc of dentists) {
    const slot = nextFreeSlot(doc, now, noneTaken);
    assert.ok(slot, `${doc.id} has no slot in a week`);
    const [y, m, d] = slot.day.split('-').map(Number);
    const wd = new Date(y, m - 1, d).getDay();
    assert.ok(doc.days.includes(wd), `${doc.id} offered on a day off`);
    assert.ok(slotsForWeekday(wd).includes(slot.time), `${doc.id} offered outside clinic hours`);
  }
});

test('a visit is never offered within an hour from now, or in the past today', () => {
  const now = new Date(2026, 11, 14, 17, 10); // Monday 17:10
  const doc: Dentist = { id: 'saleh', days: [1] };
  const slot = nextFreeSlot(doc, now, noneTaken, 1);
  // Only today counts with horizon 1; everything before 18:10 is out.
  if (slot) assert.ok(slot.time >= 17 * 60 + 10 + 60, `offered ${slot.time}`);
});

test('a taken chair is skipped, and the search moves on', () => {
  const now = new Date(2026, 11, 14, 8, 0);
  const doc: Dentist = { id: 'khoury', days: [0, 1, 2, 3, 4, 5, 6] };
  const first = nextFreeSlot(doc, now, noneTaken)!;
  const second = nextFreeSlot(doc, now, (day, time) => day === first.day && time === first.time)!;
  assert.ok(second, 'a later slot exists');
  assert.ok(second.day !== first.day || second.time > first.time, 'took the same chair again');
});

test('a dentist with no clinic days has no next visit', () => {
  assert.equal(nextFreeSlot({ id: 'nobody', days: [] }, new Date(2026, 11, 14, 8, 0), noneTaken), null);
});

test('the chair rule is deterministic and spread between 0 and 1', () => {
  assert.equal(chairRoll('odeh', '2026-12-16', 600), chairRoll('odeh', '2026-12-16', 600));
  const rolls = slotsForWeekday(1).map((t) => chairRoll('odeh', '2026-12-14', t));
  assert.ok(rolls.every((r) => r >= 0 && r < 1));
  assert.ok(new Set(rolls).size > 5, 'rolls should vary');
});

test('a held chair is never offered, and dayKey uses the local calendar day', () => {
  assert.equal(dayKey(new Date(2026, 11, 31, 23, 45)), '2026-12-31');
  const doc: Dentist = { id: 'khoury', days: [4] }; // Thursday
  const thursday = new Date(2026, 11, 17);
  const now = new Date(2026, 11, 1, 9, 0);
  assert.equal(isOffered(doc, thursday, 600, now, true), false);
  assert.equal(isOffered({ id: 'khoury', days: [0] }, thursday, 600, now, false), false, 'not a clinic day');
});

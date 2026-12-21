import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ALL_TEETH, BOOKING_NOTE_MAX, NOTE_MAX, QUADRANTS, appendToBooking, cleanText, isTooth, noteLine, parseNotes, setNote, type ToothNote } from '../src/features/tooth-map/logic';

const labels = {
  tooth: 'Tooth',
  note: 'Note',
  symptoms: { cold: 'sensitive to cold', hot: 'sensitive to heat', bite: 'pain when biting', swelling: 'swelling', chip: 'chipped', stain: 'stain', loose: 'loose', other: 'other' },
};

test('the chart has the 32 adult teeth, eight per quadrant, each once', () => {
  assert.equal(ALL_TEETH.length, 32);
  assert.equal(new Set(ALL_TEETH).size, 32);
  for (const q of QUADRANTS) assert.equal(q.teeth.length, 8);
  assert.ok(isTooth(36) && isTooth(11));
  for (const bad of [0, 9, 19, 29, 39, 49, 55, 36.5, -36]) assert.equal(isTooth(bad), false, String(bad));
});

test('a note needs a symptom or words, and clearing both removes it', () => {
  let n = setNote({}, 36, ['cold'], '', '2026-12-15T10:00');
  assert.deepEqual(n['36'].symptoms, ['cold']);
  n = setNote(n, 36, [], '   ', '2026-12-15T10:05');
  assert.equal(n['36'], undefined);
});

test('setNote ignores teeth that do not exist and unknown symptoms', () => {
  assert.deepEqual(setNote({}, 19, ['cold'], 'x', 'now'), {});
  const n = setNote({}, 16, ['cold', 'laser' as never], '', 'now');
  assert.deepEqual(n['16'].symptoms, ['cold']);
});

test('text is one line, trimmed and capped', () => {
  assert.equal(cleanText('  a\n\n b\tc  '), 'a b c');
  assert.equal(cleanText('x'.repeat(NOTE_MAX + 50)).length, NOTE_MAX);
});

test('stored notes are validated: bad keys, unknown symptoms and empty entries dropped', () => {
  const parsed = parseNotes({
    '36': { symptoms: ['cold', 'nope', 'cold'], text: 'hurts', updatedAt: 'x' },
    '19': { symptoms: ['cold'], text: '', updatedAt: '' },
    '11': { symptoms: [], text: '' },
    '18': 'not an object',
    'abc': { symptoms: ['cold'] },
  });
  assert.deepEqual(Object.keys(parsed), ['36']);
  assert.deepEqual(parsed['36'].symptoms, ['cold']);
  assert.equal(parsed['36'].text, 'hurts');
  assert.deepEqual(parseNotes(null), {});
  assert.deepEqual(parseNotes([1, 2]), {});
});

test('the booking line names the tooth, the feelings and the words', () => {
  const note: ToothNote = { symptoms: ['cold', 'bite'], text: 'Worse at night', updatedAt: '' };
  assert.equal(noteLine(36, note, labels), 'Tooth 36: sensitive to cold, pain when biting. Note: Worse at night');
  assert.equal(noteLine(11, { symptoms: [], text: 'Gap', updatedAt: '' }, labels), 'Tooth 11. Note: Gap');
});

test('a line is added to a booking once and the total stays within the limit', () => {
  const first = appendToBooking('', 'Tooth 36: loose');
  assert.equal(first, 'Tooth 36: loose');
  assert.equal(appendToBooking(first, 'Tooth 36: loose'), first);
  assert.equal(appendToBooking(first, 'Tooth 16: chipped'), 'Tooth 36: loose | Tooth 16: chipped');
  const long = appendToBooking('x'.repeat(BOOKING_NOTE_MAX - 3), 'Tooth 16: chipped and more text here');
  assert.ok(long.length <= BOOKING_NOTE_MAX);
});

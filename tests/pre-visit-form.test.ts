import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ageOn, alertsOf, emptyDraft, isReady, parseStored, toggleAllergy, validate, type Draft } from '../src/features/pre-visit-form/logic';

const TODAY = '2026-12-15';
const good = (): Draft => ({ ...emptyDraft(), name: 'Nader Saleh', dob: '1990-06-01' });

test('storage that is junk gives an empty draft, and unknown answers are dropped', () => {
  assert.deepEqual(parseStored('x').draft, emptyDraft());
  const s = parseStored({
    draft: {
      name: '  Lina   K ',
      dob: '1990-02-30',
      conditions: { heart: 'yes', diabetes: 'maybe', bleeding: 'no', nope: 'yes' },
      allergies: ['penicillin', 'penicillin', 'gold'],
      medicines: 'x'.repeat(400),
    },
    readyOn: '2026-12-15',
  });
  assert.equal(s.draft.name, 'Lina K');
  assert.equal(s.draft.dob, '');
  assert.equal(s.draft.conditions.heart, 'yes');
  assert.equal(s.draft.conditions.diabetes, '');
  assert.equal(s.draft.conditions.bleeding, 'no');
  assert.deepEqual(s.draft.allergies, ['penicillin']);
  assert.equal(s.draft.medicines.length, 300);
  assert.equal(s.readyOn, '2026-12-15');
});

test('a name needs two letters, a date of birth must be a real day in the past', () => {
  assert.deepEqual(validate(emptyDraft(), TODAY), { name: 'missing', dob: 'missing' });
  assert.deepEqual(validate({ ...good(), name: '7' }, TODAY), { name: 'short' });
  assert.deepEqual(validate({ ...good(), dob: '1990-13-01' }, TODAY), { dob: 'bad' });
  assert.deepEqual(validate({ ...good(), dob: '2026-12-16' }, TODAY), { dob: 'future' });
  assert.deepEqual(validate({ ...good(), dob: '1890-01-01' }, TODAY), { dob: 'old' });
  assert.deepEqual(validate(good(), TODAY), {});
});

test('the form is ready only when name and date of birth are both right', () => {
  assert.equal(isReady(good(), TODAY), true);
  assert.equal(isReady({ ...good(), dob: '' }, TODAY), false);
});

test('age counts whole years and a birthday that has not come yet does not count', () => {
  assert.equal(ageOn('1990-12-15', '2026-12-15'), 36);
  assert.equal(ageOn('1990-12-16', '2026-12-15'), 35);
  assert.equal(ageOn('2000-02-29', '2027-02-28'), 26);
  assert.equal(ageOn('2000-02-29', '2028-03-01'), 28);
});

test('alerts list every allergy and the conditions that need the dentist to read them, and nothing else', () => {
  const d: Draft = { ...good(), allergies: ['latex', 'penicillin'], conditions: { ...emptyDraft().conditions, heart: 'unsure', thinner: 'yes', diabetes: 'yes', asthma: 'no' }, allergyOther: 'peanut' };
  assert.deepEqual(alertsOf(d), ['allergy:penicillin', 'allergy:latex', 'condition:heart', 'condition:thinner', 'condition:diabetes', 'allergy:other']);
  assert.deepEqual(alertsOf(good()), []);
});

test('an allergy can be ticked and unticked, and the list keeps its fixed order', () => {
  let list = toggleAllergy([], 'painkillers');
  list = toggleAllergy(list, 'anaesthetic');
  assert.deepEqual(list, ['anaesthetic', 'painkillers']);
  assert.deepEqual(toggleAllergy(list, 'anaesthetic'), ['painkillers']);
});

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { content } from '../src/site/content';
import { suggest, type Concern, type Extent, type Who } from '../src/features/treatment-guide/logic';

const whos: Who[] = ['adult', 'child'];
const concerns: Concern[] = ['routine', 'pain', 'colour', 'shape', 'straight'];
const extents: Extent[] = ['small', 'large'];

test('every answer leads to a real treatment and a dentist who does it', () => {
  for (const who of whos) for (const concern of concerns) for (const extent of extents) {
    const r = suggest({ who, concern, extent });
    const treatment = content.en.treatments.find((t) => t.id === r.treatment);
    const doctor = content.en.doctors.find((d) => d.id === r.doctor);
    assert.ok(treatment, `${who}/${concern}/${extent}`);
    assert.ok(doctor?.cats.includes(treatment.cat), `${r.doctor} does not do ${r.treatment}`);
    if (r.alternative) assert.ok(content.en.treatments.some((t) => t.id === r.alternative));
  }
});

test('pain is flagged as urgent', () => {
  assert.equal(suggest({ who: 'adult', concern: 'pain', extent: 'large' }).urgent, true);
  assert.equal(suggest({ who: 'adult', concern: 'colour', extent: 'large' }).urgent, false);
});

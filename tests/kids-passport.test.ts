import { test } from 'node:test';
import assert from 'node:assert/strict';
import { BABY_TEETH, addLost, addSticker, dayKey, emptyPassport, parseDay, parsePassport, removeLost, removeSticker, setName } from '../src/features/kids-passport/logic';

const TODAY = '2026-12-15';

test('baby teeth are the twenty FDI numbers 51 to 85, and nothing else', () => {
  assert.equal(BABY_TEETH.length, 20);
  assert.ok(BABY_TEETH.includes(51) && BABY_TEETH.includes(85));
  assert.ok(!BABY_TEETH.includes(11) && !BABY_TEETH.includes(56) && !BABY_TEETH.includes(86));
});

test('a day must be a real calendar day in YYYY-MM-DD form', () => {
  assert.equal(parseDay('2027-02-28'), '2027-02-28');
  for (const bad of ['2027-02-29', '2026-13-01', '15/12/2026', '2026-12-1', '', null, 20261215]) assert.equal(parseDay(bad), null, String(bad));
});

test('the local day is built from local parts, so late evening does not become the next day', () => {
  assert.equal(dayKey(new Date(2026, 11, 15, 23, 59)), '2026-12-15');
  assert.equal(dayKey(new Date(2027, 0, 1, 0, 5)), '2027-01-01');
});

test('storage that is junk gives an empty passport, and bad entries are dropped', () => {
  assert.deepEqual(parsePassport(null), emptyPassport());
  assert.deepEqual(parsePassport(['x']), emptyPassport());
  const p = parsePassport({
    name: '1',
    stickers: ['2026-12-01', '2026-12-01', 'nope', '2026-02-30'],
    lost: [{ tooth: 11, day: '2026-12-01' }, { tooth: 54, day: 'bad' }, { tooth: 54, day: '2026-11-02', note: '  coin  ' }, { tooth: 54, day: '2026-11-03' }],
  });
  assert.equal(p.name, '');
  assert.deepEqual(p.stickers, ['2026-12-01']);
  assert.deepEqual(p.lost, [{ tooth: 54, day: '2026-11-02', note: 'coin' }]);
});

test('a name needs two letters, and an empty name is allowed', () => {
  assert.deepEqual(setName(emptyPassport(), 'Lina  '), { ok: true, passport: { name: 'Lina', stickers: [], lost: [] } });
  assert.deepEqual(setName(emptyPassport(), ''), { ok: true, passport: { name: '', stickers: [], lost: [] } });
  assert.deepEqual(setName(emptyPassport(), '7'), { ok: false, error: 'short' });
  assert.equal(setName(emptyPassport(), 'ليـنا').ok, true);
});

test('one sticker per visit day, kept in date order', () => {
  let r = addSticker(emptyPassport(), '2026-11-20', TODAY);
  assert.ok(r.ok);
  if (!r.ok) return;
  const again = addSticker(r.passport, '2026-11-20', TODAY);
  assert.deepEqual(again, { ok: false, error: 'duplicate' });
  const earlier = addSticker(r.passport, '2026-10-01', TODAY);
  assert.ok(earlier.ok && earlier.passport.stickers.join() === '2026-10-01,2026-11-20');
});

test('a sticker cannot be given for a visit that has not happened, or for a day that does not exist', () => {
  assert.deepEqual(addSticker(emptyPassport(), '2026-12-16', TODAY), { ok: false, error: 'future' });
  assert.ok(addSticker(emptyPassport(), TODAY, TODAY).ok, 'today is allowed');
  assert.deepEqual(addSticker(emptyPassport(), '2026-02-30', TODAY), { ok: false, error: 'bad' });
});

test('removing a sticker takes out only that day', () => {
  const p = { name: '', stickers: ['2026-10-01', '2026-11-20'], lost: [] };
  assert.deepEqual(removeSticker(p, '2026-10-01').stickers, ['2026-11-20']);
});

test('a lost baby tooth is logged once, with its date and an optional note', () => {
  const r = addLost(emptyPassport(), 54, '2026-11-02', '  a coin under  the pillow ', TODAY);
  assert.ok(r.ok);
  if (!r.ok) return;
  assert.deepEqual(r.passport.lost, [{ tooth: 54, day: '2026-11-02', note: 'a coin under the pillow' }]);
  assert.deepEqual(addLost(r.passport, 54, '2026-12-01', '', TODAY), { ok: false, error: 'duplicate' });
});

test('only baby teeth can be logged, and not on a day still to come', () => {
  assert.deepEqual(addLost(emptyPassport(), 16, TODAY, '', TODAY), { ok: false, error: 'bad' });
  assert.deepEqual(addLost(emptyPassport(), 54, '2026-12-20', '', TODAY), { ok: false, error: 'future' });
  assert.deepEqual(addLost(emptyPassport(), 54, '2026-02-31', '', TODAY), { ok: false, error: 'bad' });
});

test('the lost list stays in date order, and removing a tooth leaves the others', () => {
  let p = emptyPassport();
  for (const [t, d] of [[62, '2026-10-05'], [51, '2026-09-01']] as const) {
    const r = addLost(p, t, d, '', TODAY);
    if (r.ok) p = r.passport;
  }
  assert.deepEqual(p.lost.map((l) => l.tooth), [51, 62]);
  assert.deepEqual(removeLost(p, 51).lost.map((l) => l.tooth), [62]);
});

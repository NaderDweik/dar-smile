import { test } from 'node:test';
import assert from 'node:assert/strict';
import { MAX_PEOPLE, NAME_MAX, addPerson, cleanName, forBooking, nameOk, parsePeople, removePerson, type Person } from '../src/features/family-profiles/logic';

const sara: Person = { id: 'a', name: 'Sara Haddad', relation: 'self', kind: 'returning' };
const omar: Person = { id: 'b', name: 'Omar', relation: 'child', kind: 'new' };

test('a name needs two letters: digits, symbols and one letter are not enough', () => {
  assert.equal(nameOk('Jo'), true);
  assert.equal(nameOk('سارة'), true);
  for (const bad of ['', 'J', '12', '١٢٣', '- -', '  A  ']) assert.equal(nameOk(bad), false, JSON.stringify(bad));
});

test('names are trimmed, spaces collapsed and cut to the limit', () => {
  assert.equal(cleanName('  Sara \n  Haddad  '), 'Sara Haddad');
  assert.equal(cleanName('x'.repeat(200)).length, NAME_MAX);
});

test('storage that is not a list gives nobody, and junk entries are dropped', () => {
  assert.deepEqual(parsePeople(null), []);
  assert.deepEqual(parsePeople({ id: 'a', name: 'Sara Haddad' }), []);
  assert.deepEqual(parsePeople(['x', 3, null, { id: 'c', name: 'J' }, { name: 'No id' }]), []);
});

test('duplicates are removed by id and by name without case or extra spaces', () => {
  const out = parsePeople([sara, { ...omar, id: 'a' }, { id: 'c', name: 'sara   HADDAD', relation: 'other', kind: 'new' }, omar]);
  assert.deepEqual(out.map((p) => p.id), ['a', 'b']);
});

test('unknown relation or kind falls back to safe values instead of being trusted', () => {
  const [p] = parsePeople([{ id: 'x', name: 'Lina Saleh', relation: 'uncle<script>', kind: 'vip' }]);
  assert.equal(p.relation, 'other');
  assert.equal(p.kind, 'new');
});

test('the list never holds more than the limit, even if storage has more', () => {
  const many = Array.from({ length: 12 }, (_, i) => ({ id: `id${i}`, name: `Person ${i}`, relation: 'other', kind: 'new' }));
  assert.equal(parsePeople(many).length, MAX_PEOPLE);
});

test('adding a person trims the name and fills in safe defaults', () => {
  const r = addPerson([], { name: '  Lina   Saleh ', relation: 'child', kind: 'returning' }, 'n1');
  assert.ok(r.ok);
  assert.deepEqual(r.ok && r.people, [{ id: 'n1', name: 'Lina Saleh', relation: 'child', kind: 'returning' }]);
});

test('adding rejects a short name, a name already saved, and a full list', () => {
  assert.deepEqual(addPerson([sara], { name: 'S', relation: 'other', kind: 'new' }, 'x'), { ok: false, error: 'short' });
  assert.deepEqual(addPerson([sara], { name: '1234', relation: 'other', kind: 'new' }, 'x'), { ok: false, error: 'short' });
  assert.deepEqual(addPerson([sara], { name: 'SARA haddad', relation: 'other', kind: 'new' }, 'x'), { ok: false, error: 'duplicate' });
  const full = Array.from({ length: MAX_PEOPLE }, (_, i) => ({ id: `i${i}`, name: `Name ${i}`, relation: 'other' as const, kind: 'new' as const }));
  assert.deepEqual(addPerson(full, { name: 'Ninth Person', relation: 'other', kind: 'new' }, 'x'), { ok: false, error: 'full' });
});

test('adding never changes the list it was given', () => {
  const list = [sara];
  addPerson(list, { name: 'Omar', relation: 'child', kind: 'new' }, 'x');
  assert.deepEqual(list, [sara]);
});

test('removing takes out only the chosen person', () => {
  assert.deepEqual(removePerson([sara, omar], 'a'), [omar]);
  assert.deepEqual(removePerson([sara, omar], 'zzz'), [sara, omar]);
});

test('a chosen person fills only the name and new or returning status on the booking', () => {
  assert.deepEqual(forBooking(omar), { name: 'Omar', kind: 'new' });
});

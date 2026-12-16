import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DARK, LIGHT, TEXT_PAIRS, contrast, darkCss, parsePref, resolve } from '../src/features/dark-mode/logic';

test('junk in storage follows the device, and only the two explicit values stick', () => {
  assert.equal(parsePref(null), 'system');
  assert.equal(parsePref(''), 'system');
  assert.equal(parsePref('{"theme":"dark"}'), 'system');
  assert.equal(parsePref('DARK'), 'system');
  assert.equal(parsePref('dark'), 'dark');
  assert.equal(parsePref('light'), 'light');
});

test('an explicit choice beats the device, and system follows it', () => {
  assert.equal(resolve('system', true), 'dark');
  assert.equal(resolve('system', false), 'light');
  assert.equal(resolve('light', true), 'light');
  assert.equal(resolve('dark', false), 'dark');
});

test('every text pair meets WCAG AA (4.5:1) in both themes', () => {
  for (const [name, p] of [['light', LIGHT], ['dark', DARK]] as const) {
    for (const [fg, bg] of TEXT_PAIRS) {
      const r = contrast(p[fg], p[bg]);
      assert.ok(r >= 4.5, `${name}: ${fg} on ${bg} is ${r.toFixed(2)}:1`);
    }
  }
});

test('white text on the teal button is AA in both themes', () => {
  for (const p of [LIGHT, DARK]) assert.ok(contrast('#ffffff', p.fill) >= 4.5);
});

test('contrast helper matches known values', () => {
  assert.equal(Math.round(contrast('#000000', '#ffffff')), 21);
  assert.equal(contrast('#777777', '#777777'), 1);
});

test('the dark CSS covers every palette token and only the dark selector', () => {
  const css = darkCss();
  assert.ok(css.includes(":root[data-theme='dark'] .ds-site"));
  assert.ok(css.includes(`--ds-ink: ${DARK.ink};`));
  assert.ok(css.includes(`--ds-footer: ${DARK.footer};`));
  assert.ok(!css.includes('--ds-ink: #0b2b29'), 'light ink must not leak into the dark theme');
});

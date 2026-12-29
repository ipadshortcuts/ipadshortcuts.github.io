import test from 'node:test';
import assert from 'node:assert/strict';
import { SHORTCUTS, SECTIONS, SOURCES, matches, canCapture, describe, search, makeRound } from '../core.js';
const get = (id) => SHORTCUTS.find((s) => s.id === id) ?? assert.fail(id);
const ev = (key, code, mods = '') => ({ key, code, metaKey: mods.includes('m'), ctrlKey: mods.includes('c'), altKey: mods.includes('a'), shiftKey: mods.includes('s') });

test('every shortcut has a unique id, a section and an Apple source', () => {
  assert.equal(new Set(SHORTCUTS.map((s) => s.id)).size, SHORTCUTS.length);
  for (const s of SHORTCUTS) assert.match(SOURCES[SECTIONS[s.section].source].url, /^https:\/\/support\.apple\.com\//);
});
test('matches exact modifiers only', () => {
  const z = get('editing:Command Z'), r = get('editing:Shift Command Z');
  assert.ok(matches(z, ev('z', 'KeyZ', 'm'))); assert.ok(!matches(z, ev('Z', 'KeyZ', 'ms'))); assert.ok(matches(r, ev('Z', 'KeyZ', 'ms'))); assert.ok(!matches(z, ev('z', 'KeyZ')));
});
test('follows the typed letter on other layouts', () => {
  const a = get('editing:Command A');
  assert.ok(matches(a, ev('a', 'KeyQ', 'm'))); assert.ok(!matches(a, ev('q', 'KeyA', 'm')));
});
test('Option combinations fall back to the physical key', () => assert.ok(matches(get('pages:Option Command C'), ev('ç', 'KeyC', 'ma'))));
test('symbols work with and without Shift where it matters', () => {
  const p = get('pages:Command +');
  assert.ok(matches(p, ev('=', 'Equal', 'm'))); assert.ok(matches(p, ev('+', 'Equal', 'ms'))); assert.ok(matches(p, ev('+', 'NumpadAdd', 'm')));
  assert.ok(matches(get('pages:Shift Command >'), ev('>', 'Period', 'ms'))); assert.ok(matches(get('pages:Command ['), ev('[', 'BracketLeft', 'm')));
  assert.ok(matches(get('pages:Command Return'), ev('Enter', 'Enter', 'm')));
});
test('Control can stand in for Command', () => {
  const c = get('editing:Command C');
  assert.ok(!matches(c, ev('c', 'KeyC', 'c'))); assert.ok(matches(c, ev('c', 'KeyC', 'c'), true));
  assert.ok(matches(get('pages:Control Command -'), ev('-', 'Minus', 'mc'), true));
});
test('combinations a page cannot see are reveal only', () => {
  for (const id of ['system:Globe H', 'system:Command Space', 'windows:Command Tab', 'windows:Command W', 'fka:Tab', 'fka:Fn C', 'pages:Command N', 'system:Shift Command 3']) assert.equal(canCapture(get(id)), false, id);
  assert.equal(canCapture(get('editing:Command B')), true);
});
test('describe', () => { assert.equal(describe(ev('Z', 'KeyZ', 'ms')), 'Shift + Command + Z'); assert.equal(describe(ev('Shift', 'ShiftLeft', 's')), 'Shift'); });
test('search handles words, aliases, keys and sections', () => {
  assert.ok(search('screenshot').length === 2); assert.ok(search('cmd z').some((s) => s.action === 'Undo')); assert.ok(search('cmd z').every((s) => s.keys.includes('Z')));
  assert.equal(search('zzzz').length, 0); assert.equal(search('').length, SHORTCUTS.length); assert.ok(search('', 'fka').every((s) => s.section === 'fka'));
});
test('rounds have no repeats and respect the section', () => {
  const r = makeRound('fka', 10); assert.equal(r.length, 8); assert.equal(new Set(r).size, 8); assert.equal(makeRound('all', 10).length, 10); assert.equal(SHORTCUTS[0].id, 'editing:Command A');
});

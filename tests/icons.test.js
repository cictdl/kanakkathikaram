// One picture style: every emoji the pictures name has a drawn icon, and no emoji is left in what is rendered.
// Run with:  node --test app/tests
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const I = require('../js/icons.js');
const Scene = require('../js/puzzle-scene.js');
const Art = require('../js/puzzle-art.js');
const H = require('../js/history-art.js');

const EMOJI = /\p{Extended_Pictographic}(?:\uFE0F|\u200D\p{Extended_Pictographic})*/gu;
const KEEP = new Set(['▶', '↻', '✓', '✔']); // plain symbols used as text, not as pictures

test('every icon is drawn in the one style: same box, same outline, no text', () => {
  assert.ok(I.keys.length >= 100);
  for (const k of I.keys) {
    const s = I.svg(k);
    assert.ok(s.startsWith('<svg class="kd-ico" viewBox="0 0 24 24" aria-hidden="true">'), k);
    assert.ok(!/NaN|undefined|<text/.test(s), `${k}: clean, and no text inside`);
    assert.ok(s.includes(`stroke="${I.STROKE}"`), `${k}: the shared outline colour`);
    const widths = [...s.matchAll(/stroke="#3a3a3c" stroke-width="([\d.]+)" stroke-linejoin/g)].map((m) => +m[1]);
    assert.ok(widths.length && widths.every((w) => w === I.WEIGHT), `${k}: the shared outline weight`);
  }
  assert.equal(I.svg('no such thing'), '');
});

test('every emoji named in the picture code has a drawing', () => {
  const dir = path.join(__dirname, '..', 'js');
  const files = [...fs.readdirSync(dir).filter((f) => f.endsWith('.js') && !['data.js', 'icons.js'].includes(f)).map((f) => path.join(dir, f)),
    ...fs.readdirSync(path.join(dir, 'views')).map((f) => path.join(dir, 'views', f))];
  const missing = new Set();
  for (const f of files) for (const m of fs.readFileSync(f, 'utf8').matchAll(EMOJI)) if (!I.has(m[0]) && !KEEP.has(m[0])) missing.add(`${m[0]} in ${path.basename(f)}`);
  assert.deepEqual([...missing], []);
});

test('nothing rendered still contains an emoji, and no drawing lands inside an attribute', () => {
  const left = (html) => [...html.matchAll(EMOJI)].map((m) => m[0]).filter((x) => !KEEP.has(x));
  const check = (html, what) => {
    assert.deepEqual(left(html), [], what);
    assert.ok(!/="[^"<>]*<svg/.test(html), `${what}: a drawing inside an attribute`);
  };
  for (const id of Scene.ids) { check(Scene.render(id), `scene ${id}`); check(Scene.preview(id), `peek ${id}`); }
  for (const id of Art.ids) check(Art.render(id), `picture ${id}`);
  for (const id of Object.keys(H.ART)) check(H.forItem(id), `history ${id}`);
  for (let i = 0; i < 8; i++) check(H.msType(i), `manuscript type ${i}`);
});

test('swap leaves ordinary text alone and handles joined emoji', () => {
  assert.equal(I.swap('கோடி × 800'), 'கோடி × 800');
  assert.equal((I.swap('🧑‍🤝‍🧑').match(/<svg/g) || []).length, 1, 'two people joined are one icon');
  assert.equal((I.swap('🪷🐝🐝').match(/<svg/g) || []).length, 3);
});

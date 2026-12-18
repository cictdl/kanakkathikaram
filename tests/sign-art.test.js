// Each sign's picture must show exactly the quantity the sign stands for.
// Run with:  node --test app/tests
const test = require('node:test');
const assert = require('node:assert/strict');
const T = require('../js/tamil.js');
const S = require('../js/sign-art.js');

test('the twelve signs: one to nine, ten, a hundred, a thousand', () => {
  assert.deepEqual(S.VALUES, [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 100, 1000]);
  for (const n of S.VALUES) assert.ok(S.NAMES[n], `name for ${n}`);
});

test('every picture draws as many things as its sign is worth', () => {
  for (const n of S.VALUES) {
    const h = S.picture(n);
    assert.ok(!/NaN|undefined/.test(h), `${n}`);
    assert.equal(Number(h.match(/data-n="(\d+)"/)[1]), n);
    assert.equal(S.count(h), n, `${n} drawn`);
  }
  // a hundred is ten rods of ten; a thousand is ten squares of a hundred
  const flat = S.picture(100), block = S.picture(1000);
  assert.equal((flat.match(/data-rod="10"/g) || []).length, 10);
  for (const g of flat.matchAll(/<g class="p" data-rod="10"[^>]*>(.*?)<\/g>/g)) assert.equal((g[1].match(/data-cell="1"/g) || []).length, 10);
  assert.equal((block.match(/data-flat="100"/g) || []).length, 10);
  // one to nine sit in a frame of nine places
  for (let n = 1; n <= 9; n++) assert.equal((S.picture(n).match(/<circle/g) || []).length, 9, `${n}: nine places`);
});

test('the tiles carry the right glyph, name and value, and the chain of tens', () => {
  const h = S.tiles();
  const glyphs = [...h.matchAll(/<li class="[^"]*" style="[^"]*">\s*<b class="glyph">([^<]+)<\/b>/g)].map((m) => m[1]);
  assert.deepEqual(glyphs, S.VALUES.map((n) => T.toTraditional(n)));
  glyphs.forEach((g, i) => assert.equal(T.parseTraditional(g).toString(), String(S.VALUES[i])));
  for (const n of S.VALUES) assert.ok(h.includes(`<span>${S.NAMES[n]}</span><small>${n.toLocaleString('en-IN')}</small>`), `${n}`);
  for (const [a, b] of [[10, 1], [100, 10], [1000, 100]]) {
    assert.equal(a, 10 * b);
    assert.ok(h.includes(`<b class="glyph">${T.toTraditional(a)}</b> = 10 × <b class="glyph">${T.toTraditional(b)}</b>`), `${a}`);
  }
});

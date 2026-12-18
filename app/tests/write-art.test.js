// Old and modern writing side by side: the groups must spell the old numeral, the columns the modern one,
// and the lines join exactly the places that are written in both.
// Run with:  node --test app/tests
const test = require('node:test');
const assert = require('node:assert/strict');
const T = require('../js/tamil.js');
const W = require('../js/write-art.js');

test('the groups spell the old numeral and the columns the modern one, for every number to 9999', () => {
  for (let n = 1; n <= W.MAX; n++) {
    const m = W.model(n);
    assert.equal(m.old, T.toTraditional(n), `${n}`);
    assert.equal(m.cols.map((c) => c.digit).join(''), String(n), `${n}`);
    assert.equal(m.groups.length, String(n).replace(/0/g, '').length, `${n}: one group for each place in use`);
    assert.equal(m.zeros, (String(n).match(/0/g) || []).length, `${n}: zeros`);
    assert.equal(m.groups.reduce((s, g) => s + g.digit * g.place, 0), n, `${n}: groups add up`);
  }
  for (const bad of [0, -3, 10000, NaN, 'x']) assert.equal(W.model(bad), null);
  assert.equal(W.render(0), '');
});

test('the picture: a line for each written place, none for a zero', () => {
  for (const n of [...W.EXAMPLES, 1, 10, 100, 1000, 1001, 4321]) {
    const h = W.render(n), m = W.model(n);
    assert.ok(!/NaN|undefined/.test(h), `${n}`);
    const lines = [...h.matchAll(/class="ln" data-place="(\d+)"/g)].map((x) => +x[1]);
    assert.deepEqual(lines, m.groups.map((g) => g.place), `${n}: lines`);
    const cols = [...h.matchAll(/data-col="(\d+)" data-digit="(\d)"/g)].map((x) => [+x[1], +x[2]]);
    assert.deepEqual(cols.map((c) => c[1]).join(''), String(n));
    for (const [place, digit] of cols) assert.equal(lines.includes(place), digit > 0, `${n}: place ${place}`);
    assert.equal((h.match(/class="p zero"/g) || []).length, m.zeros, `${n}: zero boxes`);
    assert.equal(Number(h.match(/data-zeros="(\d+)"/)[1]), m.zeros);
    // the caption's counts
    assert.ok(h.includes(`<b>${[...m.old].length}</b> குறி`) && h.includes(`<b>${m.cols.length}</b> இலக்க`), `${n}: counts`);
  }
  // 2005: two signs' worth of groups, four digits, two of them zeros
  const m = W.model(2005);
  assert.deepEqual([m.old, m.groups.length, m.cols.length, m.zeros], ['௨௲௫', 2, 4, 2]);
  // a lone one before a sign is not written
  assert.equal(W.model(1110).groups.map((g) => g.text).join(' '), '௲ ௱ ௰');
});

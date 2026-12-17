// The quiz pictures must draw exactly the amount they stand for, and a question's picture must not
// contain its answer.  Run with:  node --test app/tests
const test = require('node:test');
const assert = require('node:assert/strict');
const T = require('../js/tamil.js');
const A = require('../js/practice-art.js');

const F = T.UPPER_FRACTIONS;
const all = (html, re) => [...html.matchAll(re)].map((m) => Number(m[1]));
const sum = (a) => a.reduce((x, y) => x + y, 0);
const text = (html) => html.replace(/<[^>]+>/g, ' ') + ' ' + [...html.matchAll(/aria-label="([^"]*)"/g)].map((m) => m[1]).join(' ');
const clean = (html) => assert.ok(!/NaN|undefined|Infinity/.test(html), html.slice(0, 200));

test('base-ten blocks add up to the number and do not print it', () => {
  for (let n = 11; n <= 2999; n++) {
    const h = A.blocks(n);
    assert.equal(sum(all(h.split('class="key"')[0], /data-v="(\d+)"/g)), n);
    if (n % 37 === 0) clean(h);
    if (![100, 1000].includes(n)) assert.ok(!new RegExp(`(^|\\D)${n}(\\D|$)`).test(text(h).replace(/,/g, '')), `${n} is printed`);
    assert.ok(!text(h).includes(T.toTraditional(n)));
  }
});

test('shaded cells and cut bars equal the fraction, without its name', () => {
  for (const f of F) {
    const n = Number(f.value.n), d = Number(f.value.d), v = n / d;
    assert.equal(sum(all(A.grid(n * 320 / d), /data-cells="(\d+)"/g)) / 320, v, f.name);
    const p = A.part(n, d);
    clean(p);
    const got = d > 40 ? sum(all(p, /data-cells="(\d+)"/g)) / 320 : (p.match(/class="on"/g) || []).length / (p.match(/<i /g) || []).length;
    assert.equal(got, v, f.name);
    assert.ok(!text(p).includes(f.name), `${f.name} is printed`);
  }
});

test('asking for a value shows the name only', () => {
  for (const f of F) {
    const h = text(A.ask(f.name));
    assert.ok(h.includes(f.name) && !h.includes(`${f.value.n}/${f.value.d}`));
  }
});

test('joined pieces are to one scale and the sum is left open', () => {
  for (const a of F) for (const b of F) {
    if (a === b) continue;
    const av = T.toNumber(a.value), bv = T.toNumber(b.value), h = A.join({ name: a.name, v: av }, { name: b.name, v: bv });
    const w = all(h, /width:([\d.]+)%/g), len = Math.max(1, Math.ceil(av + bv - 1e-9));
    assert.ok(Math.abs(w[0] / w[1] - av / bv) < 2e-2 * (av / bv) && Math.abs(w[0] * len / 100 - av) < 1e-4, `${a.name}+${b.name}`);
    assert.ok(w[0] + w[1] <= 100.01);
    // the scale's own 0, 1, 2 marks aside, neither the value nor the name of the sum appears
    const said = text(h.replace(/<div class="marks">.*?<\/div>/s, '')), total = T.add(a.value, b.value);
    assert.ok(!said.includes(T.fracToString(total)), `${a.name}+${b.name} value`);
    assert.ok(![a.name, b.name].sort((x, y) => y.length - x.length).reduce((t, x) => t.replaceAll(x, ''), said).includes(T.fractionWords(T.toTraditionalFraction(total), { approx: false })), `${a.name}+${b.name} name`);
  }
});

test('places, comparison and nesting', () => {
  for (const n of [11, 100, 2560, 9999, 40507]) {
    const h = A.places(n);
    assert.equal(Number(all(h, /data-digit="(\d)"/g).join('')), n);
    clean(h);
  }
  const h = A.versus({ t: 'a', v: 2 }, { t: 'b', v: 8 }, '');
  assert.deepEqual(all(h, /width:([\d.]+)%/g), [25, 100]);
  assert.ok(!/\d/.test(text(A.nest('கலம்', 'நாழி')).replace(/1 கலம்/, '')));
});

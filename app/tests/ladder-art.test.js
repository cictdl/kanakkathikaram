// The comparison pictures on the பேரெண் ஏணி must be to scale: each comparison between the right two names,
// counted out in the right number of dots, pinned at its place on the strip.
// Run with:  node --test app/tests
const test = require('node:test');
const assert = require('node:assert/strict');
const L = require('../js/ladder-art.js');
const units = require('../data/units.json');

const rows = units.numberNames.largeNumberSystems[0].entries
  .map((e) => ({ name: e.nameTa, n: +((/^10\^(\d+)$/.exec(String(e.value)) || [])[1]) })).filter((r) => r.n);
const mark = (id) => L.MARKS.find((m) => m.id === id);
const all = (html, re) => [...html.matchAll(re)].map((m) => m[1]);
const near = (a, b, eps = 0.02) => Math.abs(a - b) <= eps;

test('the ladder under the pictures: thirty names, each a crore times the one before', () => {
  assert.equal(rows.length, 30);
  rows.forEach((r, i) => assert.equal(r.n, 7 * (i + 1), r.name));
});

test('each comparison falls between the right two names and is the right multiple of the lower one', () => {
  const want = {
    people: ['கோடி', 'மகாகோடி', [800]],
    sand: ['மகாகோடி', 'சங்கம்', [10000]],
    stars: ['சங்கம்', 'மகாசங்கம்', [10, 1000]],
    atoms: ['சமுத்திரம்', 'மகாசமுத்திரம்', [1000]],
    googol: ['மகாவெள்ளம்', 'பிரளயம்', [100]],
    chess: ['சஞ்சலம்', 'மகாசஞ்சலம்', [10]],
    line: ['மகாதண்பனை', 'கனவளை', [9330]],
    go: ['மகாகனவளை', 'அற்புதம்', [208]],
    planck: ['மகாஅற்புதம்', 'உற்பலம்', [1000]],
  };
  // 100! worked out exactly: 9.33 × 10^157
  let fact = 1n; for (let i = 2n; i <= 100n; i++) fact *= i;
  assert.equal(String(fact).length, 158);
  assert.equal(String(fact).slice(0, 3), '933');
  assert.deepEqual(L.MARKS.map((m) => m.id), Object.keys(want));
  for (const [id, [lo, hi, times]] of Object.entries(want)) {
    const m = mark(id), b = L.between(m, rows);
    assert.equal(b.below.name, lo, id);
    assert.equal(b.above.name, hi, id);
    assert.deepEqual(b.times, times, id);
    assert.equal(b.steps, 7, `${id}: neighbouring names`);
    // the size itself, rebuilt from the lower name and the multiple
    m.at.forEach(([a, e], k) => assert.ok(near(Math.log10(times[k]) + b.below.n, e + Math.log10(a), 1e-3), id));
    assert.ok(b.from > 0 && b.to < 1 && b.from <= b.to, `${id}: inside the step`);
  }
  // the values printed with the pictures are the ones the positions are computed from
  assert.ok(mark('people').val.includes('800 கோடி') && mark('people').val.includes('8 × 10⁹'));
  for (const [id, p] of [['sand', '10¹⁸'], ['stars', '10²² – 10²⁴'], ['atoms', '10⁸⁰'], ['googol', '10¹⁰⁰'], ['chess', '10¹²⁰'], ['line', '9.33 × 10¹⁵⁷'], ['go', '2.08 × 10¹⁷⁰'], ['planck', '10¹⁸⁵']]) assert.ok(mark(id).val.includes(p), id);
  assert.equal(L.between(mark('googol'), rows.slice(0, 5)), null, 'no rung above it');
  assert.equal(L.mark(mark('googol'), rows.slice(0, 5)), '');
});

test('the dots drawn are the multiple: single dots below a hundred, squares of a hundred above', () => {
  for (const n of [10, 100, 208, 800, 1000, 9330, 10000]) {
    const h = L.dots(n, '#000');
    const drawn = (h.match(/data-dot="1"/g) || []).length + 100 * (h.match(/data-block="100"/g) || []).length
      + 10 * all(h, /data-rows="(\d+)"/g).reduce((a, b) => a + +b, 0) + all(h, /data-ones="(\d+)"/g).reduce((a, b) => a + +b, 0);
    // a part square is as tall as its rows of ten and as wide as its single dots
    for (const m of h.matchAll(/data-rows="(\d+)" x="[\d.]+" y="[\d.]+" width="([\d.]+)" height="([\d.]+)"/g)) assert.equal(+m[3] / (+m[2] / 10), +m[1]);
    for (const m of h.matchAll(/data-ones="(\d+)" x="[\d.]+" y="[\d.]+" width="([\d.]+)" height="([\d.]+)"/g)) assert.equal(+m[2] / +m[3], +m[1]);
    assert.equal(drawn, n, `${n} dots`);
    assert.equal(Number(h.match(/data-n="(\d+)"/)[1]), n);
    // a square of a hundred really holds ten by ten dots: the pattern cell is a tenth of the square
    const cell = h.match(/<pattern id="[^"]+" width="([\d.]+)"/), side = h.match(/data-block="100" x="[\d.]+" y="[\d.]+" width="([\d.]+)"/);
    if (cell) {
      assert.equal(Number(side[1]) / Number(cell[1]), 10, `${n}: ten cells a side`);
      for (const x of all(h, /data-block="100" x="([\d.]+)"/g)) assert.ok(Number.isInteger(Number(x) / Number(cell[1])), `${n}: squares sit on the dot grid`);
    }
  }
});

test('each picture card: the multiple in words, in dots, and at its place on the step', () => {
  const ids = [];
  for (const m of L.MARKS) {
    const h = L.mark(m, rows), b = L.between(m, rows);
    assert.ok(h.length > 400 && !/NaN|undefined|Infinity|\[object/.test(h), m.id);
    assert.ok(h.includes(m.ta) && h.includes(m.val), m.id);
    const drawn = all(h, /class="lc-dots"[^>]* data-n="(\d+)"/g).map(Number);
    assert.deepEqual(drawn, b.times, `${m.id}: one dot picture for each multiple`);
    for (const t of b.times) assert.ok(h.includes(`<b>${t.toLocaleString('en-IN')}</b>`), `${m.id}: ${t} in the line of text`);
    // the pin on the step between the two names
    assert.equal((h.match(/<i style="left:/g) || []).length, 8, `${m.id}: eight lines, seven steps of ×10`);
    const pin = h.match(/class="pin( wide)?" style="left:([\d.]+)%;(?:width:([\d.]+)%;)?/);
    assert.ok(near(Number(pin[2]), b.from * 100), `${m.id}: pin at its place`);
    if (b.to > b.from) assert.ok(pin[1] && near(Number(pin[3]), (b.to - b.from) * 100), `${m.id}: a range is drawn as a stretch`);
    else assert.ok(!pin[1], m.id);
    assert.ok(h.includes(`${b.below.name}</b> 10<sup>${b.below.n}</sup>`) && h.includes(`${b.above.name}</b> 10<sup>${b.above.n}</sup>`), `${m.id}: both names with their powers`);
    ids.push(...all(h, /<pattern id="([^"]+)"/g));
  }
  assert.equal(new Set(ids).size, ids.length, 'pattern ids are not reused on the page');
  // a googol written out
  const g = L.mark(mark('googol'), rows);
  assert.equal((g.match(/<i class="fd"[^>]*>0<\/i>/g) || []).length, 100);
  assert.ok(/<p class="lc-zeros"[^>]*><b>1<\/b><i/.test(g));
  for (const m of L.MARKS) if (m.id !== 'googol') assert.ok(!L.mark(m, rows).includes('lc-zeros'), m.id);
});

test('the strip: a line for every name and every comparison pinned where its power of ten is', () => {
  const h = L.overview(rows), top = rows[rows.length - 1].n;
  assert.ok(!/NaN|undefined|Infinity|\[object/.test(h));
  assert.equal(Number(h.match(/data-top="(\d+)"/)[1]), 210);
  const ticks = [...h.matchAll(/<i class="fd( ten)?" data-n="(\d+)" style="left:([\d.]+)%/g)];
  assert.deepEqual(ticks.map((t) => +t[2]), rows.map((r) => r.n));
  for (const t of ticks) {
    assert.ok(near(+t[3], +t[2] / top * 100), `line for 10^${t[2]}`);
    assert.equal(!!t[1], (+t[2] / 7) % 10 === 0, 'every tenth name is marked');
  }
  const pins = [...h.matchAll(/class="lc-pin p" data-e="([\d.]+)" data-level="(\d)" style="left:([\d.]+)%/g)].map((p) => ({ e: +p[1], level: +p[2], x: +p[3] }));
  assert.equal(pins.length, L.MARKS.length);
  L.MARKS.forEach((m, i) => {
    const [a, b] = L.span(m);
    assert.ok(near(pins[i].e, a, 1e-3) && near(pins[i].x, (a + b) / 2 / top * 100), m.id);
  });
  assert.ok(near(L.ex([8, 9]), 9.903, 1e-3));
  // pins that would touch are on different levels
  for (const p of pins) for (const q of pins) if (p !== q && p.level === q.level) assert.ok(Math.abs(p.x - q.x) >= L.GAP, 'pins overlap');
  assert.equal(Number(h.match(/--levels:(\d)/)[1]), 1 + Math.max(...pins.map((p) => p.level)));
  // the stars are a stretch on the rail, from 10^22 to 10^24
  const band = h.match(/class="lc-band fd" style="left:([\d.]+)%;width:([\d.]+)%/);
  assert.ok(near(+band[1], 22 / top * 100) && near(+band[2], 2 / top * 100));
  // the tinted part ends at the atoms
  assert.ok(near(+h.match(/class="lc-known gx" style="width:([\d.]+)%/)[1], 80 / top * 100));
  // the two numbers in the caption, worked out again here
  const bigger = rows.filter((r) => r.n > 80).length, reach = rows.findIndex((r) => r.n > 100) + 1;
  assert.equal(bigger, 19);
  assert.equal(reach, 15, 'the googol and everything below it');
  const beyond = rows.filter((r) => r.n > 185).length;
  assert.equal(beyond, 4);
  assert.ok(h.includes(`${rows.length} பெயர்களில் <b>${bigger}</b>`) && h.includes(`கடைசி <b>${beyond}</b> பெயர்களுக்கு`));
  assert.equal(Number(h.match(/data-beyond="(\d+)"/)[1]), beyond);
  // the key names all five in order
  assert.deepEqual(all(h, /<li class="a"[^>]*><b>(\d)<\/b>/g).map(Number), [1, 2, 3, 4, 5, 6, 7, 8, 9]);
  // what is counted in nature stops at the atoms; the four above the googol are marked as reckoning only
  for (const id of ['chess', 'line', 'go', 'planck']) assert.ok(mark(id).note && L.span(mark(id))[0] > 100, id);
  assert.equal(L.overview([]), '');
});

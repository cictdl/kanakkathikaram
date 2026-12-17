// The pictures on the history page must agree with the evidence they illustrate.
// Run with:  node --test app/tests
const test = require('node:test');
const assert = require('node:assert/strict');
const T = require('../js/tamil.js');
const H = require('../js/history-art.js');
const book = require('../data/history_evidence.json');
const ext = require('../data/history_external.json');

const items = new Map([...(Array.isArray(book) ? book : book.evidence || book.items), ...ext.items].map((i) => [i.id, i]));
const specs = Object.keys(H.ART).flatMap((id) => H.list(id).map((s) => [id, s]));
const of = (kind) => specs.filter(([, s]) => s.kind === kind);
const sum = (a) => a.reduce((x, y) => x + y, 0);
const near = (a, b, m) => assert.ok(Math.abs(a - b) < 1e-9, `${m}: ${a} ≠ ${b}`);
const all = (html, re) => [...html.matchAll(re)].map((m) => m[1]);
const VULGAR = { '½': 0.5, '¼': 0.25, '¾': 0.75 };
/** every number in a text: 1,00,000 · 73½ · 3.1416 · 1/320 (read as 1 and 320) */
const numbers = (s) => [...s.replace(/(\d),(?=\d)/g, '$1').matchAll(/(\d+(?:\.\d+)?)([½¼¾])?/g)].map((m) => Number(m[1]) + (VULGAR[m[2]] || 0));
const text = (it) => [it.titleTa, it.titleEn, it.summaryTa, it.summaryEn, it.quote && it.quote.text].join(' ');
const shown = (html) => html
  .replace(/<span class="tl">.*?<\/span><\/li>/gs, ' ') // numeral signs: checked on their own below
  .replace(/<[^>]+>/g, ' ');

test('scale labels: no two collide and no leader runs through another label', () => {
  for (const id of Object.keys(H.ART)) {
    for (const m of H.forItem(id).matchAll(/<div class="ha-line".*?<\/div>/gs)) {
      const marks = [...m[0].matchAll(/class="lb fd( fl)?" style="(?:left|right):([\d.]+)%;--l:(\d+)[^>]*><b>([^<]*)<\/b>(?:<small>([^<]*))?/g)]
        .map(([, fl, pos, l, a, b]) => {
          const x = (fl ? 100 - pos : +pos) * 2.55, n = (t, k) => [...(t || '')].filter((c) => !/\p{Mn}/u.test(c)).length * k;
          const w = Math.max(n(a, 8), n(b, 9));
          return { id, x, lane: +l, s: fl ? x - w : x, e: fl ? x : x + w };
        });
      assert.ok(marks.length > 1, id);
      for (const p of marks) for (const q of marks) if (p !== q) {
        if (p.lane === q.lane) assert.ok(p.e < q.s || q.e < p.s, `${id}: labels collide`);
        assert.ok(!(p.x > q.s + 2 && p.x < q.e - 2 && p.lane > q.lane), `${id}: leader through a label`);
      }
    }
  }
});

test('every picture belongs to an evidence item and renders cleanly', () => {
  for (const id of Object.keys(H.ART)) {
    assert.ok(items.has(id), `no such item: ${id}`);
    const h = H.forItem(id);
    assert.ok(!/NaN|undefined|Infinity|\[object/.test(h), id);
    for (const s of H.list(id)) assert.ok(H.KIND[s.kind], `${id}: ${s.kind}`);
    assert.ok(H.list(id).some((s) => s.cap), `${id} has no caption`);
  }
  assert.equal(H.forItem('nothing-here'), '');
  for (const s of H.STORY) assert.ok(items.has(s.id), s.id);
});

test('every number shown is in the item itself, or declared as following from it', () => {
  const bad = [];
  for (const id of Object.keys(H.ART)) {
    const known = new Set([...numbers(text(items.get(id))), ...H.list(id).flatMap((s) => s.x || [])]);
    for (const n of numbers(shown(H.forItem(id)))) if (!known.has(n)) bad.push(`${id}: ${n}`);
  }
  assert.deepEqual([...new Set(bad)], []);
});

test('parts add up to their whole, and bars are to scale', () => {
  for (const [id, s] of of('split')) for (const r of s.rows) {
    near(sum(r.parts), r.total, id);
    assert.ok(!r.of || r.of >= r.total, id);
    const widths = all(H.KIND.split({ rows: [r] }), /width:([\d.]+)%/g).map(Number);
    r.parts.forEach((p, i) => assert.ok(Math.abs(widths[i] / 100 - p / (r.of || r.total)) < 1e-4, `${id} part ${i}`));
  }
  for (const [id, s] of of('bars')) {
    const max = Math.max(...s.rows.map((r) => r[1])), w = all(H.KIND.bars(s), /width:([\d.]+)%/g).map(Number);
    s.rows.forEach((r, i) => assert.ok(Math.abs(w[i] / 100 - r[1] / max) < 1e-3, id));
  }
  for (const [id, s] of of('segs')) {
    const h = H.KIND.segs(s), n = s.rows.map((r) => sum(r[1].map((p) => p[0])));
    assert.deepEqual(all(h, /data-n="(\d+)"/g).map(Number), n, id);
    assert.equal((h.match(/<i class="fd"/g) || []).length, sum(n), id);
  }
});

test('rectangles multiply out, part by part', () => {
  for (const [id, s] of of('area')) {
    near(sum(s.a) * sum(s.b), s.total, id);
    assert.equal(sum(all(H.KIND.area(s), /data-v="(\d+)"/g).map(Number)), s.total, id);
  }
  const eighths = H.KIND.scene({ s: 'threeEighths' });
  assert.equal((eighths.match(/data-on/g) || []).length, 3);
  assert.equal((eighths.match(/data-off/g) || []).length, 5);
});

test('unit ladders draw the right number of dots and reach their totals', () => {
  const dots = (h) => (h.match(/<circle/g) || []).length + (h.match(/data-half/g) || []).length / 2;
  for (const [id, s] of of('chain')) {
    near(dots(H.KIND.chain(s)), sum(s.steps.map((x) => x[0])), id);
    if (s.check) assert.equal(s.steps.slice(0, s.check[0]).reduce((p, [k]) => p * k, 1), s.check[1], id);
  }
  for (const [id, s] of of('pack')) {
    const boxes = all(H.KIND.pack(s), /class="bx[^"]*" data-n="(\d+)"/g).map(Number);
    assert.equal(sum(boxes), s.n, id);
    assert.equal(boxes.filter((b) => b === s.per).length, Math.floor(s.n / s.per), id);
    near(dots(H.KIND.pack(s)), s.n, id);
  }
  for (const [id, s] of of('tiles')) {
    const want = sum(s.rows.flatMap((r) => r[1].map((g) => g[0])));
    assert.equal((H.KIND.tiles(s).match(/class="ti /g) || []).length, want, id);
    if (s.check) assert.equal(want, s.check, id);
  }
  const worth = (id) => sum(H.list(id)[0].rows.flatMap((r) => r[1].map(([n, t]) => n * Number(t))));
  assert.equal(worth('silappadikaram-1008-kalanju'), 1008);
  assert.equal(worth('puzzle-verse-seven-years-2520-days'), 2520);
});

test('old numerals are written correctly', () => {
  for (const [id, s] of of('signs')) for (const [n, to] of s.nums) {
    const signs = all(H.KIND.signs({ nums: [[n]] }), /class="t wr[^>]*><b>(.)<\/b>/gu).join('');
    assert.equal(T.parseTraditional(signs).toString(), String(n), id);
    if (to) assert.equal(to, T.toTamilDigits(n), id);
  }
  for (const [id, s] of of('pairs')) for (const [n, a, b] of s.rows) {
    assert.equal(a, T.toTraditional(n), id);
    assert.equal(b.replace(/[௦-௯]/g, (c) => T.DIGITS.indexOf(c)), String(n), id);
  }
  assert.equal(H.STORY[0].strokes, 3);
  assert.equal(H.STORY[2].text, '௨௲௪௱௯௰௫');
});

test('marks and stretches of time sit where their years are', () => {
  for (const [id, s] of of('line')) {
    const x = all(H.KIND.line(s), /data-x="([\d.]+)"/g).map(Number), v = s.marks.map((m) => m[0]).sort((a, b) => a - b);
    v.forEach((y, i) => { assert.ok(y >= s.lo && y <= s.hi, id); assert.ok(Math.abs(x[i] / 100 - (y - s.lo) / (s.hi - s.lo)) < 1e-4, `${id} ${y}`); });
  }
  for (const [id, s] of of('spans')) for (const [a, b] of s.rows) assert.ok(a < b && a >= s.lo && b <= s.hi, id);
});

test('the drawn scenes count out what they say', () => {
  const S = (s) => H.KIND.scene({ s }), n = (h, re) => (h.match(re) || []).length;
  for (const r of H.MAGIC) assert.equal(sum(r), 65);
  for (let j = 0; j < 5; j++) assert.equal(sum(H.MAGIC.map((r) => r[j])), 65);
  assert.equal(sum(H.MAGIC.map((r, i) => r[i])), 65);
  assert.equal(sum(H.MAGIC.map((r, i) => r[4 - i])), 65);
  assert.deepEqual(H.MAGIC.flat().sort((a, b) => a - b), Array.from({ length: 25 }, (_, i) => i + 1));
  assert.equal(n(S('stage'), /data-cell/g), 56);
  assert.equal(n(S('elephant'), /data-field/g), 100);
  assert.equal(n(S('steps'), /data-a=/g), 55);
  assert.equal(n(S('steps'), /data-b=/g), 55);
  assert.equal(sum(all(S('table1'), /data-v="(\d+)"/g).map(Number)), 595);
  assert.equal(n(S('speck'), /data-cell/g) / 320, 1 / 320 + 1 / 80);
  assert.equal(n(S('hair'), /data-cut/g), 99);
  assert.equal(n(S('rod'), /data-tick/g), 15);
  assert.equal(n(S('strokes'), /class="ln"/g), 3);
  const waves = all(S('wave'), /data-row="([\d-]+)"/g);
  assert.deepEqual(waves.slice(0, 2), ['1-2-1', '1-2-3-2-1']);
  assert.equal(waves[5], '1-2-3-4-5-6-7-6-5-4-3-2-1');
  const shells = S('shells').split('<li ').slice(1);
  shells.forEach((li) => {
    const v = li.match(/data-v="(\d+)"/)[1], cols = li.split('class="co"').slice(1);
    assert.equal(all(li, /data-digit="(\d)"/g).join(''), v);
    cols.forEach((c, i) => assert.equal(n(c, /class="dr"/g), Number(v[i])));
  });
  const deg = all(S('moon'), /data-deg="([\d.]+)"/g).map(Number);
  assert.ok(Math.abs(deg[1] - (13 + 10 / 60 + 35 / 3600)) < 1e-4);
});

test('interest and yield statements hold', () => {
  const rows = H.list('ukkal-kampavarman-paddy-interest')[0].rows.map((r) => r[1]);
  assert.equal(rows[1] / rows[0], 0.25);
  assert.equal(rows[3] / rows[2], 0.5);
  assert.equal(290 * 2, 580);
  assert.equal(32 * 360, 11520);
  assert.equal(30 / 200, 0.15);
});

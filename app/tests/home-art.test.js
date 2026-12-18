// Home page motion graphics (app/js/home-art.js): what is drawn must be what the numbers say.
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const T = require('../js/tamil.js');
const H = require('../js/home-art.js');
const S = require('../js/puzzle-scene.js');

const count = (html, re) => (html.match(re) || []).length;

test('date signs: every number from 1 to 9999 is written as tamil.js writes it, and adds up', () => {
  for (let n = 1; n <= 9999; n++) {
    const glyphs = H.signs(n).map((s) => s[0]).join('');
    assert.equal(glyphs, T.toTraditional(n), `signs of ${n}`);
    assert.equal(T.parseTraditional(glyphs), BigInt(n), `reading back ${n}`);
    assert.equal(H.terms(n).reduce((a, t) => a + t.k * t.u, 0), n, `terms of ${n}`);
  }
});

test('date signs: each sign is read as its own value', () => {
  const say = { '௰': 'பத்து', '௱': 'நூறு', '௲': 'ஆயிரம்' };
  for (const n of [1, 9, 10, 11, 19, 20, 31, 100, 101, 999, 1000, 1999, 2026, 2100, 9999]) {
    for (const [g, read] of H.signs(n)) assert.equal(read, say[g] || String(T.DIGITS.indexOf(g)), `${g} in ${n}`);
  }
});

test('today: every day of nine years shows its own day, month, year and weekday', () => {
  assert.equal(H.DAYS.length, 7);
  assert.equal(H.MONTHS.length, 12);
  for (let t = new Date(2024, 0, 1); t.getFullYear() < 2033; t.setDate(t.getDate() + 1)) {
    const html = H.today(new Date(t)), dd = t.getDate(), mm = t.getMonth() + 1, yy = t.getFullYear();
    assert.ok(!/undefined|NaN|null/.test(html), `clean markup on ${t.toDateString()}`);
    assert.deepEqual([...html.matchAll(/<li data-v="(\d+)"/g)].map((m) => +m[1]), [dd, mm, yy]);
    // the signs drawn in each row are the signs of that row's number
    const rows = [...html.matchAll(/<li data-v="(\d+)">(.*?)<\/li>/gs)];
    for (const [, v, body] of rows) {
      assert.equal([...body.matchAll(/<b>([^<]+)<\/b><small>/g)].map((m) => m[1]).join(''), T.toTraditional(+v));
      assert.ok(body.includes(`= ${v}<`), `row total ${v}`);
    }
    assert.ok(html.includes(`${H.DAYS[t.getDay()]} · ${dd} ${H.MONTHS[mm - 1]} ${yy}`), `date line on ${t.toDateString()}`);
    // the worked example is true: the signs shown are k × u
    const r = H.rule(yy);
    assert.ok(r, `a rule for ${yy}`);
    assert.equal(T.parseTraditional(r[0]), BigInt(r[1] * r[2]));
    assert.ok(html.includes(`${r[0]}</span> = ${r[1]} × ${r[2]}`));
  }
});

test('today: a weekday known from the calendar', () => {
  // 15 August 1947 was a Friday; 1 January 2000 a Saturday
  assert.ok(H.today(new Date(1947, 7, 15)).includes('வெள்ளி · 15 ஆகஸ்ட் 1947'));
  assert.ok(H.today(new Date(2000, 0, 1)).includes('சனி · 1 ஜனவரி 2000'));
});

test('icons: every section tile on the home page has a moving picture', () => {
  const src = fs.readFileSync(path.join(__dirname, '../js/views/home.js'), 'utf8');
  const routes = [...src.matchAll(/^\s*\['([a-z]+)', '[a-z]+', '/gm)].map((m) => m[1]);
  assert.equal(routes.length, 9);
  for (const r of routes) {
    const svg = H.icon(r);
    assert.ok(svg.startsWith('<svg class="hi hi-' + r + '"'), r);
    assert.ok(!/undefined|NaN/.test(svg), r);
  }
  assert.equal(H.icon('nowhere'), '');
});

test('icons: what each one draws is what it stands for', () => {
  const F = H.FACTS;
  // numbers: the signs for 1, 10, 100, 1000 — each ten times the one before
  const seq = [...H.icon('numbers').matchAll(/<text[^>]*>([^<]+)<\/text>/g)].map((m) => Number(T.parseTraditional(m[1])));
  assert.deepEqual(seq, [1, 10, 100, 1000]);
  seq.slice(1).forEach((v, i) => assert.equal(v, seq[i] * 10));
  // fractions: three squares of four are filled — முக்கால்
  const fr = H.icon('fractions');
  assert.equal(count(fr, /<rect class="f pop"/g), 3);
  assert.equal(count(fr, /<rect /g), 4);
  assert.equal(F.fractions.on / F.fractions.of, 3 / 4);
  // tables: 3 rows of 3 dots
  const tb = H.icon('tables');
  assert.equal(count(tb, /<g class="row"/g), 3);
  assert.equal(count(tb, /<circle /g), 9);
  // methods: the inner lines cut the field into 4 × 2 squares
  const grid = H.icon('methods').match(/class="grid"[^>]* d="([^"]+)"/)[1];
  assert.equal((count(grid, /v12/g) + 1) * (count(grid, /h18/g) + 1), F.methods.cols * F.methods.rows);
  // history: three strokes on the stone; about: three leaves
  assert.equal(count(H.icon('history'), /class="draw cut"/g), 3);
  assert.equal(count(H.icon('about'), /class="f lf"/g), 3);
  // measures: two pans, drawn alike on either side of the post at x = 12
  const pans = H.icon('measures').match(/class="f" d="M([\d.]+) 13h6[^M]*M([\d.]+) 13h6/);
  assert.equal(Number(pans[1]) + 3 + Number(pans[2]) + 3, 24);
});

test('puzzle of the day: the peek is the question picture, with nothing that cannot sit inside a link', () => {
  assert.ok(S.ids.length > 0);
  for (const id of S.ids) {
    const peek = S.preview(id), full = S.render(id);
    assert.ok(peek.startsWith('<div class="pa-fig ps anim">') && peek.endsWith('</div>'), id);
    // same picture as on the puzzle page (whose tests check that no answer is given away)
    assert.ok(full.includes(peek.slice('<div class="pa-fig ps anim">'.length, -'</div>'.length)), id);
    assert.ok(!/<(button|a|input|select|textarea|label|details|iframe)[\s>]/.test(peek), `${id}: interactive content`);
    assert.ok(!/\sid="/.test(peek), `${id}: ids`);
  }
  assert.equal(S.preview('no-such-puzzle'), '');
});

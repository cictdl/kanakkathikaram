// Tables page stage (app/js/table-art.js): the cells and squares drawn must be the line's own arithmetic.
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const T = require('../js/tamil.js');
const A = require('../js/table-art.js');

const F = (s) => T.parseFraction(s);
const count = (html, re) => (html.match(re) || []).length;
const sum = (a) => a.reduce((x, y) => x + y, 0);
const PRESETS = ['3/4', '1/2', '1/4', '1/8', '1/16', '1/5', '1/20', '1/80', '1/320', '7', '12', '16'];
/** every filled rect: [piece, cells it covers, square it is in] */
const rects = (html) => {
  const out = [];
  html.split('<svg').slice(1).forEach((sq, s) => { for (const m of sq.matchAll(/<rect class="[ab][^"]*" data-p="(\d+)" data-n="(\d+)"/g)) out.push([+m[1], +m[2], s]); });
  return out;
};

test('a square is cut into exactly b cells', () => {
  for (let b = 2; b <= 400; b++) {
    const [c, r] = A.grid(b);
    assert.equal(c * r, b, `b = ${b}`);
    assert.ok(Number.isInteger(c) && Number.isInteger(r) && c >= r);
  }
  assert.deepEqual(A.grid(4), [4, 1]);
  assert.deepEqual(A.grid(20), [20, 1]);
  assert.deepEqual(A.grid(80), [10, 8]);
  assert.deepEqual(A.grid(320), [20, 16]);
});

test('the model is the arithmetic of the line', () => {
  for (const v of [...PRESETS, '2/3', '5/8', '7/20', '2 1/2', '22/7', '0.3']) {
    const m = F(v);
    for (const i of [1, 2, 3, 4, 5, 8, 16, 20, 37, 100]) {
      const M = A.model(m, i), p = T.mul(m, T.frac(i));
      if (m.d === 1n) { assert.equal(BigInt(M.total), p.n); assert.equal(M.blocks, Math.ceil(i / 10)); continue; }
      assert.equal(BigInt(M.cells), m.n * BigInt(i));
      assert.equal(BigInt(M.full), p.n / p.d, `${i} × ${v}: wholes`);
      assert.equal(T.cmp(T.frac(M.rest, M.b), T.sub(p, T.frac(p.n / p.d))), 0, `${i} × ${v}: what is left over`);
      assert.equal(M.squares, M.full + (M.rest ? 1 : 0));
    }
  }
  assert.equal(A.model(F('0'), 3), null);
});

test('fraction tables: the cells drawn are i pieces of a cells, and the full squares are the wholes', () => {
  for (const v of ['3/4', '1/2', '1/4', '1/8', '1/16', '1/5', '1/20', '1/80', '1/320', '2/3', '5/8', '2 1/2']) {
    const m = F(v), a = Number(m.n), b = Number(m.d);
    for (const i of [1, 2, 3, 4, 5, 7, 8, 12, 16, 20, 40]) {
      const M = A.model(m, i);
      if (M.kind !== 'cells') continue;
      const html = A.render(m, i, 0, 40), rs = rects(html);
      assert.equal(sum(rs.map((r) => r[1])), i * a, `${i} × ${v}: cells filled`);
      for (let p = 0; p < i; p++) assert.equal(sum(rs.filter((r) => r[0] === p).map((r) => r[1])), a, `${i} × ${v}: piece ${p + 1}`);
      assert.equal(count(html, /<svg class="tq/g), M.squares, `${i} × ${v}: squares`);
      assert.equal(count(html, /<svg class="tq full/g), M.full, `${i} × ${v}: full squares`);
      // no square holds more than b cells, and all but the last are full
      range(M.squares).forEach((s) => { const n = sum(rs.filter((r) => r[2] === s).map((r) => r[1])); assert.equal(n, s < M.full ? b : M.rest, `${i} × ${v}: square ${s + 1}`); });
      assert.ok(html.includes(`data-cells="${i * a}"`));
    }
  }
});

test('cells stay inside their square and do not overlap', () => {
  for (const v of ['3/4', '1/8', '1/80', '1/320', '5/8', '7/320']) {
    const m = F(v), b = Number(m.d), [c, r] = A.grid(b), html = A.render(m, 13, 0, 13);
    html.split('<svg').slice(1).forEach((sq) => {
      const seen = new Set();
      for (const q of sq.matchAll(/<rect class="[ab][^"]*" data-p="\d+" data-n="(\d+)" x="([\d.]+)" y="([\d.]+)" width="([\d.]+)" height="([\d.]+)"/g)) {
        const [n, x, y, w, h] = q.slice(1).map(Number);
        assert.ok(x >= 0 && y >= 0 && x + w <= 100.01 && y + h <= 100.01, `${v}: inside`);
        assert.ok(Math.abs(w * h - n * (100 / c) * (100 / r)) < 0.6, `${v}: area is ${n} cells`);
        // the cells this rect covers
        for (let k = 0; k < n; k++) {
          const key = r === 1 ? `${Math.round(x / (100 / c)) + k},0` : `${Math.round(x / (100 / c))},${Math.round(y / (100 / r)) + k}`;
          assert.ok(!seen.has(key), `${v}: cell ${key} drawn twice`);
          seen.add(key);
        }
      }
    });
  }
});

test('whole-number tables: i rows of m cells, ten rows to a block', () => {
  for (const v of ['7', '12', '16', '3', '25']) {
    const m = F(v), a = Number(m.n);
    for (const i of [1, 3, 10, 11, 16, 37, 100]) {
      const html = A.render(m, i, 0, 100), rs = rects(html);
      assert.equal(rs.length, i, `${i} × ${v}: rows`);
      assert.ok(rs.every((r) => r[1] === a), `${i} × ${v}: each row is ${a}`);
      assert.equal(count(html, /<svg class="tr"/g), Math.ceil(i / 10));
      range(Math.ceil(i / 10)).forEach((bk) => assert.equal(rs.filter((r) => r[2] === bk).length, Math.min(10, i - bk * 10)));
      assert.ok(html.includes(`data-cells="${a * i}"`));
      if (a <= 40) assert.equal(count(html.split('<svg')[1], /M\d+ 0V/g), a - 1, `${v}: cuts between cells`);
    }
  }
});

test('only the new pieces move: what was on the stage stays put', () => {
  const m = F('1/4');
  const step = A.render(m, 5, 4, 16), all = A.render(m, 5, 0, 16), none = A.render(m, 5, 5, 16);
  assert.deepEqual([...step.matchAll(/class="[ab] n" data-p="(\d+)"/g)].map((x) => +x[1]), [4]);
  assert.equal(new Set([...all.matchAll(/class="[ab] n" data-p="(\d+)"/g)].map((x) => x[1])).size, 5);
  assert.equal(count(none, /class="[ab] n"/g), 0);
  // the fourth quarter completes a square, and that square is marked as just done
  assert.equal(count(A.render(m, 4, 3, 16), /<svg class="tq full done"/g), 1);
  assert.equal(count(A.render(m, 5, 4, 16), / done"/g), 0);
});

test('the size of the squares comes from the last line of the table, not the line shown', () => {
  const m = F('3/4'), s = (html) => html.match(/--s:(\d+)px/)[1];
  assert.equal(s(A.render(m, 1, 0, 16)), s(A.render(m, 16, 0, 16)));
  assert.equal(Number(s(A.render(m, 16, 0, 16))), A.side(12));
  assert.ok(A.side(1) > A.side(12) && A.side(12) > A.side(75));
});

test('the equation on the stage is the table line', () => {
  for (const v of PRESETS) {
    const m = F(v), head = T.fractionWords(T.toTraditionalFraction(m), { approx: false });
    for (const i of [1, 4, 9, 16]) {
      const p = T.mul(m, T.frac(i)), res = T.toTraditionalFraction(p), html = A.render(m, i, 0, 16);
      assert.ok(html.includes(`<b>${i}</b> × ${head}`), `${i} × ${v}`);
      assert.ok(html.includes(`= <b>${T.fractionWords(res)}</b>`), `${i} × ${v}: words`);
      assert.ok(html.includes(`<small>${T.fracToString(p)}</small>`), `${i} × ${v}: value`);
    }
  }
});

test('lines that come to a whole number', () => {
  assert.deepEqual(A.wholeLines(F('1/4'), 16), [4, 8, 12, 16]);
  assert.deepEqual(A.wholeLines(F('3/4'), 16), [4, 8, 12, 16]);
  assert.deepEqual(A.wholeLines(F('1/20'), 16), []);
  assert.deepEqual(A.wholeLines(F('1/20'), 40), [20, 40]);
  assert.deepEqual(A.wholeLines(F('7'), 16), []);
  for (const v of ['3/4', '1/8', '2/3', '5/8', '1/320']) {
    const m = F(v), N = 100, got = A.wholeLines(m, N);
    const want = Array.from({ length: N }, (_, k) => k + 1).filter((i) => T.mul(m, T.frac(i)).d === 1n);
    assert.deepEqual(got, want, v);
  }
});

test('tables too large to draw cell by cell fall back without breaking', () => {
  const big = A.render(F('999/1000'), 100, 0, 100); // 100 squares of 1000 cells
  assert.ok(/data-kind="(fill|text)"/.test(big));
  assert.ok(!/undefined|NaN/.test(big));
  const huge = A.render(F('22/7'), 100, 0, 100); // 315 squares
  assert.ok(huge.includes('data-kind="text"') && !huge.includes('<svg'));
  assert.equal(A.render(F('0'), 5, 0, 5), '');
});

function range(n) { return Array.from({ length: n }, (_, i) => i); }

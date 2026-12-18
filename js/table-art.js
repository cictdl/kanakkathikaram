/*
 * table-art.js — one line of a multiplication table as a picture (the "stage" on the tables page).
 * A line is i × m.
 *   fraction m = a/b   a whole thing is a square cut into b equal cells; each of the i pieces is a cells,
 *                      laid end to end, so the squares that fill up are the wholes (4 quarters, 20 மா …)
 *   whole number m     i rows of m cells, stacked ten rows to a block
 * model(m, i) gives the numbers behind the picture and render() draws exactly those, so
 * app/tests/table-art.test.js can count the cells and squares that are drawn.
 * The sizes come from the last line of the table (N), so the picture keeps one scale while the lines advance.
 * Works in the browser (window.TableArt) and in Node (module.exports).
 */
(function (root, factory) {
  if (typeof module !== 'undefined' && module.exports) module.exports = factory(require('./tamil.js'));
  else root.TableArt = factory(root.Tamil);
})(typeof self !== 'undefined' ? self : this, function (T) {
  'use strict';

  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const range = (n) => Array.from({ length: n }, (_, i) => i);
  const f2 = (x) => String(Math.round(x * 100) / 100);
  const clamp = (x, lo, hi) => Math.max(lo, Math.min(hi, x));

  /** how a square of b cells is cut: [columns, rows]. Up to 20 cells are strips; more are a grid (320 → 20 × 16). */
  function grid(b) {
    if (b <= 20) return [b, 1];
    let r = 1;
    for (let k = 2; k * k <= b; k++) if (b % k === 0) r = k;
    return [b / r, r];
  }

  /** The numbers behind line i of the table of m (an exact fraction from tamil.js), or null if m is not positive. */
  function model(m, i) {
    const a = Number(m.n), b = Number(m.d);
    if (!(a > 0) || !(i >= 1) || !Number.isSafeInteger(a * i) || !Number.isSafeInteger(b)) return null;
    if (b === 1) return { kind: i <= 100 ? 'rows' : 'text', a, b, i, total: a * i, blocks: Math.ceil(i / 10), ticks: a <= 40 };
    const cells = i * a, squares = Math.ceil(cells / b), full = Math.floor(cells / b), rest = cells % b, [c, r] = grid(b);
    const kind = squares > 120 ? 'text' : (r > 1 || b <= 64) && cells <= 6000 ? 'cells' : 'fill';
    return { kind, a, b, i, cells, squares, full, rest, c, r };
  }

  /** The lines 1…N of the table of m that come to a whole number (none are listed for a whole-number table). */
  function wholeLines(m, N) {
    const b = Number(m.d);
    if (b === 1 || !(Number(m.n) > 0)) return [];
    return range(Math.floor(N / b)).map((k) => (k + 1) * b);
  }

  const side = (squares) => (squares <= 2 ? 96 : squares <= 8 ? 60 : squares <= 15 ? 50 : squares <= 40 ? 34 : squares <= 80 ? 22 : 18);
  const stepMs = (fresh) => (fresh > 0 ? Math.min(220, 1100 / fresh) : 0);

  /** squares cut into cells; piece p covers cells p·a … p·a + a − 1, counted across the squares */
  function drawCells(M, from, scale) {
    const { a, b, i, c, r, squares, cells } = M, w = 100 / c, h = 100 / r, step = stepMs(i - from);
    const fills = range(squares).map(() => []);
    let doneAt = {};
    for (let p = 0; p < i; p++) {
      const fresh = p >= from, dl = fresh ? Math.round((p - from) * step) : 0;
      let k = p * a;
      const end = k + a;
      while (k < end) {
        const s = Math.floor(k / b), j = k % b, col = Math.floor(j / r), row = j % r;
        // as far as this piece goes in this column (or, for strips, in this square)
        const run = r === 1 ? Math.min(end - k, b - j) : Math.min(end - k, r - row);
        const x = col * w, y = row * h, ww = r === 1 ? run * w : w, hh = r === 1 ? 100 : run * h;
        fills[s].push(`<rect class="${p % 2 ? 'b' : 'a'}${fresh ? ' n' : ''}" data-p="${p}" data-n="${run}" x="${f2(x)}" y="${f2(y)}" width="${f2(ww)}" height="${f2(hh)}"${fresh ? ` style="--d:${dl}ms"` : ''}/>`);
        k += run;
        if (k % b === 0 && fresh) doneAt[s] = dl + 220;
      }
    }
    const lines = `<path class="gl" stroke-width="${c > 24 ? 0.5 : c > 10 ? 0.9 : 1.4}" d="${range(c - 1).map((q) => `M${f2((q + 1) * w)} 0V100`).join('')}${range(r - 1).map((q) => `M0 ${f2((q + 1) * h)}H100`).join('')}"/>`;
    return `<div class="ts-pic" style="--s:${side(scale.squares)}px" data-cells="${cells}">${range(squares).map((s) => {
      const full = (s + 1) * b <= cells;
      return `<svg class="tq${full ? ' full' : ''}${doneAt[s] != null ? ' done' : ''}" viewBox="-2 -2 104 104" aria-hidden="true"${doneAt[s] != null ? ` style="--d:${doneAt[s]}ms"` : ''}><rect class="bg" width="100" height="100" rx="3"/>${fills[s].join('')}${lines}<rect class="bd" width="100" height="100" rx="3"/></svg>`;
    }).join('')}</div>`;
  }

  /** too many cells to draw one by one: each square is simply filled as far as the line reaches */
  function drawFill(M, scale) {
    const { b, squares, full, rest } = M;
    return `<div class="ts-pic" style="--s:${side(scale.squares)}px">${range(squares).map((s) => `<svg class="tq${s < full ? ' full' : ''}" viewBox="-2 -2 104 104" aria-hidden="true"><rect class="bg" width="100" height="100" rx="3"/><rect class="a" data-n="${s < full ? b : rest}" width="${f2((s < full ? 1 : rest / b) * 100)}" height="100"/><rect class="bd" width="100" height="100" rx="3"/></svg>`).join('')}</div>`;
  }

  /** i rows of a cells, ten rows to a block */
  function drawRows(M, from, scale) {
    const { a, i, ticks } = M, step = stepMs(i - from);
    const u = scale.blocks === 1 ? clamp(Math.floor(250 / a), 5, 20) : scale.blocks <= 4 ? clamp(Math.floor(130 / a), 3, 10) : clamp(Math.floor(84 / a), 2, 6);
    const blocks = range(Math.ceil(i / 10)).map((bk) => {
      const rows = Math.min(10, i - bk * 10);
      const body = range(rows).map((q) => { const p = bk * 10 + q, fresh = p >= from; return `<rect class="${p % 2 ? 'b' : 'a'}${fresh ? ' n' : ''}" data-p="${p}" data-n="${a}" x="0" y="${q}" width="${a}" height=".84"${fresh ? ` style="--d:${Math.round((p - from) * step)}ms"` : ''}/>`; }).join('');
      const cuts = ticks ? `<path class="gl" stroke-width="${a > 20 ? 0.06 : 0.1}" d="${range(a - 1).map((q) => `M${q + 1} 0V${rows}`).join('')}"/>` : '';
      return `<svg class="tr" viewBox="0 0 ${a} 10" preserveAspectRatio="none" style="width:${a * u}px;height:${10 * u}px" aria-hidden="true">${body}${cuts}</svg>`;
    }).join('');
    return `<div class="ts-pic ts-rows" data-cells="${a * i}">${blocks}</div>`;
  }

  /** what line i comes to: in words, in the old signs, and as a number */
  function result(m, i) {
    const p = T.mul(m, T.frac(i)), res = T.toTraditionalFraction(p);
    return `= <b>${esc(T.fractionWords(res))}</b> <span class="sym">${esc(T.fractionSymbols(res))}</span> <small>${esc(T.fracToString(p))}</small>`;
  }

  /**
   * Line i of the table of m, as a picture with its equation.
   * `from` pieces are already on the stage (they do not move); the later ones come in one after another.
   * N is the last line of the table, which fixes the size of the squares.
   */
  function render(m, i, from = 0, N = i) {
    const M = model(m, i);
    if (!M) return '';
    const scale = model(m, Math.max(N, i)) || M;
    from = clamp(from, 0, i);
    const head = T.fractionWords(T.toTraditionalFraction(m), { approx: false });
    const pic = M.kind === 'cells' ? drawCells(M, from, scale) : M.kind === 'fill' ? drawFill(M, scale) : M.kind === 'rows' ? drawRows(M, from, scale) : '';
    const key = M.kind === 'rows' ? `ஒரு வரிசை = ${M.a}${M.blocks > 1 ? ' · ஒரு கட்டு = பத்து வரிசை' : ''}`
      : M.kind === 'text' ? '' : `ஒரு சதுரம் = 1 · ஒரு துண்டு = ${head}${M.full ? ` · நிறைந்த சதுரம் <b>${M.full}</b>` : ''}`;
    return `<div class="ts-line" data-i="${i}" data-kind="${M.kind}"><p class="ts-eq"><span class="l"><b>${i}</b> × ${esc(head)}</span> <span class="r${from < i ? ' n' : ''}">${result(m, i)}</span></p>${pic}${key ? `<p class="ts-key">${key}</p>` : ''}</div>`;
  }

  return { grid, model, wholeLines, render, result, side };
});

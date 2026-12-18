/*
 * practice-art.js — pictures for the quiz: what the QUESTION shows (never the answer), the two
 * picture-questions (shaded cells, base-ten blocks), and the "your pick against the right answer" bars.
 * Pure functions returning HTML, so app/tests/practice-art.test.js can count what is drawn.
 * Works in the browser (window.PracticeArt) and in Node (module.exports).
 */
(function (root, factory) {
  const api = factory();
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.PracticeArt = api;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const d = (ms) => `--d:${Math.round(ms)}ms`;
  const range = (n) => Array.from({ length: n }, (_, i) => i);
  const Q = '<b class="pq-q">?</b>';
  const fig = (cls, body, label) => `<div class="pq ${cls} anim" role="img" aria-label="${esc(label)}">${body}</div>`;

  /** An old numeral written glyph by glyph; the multiplying signs ௰ ௱ ௲ in the accent colour. */
  const glyphs = (s) => `<span class="pq-write glyph">${[...s].map((g, i) => `<span class="${/[௰௱௲]/.test(g) ? 'sign' : ''}" style="${d(i * 170)}">${esc(g)}</span>`).join('')}</span>`;
  /** A number said word by word. */
  const words = (s) => `<span class="pq-write">${s.split(' ').map((w, i) => `<span style="${d(i * 260)}">${esc(w)}</span>`).join(' ')}</span>`;

  /** A number dropped into today's places. */
  const PLACE = ['ஒன்று', 'பத்து', 'நூறு', 'ஆயிரம்', 'பத்தாயிரம்', 'இலட்சம்'];
  function places(n) {
    const s = String(n);
    return fig('pq-places', [...s].map((c, i) => `<span class="${c === '0' ? 'z' : ''}" data-digit="${c}" style="${d(150 + i * 170)}"><small>${PLACE[s.length - 1 - i]}</small><b>${c}</b></span>`).join(''), `${n} — இடமதிப்பு`);
  }

  /** One whole with the fill sweeping to and fro: how much is it? Ends on "?", at no particular amount. */
  const ask = (name) => fig('pq-ask', `<div class="bar"><i></i>${Q}</div><div class="ends"><span>0</span><b>${esc(name)}</b><span>1 முழு</span></div>`, `${name} எவ்வளவு?`);

  /** 320 cells, filled row by row from the top; thicker lines at each quarter. */
  function grid(cells, cell = 11) {
    const C = 20, R = 16, W = C * cell, H = R * cell;
    let rects = '', left = cells;
    for (let r = 0; left > 0; r++) { const run = Math.min(C, left); rects += `<rect data-cells="${run}" style="${d(r * 110)}" x="0" y="${r * cell}" width="${run * cell}" height="${cell}" fill="#007aff"/>`; left -= run; }
    const lines = [...range(C - 1).map((c) => `M${(c + 1) * cell} 0V${H}`), ...range(R - 1).map((r) => `M0 ${(r + 1) * cell}H${W}`)].join('');
    const quarter = [4, 8, 12].map((r) => `M0 ${r * cell}H${W}`).join('');
    return `<svg class="fgrid anim" viewBox="-1 -1 ${W + 2} ${H + 2}" width="${W + 2}" height="${H + 2}" role="img" aria-label="320 கட்டங்கள்"><rect x="0" y="0" width="${W}" height="${H}" rx="3" class="fg-bg"/>${rects}<path d="${lines}" class="fg-line"/><path d="${quarter}" class="pq-quarter"/><rect x="0" y="0" width="${W}" height="${H}" rx="3" class="fg-frame"/></svg>`;
  }
  /** n/d of a whole: a bar cut into d parts, or the 320 cells when the parts would be too thin to see. */
  function part(n, den) {
    if (den > 40) return `<div class="pq pq-grid">${grid(n * 320 / den)}<small>மொத்தம் 320 கட்டம்</small></div>`;
    return fig('pq-cut', `<div class="bar">${range(den).map((i) => `<i class="${i < n ? 'on' : ''}" style="${d(i < n ? 350 + i * 180 : 0)}"></i>`).join('')}</div>`, `${den} பாகத்தில் ${n}`);
  }

  /** Two pieces, to one scale, sliding together end to end. */
  function join(a, b) {
    const len = Math.max(1, Math.ceil(a.v + b.v - 1e-9)), pc = (v) => (v / len * 100).toFixed(4);
    return fig('pq-join', `<div class="bar"><i class="a" data-v="${a.v}" style="left:0;width:${pc(a.v)}%"></i><i class="b" data-v="${b.v}" style="left:${pc(a.v)}%;width:${pc(b.v)}%"></i>${len > 1 ? range(len - 1).map((i) => `<em style="left:${pc(i + 1)}%"></em>`).join('') : ''}</div>
      <div class="marks">${range(len + 1).map((i) => `<span style="left:${pc(i)}%">${i}</span>`).join('')}</div>
      <p><i class="dot a"></i>${esc(a.name)} + <i class="dot b"></i>${esc(b.name)} = ${Q}</p>`, `${a.name} + ${b.name}`);
  }

  /** The bigger unit as a box with one of the smaller ones inside: how many fill it? */
  const nest = (big, small) => fig('pq-nest', `<div class="big"><small>1 ${esc(big)}</small><span class="one" style="${d(350)}">${esc(small)}</span><span class="rest" style="${d(800)}">${Q}</span></div>`, `ஒரு ${big} = எத்தனை ${small}?`);

  /** Base-ten blocks for n (up to 2999): cubes of 1000, squares of 100, rods of 10, single cells. */
  function blocks(n) {
    const c = [Math.floor(n / 1000), Math.floor(n / 100) % 10, Math.floor(n / 10) % 10, n % 10];
    const S = 34, u = S / 10;
    const lines = range(9).map((i) => `M${((i + 1) * u).toFixed(1)} 0V${S}M0 ${((i + 1) * u).toFixed(1)}H${S}`).join('');
    const k = 2.4, P = (x, y, z) => `${(27 + (x - y) * 0.866 * k).toFixed(1)},${(26 + (x + y) * 0.5 * k - z * k).toFixed(1)}`;
    const shape = [
      () => `<svg viewBox="0 0 54 54" width="54" height="54"><polygon fill="#dcb6f2" points="${P(0, 0, 10)} ${P(10, 0, 10)} ${P(10, 10, 10)} ${P(0, 10, 10)}"/><polygon fill="#af52de" points="${P(0, 10, 10)} ${P(10, 10, 10)} ${P(10, 10, 0)} ${P(0, 10, 0)}"/><polygon fill="#8a35b5" points="${P(10, 0, 10)} ${P(10, 10, 10)} ${P(10, 10, 0)} ${P(10, 0, 0)}"/></svg>`,
      () => `<svg viewBox="0 0 ${S} ${S}" width="${S}" height="${S}"><rect width="${S}" height="${S}" rx="2" fill="#34c759"/><path d="${lines}" stroke="#fff" stroke-width=".6" opacity=".75"/></svg>`,
      () => `<svg viewBox="0 0 7 ${S}" width="7" height="${S}"><rect width="7" height="${S}" rx="1.500" fill="#ff9500"/><path d="${range(9).map((i) => `M0 ${((i + 1) * u).toFixed(1)}H7`).join('')}" stroke="#fff" stroke-width=".7"/></svg>`,
      () => '<svg viewBox="0 0 8 8" width="8" height="8"><rect width="8" height="8" rx="1.500" fill="#007aff"/></svg>',
    ];
    let i = 0;
    const group = (cnt, g) => (cnt ? `<span class="g g${g}">${range(cnt).map(() => `<span data-v="${[1000, 100, 10, 1][g]}" style="${d(i++ * 85)}">${shape[g]()}</span>`).join('')}</span>` : '');
    const used = c.map((x, g) => (x ? g : -1)).filter((g) => g >= 0);
    return fig('pq-blocks', `<div class="set">${c.map(group).join('')}</div><p class="key">${used.map((g) => `<span>${shape[g]()} = ${['1,000', '100', '10', '1'][g]}</span>`).join('')}</p>`, 'பத்தடிமானக் கட்டைகள்');
  }

  /** After a wrong pick: both values as bars on one scale. */
  function versus(you, right, diff) {
    const max = Math.max(you.v, right.v) || 1;
    const row = (cls, who, x, t) => `<li class="${cls}"><span class="who">${who}</span><b>${esc(x.t)}</b><span class="trk"><i data-v="${x.v}" style="width:${(x.v / max * 100).toFixed(3)}%;${d(t)}"></i></span></li>`;
    return `<ul class="pq-vs anim">${row('no', 'நீங்கள் தேர்ந்தது', you, 100)}${row('ok', 'சரியான விடை', right, 450)}</ul>${diff ? `<p class="pr-cap">வேறுபாடு: ${esc(diff)}</p>` : ''}`;
  }

  return { glyphs, words, places, ask, grid, part, join, nest, blocks, versus };
});

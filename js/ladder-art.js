/*
 * ladder-art.js — the comparisons on the பேரெண் ஏணி (numbers page), as pictures.
 * The ladder has one rung per name, and each name is a crore (10⁷) times the one before. A comparison — the
 * people on Earth, grains of sand, stars, atoms, a googol — falls between two rungs:
 *   between(m, rows)  the rung below it and the rung above it, how many of the lower rung it is, and how far
 *                     up the step between the two it sits
 *   overview(rows)    the whole ladder as one strip from 1 to the top name, a line for every name, and every
 *                     comparison pinned at its place
 *   mark(m, rows)     one comparison: its picture, its place on the step between its two rungs, and its size
 *                     counted out in dots, each dot one of the lower rung
 * rows are [{ name, n }] with the name worth 10^n. The sizes in MARKS are rounded, widely quoted estimates.
 * Everything drawn is computed from rows and MARKS, so app/tests/ladder-art.test.js can count it.
 * Works in the browser (window.LadderArt) and in Node (module.exports).
 */
(function (root, factory) {
  if (typeof module !== 'undefined' && module.exports) module.exports = factory();
  else root.LadderArt = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const num = (v) => Number(v).toLocaleString('en-IN');
  const range = (n) => Array.from({ length: n }, (_, i) => i);
  const d = (ms) => `--d:${Math.round(ms)}ms`;
  const f = (v) => +Number(v).toFixed(2);
  const sup = (n) => String(n).replace(/[0-9]/g, (c) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[c]);
  const short = (name) => String(name).replace(/\s*[([].*$/, '');
  const REPLAY = '<button type="button" class="pa-replay" data-replay aria-label="மீண்டும் இயக்கு" title="மீண்டும் இயக்கு">↻</button>';

  /** at: the size as [mantissa, power of ten]; two entries give a range */
  const MARKS = [
    { id: 'people', at: [[8, 9]], ta: 'உலக மக்கள் தொகை', short: 'மக்கள் தொகை', en: 'world population', val: '≈ 800 கோடி (8 × 10⁹)', col: '#1d9a4a' },
    { id: 'sand', at: [[1, 18]], ta: 'உலகின் கடற்கரை மணல் துகள்கள்', short: 'மணல் துகள்கள்', en: 'grains of sand on Earth (rough estimate)', val: '≈ 10¹⁸ (தோராய மதிப்பீடு)', col: '#b86e00' },
    { id: 'stars', at: [[1, 22], [1, 24]], ta: 'காணக்கூடிய பேரண்டத்தின் விண்மீன்கள்', short: 'விண்மீன்கள்', en: 'stars in the observable universe', val: '≈ 10²² – 10²⁴', col: '#5856d6' },
    { id: 'atoms', at: [[1, 80]], ta: 'காணக்கூடிய பேரண்டத்தின் அணுக்கள்', short: 'அணுக்கள்', en: 'atoms in the observable universe', val: '≈ 10⁸⁰', col: '#d6204b' },
    { id: 'googol', at: [[1, 100]], ta: 'கூகோல் (googol)', short: 'கூகோல்', en: 'googol', val: '= 10¹⁰⁰', col: '#8a35b5' },
  ];
  /** the power of ten a size stands at: 8 × 10⁹ is 10^9.9 */
  const ex = ([a, b]) => b + Math.log10(a);
  const span = (m) => [ex(m.at[0]), ex(m.at[m.at.length - 1])];

  function between(m, rows) {
    const [lo, hi] = span(m);
    const below = rows.slice().reverse().find((r) => r.n <= lo), above = rows.find((r) => r.n > hi);
    if (!below || !above) return null;
    const step = above.n - below.n;
    return { below, above, times: m.at.map(([a, b]) => a * 10 ** (b - below.n)), from: (lo - below.n) / step, to: (hi - below.n) / step, steps: step };
  }

  // ---- small moving pictures, one per comparison --------------------------------------------------------
  const EM = (body) => `<svg class="lc-em" viewBox="0 0 44 44" aria-hidden="true">${body}</svg>`;
  const EMBLEM = {
    // a globe with people appearing on it
    people: (c) => EM(`<circle cx="22" cy="22" r="17" fill="#d6ebff" stroke="#2a7fd6" stroke-width="1.6"/><path d="M5.500 22h33M22 5c-9 9-9 25 0 34M22 5c9 9 9 25 0 34" fill="none" stroke="#2a7fd6" stroke-width="1" opacity=".55"/>${[[14, 15], [28, 13], [20, 24], [31, 26], [15, 31], [25, 33]].map(([x, y], i) => `<g class="p" style="${d(200 + i * 160)}"><circle cx="${x}" cy="${f(y - 2.6)}" r="1.700" fill="${c}"/><path d="M${f(x - 2.4)} ${f(y + 3.2)}q2.400-5.200 4.800 0Z" fill="${c}"/></g>`).join('')}`),
    // a dune under the sun, grains landing on it
    sand: (c) => EM(`<circle cx="33" cy="11" r="5" fill="#ffd60a"/><path d="M2 36q9-14 19-8t21-6v17H2Z" fill="#f4dcae" stroke="#c9a052" stroke-width="1.200"/>${[[9, 33], [14, 30], [19, 33], [24, 31], [29, 29], [34, 31], [12, 36], [27, 35], [37, 27]].map(([x, y], i) => `<circle class="p" cx="${x}" cy="${y}" r="1.100" fill="${c}" style="${d(200 + i * 110)}"/>`).join('')}`),
    // a patch of night sky, the stars twinkling
    stars: () => EM(`<rect x="3" y="3" width="38" height="38" rx="10" fill="#1c1c3a"/>${[[12, 13, 1], [29, 10, 0.7], [22, 22, 1.25], [33, 27, 0.8], [11, 30, 0.75], [24, 34, 0.6]].map(([x, y, k], i) => `<path class="tw" d="M${x} ${f(y - 4.5 * k)}l${f(1.3 * k)} ${f(3.2 * k)} ${f(3.2 * k)} ${f(1.3 * k)} ${f(-3.2 * k)} ${f(1.3 * k)} ${f(-1.3 * k)} ${f(3.2 * k)} ${f(-1.3 * k)} ${f(-3.2 * k)} ${f(-3.2 * k)} ${f(-1.3 * k)} ${f(3.2 * k)} ${f(-1.3 * k)}Z" fill="#ffe58a" style="${d(i * 300)}"/>`).join('')}`),
    // an atom: three orbits turning round the nucleus
    atoms: (c) => EM(`<g class="spin">${[0, 60, 120].map((a) => `<ellipse cx="22" cy="22" rx="18" ry="6.500" fill="none" stroke="${c}" stroke-width="1.300" transform="rotate(${a} 22 22)"/>`).join('')}${[[40, 22], [13, 6.4], [13, 37.6]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.200" fill="${c}"/>`).join('')}</g><circle cx="22" cy="22" r="4" fill="#1d1d1f"/>`),
    // ten to the hundredth
    googol: (c) => EM(`<circle cx="22" cy="22" r="19" fill="${c}" opacity=".14"/><text x="15" y="30" font-size="16" font-weight="700" fill="${c}" text-anchor="middle">10</text><text x="31" y="19" font-size="9.500" font-weight="700" fill="${c}" text-anchor="middle">100</text>`),
  };

  // ---- a number counted out in dots: single dots below a hundred, squares of a hundred above -----------
  let uid = 0;
  function dots(n, col) {
    if (n < 100) {
      return `<svg class="lc-dots" viewBox="0 0 ${n * 9 + 1} 10" style="width:${n * 9 + 1}px" data-n="${n}" role="img" aria-label="${n}">${range(n).map((i) => `<circle class="p" data-dot="1" cx="${i * 9 + 5}" cy="5" r="3.200" fill="${col}" style="${d(i * 60)}"/>`).join('')}</svg>`;
    }
    const blocks = n / 100, many = blocks > 10, cols = many ? 10 : Math.min(blocks, 5), lines = Math.ceil(blocks / cols);
    // a square of a hundred is s wide; the gap is a whole number of dot cells, so the dot pattern never cuts a dot
    const s = many ? 15 : 30, c = s / 10, gap = 2 * c, id = `lcp${++uid}`;
    const W = cols * s + (cols - 1) * gap, H = lines * s + (lines - 1) * gap;
    return `<svg class="lc-dots" viewBox="0 0 ${W} ${H}" style="width:${W}px" data-n="${n}" role="img" aria-label="${num(n)}"><defs><pattern id="${id}" width="${c}" height="${c}" patternUnits="userSpaceOnUse"><circle cx="${c / 2}" cy="${c / 2}" r="${f(c * 0.36)}" fill="${col}"/></pattern></defs>${range(blocks).map((i) => `<rect class="p" data-block="100" x="${(i % cols) * (s + gap)}" y="${Math.floor(i / cols) * (s + gap)}" width="${s}" height="${s}" fill="url(#${id})" style="${d(many ? i * 18 : i * 140)}"/>`).join('')}</svg>`;
  }

  /** the step between two neighbouring names, ×10 at every line, with the comparison at its place */
  function step(b, m) {
    const one = b.to === b.from;
    return `<div class="lc-step" data-from="${b.from.toFixed(4)}" data-to="${b.to.toFixed(4)}">
      <p class="ends"><span><b>${esc(short(b.below.name))}</b> 10<sup>${b.below.n}</sup></span><span><b>${esc(short(b.above.name))}</b> 10<sup>${b.above.n}</sup></span></p>
      <span class="trk">${range(b.steps + 1).map((i) => `<i style="left:${f(i / b.steps * 100)}%"></i>`).join('')}<span class="pin${one ? '' : ' wide'}" style="left:${f(b.from * 100)}%;${one ? '' : `width:${f((b.to - b.from) * 100)}%;`}${d(500)}"></span></span>
      <p class="how">ஒவ்வொரு கோடும் ×10 — ${esc(short(b.below.name))} முதல் ${esc(short(b.above.name))} வரை ${b.steps} முறை</p></div>`;
  }

  function mark(m, rows) {
    const b = between(m, rows);
    if (!b) return '';
    const unit = esc(short(b.below.name)), t = b.times;
    const count = t.length > 1
      ? `<p class="eq">= <b>${unit}</b> × <b>${num(t[0])}</b> முதல் <b>${num(t[1])}</b> வரை</p><div class="pics">${dots(t[0], m.col)}<small>முதல்</small>${dots(t[1], m.col)}<small>வரை</small></div>`
      : `<p class="eq">= <b>${unit}</b> × <b>${num(t[0])}</b></p><div class="pics">${dots(t[0], m.col)}</div>`;
    const zeros = m.id === 'googol' ? `<p class="lc-zeros" aria-label="1-க்குப் பின் 100 சுழியங்கள்"><b>1</b>${range(100).map((i) => `<i class="fd" style="${d(900 + i * 14)}">0</i>`).join('')}</p><p class="key">1-க்குப் பின் 100 சுழியங்கள்</p>` : '';
    return `<li class="lc lc-mark anim" data-mark="${m.id}" style="--c:${m.col}">
      <div class="lc-head">${EMBLEM[m.id](m.col)}<p><b>${esc(m.ta)}</b><span>${esc(m.val)}</span><span class="en">${esc(m.en)}</span></p>${REPLAY}</div>
      ${step(b, m)}
      <div class="lc-count">${count}<p class="key"><i></i> ஒரு புள்ளி = 1 ${unit} (10<sup>${b.below.n}</sup>)${t[t.length - 1] >= 100 ? ' · ஒரு சதுரம் = 100 புள்ளிகள்' : ''}</p></div>${zeros}
    </li>`;
  }

  /** two pins closer than this share of the strip (in %) are set on different levels */
  const GAP = 7;
  function pins(rows) {
    const top = rows[rows.length - 1].n, last = [];
    return MARKS.map((m, i) => {
      const [a, b] = span(m), x = (a + b) / 2 / top * 100;
      let level = 0;
      while (last[level] != null && x - last[level] < GAP) level++;
      last[level] = x;
      return { m, i, a, b, x, level };
    });
  }

  function overview(rows) {
    if (!rows || rows.length < 2) return '';
    const top = rows[rows.length - 1].n, at = (e) => f(e / top * 100);
    const P = pins(rows), levels = 1 + Math.max(...P.map((p) => p.level));
    const atoms = MARKS.find((m) => m.id === 'atoms'), ae = ex(atoms.at[0]);
    const bigger = rows.filter((r) => r.n > ae).length;
    const reach = rows.findIndex((r) => r.n > Math.max(...P.map((p) => p.b))) + 1;
    const tenth = rows.map((r, k) => [r, k + 1]).filter(([, k]) => k % 10 === 0);
    return `<figure class="lc lc-over anim" data-top="${top}" data-bigger="${bigger}" data-reach="${reach}">
      <div class="lc-strip" style="--levels:${levels}">
        <div class="lc-rail"><span class="lc-known gx" style="width:${at(ae)}%"></span>
          ${rows.map((r, k) => `<i class="fd${(k + 1) % 10 ? '' : ' ten'}" data-n="${r.n}" style="left:${at(r.n)}%;${d(200 + k * 28)}"></i>`).join('')}
          ${P.filter((p) => p.b > p.a).map((p) => `<span class="lc-band fd" style="left:${at(p.a)}%;width:${f(at(p.b) - at(p.a))}%;--c:${p.m.col};${d(1200 + p.i * 320)}"></span>`).join('')}
          ${P.map((p) => `<span class="lc-pin p" data-e="${p.a.toFixed(3)}" data-level="${p.level}" style="left:${f(p.x)}%;--l:${p.level};--c:${p.m.col};${d(1200 + p.i * 320)}"><b>${p.i + 1}</b></span>`).join('')}
        </div>
        <div class="lc-ax"><small style="left:0"><b>1</b></small>${tenth.map(([r, k]) => `<small style="left:${at(r.n)}%"><b>10<sup>${r.n}</sup></b>${k}-ஆவது</small>`).join('')}</div>
      </div>
      <ol class="lc-key">${MARKS.map((m, i) => `<li class="a" style="--c:${m.col};${d(1200 + i * 320)}"><b>${i + 1}</b><span>${esc(m.short)} <small>${esc(m.val)}</small></span></li>`).join('')}</ol>
      <figcaption><span>ஏணி முழுவதும் ஒரே பட்டையில்: ஒவ்வொரு கோடும் ஒரு பெயர், முந்தையதன் கோடி மடங்கு (தடித்த கோடுகள்: 10, 20, 30-ஆவது பெயர்கள்). ஐந்து ஒப்பீடுகளும் முதல் <b>${reach}</b> பெயர்களுக்குள் அடங்குகின்றன; ${rows.length} பெயர்களில் <b>${bigger}</b> பேரண்டத்தின் அணுக்களின் எண்ணிக்கையை (நிறமிட்ட பகுதி) விடப் பெரியவை.</span>${REPLAY}</figcaption>
    </figure>`;
  }

  return { MARKS, GAP, ex, span, between, pins, overview, mark, dots, step };
});

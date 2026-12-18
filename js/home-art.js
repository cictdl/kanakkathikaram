/*
 * home-art.js — motion graphics for the home page.
 *   icon(route)   a small moving picture for each section tile, showing what is inside that section
 *   today(date)   today's date written in the old Tamil number signs, one sign at a time
 * What is drawn comes from data (FACTS, terms), so app/tests/home-art.test.js can count it:
 * the signs of every date are checked against tamil.js, and each icon against the numbers it stands for.
 * The motion rules are in css/style.css under ".hi" (icons) and ".hm-today".
 * Works in the browser (window.HomeArt) and in Node (module.exports).
 */
(function (root, factory) {
  if (typeof module !== 'undefined' && module.exports) module.exports = factory(require('./tamil.js'));
  else root.HomeArt = factory(root.Tamil);
})(typeof self !== 'undefined' ? self : this, function (T) {
  'use strict';

  const d = (ms) => `--d:${Math.round(ms)}ms`;
  const range = (n) => Array.from({ length: n }, (_, i) => i);
  const REPLAY = '<button type="button" class="pa-replay" data-replay aria-label="மீண்டும் இயக்கு" title="மீண்டும் இயக்கு">↻</button>';

  // ---- today's date in the old signs ------------------------------------------------------------------
  const UNITS = [[1000, '௲', 'ஆயிரம்'], [100, '௱', 'நூறு'], [10, '௰', 'பத்து']];
  // each sign is written in the colour of its place (shared palette)
  const PAL = typeof module !== 'undefined' && module.exports ? require('./palette.js') : (typeof self !== 'undefined' ? self : this).Palette;
  const SIGN_INK = { '௲': PAL.INK[1000], '௱': PAL.INK[100], '௰': PAL.INK[10] };
  const DAYS = ['ஞாயிறு', 'திங்கள்', 'செவ்வாய்', 'புதன்', 'வியாழன்', 'வெள்ளி', 'சனி'];
  const MONTHS = ['ஜனவரி', 'பிப்ரவரி', 'மார்ச்', 'ஏப்ரல்', 'மே', 'ஜூன்', 'ஜூலை', 'ஆகஸ்ட்', 'செப்டம்பர்', 'அக்டோபர்', 'நவம்பர்', 'டிசம்பர்'];

  /** n (1 to 9999) as thousands, hundreds, tens and ones: 2026 → 2 × 1000, 2 × 10, 6 */
  function terms(n) {
    const out = [];
    let rest = n;
    for (const [u, sign, say] of UNITS) { const k = Math.floor(rest / u); rest %= u; if (k) out.push({ k, u, sign, say }); }
    if (rest) out.push({ k: rest, u: 1 });
    return out;
  }
  /** the signs that write n, each with how it is read: ௨ "2", ௲ "ஆயிரம்" … (a lone ten, hundred or thousand takes no ௧) */
  const signs = (n) => terms(n).flatMap(({ k, u, sign, say }) => [...(k > 1 || u === 1 ? [[T.DIGITS[k], String(k)]] : []), ...(u > 1 ? [[sign, say]] : [])]);
  /** one worked example from the number itself: ௨௲ = 2 × 1000 */
  const rule = (n) => { const t = terms(n).find((x) => x.k > 1 && x.u > 1); return t ? [`${T.DIGITS[t.k]}${t.sign}`, t.k, t.u] : null; };

  function today(date = new Date()) {
    const dd = date.getDate(), mm = date.getMonth() + 1, yy = date.getFullYear();
    let at = 250;
    const row = (label, n) => {
      const s = signs(n);
      const h = `<li data-v="${n}"><span class="lb a" style="${d(at)}">${label}</span><span class="sg">${s.map(([g, say], i) => `<span class="t wr${say.length > 1 ? ' s' : ''}" style="${d(at + 150 + i * 280)}${SIGN_INK[g] ? `;--sc:${SIGN_INK[g]}` : ''}"><b>${g}</b><small>${say}</small></span>`).join('')}</span><span class="eq p" style="${d(at + 250 + s.length * 280)}">= ${n}</span></li>`;
      at += 450 + s.length * 280;
      return h;
    };
    const rows = row('நாள்', dd) + row('மாதம்', mm) + row('ஆண்டு', yy);
    const r = rule(yy);
    return `<figure class="hm-today anim" data-date="${yy}-${String(mm).padStart(2, '0')}-${String(dd).padStart(2, '0')}">
      <figcaption><span><b>இன்றைய நாள்</b> — பழைய எண் குறிகளில்</span>${REPLAY}</figcaption>
      <ol class="hm-date">${rows}</ol>
      <p class="hm-day fd" style="${d(at)}"><span>${DAYS[date.getDay()]} · ${dd} ${MONTHS[mm - 1]} ${yy}</span>${r ? `<small>குறி, தன் முன் உள்ள எண்ணைப் பெருக்கும்: <b><span class="sym">${r[0]}</span> = ${r[1]} × ${r[2]}</b></small>` : ''}</p>
    </figure>`;
  }

  // ---- section icons ---------------------------------------------------------------------------------
  /** what each icon stands for, as numbers the tests can check */
  const FACTS = {
    numbers: { seq: [1, 10, 100, 1000] },   // the signs ௧ ௰ ௱ ௲, each ten times the last
    fractions: { on: 3, of: 4 },            // முக்கால்
    tables: { rows: 3, cols: 3 },           // 3 × 3
    methods: { cols: 4, rows: 2 },          // a field of 4 × 2
    history: { strokes: 3 },                // the three strokes at Tondur
    about: { leaves: 3 },
  };
  const ICONS = {
    numbers: () => FACTS.numbers.seq.map((n, i) => `<text class="sq" x="12" y="17.6" style="--i:${i}">${T.toTraditional(n)}</text>`).join(''),
    fractions: () => range(FACTS.fractions.of).map((i) => `<rect class="${i < FACTS.fractions.on ? 'f pop' : 'o'}" x="${3.5 + (i % 2) * 9}" y="${3.5 + Math.floor(i / 2) * 9}" width="8" height="8" rx="1.8" style="--i:${i}"/>`).join(''),
    tables: () => range(FACTS.tables.rows).map((r) => `<g class="row" style="--i:${r}">${range(FACTS.tables.cols).map((c) => `<circle class="f" cx="${5.5 + c * 6.5}" cy="${5.5 + r * 6.5}" r="2.1"/>`).join('')}</g>`).join(''),
    measures: () => '<path d="M12 6.500V20M8 20.500h8"/><g class="bm"><path d="M4.500 6.500h15"/><path d="M4.500 6.500 2.300 13h4.400ZM19.500 6.500 17.300 13h4.400Z" stroke-width="1.100"/><path class="f" d="M1.500 13h6a3 2.400 0 0 1-6 0ZM16.500 13h6a3 2.400 0 0 1-6 0Z"/></g><circle class="f" cx="12" cy="6.500" r="1.600"/>',
    methods: () => { const { cols, rows } = FACTS.methods, w = 18 / cols, h = 12 / rows; return `<rect class="f sweep" x="3" y="6" width="18" height="12" rx="1.200" opacity=".3"/><path class="grid" stroke-width="1" d="${range(cols - 1).map((i) => `M${3 + (i + 1) * w} 6v12`).join('')}${range(rows - 1).map((i) => `M3 ${6 + (i + 1) * h}h18`).join('')}"/><path class="draw" pathLength="1" d="M4.200 6h15.600a1.200 1.200 0 0 1 1.200 1.200v9.600a1.200 1.200 0 0 1-1.200 1.200H4.200a1.200 1.200 0 0 1-1.200-1.200V7.200a1.200 1.200 0 0 1 1.200-1.200Z"/>`; },
    puzzles: () => '<text class="wob" x="12" y="18.200" style="font-size:18px">?</text>',
    practice: () => '<path class="draw" pathLength="1" d="M12 3.500a8.500 8.500 0 1 1 0 17a8.500 8.500 0 1 1 0-17Z"/><path class="draw late" pathLength="1" d="M7.800 12.400l3 3 5.600-6.600" stroke-width="2.200"/>',
    history: () => `<path class="draw" pathLength="1" d="M5.500 21V9.500a6.500 6.500 0 0 1 13 0V21Z"/>${range(FACTS.history.strokes).map((i) => `<path class="draw cut" pathLength="1" d="M9 ${10 + i * 3.500}h6" style="--i:${i}"/>`).join('')}`,
    about: () => `${range(FACTS.about.leaves).map((i) => `<rect class="f lf" x="3.300" y="9.600" width="18.200" height="4.800" rx="2.400" style="--r:${[-25, 25, 0][i]}deg"/>`).join('')}<circle class="hole" cx="6.300" cy="12" r="1.100"/>`,
  };
  const icon = (route) => (ICONS[route] ? `<svg class="hi hi-${route}" viewBox="0 0 24 24" aria-hidden="true">${ICONS[route]()}</svg>` : '');

  return { icon, today, terms, signs, rule, FACTS, DAYS, MONTHS, routes: Object.keys(ICONS) };
});

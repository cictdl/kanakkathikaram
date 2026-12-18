/*
 * about-art.js — motion graphics for the "about the book" page.
 *   author(a)     the author's own verse on a palm leaf; the words that give his country, town, father and name light up
 *   sutras()      the sixty rules the preface counts, kind by kind
 *   pageMap(D)    which pages of the 1998 edition the things in this app come from
 *   flowIcon(i)   a small moving picture for each step from the printed book to the app
 * Everything drawn comes from the app's data (the page each item cites, the author record), so
 * app/tests/about-art.test.js can count the marks and check them against that data.
 * The motion rules are in css/style.css under "about, second pass".
 * Works in the browser (window.AboutArt) and in Node (module.exports).
 */
(function (root, factory) {
  if (typeof module !== 'undefined' && module.exports) module.exports = factory();
  else root.AboutArt = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const d = (ms) => `--d:${Math.round(ms)}ms`;
  const range = (n) => Array.from({ length: n }, (_, i) => i);
  const sum = (a) => a.reduce((x, y) => x + y, 0);
  const REPLAY = '<button type="button" class="pa-replay" data-replay aria-label="மீண்டும் இயக்கு" title="மீண்டும் இயக்கு">↻</button>';

  // ---- the author, in his own words --------------------------------------------------------------------
  /** words of the verse (preface, verse 25) and what each one tells; `as` is the form in which the author record has `val` */
  const WHO = [
    { phrase: 'பொன்னி நாட்டு', tag: 'நாடு', val: 'பொன்னி நாடு', as: 'பொன்னி நாட்டை', col: '#0a66d8' },
    { phrase: 'முகரியம் பெரும்பதி', tag: 'நூல் அரங்கேறிய பதி (உரை)', val: 'முகரி', col: '#8a3fc2' },
    { phrase: 'கொறுக்கையர்', tag: 'ஊர்', val: 'கொறுக்கை', col: '#197a3a' },
    { phrase: 'புத்தன் புதல்வன்', tag: 'தந்தை', val: 'புத்தன்', col: '#c2410c' },
    { phrase: 'காரி', tag: 'பெயர்', val: 'காரி', col: '#d6204b' },
  ];
  function author(a) {
    const v = a && a.selfReferenceVerse;
    if (!v || !v.text) return '';
    const lines = v.text.split('\n'), t0 = 300 + lines.length * 360 + 300;
    const body = lines.map((ln, i) => {
      let html = esc(ln);
      WHO.forEach((w, j) => { html = html.replace(esc(w.phrase), () => `<mark style="--c:${w.col};${d(t0 + j * 700)}">${esc(w.phrase)}</mark>`); });
      return `<span class="ln wr" style="${d(300 + i * 360)}">${html}</span>`;
    }).join('');
    return `<figure class="ab-author anim"><div class="ab-olai"><i class="hole"></i>${body}<i class="hole r"></i></div>
      <ul class="ab-who">${WHO.map((w, j) => `<li class="p" style="--c:${w.col};${d(t0 + j * 700 + 300)}"><small>${esc(w.tag)}</small><b>${esc(w.val)}</b></li>`).join('')}</ul>
      <figcaption><span>${esc(v.ref || '')}</span>${REPLAY}</figcaption></figure>`;
  }

  // ---- the sixty rules ---------------------------------------------------------------------------------
  /** the preface and its commentary (printed pp. 112–113): six kinds of reckoning and the general rules */
  const SUTRAS = [['நிலம்', 23, '#34c759'], ['பொன்', 20, '#f5b82e'], ['நெல்', 6, '#b98a4a'], ['அரிசி', 2, '#e3ddcf'], ['கல்', 3, '#8e8e93'], ['கால்', 1, '#32ade6'], ['பொது', 5, '#af52de']];
  function sutras() {
    const total = sum(SUTRAS.map((s) => s[1]));
    let k = 0;
    const end = [];
    const cells = SUTRAS.map(([, n, c], g) => { const h = range(n).map(() => `<i class="p" data-g="${g}" style="background:${c};${d(250 + (k++) * 26 + g * 170)}"></i>`).join(''); end.push(250 + k * 26 + g * 170); return h; }).join('');
    return `<figure class="ab-sutra anim"><p class="ab-sum"><b data-count="${total}">${total}</b> சூத்திரங்கள்</p>
      <div class="ab-cells" data-total="${total}">${cells}</div>
      <ul class="ab-kinds">${SUTRAS.map(([nm, n, c], g) => `<li class="a" data-n="${n}" style="--c:${c};${d(end[g] - 80)}"><i></i>${esc(nm)} <b>${n}</b></li>`).join('')}</ul>
      <figcaption><span>ஆறு வகைக் கணக்குகளும் பொதுவும் — பாயிரமும் அதன் உரையும் சொல்லும் கணக்கு (நூல் பக். 112–113)</span>${REPLAY}</figcaption></figure>`;
  }

  // ---- which pages of the book the app draws on ------------------------------------------------------------
  const one = (x) => (x && x.source && x.source.printedPage != null ? [x.source.printedPage] : []);
  const many = (x) => (x && x.sourcePages && x.sourcePages.printed) || [];
  /** one lane per kind of thing in the app: how many items cite a page, and which pages */
  function pageLanes(D) {
    const h = (D && D.history) || {}, u = (D && D.units) || {};
    const lane = (label, route, col, items, pagesOf) => {
      const at = {};
      items.forEach((x) => [...new Set(pagesOf(x).map(Number))].filter((p) => p > 0).forEach((p) => { at[p] = (at[p] || 0) + 1; }));
      const pages = Object.keys(at).map(Number).sort((a, b) => a - b);
      return { label, route, col, count: items.filter((x) => pagesOf(x).length).length, pages, at };
    };
    return [
      lane('வரலாற்றுச் சான்றுகள் (நூலிலிருந்து)', 'history', '#a2845e', h.evidence || [], one),
      lane('பின்னங்கள்', 'fractions', '#ff9500', (u.fractions || []).filter((f) => f.fromBook), many),
      lane('அளவை முறைகள்', 'measures', '#30b0c7', u.measures || [], many),
      lane('கணக்கு முறைகள்', 'methods', '#5856d6', [...(D.methods || []), ...((D.land && D.land.methods) || [])], one),
      lane('புதிர்கள்', 'puzzles', '#ff2d55', D.puzzles || [], one),
      lane('சுவடிகள் பட்டியல்', 'history/manuscripts', '#8e8e93', (h.manuscripts && h.manuscripts.manuscripts) || [], one),
    ].filter((l) => l.pages.length);
  }
  const SWEEP = 2600; // the reading line crosses the book in this many ms; a mark shows as the line reaches its page
  function pageMap(D) {
    const lanes = pageLanes(D);
    if (!lanes.length) return '';
    // items taken from the 1868 printing have no page in the 1998 book, so they are not on this map
    const other = [...(D.methods || []), ...((D.land && D.land.methods) || []), ...(D.puzzles || [])].filter((x) => x.source && x.source.edition).length;
    const max = Math.ceil(Math.max(...lanes.flatMap((l) => l.pages)) / 100) * 100;
    const x = (p) => ((p - 1) / (max - 1) * 100).toFixed(2);
    return `<figure class="ab-map anim" data-max="${max}"><div class="ab-lanes"><span class="head" style="--sweep:${SWEEP}ms"></span>
      ${lanes.map((l, i) => `<a class="ln" href="#/${l.route}" style="--c:${l.col}"><span class="lb a" style="${d(i * 90)}"><b>${esc(l.label)}</b><small><span class="n">${l.count}</span> · பக். ${l.pages[0]}${l.pages.length > 1 ? `–${l.pages[l.pages.length - 1]}` : ''}</small></span><span class="trk">${l.pages.map((p) => `<i data-p="${p}" data-n="${l.at[p]}" style="left:${x(p)}%;--w:${Math.min(1, 0.45 + 0.2 * l.at[p]).toFixed(2)};${d(300 + (p / max) * SWEEP)}"></i>`).join('')}</span></a>`).join('')}</div>
      <div class="ab-ax" aria-hidden="true">${range(max / 100 + 1).map((i) => `<small style="left:${x(i ? i * 100 : 1)}%">${i ? i * 100 : 1}</small>`).join('')}</div>
      <figcaption><span>ஒவ்வொரு கோடும், செயலியில் உள்ள ஒன்றுக்கு நூலில் குறிக்கப்பட்ட பக்கம் (1998 பதிப்பின் பக்க எண்). வரியைத் தொட்டால் அந்தப் பகுதி திறக்கும்.${other ? ` 1868 அச்சுப் பதிப்பிலிருந்து சேர்த்த ${other} இதில் வராது.` : ''}</span>${REPLAY}</figcaption></figure>`;
  }

  // ---- from the printed book to the app: one moving picture per step ---------------------------------------
  const INK = '#7a4b22';
  const FLOW = [
    // the printed book
    () => `<path d="M20 11c-4-3-9-3-14-1v20c5-2 10-2 14 1 4-3 9-3 14-1V10c-5-2-10-2-14 1Z" fill="#fffaf0" stroke="${INK}" stroke-width="1.600" stroke-linejoin="round"/><path d="M20 11v20" stroke="${INK}" stroke-width="1.300"/>${range(3).map((i) => `<path class="draw" pathLength="1" style="--i:${i}" d="M9 ${15.500 + i * 4}c3-.800 5.500-.600 8 .400M23 ${15.900 + i * 4}c2.500-1 5-1.200 8-.400" fill="none" stroke="${INK}" stroke-width="1.200" stroke-linecap="round"/>`).join('')}`,
    // a page under the scanner's light
    () => `<rect x="10" y="6" width="20" height="28" rx="2" fill="#fffaf0" stroke="${INK}" stroke-width="1.600"/>${range(5).map((i) => `<path d="M14 ${12 + i * 4}h12" stroke="#c9a56a" stroke-width="1.300" stroke-linecap="round"/>`).join('')}<rect class="beam" x="7" y="18.200" width="26" height="3.600" rx="1.800" fill="#34c759" opacity=".85"/>`,
    // letters recognised inside the frame
    () => `<path d="M8 14V9h5M27 9h5v5M32 26v5h-5M13 31H8v-5" fill="none" stroke="${INK}" stroke-width="1.700" stroke-linecap="round" stroke-linejoin="round"/><text class="pop" x="20" y="25.500" style="--i:1">அ</text>`,
    // each line checked against the page
    () => range(3).map((i) => `<path d="M8 ${13 + i * 7}h14" stroke="${INK}" stroke-width="1.700" stroke-linecap="round"/><path class="draw tick" pathLength="1" style="--i:${i}" d="M25.500 ${13 + i * 7}l2 2.200 4.500-5" fill="none" stroke="#1d9a4a" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`).join(''),
    // the app
    () => `<rect x="11" y="4" width="18" height="32" rx="3.600" fill="#fffaf0" stroke="${INK}" stroke-width="1.600"/><path d="M17.500 7.500h5" stroke="${INK}" stroke-width="1.300" stroke-linecap="round"/><rect class="pop" x="14.500" y="11" width="11" height="9" rx="2.200" fill="#007aff" style="--i:0"/>${range(3).map((i) => `<path class="draw" pathLength="1" style="--i:${i + 1}" d="M15 ${24 + i * 3.500}h${[10, 8, 10][i]}" fill="none" stroke="${INK}" stroke-width="1.300" stroke-linecap="round"/>`).join('')}`,
  ];
  const flowIcon = (i) => (FLOW[i] ? `<svg class="fi fi-${i}" viewBox="0 0 40 40" aria-hidden="true">${FLOW[i]()}</svg>` : '');

  return { author, sutras, pageMap, pageLanes, flowIcon, WHO, SUTRAS, SWEEP, steps: FLOW.length };
});

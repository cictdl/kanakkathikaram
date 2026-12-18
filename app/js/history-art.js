/*
 * history-art.js — animated pictures for the evidence on the history page.
 * ART maps an evidence id to a picture spec (or a list of them). The specs are data, so
 * app/tests/history-art.test.js can
 *   - run every sum, product, unit chain and scale,
 *   - count the dots, tiles and cells that are drawn,
 *   - check that every number shown is in that item's own text.
 * `x` lists numbers the text gives only in words ("நூறு" → 100) or that follow from it by the arithmetic shown.
 * Motion is by class: a (rise in), p (pop), dr (drop), wr (write), fd (fade), gx / gy (grow), ln (draw a line),
 * each delayed by --d. The rules are in css/style.css under ".ha".
 * Works in the browser (window.HistoryArt) and in Node (module.exports).
 */
(function (root, factory) {
  if (typeof module !== 'undefined' && module.exports) module.exports = factory(require('./tamil.js'));
  else root.HistoryArt = factory(root.Tamil);
})(typeof self !== 'undefined' ? self : this, function (T) {
  'use strict';

  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  /** 73.5 → 73½, 100000 → 1,00,000 */
  const num = (v) => {
    const w = Math.floor(v), f = v - w, g = { 0.25: '¼', 0.5: '½', 0.75: '¾' }[f];
    return g ? (w ? w.toLocaleString('en-IN') : '') + g : v.toLocaleString('en-IN', { maximumFractionDigits: 5 });
  };
  const d = (ms) => `--d:${Math.round(ms)}ms`;
  const range = (n) => Array.from({ length: n }, (_, i) => i);
  /** letters with their vowel signs kept together */
  const letters = (s) => s.match(/\P{M}\p{M}*/gu) || [];
  let uid = 0; // clip paths need their own name on the page
  const sum = (a) => a.reduce((x, y) => x + y, 0);
  /** rough width of a label, k per letter (pulli and the like take no room) */
  const px = (s, k) => sum([...String(s)].map((c) => (/\p{Mn}/u.test(c) ? 0 : /[\s:,.“”‘’]/.test(c) ? 4 : k)));
  // letter widths of the app's Tamil font in hundredths of an em, so that cards are as wide as their longest word
  const WIDE = { அ: 115, ஆ: 138, இ: 115, ஈ: 74, உ: 91, ஊ: 162, எ: 78, ஏ: 78, ஐ: 100, ஒ: 95, ஓ: 95, க: 83, ங: 110, ச: 71, ஞ: 130, ட: 73, ண: 178, த: 83, ந: 84, ப: 75, ம: 87, ய: 101, ர: 60, ல: 103, வ: 104, ழ: 87, ள: 108, ற: 86, ன: 128, ஜ: 102, ஷ: 134, ஸ: 132, ஹ: 160, 'ா': 60, 'ி': 3, 'ீ': 3, 'ு': 34, 'ூ': 60, 'ெ': 93, 'ே': 71, 'ை': 127, 'ொ': 153, 'ோ': 131, 'ௌ': 201, '்': 0 };
  const wordWidth = (text, size) => Math.max(0, ...text.split(' ').map((w) => sum([...w].map((c) => WIDE[c] ?? 62)) / 100 * size));
  /** narrowest card that keeps every word whole, with the class for smaller letters or, for very long words, the icon beside them */
  const colWidth = (names, subs = []) => {
    const at = (size) => Math.ceil(Math.max(84, ...names.map((t) => wordWidth(t, size) + 15), ...subs.map((t) => wordWidth(t, 12.5) + 15)));
    return at(14.1) <= 133 ? [at(14.1), ''] : at(12.5) <= 133 ? [at(12.5), ' lw'] : [at(14.1) + 52, ' rw'];
  };
  const BLUE = '#007aff', ORANGE = '#ff9500', GREEN = '#34c759', PURPLE = '#af52de', PINK = '#ff2d55', SKY = '#32ade6', BROWN = '#a2845e', INDIGO = '#5856d6', GREY = '#c7c7cc';
  const COL = [BLUE, ORANGE, GREEN, PURPLE, PINK, SKY, BROWN, INDIGO];
  const svg = (w, h, body, cls = '', label = '') => `<svg class="${cls}" viewBox="0 0 ${w} ${h}" ${label ? `role="img" aria-label="${esc(label)}"` : 'aria-hidden="true"'}>${body}</svg>`;

  // ---- icons ----------------------------------------------------------------------------------------
  const ico = (body) => svg(24, 24, body);
  const flower = (c) => ico(`<g fill="${c}" stroke="#fff" stroke-width=".6">${[0, 60, 120, 180, 240, 300].map((r) => `<ellipse cx="12" cy="6.4" rx="3.1" ry="5.6" transform="rotate(${r} 12 12)"/>`).join('')}</g><circle cx="12" cy="12" r="2.7" fill="#ffd60a"/>`);
  const ICON = {
    coin: ico('<circle cx="12" cy="12" r="9.5" fill="#f5b82e" stroke="#b9801a" stroke-width="1.3"/><circle cx="12" cy="12" r="6.3" fill="none" stroke="#b9801a"/>'),
    ticket: ico('<path d="M3 8.500h18v7H3Z" fill="#e9d3a3" stroke="#a8843f" stroke-width="1.100"/><path d="M6 11h9M6 13.200h6" stroke="#7a4b22" stroke-width=".9"/>'),
    shell: ico('<ellipse cx="12" cy="12" rx="7" ry="9.500" fill="#fbf1dc" stroke="#b99a62" stroke-width="1.300"/><path d="M12 4.500v15" stroke="#8a6732" stroke-width="1.600"/><path d="M10 7h4M10 10h4M10 13h4M10 16h4" stroke="#8a6732" stroke-width=".8"/>'),
    zero: ico('<circle cx="12" cy="12" r="8.500" fill="#5856d6"/><circle cx="12" cy="12" r="4" fill="#fff"/>'),
    jar: ico('<path d="M8 3h8v3l2.500 3v9A3 3 0 0 1 15.500 21h-7a3 3 0 0 1-3-3V9L8 6Z" fill="#c98b4a" stroke="#8a5a28" stroke-width="1.200"/><path d="M5.500 12.500h13" stroke="#8a5a28"/>'),
    stone: ico('<path d="M4 19 6 9l6-4 6 3 3 11Z" fill="#9a958c" stroke="#5f594f" stroke-width="1.200"/><path d="m12 5 1 7-5 7M13 12l6 1" fill="none" stroke="#5f594f" stroke-width=".9"/>'),
    pulse: ico('<g fill="#b5762e" stroke="#7a4b16" stroke-width=".9"><ellipse cx="8" cy="9" rx="4" ry="3"/><ellipse cx="16" cy="11" rx="4" ry="3"/><ellipse cx="10" cy="16" rx="4" ry="3"/></g>'),
    lime: ico('<path d="M4 19q8-16 16 0Z" fill="#fff" stroke="#8e8e93" stroke-width="1.300"/>'),
    hing: ico('<path d="M5 17 8 8l7-2 5 6-3 6Z" fill="#d9a25a" stroke="#8a5a28" stroke-width="1.200"/>'),
    neythal: flower(INDIGO), kuvalai: flower(BLUE), ambal: flower('#f7a8c4'), lotus: flower(PINK),
  };
  const icon = (name) => `<span class="ic" aria-hidden="true">${ICON[name] || esc(name)}</span>`;

  // ---- shared pictures ------------------------------------------------------------------------------
  /** n dots in rows of `cols`; a half at the end is drawn as half a dot */
  function dots(n, cols, o = {}) {
    const s = 10, whole = Math.floor(n), total = Math.ceil(n), rows = Math.ceil(total / cols), px = o.px || 9, c = o.color || BLUE;
    const row = (r) => range(Math.min(cols, total - r * cols)).map((i) => {
      const k = r * cols + i, x = i * s + 5, y = r * s + 5;
      return k < whole ? `<circle cx="${x}" cy="${y}" r="3.9"/>` : `<path d="M${x} ${y - 3.9}a3.900 3.900 0 0 0 0 7.800Z" data-half="1"/>`;
    }).join('');
    return `<svg class="dots" data-n="${n}" viewBox="0 0 ${Math.min(cols, total) * s} ${rows * s}" style="width:${Math.min(cols, total) * px}px" fill="${c}" aria-hidden="true">${range(rows).map((r) => `<g class="a" style="${d((o.at || 0) + r * (o.step || Math.min(90, 900 / rows)))}">${row(r)}</g>`).join('')}</svg>`;
  }
  const eqn = (vals, total, unit, at) => `<p class="ha-eq fd" style="${d(at)}">${vals.map((v, i) => `<b style="color:${shade(COL[i % COL.length])}">${num(v)}</b>`).join(' + ')} = <b>${num(total)}</b>${unit ? ` ${esc(unit)}` : ''}</p>`;
  /** text-strength version of a fill colour */
  const shade = (c) => ({ [BLUE]: '#0066cc', [ORANGE]: '#9a5200', [GREEN]: '#1d7a36', [PURPLE]: '#8a35b5', [PINK]: '#c4123f', [SKY]: '#0b6f96', [BROWN]: '#75592f', [INDIGO]: '#4a48b8' }[c] || '#1d1d1f');

  const KIND = {
    /** numbers written with the old signs, one tile per sign; `to` is the later digits-only form */
    signs: ({ nums }) => {
      let k = 0;
      const say = { '௰': 'பத்து', '௱': 'நூறு', '௲': 'ஆயிரம்' };
      return `<ul class="ha-signs">${nums.map(([n, to]) => `<li data-v="${n}"><b class="n">${num(n)}</b><span class="tl">${[...T.toTraditional(n)].map((g) => `<span class="t wr${say[g] ? ' s' : ''}" style="${d(200 + 260 * k++)}"><b>${g}</b><small>${say[g] || T.fromTamilDigits(g)}</small></span>`).join('')}</span>${to ? `<span class="to a" style="${d(200 + 260 * k++)}">→ <b>${to}</b></span>` : ''}</li>`).join('')}</ul>`;
    },
    /** old form → new form, for a list of numbers */
    pairs: ({ head, rows }) => `<table class="ha-pairs"><thead><tr><th></th><th>${esc(head[0])}</th><th></th><th>${esc(head[1])}</th></tr></thead><tbody>${rows.map(([n, a, b], i) => `<tr><td>${n}</td><td><b class="wr" style="${d(200 + i * 420)}">${a}</b></td><td class="ar fd" style="${d(400 + i * 420)}">→</td><td><b class="p new" style="${d(480 + i * 420)}">${b}</b></td></tr>`).join('')}</tbody></table>`,
    /** a ladder of units: k of the lower make one of the next */
    chain: ({ from, steps, total }) => {
      let u = from, at = 100;
      const rows = steps.map(([k, unit], i) => {
        const cols = k <= 12 ? Math.ceil(k) : k <= 30 ? 10 : k === 144 ? 12 : k <= 100 ? 20 : 30;
        const h = `<li><span class="l">${dots(k, cols, { color: COL[i % COL.length], at, px: cols > 20 ? 6 : cols > 12 ? 7 : 10 })}<small>${num(k)} ${esc(u)}</small></span><span class="q fd" style="${d(at + 450)}">=</span><b class="u p" style="${d(at + 520)};background:${shade(COL[(i + 1) % COL.length])}">${k === 1 ? '' : '1 '}${esc(unit)}</b></li>`;
        u = unit; at += 620;
        return h;
      }).join('');
      return `<ol class="ha-chain">${rows}</ol>${total ? `<p class="ha-eq fd" style="${d(at + 100)}"><b>${esc(total)}</b></p>` : ''}`;
    },
    /** bars made of equal pieces, all on one scale: rows [label, [[count, colour, name]…], text] */
    segs: ({ rows }) => {
      const max = Math.max(...rows.map((r) => sum(r[1].map((p) => p[0]))));
      return `<ul class="ha-segs">${rows.map(([label, parts, text], r) => {
        const n = sum(parts.map((p) => p[0])); let k = 0;
        return `<li><span class="lb">${esc(label)}</span><span class="br" data-n="${n}" style="width:${(n / max * 100).toFixed(2)}%">${parts.map(([c, col]) => range(c).map(() => `<i class="fd" style="background:${col};${d(r * 450 + 40 * k++)}"></i>`).join('')).join('')}</span><span class="tx a" style="${d(r * 450 + 40 * n)}">${parts.filter((p) => p[2]).map(([, col, nm]) => `<span class="ky"><i style="background:${col}"></i>${esc(nm)}</span>`).join('')}${text ? `<b>${esc(text)}</b>` : ''}</span></li>`;
      }).join('')}</ul>`;
    },
    /** plain bars from zero: rows [label, value, text] */
    bars: ({ rows }) => {
      const max = Math.max(...rows.map((r) => r[1]));
      return `<ul class="ha-bars">${rows.map(([label, v, text, col], i) => `<li><span class="lb">${esc(label)}</span><span class="trk"><i class="gx" data-v="${v}" style="width:${(v / max * 100).toFixed(2)}%;background:${col || BLUE};${d(i * 350)}"></i></span><b class="fd" style="${d(i * 350 + 500)}">${esc(text)}</b></li>`).join('')}</ul>`;
    },
    /** a whole cut into its parts, to scale; `of` is the full length when the parts do not fill it */
    split: ({ rows }) => {
      let at = 0;
      return rows.map(({ total, unit, parts, of, head, names, noeq }) => {
        const h = `${head ? `<p class="hd">${esc(head)}</p>` : ''}<div class="ha-split" data-total="${total}">${parts.map((v, i) => `<i class="gx" data-v="${v}" style="width:${(v / (of || total) * 100).toFixed(3)}%;background:${COL[i % COL.length]};${d(at + i * 300)}"></i>`).join('')}</div>
        ${names ? `<p class="ha-keys">${names.map((nm, i) => `<span class="ky fd" style="${d(at + i * 300 + 200)}"><i style="background:${COL[i % COL.length]}"></i>${esc(nm)}</span>`).join('')}</p>` : ''}${noeq ? '' : eqn(parts, total, unit, at + parts.length * 300 + 200)}`;
        at += parts.length * 300 + 500;
        return h;
      }).join('');
    },
    /** a rectangle multiplied part by part */
    area: ({ a, b, wa, wb, unit, total }) => {
      const cells = b.flatMap((y, j) => a.map((x, i) => [x * y, x, y, i, j])), W = wa || a, H = wb || b;
      const hs = H.map((h) => Math.max(46, Math.round(h / sum(H) * 170)));
      return `<div class="ha-area" style="grid-template-columns:auto ${W.map((w) => `minmax(0, ${w}fr)`).join(' ')};grid-template-rows:auto ${hs.map((h) => `${h}px`).join(' ')}"><span></span>${a.map((x, i) => `<b class="sd fd" style="${d(i * 150)}">${num(x)}</b>`).join('')}${b.map((y, j) => `<b class="sd fd" style="${d(300 + j * 150)}">${num(y)}</b>${a.map((x, i) => { const k = j * a.length + i; return `<span class="cl p" data-v="${x * y}" style="background:${COL[k % COL.length]}22;border-color:${COL[k % COL.length]};${d(700 + k * 420)}"><small>${num(x)} × ${num(y)}</small><b>${num(x * y)}</b></span>`; }).join('')}`).join('')}</div>${eqn(cells.map((c) => c[0]), total, unit, 800 + cells.length * 420)}`;
    },
    /** labelled tiles: rows [label, [[count, tile, icon]…], text] */
    tiles: ({ rows, head }) => {
      let k = 0;
      return `${head ? `<p class="hd">${head}</p>` : ''}<ul class="ha-tiles">${rows.map(([label, groups, text]) => `<li><span class="lb">${esc(label)}</span><span class="ts">${groups.map(([n, tile, ic]) => `<span class="tg" data-n="${n}">${range(n).map(() => `<span class="ti ${ic ? 'ic' : 'tx'} dr" style="${d(60 * k++)}">${ic ? ICON[ic] : esc(tile)}</span>`).join('')}</span>`).join('')}</span><b class="fd" style="${d(60 * k + 200)}">${esc(text)}</b></li>`).join('')}</ul>`;
    },
    /** n small units packed into boxes of `per`, with what is left over */
    pack: ({ n, per, small, big }) => {
      const full = Math.floor(n / per), left = n % per, cols = per > 20 ? 12 : per > 8 ? 4 : 4;
      const box = (c, i, cls) => `<span class="bx ${cls} p" data-n="${c}" style="${d(i * 220)}">${dots(c, cols, { px: 7, color: cls === 'on' ? GREEN : ORANGE, at: i * 220 + 100, step: 40 })}</span>`;
      return `<div class="ha-pack" data-n="${n}"><p class="hd">${num(n)} ${esc(small)}</p><div class="bs">${range(full).map((i) => box(per, i, 'on')).join('')}${left ? box(left, full, 'rest') : ''}</div><p class="ha-eq fd" style="${d((full + 1) * 220 + 300)}">= <b style="color:${shade(GREEN)}">${num(full)} ${esc(big)}</b>${left ? ` <b style="color:${shade(ORANGE)}">${num(left)} ${esc(small)}</b>` : ''}</p></div>`;
    },
    /** boxes joined by arrows or signs: [big, small, sign before it] */
    flow: ({ steps }) => `<ol class="ha-flow">${steps.map(([b, s, op], i) => `${i ? `<li class="op fd" aria-hidden="true" style="${d(i * 450 - 120)}">${esc(op || '→')}</li>` : ''}<li class="bx p" style="${d(i * 450)};--c:${COL[i % COL.length]}"><b>${esc(b)}</b>${s ? `<small>${esc(s)}</small>` : ''}</li>`).join('')}</ol>`,
    /** two words slide together into one */
    joins: ({ rows }) => `<ul class="ha-joins">${rows.map(([a, b, c, s], i) => `<li><span class="lt" style="${d(i * 650)}">${esc(a)}</span><span class="rt" style="${d(i * 650)}">${esc(b)}</span><b class="p" style="${d(i * 650 + 600)}">${esc(c)}${s ? ` <small>${esc(s)}</small>` : ''}</b></li>`).join('')}</ul>`,
    /** small cards: [icon, name, note] */
    items: ({ list, no }) => { const [m, cls] = colWidth(list.map((x) => x[1]), list.map((x) => x[2] || '')); return `<ul class="ha-items${no ? ' no' : ''}${cls}" style="--m:${m}px">${list.map(([ic, nm, s], i) => `<li class="p" style="${d(i * 170)}">${icon(ic)}<b>${esc(nm)}</b>${s ? `<small>${esc(s)}</small>` : ''}</li>`).join('')}</ul>`; },
    /** names in rising order, each step higher than the last: [name, value] */
    names: ({ list, step = 1 }) => `<ol class="ha-names">${list.map(([nm, v, ic], i) => `<li class="a" style="${d(i * 240)};--h:${(i + 1) * step}">${ic ? icon(ic) : ''}<b>${esc(nm)}</b>${v ? `<small>${esc(v)}</small>` : ''}</li>`).join('')}</ol>`,
    /** number words with that many dots over each */
    words: ({ list }) => `<ol class="ha-words">${list.map((w, i) => `<li>${dots(i + 1, 3, { px: 9, at: i * 320, color: COL[i % COL.length], step: 60 })}<b class="wr" style="${d(i * 320 + 120)}">${esc(w)}</b></li>`).join('')}</ol>`,
    /** a riddle read through the numeral signs */
    riddle: ({ parts, rest, to, mean }) => `<div class="ha-riddle">${parts.map(([w, s, look], i) => `<span class="pt"><span class="w a" style="${d(i * 500)}">${esc(w)}</span><span class="dn fd" style="${d(i * 500 + 350)}">↓</span><b class="p" style="${d(i * 500 + 500)}">${s}</b><small class="fd" style="${d(i * 500 + 700)}">‘${esc(look)}’</small></span>`).join('<i class="pl">+</i>')}<i class="pl">+</i><span class="pt"><span class="w a" style="${d(parts.length * 500)}">${esc(rest)}</span></span><p class="ans p" style="${d(parts.length * 500 + 700)}"><b>${esc(to)}</b>${mean ? ` <small>${esc(mean)}</small>` : ''}</p></div>`,
    /** the same string read as letters and as numbers: [letters, before, number, after] */
    reads: ({ rows }) => `<ul class="ha-reads">${rows.map(([a, pre, n, post], i) => `<li><span class="a" style="${d(i * 600)}">${esc(a)}</span><span class="ar fd" style="${d(i * 600 + 350)}">→</span><span class="a" style="${d(i * 600 + 450)}">${esc(pre)}<b class="p" style="${d(i * 600 + 700)}">${n}</b>${esc(post)}</span></li>`).join('')}</ul>`,
    /** the palm-leaf dash, with the sign it stands for rising over it */
    dash: ({ rows }) => `<ul class="ha-dash">${rows.map(([tok, ops], r) => `<li>${tok.map((t, i) => `<b class="a" style="${d(r * 1200 + i * 160)}">${esc(t)}</b>${i < ops.length ? `<span class="ds"><i class="p" style="${d(r * 1200 + 900 + i * 160)}">${esc(ops[i])}</i><em class="gx" style="${d(r * 1200 + i * 160 + 90)}"></em></span>` : ''}`).join('')}</li>`).join('')}</ul>`,
    /** marks on a scale (years or values); lanes are chosen so labels never collide and no leader runs through a label */
    line: ({ marks, lo, hi, plain }) => {
      const W = 255; // the narrowest phone width this has to fit
      const base = marks.slice().sort((a, b) => a[0] - b[0]).map(([v, label, col], i) => {
        const x = (v - lo) / (hi - lo) * 100, txt = plain ? String(v) : num(v);
        return { x, txt, label, i, col: col || COL[i % COL.length], at: x / 100 * W, w: Math.max(px(txt, 9), px(label, 10)) + 16 };
      });
      // the last k labels hang to the left of their mark, the others to the right
      const layout = (k) => {
        const pts = base.map((p) => { const flip = p.i >= base.length - k; return { ...p, flip, s: flip ? p.at - p.w : p.at, e: flip ? p.at : p.at + p.w }; });
        const done = [], hit = (q, lane, p) => p.at > q.s + 2 && p.at < q.e - 2 && p.lane > lane;
        const crossed = (p, lane) => done.filter((q) => hit(p, lane, q) || hit(q, q.lane, { ...p, lane })).length;
        for (const p of [...pts.filter((q) => !q.flip).reverse(), ...pts.filter((q) => q.flip)]) {
          const free = range(base.length).filter((L) => done.every((q) => q.lane !== L || p.e < q.s || p.s > q.e));
          p.lane = free.reduce((a, b) => (crossed(p, b) < crossed(p, a) ? b : a));
          p.cross = crossed(p, p.lane);
          done.push(p);
        }
        return { pts, lanes: 1 + Math.max(...pts.map((p) => p.lane)), cost: sum(pts.map((p) => p.cross * 10 + (p.s < -8 || p.e > W + 8 ? 100 : 0) + p.lane * 0.1)) };
      };
      const { pts, lanes } = range(base.length + 1).map(layout).reduce((a, b) => (b.cost < a.cost ? b : a));
      return `<div class="ha-line" style="--lanes:${lanes}"><span class="ax gx"></span>${pts.map((p) => `<span class="mk p" data-x="${p.x.toFixed(3)}" style="left:${p.x.toFixed(2)}%;background:${p.col};${d(400 + p.i * 260)}"></span><span class="st gy" style="left:${p.x.toFixed(2)}%;--l:${p.lane};${d(450 + p.i * 260)}"></span><span class="lb fd${p.flip ? ' fl' : ''}" style="${p.flip ? `right:${(100 - p.x).toFixed(2)}%` : `left:${p.x.toFixed(2)}%`};--l:${p.lane};${d(560 + p.i * 260)}"><b>${p.txt}</b>${p.label ? `<small>${esc(p.label)}</small>` : ''}</span>`).join('')}</div>`;
    },
    /** stretches of time on one scale: rows [from, to, label] */
    spans: ({ rows, lo, hi, ticks }) => `<div class="ha-spans">${rows.map(([a, b, label, text], i) => `<p class="lb"><b>${esc(label)}</b> <small>${esc(text)}</small></p><span class="trk"><i class="gx" data-a="${a}" data-b="${b}" style="left:${((a - lo) / (hi - lo) * 100).toFixed(2)}%;width:${((b - a) / (hi - lo) * 100).toFixed(2)}%;background:${COL[i % COL.length]};${d(i * 600)}"></i></span>`).join('')}<p class="tk">${ticks.map((t) => `<small style="left:${((t - lo) / (hi - lo) * 100).toFixed(2)}%">${t}</small>`).join('')}</p></div>`,
    /** three or so groups with their members */
    groups: ({ list }) => `<ul class="ha-groups">${list.map(([nm, col, its], i) => `<li style="--c:${col}"><b class="a" style="${d(i * 700)}">${esc(nm)}</b>${its.map((t, j) => `<span class="p" style="${d(i * 700 + 200 + j * 90)}">${esc(t)}</span>`).join('')}</li>`).join('')}</ul>`,
    scene: ({ s }) => SCENE[s](),
  };

  // ---- drawn scenes: 320 units wide, so that 12 units of text is about 12 px on a phone -----------------
  const tx = (x, y, s, o = {}) => `<text x="${x}" y="${y}" font-size="${o.z || 13}" text-anchor="${o.a || 'middle'}" fill="${o.c || '#1d1d1f'}" ${o.b ? 'font-weight="700"' : ''} class="${o.k || ''}" style="${o.st || ''}">${s}</text>`;
  const line = (x1, y1, x2, y2, o = {}) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" pathLength="1" class="${o.k ?? 'ln'}" stroke="${o.c || '#1d1d1f'}" stroke-width="${o.w || 2}" stroke-linecap="round" style="${o.st || ''}"/>`;
  const STONE = '#b9b2a6', STONE_D = '#8c8579', LEAF = '#e9cf95', LEAF_D = '#a8843f', INK = '#4a2f10';
  const leafBar = (x, y, w, h, extra = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${h / 2.6}" fill="${LEAF}" stroke="${LEAF_D}"/>${extra}`;
  // a 5×5 square of 1–25 with every row, column and diagonal the same
  const MAGIC = [[17, 24, 1, 8, 15], [23, 5, 7, 14, 16], [4, 6, 13, 20, 22], [10, 12, 19, 21, 3], [11, 18, 25, 2, 9]];
  /** 320 equal cells as one pattern-free path set: the shaded ones are drawn over a ruled square */
  const cells320 = (x0, y0, w, shaded) => {
    const c = w / 20, h = c * 16;
    const rule = range(21).map((i) => `M${(x0 + i * c).toFixed(2)} ${y0}v${h.toFixed(2)}`).join('') + range(17).map((j) => `M${x0} ${(y0 + j * c).toFixed(2)}h${w}`).join('');
    return `<rect x="${x0}" y="${y0}" width="${w}" height="${h}" fill="#fff"/><path d="${rule}" stroke="#d2d2d7" stroke-width=".6"/>${shaded.map(([k, col, dl]) => `<rect class="p cell" data-cell="1" x="${(x0 + (k % 20) * c).toFixed(2)}" y="${(y0 + Math.floor(k / 20) * c).toFixed(2)}" width="${c}" height="${c}" fill="${col}" style="${d(dl)}"/>`).join('')}`;
  };
  const SCENE = {
    // lines scratched on a wall, one a day
    tally: () => svg(320, 130, `<rect x="4" y="6" width="312" height="104" rx="8" fill="#e8d3b4"/>${range(4).map((r) => `<path d="M4 ${27 + r * 21}h312" stroke="#d3b88f" stroke-width="1"/>`).join('')}${range(26).map((i) => `<path d="M${(i * 53 + (Math.floor(i / 6) % 2) * 26) % 318 + 2} ${6 + Math.floor(i / 6) * 21}v21" stroke="#d3b88f"/>`).join('')}
      ${range(12).map((i) => line(86 + i * 17, 34 + (i % 3), 84 + i * 17 + (i % 2) * 2, 82 - (i % 2) * 3, { w: 3.2, c: '#7a3b1d', st: d(300 + i * 380) })).join('')}${tx(296, 66, '…', { z: 22, b: 1, c: '#7a3b1d', k: 'fd', st: d(4900) })}<text x="44" y="92" font-size="50" text-anchor="middle">👩</text><text x="62" y="78" font-size="13" class="tear">💧</text><path d="M0 112h320" stroke="#b98a55" stroke-width="4"/>`, 'sc', 'சுவரில் நாளுக்கு ஒரு கோடு'),
    // a bowl with a hole, floating in a vessel of water, fills and sinks
    bowl: (id = `hbowl${++uid}`) => svg(320, 170, `<defs><clipPath id="${id}"><path d="M112 74h96c0 34-20 52-48 52s-48-18-48-52Z"/></clipPath></defs>
      <path d="M48 46c0 78 34 112 112 112s112-34 112-112Z" fill="#c6763a"/><path d="M58 64c3 60 36 86 102 86s99-26 102-86Z" fill="#8fd0ff"/>
      <g class="sink"><path d="M112 74h96c0 34-20 52-48 52s-48-18-48-52Z" fill="#f2c08c"/><g clip-path="url(#${id})"><rect class="rise" x="108" y="78" width="104" height="52" fill="#3a9bea"/></g><path d="M112 74h96c0 34-20 52-48 52s-48-18-48-52Z" fill="none" stroke="#8f4c18" stroke-width="3"/><circle cx="160" cy="126" r="3.4" fill="#1d1d1f"/></g>
      <path d="M58 64h204" stroke="#3a9bea" stroke-width="2" opacity=".55"/><path d="M44 46h232" stroke="#8f4c18" stroke-width="6" stroke-linecap="round"/>
      ${range(3).map((i) => `<path class="jet" d="M160 148v-14" stroke="#fff" stroke-width="2.4" stroke-linecap="round" style="${d(500 + i * 900)}"/>`).join('')}<g class="p" style="${d(4300)}"><rect x="103" y="8" width="114" height="27" rx="13.500" fill="#1d7a36"/>${tx(160, 27, '1 நாழிகை', { z: 15, b: 1, c: '#fff' })}</g>`, 'sc', 'நாழிகை வட்டில் நீர் நிறைந்து அமிழ்கிறது'),
    // two poles: the shadows swing in as the sun climbs, and fall straight at noon; then the cord is stretched
    poles: () => svg(320, 190, `<rect x="0" y="104" width="320" height="86" fill="#efe1c4"/><path d="M0 104h320" stroke="#cdb583"/>
      <path d="M36 96A126 80 0 0 1 160 22" fill="none" stroke="#f5b82e" stroke-dasharray="2 6" stroke-width="2"/><g class="sun"><circle cx="160" cy="24" r="15" fill="#ffb000"/>${range(8).map((i) => `<path d="M160 4v-5" stroke="#ffb000" stroke-width="3" stroke-linecap="round" transform="rotate(${i * 45} 160 24)"/>`).join('')}</g>
      ${[100, 220].map((x) => `<g class="shade" style="transform-origin:${x}px 122px"><path d="M${x} 122v38" stroke="#6b5a3a" stroke-opacity=".55" stroke-width="7" stroke-linecap="round"/></g><path d="M${x} 122V62" stroke="#7a4b22" stroke-width="6" stroke-linecap="round"/>`).join('')}
      ${line(100, 170, 220, 170, { c: '#d33f2c', w: 3, st: d(3600) })}${tx(160, 184, 'கயிறு', { z: 12, c: '#a32417', k: 'fd', st: d(4200) })}<g class="p" style="${d(3000)}"><rect x="112" y="76" width="96" height="24" rx="12" fill="#1d1d1f"/>${tx(160, 93, 'நண்பகல்', { c: '#fff', b: 1 })}</g>`, 'sc', 'இரு கோல்களின் நிழல் நண்பகலில் சாயாமல் நேராக விழுகிறது'),
    // the stage of Silappadikaram in rods: 7 wide, 8 long, 1 high, 4 up to the beam
    stage: () => {
      const u = 15, cx = 153, cy = 96, P = (x, y, z) => [(cx + (x - y) * u * 0.866).toFixed(1), (cy + (x + y) * u * 0.5 - z * u).toFixed(1)];
      const poly = (pts, a) => `<polygon points="${pts.map((p) => P(...p).join(',')).join(' ')}" ${a}/>`;
      const post = (x, y, i) => { const [a, b] = P(x, y, 1), [c, e] = P(x, y, 5); return line(a, b, c, e, { w: 5, c: '#a05a1c', st: d(1900 + i * 150) }); };
      const mid = (a, b) => { const p = P(...a), q = P(...b); return [(+p[0] + +q[0]) / 2, (+p[1] + +q[1]) / 2]; };
      const [wx, wy] = mid([0, 8, 0], [7, 8, 0]), [lx, ly] = mid([7, 0, 0], [7, 8, 0]), [hx, hy] = P(7, 0, 0.3), [bx, by] = P(0, 8, 3);
      return svg(320, 218, `${poly([[0, 8, 0], [7, 8, 0], [7, 8, 1], [0, 8, 1]], 'fill="#a8743c" class="fd"')}${poly([[7, 0, 0], [7, 8, 0], [7, 8, 1], [7, 0, 1]], 'fill="#8a5a28" class="fd"')}
        ${range(8).map((y) => range(7).map((x) => poly([[x, y, 1], [x + 1, y, 1], [x + 1, y + 1, 1], [x, y + 1, 1]], `data-cell="1" class="fd" fill="${(x + y) % 2 ? '#f0cf98' : '#e6bd7c'}" stroke="#b98a4c" stroke-width=".6" style="${d(250 + (x + y) * 110)}"`)).join('')).join('')}
        ${post(0, 0, 0)}${post(7, 0, 1)}${post(0, 8, 2)}${post(7, 8, 3)}${poly([[0, 0, 5], [7, 0, 5], [7, 8, 5], [0, 8, 5]], `fill="none" stroke="#a05a1c" stroke-width="5" stroke-linejoin="round" class="fd" style="${d(2600)}"`)}
        ${[[wx - 34, wy + 15, '7 கோல்', BLUE, 2900], [lx + 36, ly + 15, '8 கோல்', GREEN, 3100], [+hx + 30, +hy + 2, '1 கோல்', PINK, 3300], [+bx - 25, +by + 4, '4 கோல்', PURPLE, 3500]].map(([x, y, s, c, t]) => tx(x.toFixed(1), y.toFixed(1), s, { b: 1, c: shade(c), k: 'fd', st: d(t) })).join('')}`, 'sc', 'ஏழு கோல் அகலம், எட்டுக் கோல் நீளம், ஒரு கோல் உயரம்');
    },
    // less than a மா, cut and fed, against a hundred fields walked over
    elephant: () => `<div class="ha-two"><div><p class="hd">அறுத்துக் கவளமாகக் கொடுத்தால்</p>${svg(150, 60, `<g transform="translate(0 -43)"><rect x="6" y="66" width="34" height="30" rx="3" fill="#9bd06a" stroke="#4c8a1c"/>${range(6).map((i) => `<text x="${14 + (i % 3) * 9}" y="${80 + Math.floor(i / 3) * 12}" font-size="10" text-anchor="middle">🌾</text>`).join('')}${range(4).map((i) => `<text class="feed" x="46" y="72" font-size="17" style="${d(400 + i * 700)}">🌾</text>`).join('')}<text x="112" y="92" font-size="50" text-anchor="middle">🐘</text></g>`, 'sc')}<p class="ha-eq fd" style="${d(3200)}">ஒரு மாவுக்கும் குறைந்த நிலம் → <b>பல நாள்</b></p></div>
      <div><p class="hd">யானை தானே புகுந்தால்</p>${svg(150, 104, `${range(100).map((i) => `<rect x="${5 + (i % 10) * 14}" y="${4 + Math.floor(i / 10) * 9.700}" width="13" height="8.700" rx="1.500" fill="#9bd06a" data-field="1" class="${(i * 7) % 10 < 7 ? 'mud' : ''}" style="${d(500 + (i % 10) * 260)}"/>`).join('')}<g class="march"><text x="0" y="74" font-size="46" text-anchor="middle">🐘</text></g>`, 'sc')}<p class="ha-eq fd" style="${d(3200)}"><b>நூறு வயல்</b> → காலால் கெடுவதே மிகுதி</p></div></div>`,
    // goods pile up on the quay and are stamped with the tiger
    goods: () => svg(320, 150, `<rect x="0" y="118" width="120" height="32" fill="#8fd0ff"/><rect x="120" y="112" width="200" height="38" fill="#d9c3a0"/><text x="52" y="122" font-size="60" text-anchor="middle" class="ship">⛵</text>
      ${[6, 5, 4, 3, 2].flatMap((n, r) => range(n).map((i) => [134 + r * 14 + i * 29, 110 - r * 21, r * 6 + i])).map(([x, y, k]) => `<g class="dr" style="${d(400 + k * 130)}"><rect x="${x}" y="${y - 19}" width="27" height="19" rx="2.500" fill="${['#d9a066', '#c98b4a', '#e0b27a'][k % 3]}" stroke="#8a5a28"/></g><text class="p" x="${x + 13.500}" y="${y - 4.500}" font-size="13" text-anchor="middle" style="${d(4200 + k * 60)}">🐅</text>`).join('')}`, 'sc', 'துறைமுகத்தில் குவிந்த பண்டங்களுக்குப் புலி முத்திரை'),
    // verse text run on from edge to edge of the leaf
    runon: () => `<div class="ha-leaf"><span class="hole"></span><p class="wr" style="${d(200)}">நாழிகையேழரைநாற்சாமந்தானாலாம்பொழுதாகுங்காணாய்பொழுதிரண்டாய்த்தோழிதினமாகிமுப்பதுதிங்களாய்ச்சேர்ந்ததினவானதீராறாண்டே</p></div><p class="ar fd" style="${d(1700)}">↓ இன்று பிரித்து அச்சிடும் விதம்</p><div class="ha-verse">${['நாழிகை யேழரை நாற்சாமந் தானாலாம்', 'பொழுதாகுங் காணாய் பொழுதிரண்டாய்த் தோழி', 'தினமாகி முப்பது திங்களாய்ச் சேர்ந்த', 'தினவான தீரா றாண்டே.'].map((l, i) => `<span class="wr" style="${d(2000 + i * 350)}">${l}</span>`).join('')}</div>`,
    // day leaves threaded on a cord, then rolled up
    roll: () => svg(320, 150, `<path d="M112 6v138" stroke="#d33f2c" stroke-width="2.600"/>${range(8).map((i) => `<g class="dr" style="${d(300 + i * 330)}">${leafBar(12, 12 + i * 16, 200, 11, `<path d="M24 ${17.500 + i * 16}h76M124 ${17.500 + i * 16}h76" stroke="${INK}" stroke-width="1.800" stroke-dasharray="5 3 8 3 3 4"/><circle cx="112" cy="${17.500 + i * 16}" r="2.600" fill="#d33f2c"/>`)}</g>`).join('')}
      <g class="p" style="${d(3300)}"><circle cx="270" cy="72" r="38" fill="${LEAF}" stroke="${LEAF_D}" stroke-width="2"/><path d="M270 72c3-5 10-1 8 6s-16 8-20-2 6-22 19-19 20 18 13 30-26 18-38 6-13-33 4-43 40-3 46 14" fill="none" stroke="${LEAF_D}" stroke-width="2.400"/><path d="M234 60c24 8 48 8 72 0" fill="none" stroke="#d33f2c" stroke-width="3"/></g>${tx(270, 134, 'சுருணை', { z: 14, b: 1, k: 'fd', st: d(3700) })}${tx(224, 78, '→', { z: 18, k: 'fd', st: d(3100) })}`, 'sc', 'ஓலைகள் கயிற்றில் கோக்கப்பட்டுச் சுருட்டப்படுகின்றன'),
    // a firefly in front of the sun
    firefly: () => svg(320, 130, `<rect width="320" height="130" rx="12" fill="#16264a"/><g class="rays" style="transform-origin:88px 66px">${range(12).map((i) => `<path d="M88 20V8" stroke="#ffc933" stroke-width="5" stroke-linecap="round" transform="rotate(${i * 30} 88 66)"/>`).join('')}</g><circle cx="88" cy="66" r="36" fill="#ffc933"/>${tx(88, 71, 'சூரியன்', { b: 1, c: '#5a3a00' })}
      <g class="fly"><circle class="glow" cx="236" cy="58" r="13" fill="#d8ff6a"/><ellipse cx="236" cy="58" rx="3.400" ry="5.600" fill="#26320a"/></g>${tx(236, 96, 'மின்மினி', { b: 1, c: '#e9ffb0' })}`, 'sc', 'சூரியன் முன் மின்மினி'),
    // frogs and schoolchildren, chanting in time
    frogs: () => `<div class="ha-two eq"><div><p class="em">${range(4).map((i) => `<span class="bob" style="${d(i * 160)}">🐸</span>`).join('')}</p><p class="ha-eq">குளத்துத் தவளைகள்</p></div><b class="as p" style="${d(700)}">போல</b><div><p class="em">${range(4).map((i) => `<span class="bob" style="${d(i * 160)}">🧒</span>`).join('')}</p><p class="ha-eq">பாடம் ஓதும் பிள்ளைகள்</p></div></div>`,
    // digits laid out in shells, with a separate counter for zero
    shells: () => `<ul class="ha-shells">${[248, 3031].map((n, r) => `<li data-v="${n}"><span class="cs">${[...String(n)].map((c, i) => `<span class="co" data-digit="${c}">${(Number(c) ? range(Number(c)).map((k) => `<span class="dr" style="${d(r * 1500 + i * 420 + k * 90)}">${ICON.shell}</span>`).join('') : `<span class="p" style="${d(r * 1500 + i * 420)}">${ICON.zero}</span>`)}</span>`).join('')}</span><b class="fd" style="${d(r * 1500 + 1500)}">${num(n)} நாள்</b></li>`).join('')}</ul><p class="ha-keys"><span class="ky ks">${ICON.shell} ஓடு</span><span class="ky ks">${ICON.zero} பூச்சியத்துக்கு வில்லை</span></p>`,
    // needle and touchstone
    touch: () => svg(320, 120, `<path d="M60 96c-14-30 2-70 44-76s112-4 136 20 10 60-14 66-152 14-166-10Z" fill="#2c2c30"/>${[['#f5b82e', 46], ['#e6c987', 64], ['#c99a4f', 82]].map(([c, y], i) => line(96, y, 206, y - 6, { c, w: 6, st: d(500 + i * 800) })).join('')}<g class="needle"><path d="M206 40 252 12" stroke="#f5b82e" stroke-width="7" stroke-linecap="round"/><path d="M252 12l14-8" stroke="#8a5a28" stroke-width="10" stroke-linecap="round"/></g>${tx(284, 34, 'ஆணி', { b: 1 })}${tx(284, 100, 'உரைக்கல்', { b: 1 })}`, 'sc', 'உரைக்கல்லில் ஆணியால் கோடு'),
    // a sixteen-span rod stepping along a field
    rod: () => svg(320, 118, `<rect x="6" y="20" width="308" height="58" rx="6" fill="#b7de8c"/>${range(5).map((r) => `<path d="M6 ${31 + r * 10}h308" stroke="#8fc05c" stroke-width="1.600" stroke-dasharray="7 4"/>`).join('')}<path d="M16 88h288" stroke="#c7c7cc" stroke-width="2"/>${range(5).map((i) => `<path class="p" d="M${16 + i * 72} 80v16" stroke="#d33f2c" stroke-width="3" stroke-linecap="round" style="${d(i * 900)}"/>`).join('')}
      <g class="rodm"><rect x="16" y="82" width="72" height="9" rx="2" fill="#a05a1c"/>${range(15).map((i) => `<path d="M${16 + (i + 1) * 4.500} 82v9" stroke="#f2dcb3" stroke-width=".9" data-tick="1"/>`).join('')}</g>${tx(160, 113, 'ஒரு கோல் = 16 சாண்', { b: 1 })}`, 'sc', 'பதினாறு சாண் கோலால் நிலம் அளத்தல்'),
    // the temple's weight in one pan, a gold vessel in the other
    balance: () => svg(320, 150, `<path d="M160 30v104M124 136h72" stroke="#7a4b22" stroke-width="7" stroke-linecap="round"/><g class="beam"><path d="M62 34h196" stroke="#a05a1c" stroke-width="6" stroke-linecap="round"/>${[62, 258].map((x) => `<path d="M${x} 34l-32 56h64Z" fill="none" stroke="#8c8579" stroke-width="1.600"/><path d="M${x - 36} 90h72c-4 14-20 18-36 18s-32-4-36-18Z" fill="#c98b4a"/>`).join('')}<path d="M38 90 46 62h32l8 28Z" fill="#8c8579" stroke="#5f594f"/><path d="M234 66h48c0 16-8 24-24 24s-24-8-24-24Z" fill="#f5b82e" stroke="#b9801a" stroke-width="1.500"/></g><circle cx="160" cy="30" r="6" fill="#7a4b22"/>${tx(62, 128, 'ஆடவல்லான்', { z: 12, b: 1 })}${tx(62, 143, 'குடிஞைக்கல்', { z: 12 })}${tx(258, 128, 'பொன்', { z: 12, b: 1 })}`, 'sc', 'ஆடவல்லான் என்னும் கல்லால் பொன்னை நிறுத்தல்'),
    // three short strokes cut beside three stone beds
    strokes: () => svg(320, 132, `<path d="M6 126C6 40 70 6 160 6s154 34 154 120Z" fill="${STONE}"/><path d="M46 126c0-52 40-84 114-84s114 32 114 84Z" fill="#6f685e"/>${range(3).map((i) => `<rect class="a" x="${66 + i * 66}" y="104" width="56" height="16" rx="4" fill="#d9d2c5" style="${d(1900 + i * 350)}"/>`).join('')}${range(3).map((i) => line(140, 58 + i * 12, 180, 58 + i * 12, { c: '#fff', w: 4, st: d(300 + i * 500) })).join('')}`, 'sc', 'குகையில் மூன்று கிடைக்கோடுகளும் மூன்று கற்படுக்கைகளும்'),
    // every row, column and diagonal comes to the same total
    magic: () => `<div class="ha-magic">${MAGIC.map((r, i) => `${r.map((v, j) => `<span class="c p" data-v="${v}" style="${d(v * 70)}">${v}</span>`).join('')}<b class="s fd" style="${d(2100 + i * 260)}">= ${sum(r)}</b>`).join('')}${range(5).map((j) => `<b class="s fd" style="${d(3500 + j * 260)}">${sum(MAGIC.map((r) => r[j]))}</b>`).join('')}<span></span></div>`,
    // 1 to 10 as steps; a second copy turned over fills a 10 by 11 rectangle
    steps: () => svg(320, 170, `${range(10).map((i) => range(11).map((j) => { const on = j <= i; return `<rect class="${on ? 'dr' : 'fd'}" data-${on ? 'a' : 'b'}="1" x="${28 + i * 15}" y="${148 - j * 14}" width="13.500" height="12.500" rx="2.500" fill="${on ? BLUE : '#ffd7a3'}" style="${d(on ? i * 130 + j * 30 : 1900 + (10 - i) * 90)}"/>`; }).join('')).join('')}
      ${tx(28, 170, '1', { z: 11, a: 'start' })}${tx(176, 170, '10', { z: 11, a: 'end' })}${tx(16, 88, '11', { z: 13, b: 1, k: 'fd', st: d(2900) })}${tx(250, 62, '10-இல் பாதி 5', { k: 'fd', st: d(3000) })}${tx(250, 86, '10 + 1 = 11', { k: 'fd', st: d(3400) })}${tx(250, 116, '11 × 5 = 55', { z: 18, b: 1, c: '#0066cc', k: 'fd', st: d(3800) })}`, 'sc', 'ஒன்று முதல் பத்து வரை கூட்டுத்தொகை 55'),
    // the products of the ones table, with the running total
    table1: () => { const v = [...range(9).flatMap((i) => [i + 1, (i + 1) * 10]), 100]; return `<ol class="ha-cols">${v.map((x, i) => `<li><i class="gy" data-v="${x}" style="height:${x}%;background:${i % 2 || x === 100 ? ORANGE : BLUE};${d(i * 130)}"></i><small>${x}</small></li>`).join('')}</ol><p class="ha-eq">அலகுநிலை: <b class="big" data-count="${sum(v)}">${sum(v)}</b></p>`; },
    // numbers rising and falling, a step further each time
    wave: () => `<ol class="ha-wave">${range(6).map((r) => { const k = r + 2, row = [...range(k).map((i) => i + 1), ...range(k - 1).map((i) => k - 1 - i)]; return `<li data-row="${row.join('-')}">${row.map((v, i) => `<span class="p" style="background:${shade(COL[(v - 1) % 7])};${d(r * 650 + i * 70)}">${v}</span>`).join('')}</li>`; }).join('')}</ol>`,
    // the moon's place moves on by the same arc, again and again
    moon: () => { const st = 13 + 10 / 60 + 35 / 3600, at = (k, r) => [(160 + r * Math.sin(k * st * Math.PI / 180)).toFixed(1), (92 - r * Math.cos(k * st * Math.PI / 180)).toFixed(1)]; return svg(320, 184, `<circle cx="160" cy="92" r="70" fill="none" stroke="#d2d2d7" stroke-width="1.600"/><text x="160" y="101" font-size="26" text-anchor="middle">🌍</text><path d="M160 92V22M160 92 ${at(1, 70).join(' ')}" stroke="#5856d6" stroke-width="1.400"/>${range(28).map((k) => { const [x, y] = at(k, 70); return `<circle class="p" data-deg="${(k * st).toFixed(4)}" cx="${x}" cy="${y}" r="${k < 3 ? 7 : 5}" fill="${k ? '#8e8ea8' : '#ffc933'}" style="${d(k * 160)}"/>`; }).join('')}${[1, 2].map((k) => { const [x, y] = at(k, 88); return tx(x, y, `×${k}`, { z: 12, b: 1 }); }).join('')}`, 'sc', '13 பாகை 10 கலை 35 விகலை என்ற அளவில் திரும்பத் திரும்ப நகர்தல்') + `<p class="ha-eq">13 பாகை 10 கலை 35 விகலை × 1, × 2 … × 248</p>`; },
    // number and letter, the two eyes
    eyes: () => svg(320, 104, [[92, 'எண்', BLUE], [228, 'எழுத்து', GREEN]].map(([x, s, c]) => `<g class="eye" style="transform-origin:${x}px 54px"><path d="M${x - 62} 54q62-62 124 0q-62 62-124 0Z" fill="#fff" stroke="#1d1d1f" stroke-width="3"/><circle cx="${x}" cy="54" r="29" fill="${shade(c)}"/><circle cx="${x + 12}" cy="38" r="4" fill="#fff"/>${tx(x, 59, s, { b: 1, c: '#fff', z: s.length > 4 ? 13 : 17 })}</g>`).join(''), 'sc', 'எண்ணும் எழுத்தும் இரு கண்கள்'),
    // stone, copper and leaf, each being written on
    media: () => `<ul class="ha-media">${[['கல்வெட்டு', `<rect x="6" y="6" width="88" height="62" rx="5" fill="${STONE}" stroke="${STONE_D}" stroke-width="2"/>`, '#3c382f', 46], ['செப்பேடு', '<rect x="4" y="14" width="92" height="46" rx="4" fill="#c97a3c" stroke="#8f4c18" stroke-width="2"/><circle cx="14" cy="37" r="4" fill="#fff" stroke="#8f4c18" stroke-width="2"/>', '#3d1c04', 45], ['ஓலை', `${leafBar(2, 24, 96, 26)}<circle cx="13" cy="37" r="2.400" fill="#fff"/>`, INK, 44]].map(([nm, body, c, y], i) => `<li>${svg(100, 74, body + [...'௧௨௩௰௱'].map((g, k) => tx(27 + k * 14, y, g, { z: 16, b: 1, c, k: 'wr sy', st: d(i * 1100 + 200 + k * 180) })).join(''))}<b>${nm}</b></li>`).join('')}</ul>`,
    // seven titles; the leaves are gone, the names are left
    lost: (L = ['ஏரம்பம்', 'கிளராலயம்', 'அதிசாகரம்', 'கலம்பகம்', 'திரிபுவன திலகம்', 'கணித ரத்தினம்', 'சிறுகணக்கு']) => `<ul class="ha-lost">${L.map((n, i) => `<li style="${d(600 + i * 350)}"><b>${n}</b></li>`).join('')}</ul>`,
    // a முந்திரி, and a காணி on top of it, out of 320 cells
    speck: () => svg(320, 132, `${cells320(10, 4, 150, [[0, ORANGE, 300], ...[1, 2, 3, 4].map((k) => [k, BLUE, 900 + k * 150])])}${tx(178, 34, 'முந்திரி 1/320', { a: 'start', b: 1, c: shade(ORANGE), k: 'fd', st: d(500) })}${tx(178, 58, '+ காணி 1/80', { a: 'start', b: 1, c: shade(BLUE), k: 'fd', st: d(1600) })}<text class="p" x="206" y="108" font-size="34" text-anchor="middle" style="${d(2300)}">👑</text>${tx(228, 104, '“இந்திரன்!”', { a: 'start', z: 12, k: 'fd', st: d(2600) })}`, 'sc', 'முந்நூற்றிருபது பங்கில் முந்திரியும் காணியும்'),
    // each கீழ் takes one cell of 320 and cuts it into 320 again
    below: () => `<ol class="ha-below">${['1', '1/320', '(1/320)²', '(1/320)³', '(1/320)⁴'].map((s, i) => `<li class="p" style="${d(i * 850)}">${svg(100, 80, cells320(0, 0, 100, i < 4 ? [[169, PINK, i * 850 + 450]] : []))}<b>${s}</b><small>${['முழு அலகு', 'முதல் கீழ்', 'இரண்டாம் கீழ்', 'மூன்றாம் கீழ்', 'நான்காம் கீழ்'][i]}</small></li>`).join('')}</ol>`,
    // a hair cut into a hundred, one of those into a thousand
    hair: () => svg(320, 150, `${tx(160, 14, 'ஒரு மயிர் → 100 கூறு', { b: 1 })}<rect x="10" y="22" width="300" height="20" fill="#e9dcc3"/>${range(99).map((i) => `<path d="M${10 + (i + 1) * 3} 22v20" stroke="#fff" stroke-width=".7" data-cut="1"/>`).join('')}<rect class="p" x="160" y="20" width="3" height="24" fill="${PINK}" style="${d(700)}"/><path class="fd" d="M160 46 10 84M163 46 310 84" stroke="${PINK}" stroke-dasharray="3 3" style="${d(1100)}"/><rect class="gx" x="10" y="86" width="300" height="20" fill="${PINK}" opacity=".35" style="${d(1200)}"/>${range(60).map((i) => `<path class="fd" d="M${10 + (i + 1) * 2.500} 86v20" stroke="#fff" stroke-width=".8" style="${d(1700)}"/>`).join('')}${tx(236, 101, '… 1,000 கூறு', { b: 1, c: '#7a0c2b', k: 'fd', st: d(1900) })}<rect class="p" x="10" y="84" width="2.500" height="24" fill="#7a0c2b" style="${d(2500)}"/>${tx(160, 138, '1/100 × 1/1,000 = 1/1,00,000', { z: 15, b: 1, k: 'fd', st: d(2900) })}`, 'sc', 'மயிரில் நூறாயிரத்தில் ஒரு கூறு'),
    // ¾ of the width by ½ of the height
    threeEighths: () => svg(320, 120, `<rect x="20" y="8" width="136" height="100" fill="#fff" stroke="#8e8e93" stroke-width="1.600"/><rect class="gx" x="20" y="8" width="102" height="100" fill="${BLUE}" opacity=".28" style="${d(200)}"/><rect class="gy up" x="20" y="58" width="136" height="50" fill="${ORANGE}" opacity=".3" style="${d(1000)}"/>${range(8).map((i) => { const on = i >= 4 && i < 7; return `<rect ${on ? 'data-on="1" class="p"' : 'data-off="1"'} x="${20 + (i % 4) * 34}" y="${8 + Math.floor(i / 4) * 50}" width="34" height="50" fill="${on ? GREEN : 'none'}" stroke="#8e8e93" stroke-width="1" style="${d(1800 + i * 120)}"/>`; }).join('')}${tx(71, 22, '¾', { b: 1, z: 15, c: '#0066cc' })}${tx(168, 88, '½', { b: 1, z: 15, c: '#9a5200', a: 'start' })}${tx(250, 50, '¾ × ½', { z: 17 })}${tx(250, 80, '= ⅜ = ¼ + ⅛', { z: 17, b: 1, c: '#1d7a36', k: 'fd', st: d(2900) })}`, 'sc', 'முக்காலில் அரை'),
    // three pits filled back with the earth dug out of them: heaped, level, short
    pits: () => svg(320, 134, [['தலை நிலம்', 'மண் மிஞ்சும்', 1, GREEN], ['இடை நிலம்', 'சரியாக நிரம்பும்', 0, ORANGE], ['கடை நிலம்', 'மண் போதாது', -1, BROWN]].map(([nm, say, k, col], i) => {
      const cx = 56 + i * 104, t = i * 700;
      return `<path d="M${cx - 48} 58H${cx - 26}V98H${cx + 26}V58H${cx + 48}" fill="none" stroke="#8c6b3f" stroke-width="2.4" stroke-linejoin="round"/><rect class="gy" data-pit="${k}" x="${cx - 24.8}" y="${k < 0 ? 72 : 59.2}" width="49.6" height="${k < 0 ? 24.8 : 37.6}" fill="#c9a36b" style="${d(t + 200)}"/>${k > 0 ? `<path class="p" d="M${cx - 30} 58Q${cx} 28 ${cx + 30} 58Z" fill="#c9a36b" stroke="#8c6b3f" stroke-width="1.2" style="${d(t + 750)}"/>` : ''}${k < 0 ? `<path class="fd" d="M${cx - 21} 65h42" stroke="${PINK}" stroke-width="1.6" stroke-dasharray="3 3" style="${d(t + 800)}"/>` : ''}${tx(cx, 116, nm, { b: 1, z: 12.5, c: shade(col) })}${tx(cx, 131, say, { z: 11, c: '#515154', k: 'fd', st: d(t + 900) })}`;
    }).join(''), 'sc', 'தோண்டிய மண்ணையே மீண்டும் இட்டால்: தலை நிலத்தில் மிஞ்சும், இடை நிலத்தில் நிரம்பும், கடை நிலத்தில் போதாது'),
    // take some away; what is left has its own name
    takeaway: () => `<div class="ha-take"><span>${range(5).map((i) => `<i class="dr" style="background:${BLUE};${d(i * 80)}"></i>`).join('')}<small>எஞ்சியது</small></span><span>${range(3).map((i) => `<i class="off" style="${d(900 + i * 260)}"></i>`).join('')}<small>நீக்க · தள்ள · களைய</small></span></div>`,
    // numbers said in words until signs appear
    sixth: () => `<div class="ha-two eq"><div><p class="hd">அதுவரை சொற்களால்</p><p class="wd">${['இரண்டு', 'பத்து', 'நூறு'].map((w, i) => `<span class="a" style="${d(i * 300)}">${w}</span>`).join('')}</p></div><b class="as p" style="${d(1100)}">6-ஆம் நூ.</b><div><p class="hd">பின் குறிகளாலும்</p><p class="wd sy">${['௨', '௰', '௱'].map((w, i) => `<span class="wr" style="${d(1500 + i * 350)}">${w}</span>`).join('')}</p></div></div>`,
  };

  // ---- which picture goes with which evidence ---------------------------------------------------------
  const A = (kind, o, cap) => ({ kind, ...o, cap });
  const ART = {
    // literature
    'tolkappiyam-measure-weight-time-names': A('items', { list: [['jar', 'அளவுப் பெயர்'], ['⚖️', 'நிறைப் பெயர்'], ['🔢', 'எண்ணுப் பெயர்'], ['⏳', 'கால அளவு']] }, 'எழுத்ததிகாரம் சொல்லும் நான்கு வகைப் பெயர்கள்'),
    'paripadal-names-of-huge-numbers': A('names', { step: 0, list: [['நெய்தல்', '', 'neythal'], ['குவளை', '', 'kuvalai'], ['ஆம்பல்', '', 'ambal'], ['சங்கம்', '', '🐚'], ['கமலம்', '', 'lotus'], ['வெள்ளம்', '', '🌊']] }, 'பூவும் சங்கும் வெள்ளமும் இங்கே எண்ணின் பெயர்கள்'),
    'paripadal-large-numbers': A('names', { step: 0, list: [['நெய்தல்', '', 'neythal'], ['குவளை', '', 'kuvalai'], ['ஆம்பல்', '', 'ambal'], ['சங்கம்', '', '🐚'], ['கமலம்', '', 'lotus'], ['வெள்ளம்', '', '🌊']] }, 'பாடலில் வரும் வரிசையில்'),
    'tolkappiyam-large-numbers': A('names', { step: 0, list: [['தாமரை', '', 'lotus'], ['வெள்ளம்', '', '🌊'], ['ஆம்பல்', '', 'ambal']] }, 'ஐ, அம், பல் என்று முடியும் பேரெண் பெயர்கள்'),
    'nooraayiram-gifts-in-old-poetry': A('tiles', { x: [1, 9, 16, 100000], rows: [['காக்கைப் பாடினியார்', [[1, '', 'coin']], 'நூறாயிரம்'], ['அரிசில் கிழார்', [[9, '', 'coin']], 'ஒன்பது நூறாயிரம்'], ['உருத்திரங் கண்ணனார்', [[16, '', 'coin']], 'பதினாறு நூறாயிரம்']] }, 'ஒரு காசு = நூறாயிரம் (1,00,000)'),
    'tolkappiyam-number-names': A('names', { x: [1, 10, 100, 1000, 10000, 100000], list: [['முந்திரிகை', '1/320'], ['காணி', '1/80'], ['கால்', '1/4'], ['அரை', '1/2'], ['ஒன்று', '1'], ['பத்து', '10'], ['நூறு', '100'], ['ஆயிரம்', '1,000'], ['பத்தாயிரம்', '10,000'], ['நூறாயிரம்', '1,00,000'], ['வெள்ளம்', 'பேரெண்']] }, 'மிகச் சிறியது முதல் மிகப் பெரியது வரை'),
    'akananuru-289-wall-tally': A('scene', { s: 'tally' }, 'நாளுக்கு ஒரு கோடு — கோடுகளின் எண்ணிக்கை படத்துக்காக மட்டும்'),
    'avvaiyar-ettekaal-latchaname': A('riddle', { parts: [['எட்டு', '௮', 'அ'], ['கால்', 'வ', 'வ']], rest: 'லட்சணம்', to: 'அவலட்சணம்' }, 'எண் குறிகளை எழுத்தாகப் படித்தால்'),
    'thiruvarutpa-irandekaal-kai': A('riddle', { parts: [['இரண்டு', '௨', 'உ'], ['கால்', 'வ', 'வ']], rest: 'கை', to: 'உவகை', mean: 'முகம்' }, 'எண் குறிகளை எழுத்தாகப் படித்தால்'),
    'kural-en-ezhuthu-eyes': A('scene', { s: 'eyes' }, 'எண்ணும் எழுத்தும் கண்ணென இரண்டு'),
    'tirukkural-392-en-ezhuthu': A('scene', { s: 'eyes' }, 'எண் என்பது கணிதம் — பரிமேலழகர்'),
    'avvaiyar-ennum-ezhuthum': A('scene', { s: 'eyes' }, 'கண்ணுக்கு ஒப்பான இரண்டு'),
    'pingalandai-definition-of-kanitham': A('items', { list: [['＋', 'சங்கலிதம்', 'கூட்டல்'], ['−', 'விபகலிதம்', 'கழித்தல்'], ['×', 'குணனம்', 'பெருக்கல்'], ['÷', 'பாகாரம்', 'வகுத்தல்'], ['▦', 'வர்க்கம்', ''], ['√', 'வர்க்கமூலம்', ''], ['∛', 'கனமூலம்', '']] }, 'கணிதம் என்பதன் கீழ் வரும் கணக்கு வகைகள்'),
    'pingala-nigandu-atta-kanitam-number-names': A('names', { x: [1, 10, 100, 1000, 10000, 100000, 1000000, 10000000, 100000000], list: [['ஏகம்', '1'], ['தசம்', '10'], ['சதம்', '100'], ['சகசிரம்', '1,000'], ['அயுதம்', '10,000'], ['நியுதம்', '1,00,000'], ['பிரயுதம்', '10,00,000'], ['கோடி', '1,00,00,000'], ['அற்புதம்', '10,00,00,000']] }, 'ஒவ்வொரு பெயரும் முந்தையதன் பத்து மடங்கு'),
    'kamban-frogs-like-schoolchildren': A('scene', { s: 'frogs' }, 'ஒரே நேரத்தில் எழும் பேரொலி'),
    'tirikadukam-village-without-teacher': A('items', { no: true, list: [['🏘️', 'ஊர்', 'கணக்காயர் இல்லை'], ['🏛️', 'அவை', 'மூத்தோர் இல்லை'], ['🍚', 'அயலார்', 'பகுத்துண்ணும் பண்பில்லை']] }, 'நன்மை தராத மூன்று'),
    'kanakkar-timekeepers-and-astrologers': A('items', { list: [['⏳', 'நாழிகைக் கணக்கர்', 'நேரத்தை எண்ணுவோர்'], ['🌌', 'அமயக் கணக்கர்', 'சோதிடர்'], ['👑', 'மந்திரக் கணக்கர்', 'அரசனின் ஆலோசகர்'], ['📿', 'சமயக் கணக்கர்', 'சமயவாதிகள்']] }, 'ஆராய்ந்து சொல்பவர் எல்லாரும் ‘கணக்கர்’'),
    'tolkappiyam-measure-weight-names': A('items', { list: [['க', 'கலம்'], ['ச', 'சாடி'], ['த', 'தூதை'], ['ப', 'பானை'], ['ந', 'நாழி'], ['ம', 'மண்டை'], ['வ', 'வட்டி'], ['அ', 'அகல்'], ['உ', 'உழக்கு']] }, 'ஒன்பது முதலெழுத்துகளும் உரை தரும் அளவுப் பெயர்களும்'),
    'paripadal-number-words': A('words', { list: ['ஒன்று', 'இரண்டு', 'மூன்று', 'நான்கு', 'ஐந்து', 'ஆறு', 'ஏழு', 'எட்டு', 'தொண்டு'] }, '‘தொண்டு’ = ஒன்பது'),
    'parimelazhagar-erambam': A('groups', { list: [['எண் = கணிதம்', BLUE, ['கருவி', 'செய்கை']], ['காண்க', ORANGE, ['ஏரம்பம் முதலிய நூல்கள்']]] }, 'பரிமேலழகர் தரும் பகுப்பு'),
    'naladiyar-346-muntiri-kani': A('scene', { s: 'speck' }, 'முழுச் சதுரம் = ஒன்று; அதில் 320 கட்டங்கள்'),
    'silappadikaram-stage-measuring-rod': [A('segs', { x: [24], rows: [['அளவுகோல்', [[24, BROWN]], '24 விரல்']] }, ''), A('scene', { s: 'stage', x: [7, 8, 1, 4] }, 'அந்தக் கோலால் அளந்த அரங்கு')],
    'silappadikaram-1008-kalanju': A('tiles', { x: [1], rows: [['நூறு பத்து அடுக்கி', [[10, '100']], '100 × 10'], ['எட்டுக் கடை நிறுத்த', [[8, '1']], '+ 8']] }, 'ஆக 1008 கழஞ்சு பொன்'),
    'purananuru-184-ma-land-measure': A('scene', { s: 'elephant' }, 'ஒரே யானை, இரு வழிகள்'),
    'pattinappalai-customs-goods-beyond-measure': A('scene', { s: 'goods' }, 'குவியும் பண்டங்களும் புலி முத்திரையும்'),
    'mullaippattu-kannal-water-clock': A('scene', { s: 'bowl', x: [1] }, 'அடியிலுள்ள துளை வழியே நீர் ஏற ஏற வட்டில் அமிழும்'),
    'nedunalvadai-two-poles-noon-cord': A('scene', { s: 'poles' }, 'நிழல் சாயாமல் நேராக விழுவதே நண்பகல்; பிறகு கயிறு இடுவர்'),
    'porunar-puram-veli-ayiram-yield': A('flow', { x: [1, 1000], steps: [['1 வேலி', 'நிலம்'], ['1,000 கலம்', 'செந்நெல்', '→']] }, '“வேலி ஆயிரம்” — உரையாசிரியர் விளக்கப்படி'),
    'tolkappiyam-arai-compound-measures': A('joins', { x: [1.25, 1.5, 10.5], rows: [['ஒன்று', 'கால்', 'ஒன்றேகால்', '1¼'], ['ஒன்று', 'அரை', 'ஒன்றரை', '1½'], ['பத்து', 'அரை', 'பத்தரை', '10½'], ['நாழி', 'உரி', 'நாடுரி', '1½ நாழி']] }, '‘கால்’ சேரும்போது ‘ஏ’ வரும்; ‘அரை’ சேரும்போது வராது'),
    'commentators-seven-kinds-of-measuring': A('items', { list: [['⚖️', 'நிறுத்தளத்தல்', 'எடை'], ['🥛', 'பெய்தளத்தல்', 'ஊற்றி'], ['👁️', 'சார்த்தியளத்தல்', 'ஒப்பிட்டு'], ['📏', 'நீட்டியளத்தல்', 'நீளம்'], ['🥁', 'தெறித்தளத்தல்', 'ஒலி'], ['🌾', 'தேங்கமுகந்தளத்தல்', 'முகந்து'], ['🔢', 'எண்ணியளத்தல்', 'எண்ணி']] }, 'அளக்கும் ஏழு வழிகள்'),
    'adiyarkkunallar-anu-to-viral-table': A('chain', { from: 'அணு', steps: [[8, 'தேர்த்துகள்'], [8, 'இம்மி'], [8, 'எள்'], [8, 'நெல்'], [8, 'பெருவிரல்'], [24, 'கோல்']], total: '1 பெருவிரல் = 8 × 8 × 8 × 8 × 8 = 32,768 அணு', check: [5, 32768], x: [1, 8, 24] }, 'ஒவ்வொரு படியிலும் எட்டு மடங்கு'),
    'ezhukurrirukkai-number-pattern-hymns': A('scene', { s: 'wave', x: [1, 2, 3, 4, 5, 6, 7] }, 'ஏறி இறங்கும் எண்கள், ஏழு வரை'),
    'tirumantiram-2011-hair-fraction': A('scene', { s: 'hair' }, 'ஆயிரம் கோடுகளும் வரைய இடமில்லை; முதற்பகுதி மட்டும்'),
    'silappadikaram-aaraing-kadam': A('tiles', { rows: range(6).map((i) => [i ? '' : 'ஆறு × ஐந்து', [[5, '', 'coin']], i === 5 ? '= 30 காதம்' : '']) }, '“ஆறைங் காதம்” = 6 × 5'),
    // inscriptions and numeral forms
    'inscriptions-numeral-symbols-6th-century': A('scene', { s: 'sixth' }, 'நூல் சொல்லும் மாற்றம்'),
    'number-letter-lookalikes-in-manuscripts': A('reads', { rows: [['இனிய மாத்தில்', 'இனி ', '10', ' மாத்தில்'], ['அளமானால்', '', '8', ' கலமானால்'], ['எவராகன்', '', '7', ' வராகன்'], ['ஒண்ணுரு வாச்சுது', 'ஒன்று ', '5', ' ஆச்சுது']] }, 'எழுத்தாகப் படித்தால் ஒன்று, எண்ணாகப் படித்தால் வேறொன்று'),
    'measure-signs-resemble-letters': A('items', { list: [['று', 'ஆழாக்கு'], ['உ', 'நாழி'], ['த', '4 மரக்கால்'], ['ள', 'கலம்']] }, 'எழுத்தைப் போலத் தோன்றும் அளவைக் குறிகள்'),
    'zero-not-needed-in-tamil-notation': A('pairs', { head: ['தனிக் குறி', '0 சேர்த்து'], rows: [[10, '௰', '௧0'], [100, '௱', '௧00']] }, 'பத்துக்கும் நூறுக்கும் தனிக் குறி இருந்ததால் 0 தேவைப்படவில்லை'),
    'no-zero-in-inscriptions-or-copperplates': A('pairs', { head: ['பழைய முறை', 'கழகப் பதிப்பு'], rows: [[10, '௰', '௧0'], [100, '௱', '௧00'], [20, '௨௰', '௨0'], [200, '௨௱', '௨00']] }, 'கல்வெட்டு, செப்பேடுகளில் 0 இல்லை'),
    'kanita-tipikai-1825-zero': A('pairs', { head: ['பழையன', 'புதியன'], rows: [[10, '௰', '௧0'], [100, '௱', '௧00'], [1000, '௲', '௧000'], [1825, '௲௮௱௨௰௫', '௧௮௨௫']] }, 'நூலின் “பழையன – புதியன” அட்டவணை; 1825-இன் பழைய வடிவம் ஒப்பீட்டுக்காக'),
    'no-place-value-in-tamil-numerals': A('signs', { x: [], nums: [[2225]] }, 'நான்கு இலக்கங்களுக்குப் பதில் ஏழு குறிகள்'),
    'old-and-new-ways-of-writing-numbers': A('signs', { nums: [[11, '௧௧'], [241, '௨௪௧'], [2441]] }, 'பழைய முறை → பிற்காலச் சுவடிகளின் புதிய முறை'),
    'tamil-numeral-signs-no-zero': A('signs', { x: [], nums: [[3782]] }, 'எத்தனை என்பது இடப்புறம், அதன் மதிப்பு வலப்புறம்'),
    'fractions-names-signs-and-additive-writing': A('split', { rows: [{ total: 0.9, of: 1, noeq: true, head: '9/10', parts: [0.75, 0.15], names: ['முக்கால் 3/4', 'மூன்றுமா 3/20'] }, { total: 0.875, of: 1, noeq: true, head: '7/8', parts: [0.75, 0.125], names: ['முக்கால் 3/4', 'அரைக்கால் 1/8'] }] }, 'அடுத்தடுத்து எழுதினால் கூட்டிப் படிக்க வேண்டும்'),
    'numerals-in-inscriptions-copperplates-palmleaf': A('scene', { s: 'media' }, 'மூன்றிலும் அதே எண் குறிகள்'),
    'tamil-brahmi-numerals': A('scene', { s: 'strokes' }, 'தொண்டூர்: மூன்று கோடுகள், மூன்று கற்படுக்கைகள்'),
    'chola-land-fractions': A('scene', { s: 'below' }, 'ஒவ்வொரு “கீழ்”-உம் ஒரு கட்டத்தை மீண்டும் 320 ஆக்குகிறது'),
    'rajaraja-land-survey': [A('scene', { s: 'rod', x: [1, 16] }, ''), A('line', { plain: true, lo: 990, hi: 1120, marks: [[1001, 'இராசராசன்'], [1086, 'குலோத்துங்கன்'], [1110, 'குலோத்துங்கன்']] }, 'உலகளந்த கோலும் நில அளவை நடந்த ஆண்டுகளும்')],
    'adavallan-marakkal': A('flow', { steps: [['12,530 கலம்', ''], ['2 தூணி', '', '+'], ['1 குறுணி', '', '+'], ['1 நாழி', '', '+']] }, 'பாலையூரின் வரி — கலத்திலிருந்து நாழி வரை'),
    'adavallan-kudinaikkal': A('scene', { s: 'balance' }, 'ஒரு பக்கம் கோயிலின் எடைக்கல், மறுபக்கம் பொன்'),
    'chola-measuring-rods': [A('segs', { x: [12, 14, 16, 20], rows: [['', [[12, SKY]], '12 சாண்'], ['', [[14, SKY]], '14 சாண்'], ['', [[16, BLUE]], '16 சாண்'], ['', [[20, SKY]], '20 சாண்']] }, ''), A('bars', { rows: [100, 128, 200, 256, 512].map((v) => ['', v, `${v} குழி`, GREEN]) }, 'கோல்களின் நீளமும், ஒரு மா நிலத்துக்குக் கணக்கிடப்பட்ட குழிகளும்')],
    'gold-weights-kalanju-manjadi-kunri': A('chain', { from: 'குன்றி', steps: [[2, 'மஞ்சாடி'], [20, 'கழஞ்சு']], total: '1 கழஞ்சு = 20 × 2 = 40 குன்றி', check: [2, 40], x: [40] }, 'பொன்னின் எடை அலகுகள்'),
    'early-fraction-notation-inscriptions': A('line', { plain: true, lo: 750, hi: 1000, marks: [[770, '‘மா’ நில அளவாக'], [904, 'குறிகள்: மா, காணி'], [914, 'கால் முதல் முந்திரிகை'], [976, 'கூட்டல், “கீழ்”']] }, 'சொல்லிலிருந்து குறிக்கு — தரவுத்தொகுப்பு தரும் காலங்கள் (சிலவற்றில் கருத்து வேறுபாடு உண்டு)'),
    'leiden-plates-anaimangalam': A('flow', { steps: [['97 வேலி', 'ஆனைமங்கலம் நிலம்'], ['8,943 கலம்', 'ஆண்டு நெல் (சற்று மேல்)']] }, 'ஓர் ஊரின் நிலமும் வருவாயும்'),
    'ambasamudram-varaguna-interest-budget': [A('flow', { steps: [['290 காசு', 'முதல்'], ['580 கலம்', 'ஆண்டு வட்டி', '× 2 →']], x: [2] }, ''), A('items', { list: [['🍚', 'அரிசி'], ['pulse', 'பருப்பு'], ['🧈', 'நெய்'], ['🥛', 'தயிர்'], ['🍌', 'வாழைப்பழம்'], ['🍬', 'சர்க்கரை'], ['🥬', 'காய்கறி'], ['hing', 'பெருங்காயம்'], ['🍃', 'வெற்றிலை'], ['🌰', 'பாக்கு'], ['lime', 'சுண்ணாம்பு']] }, 'ஒவ்வொன்றின் செலவையும் கூட்டினால் மீண்டும் சரியாக 580 கலம்')],
    'uttama-chola-plates-interest-per-kalanju': A('split', { rows: [{ head: 'கடன் — நான்கு சேரியார்', total: 200, unit: 'கழஞ்சு', parts: [73.5, 73.5, 35, 18] }, { head: 'வட்டி 30 கழஞ்சு — திருவிழாச் செலவு', total: 30, unit: 'கழஞ்சு', parts: [7, 2, 5, 10, 1, 5] }] }, 'இரு கணக்குகளும் நேர் ஆகின்றன'),
    'tirumukkudal-rajakesari-arumolidevan-conversion': A('split', { rows: [{ total: 3243, unit: 'கலம்', parts: [2359, 884], names: ['ராஜகேசரி அளவால்', 'மாற்றும்போது கூடியது'] }] }, 'கலத்துக்குக் கீழான தூணி, நாழி, செவிடு இங்கு விடப்பட்டுள்ளன'),
    'tiruvalangadu-plates-fixed-tax-tax-register': A('flow', { steps: [['3,288 கலம்', 'நெல்'], ['7 குறுணி', '', '+'], ['5 நாழி', '', '+']] }, 'பழையனூரின் ஆண்டு வரி, கடைசி நாழி வரை'),
    'uttaramerur-parantaka-land-fraction-accounts-rules': A('tiles', { head: '<span class="pot" aria-hidden="true">🏺</span> 30 குடும்புகள், 30 பேர்', rows: [['தோட்ட வாரியம்', [[12, '', 'ticket']], '12 பேர்'], ['ஏரி வாரியம்', [[6, '', 'ticket']], '6 பேர்'], ['ஆண்டு வாரியம்', [[12, '', 'ticket']], 'மற்றவர்']], check: 30 }, 'குடவோலை: பானையிலிருந்து எடுக்கும் ஓலைகள்'),
    'uttaramerur-numeral-signs-kuli-sum': [A('split', { rows: [{ head: 'ஆறு நிலத் துண்டுகள்', total: 2495, unit: 'குழி', parts: [810, 120, 760, 240, 453, 112] }] }, ''), A('signs', { x: [], nums: [[2495]] }, 'கல்லில் வெட்டிய மொத்தம்')],
    'ukkal-kampavarman-paddy-interest': A('bars', { rows: [['முதல்', 400, '400 காடி', GREY], ['வட்டி', 100, '100 காடி (25%)', GREEN], ['முதல்', 1000, '1,000 காடி', GREY], ['வட்டி', 500, '500 காடி (50%)', ORANGE]] }, '10-ஆம் ஆண்டும் 15-ஆம் ஆண்டும், ஒரே ஊரில்'),
    'beschi-1728-numbers-fractions-measures': A('chain', { from: 'சுவடு', steps: [[5, 'ஆழாக்கு'], [8, 'நாழி'], [8, 'குறுணி'], [12, 'கலம்']], x: [1] }, 'பெஸ்கி தரும் நெல் அளவை'),
    'unicode-tamil-supplement-fraction-measure-signs': [A('line', { plain: true, lo: 2011, hi: 2020, marks: [[2012, 'முன்மொழிவு'], [2017, 'இறுதி முன்மொழிவு'], [2019, 'யூனிகோடு 12.0']], x: [12] }, ''), A('tiles', { rows: [['புதிய குறிகள்', [[51, '', 'ticket']], '51']] }, 'சுவடியிலிருந்து கணினிக்கு')],
    // old practice
    'tamil-math-books-arranged-by-use': A('items', { list: [['🌱', 'நிலம்'], ['coin', 'பொன்'], ['🌾', 'நெல்'], ['🍚', 'அரிசி'], ['stone', 'கல்'], ['jar', 'கால்'], ['💧', 'நீர்']] }, 'செய்முறைப்படி அல்ல, பொருளின்படி'),
    'kanakkathikaram-pi-value': A('line', { lo: 2.98, hi: 3.22, marks: [[3, 'பௌதாயனர்'], [3.0885, 'சுல்வ கணிதம்'], [3.1416, 'ஆரியபட்டர்'], [3.16049, 'மானவ சுல்வ சூத்திரம்'], [3.2, 'கணக்கதிகாரம்', PINK]] }, 'ஒரே அளவுகோலில் π மதிப்புகள் (3 முதல் 3.2 வரை மட்டும்)'),
    'year-of-360-days': A('chain', { from: 'நாழிகை', steps: [[7.5, 'சாமம்'], [4, 'பொழுது'], [2, 'நாள்'], [30, 'மாதம்'], [12, 'ஆண்டு']], total: '1 ஆண்டு = 12 × 30 = 360 நாள்', x: [1] }, 'பாடல் சொல்லும் படிகள்'),
    'puzzle-verse-seven-years-2520-days': A('tiles', { rows: [['ஏழு ஆண்டு', [[7, '360']], '= 2,520 நாள்']] }, '7 × 360 = 2520'),
    'nooraayiram-replaced-by-latcham': A('joins', { rows: [['நூறு', 'ஆயிரம்', 'நூறாயிரம்', '→ பின்னர் ‘இலட்சம்’'], ['நூறு', 'நூறாயிரம்', 'நூறு நூறாயிரம்', '= கோடி']] }, 'பழைய தமிழ்ப் பெயர்கள்'),
    'palm-leaf-verses-written-as-chain': A('scene', { s: 'runon' }, 'ஆண்டுக் கணக்குப் பாடல் எடுத்துக்காட்டாக'),
    'dash-as-multiplication-and-equals': A('dash', { x: [], rows: [[['10', '10', '100'], ['×', '=']], [['1', '2', '3', '4', '5'], ['+', '+', '+', '+']]] }, 'ஒரே கோடு, இடத்துக்கு இடம் வேறு பொருள்'),
    'series-sum-rule-verses': A('scene', { s: 'steps', x: [1] }, 'நீலம்: 1 முதல் 10 வரை; அதே படிகள் தலைகீழாகச் சேர்ந்தால் 11 உயரச் செவ்வகம்; அதில் பாதி விடை'),
    'ensuvadi-alagunilai-pariyam': A('scene', { s: 'table1', x: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 20, 30, 40, 50, 60, 70, 80, 90] }, 'ஒன்றாம் வாய்பாட்டின் விடைகள் எல்லாம் கூடி'),
    'subtraction-words': A('scene', { s: 'takeaway' }, 'எடுப்பதற்கும் மிஞ்சுவதற்கும் பழைய சொற்கள்'),
    'multiplication-by-parts': A('area', { a: [10, 4], b: [10, 2], unit: 'குழி', total: 168, x: [4, 2, 10] }, '14 கோல் × 12 கோல் நிலம், அளவுப்படி'),
    'division-old-method': A('area', { a: [1000, 20, 4], wa: [3, 2, 2], b: [20, 5], wb: [3, 2], total: 25600, x: [] }, 'மேலே ஈவு 1024, இடப்புறம் 25 (படம் அளவுப்படி அல்ல)'),
    'square-root-sarikuzhi-maaral': A('area', { a: [30, 2], wa: [3, 1], b: [30, 2], wb: [3, 1], total: 1024 }, 'பக்கம் 30 + 2 = 32 (படம் அளவுப்படி அல்ல)'),
    'kuzhi-tables-squares': A('area', { a: [10, 1], wa: [3, 1], b: [10, 1], wb: [3, 1], total: 121 }, '11 × 11 பகுதிகளாக (படம் அளவுப்படி அல்ல)'),
    'fraction-product-worked-on-palm-leaf': A('scene', { s: 'threeEighths' }, 'முழுச் சதுரம் = ஒன்று'),
    'volume-measures-and-paddy-grain': A('chain', { from: 'நெல்', steps: [[360, 'செவிடு']], x: [1] }, 'ஒரு புள்ளி = ஒரு நெல்'),
    'length-land-weight-measures': A('segs', { x: [1, 20], rows: [['ஒரு வேலி', [[1, PINK, 'ஒரு மா'], [19, '#b7de8c']], '1/20']] }, 'வேலியில் இருபதில் ஒரு பங்கு மா'),
    'multiplication-tables-in-ensuvadi': A('flow', { steps: [['1', ''], ['10', ''], ['2', ''], ['20', ''], ['3', ''], ['30', ''], ['…', ''], ['90', ''], ['100', '']] }, 'முழு எண் வாய்பாட்டின் வரிசை'),
    'ensuvadi-school-primer': A('items', { list: [['🔢', 'எண் வாய்பாடுகள்'], ['jar', 'முகத்தல் அளவை'], ['▦', 'குழி வாய்பாடுகள்'], ['⚖️', 'எடுத்தல் அளவை'], ['📅', 'வருஷப்பிறப்பு']] }, 'எண்சுவடியின் ஐந்து பகுதிகள்'),
    'account-manuscripts-and-curunai': A('scene', { s: 'roll' }, 'நாளுக்கு ஓர் ஓலை, கயிற்றில் கோத்து, பாய்போல் சுருட்டி'),
    'kerala-archives-mathilakam-records': [A('spans', { lo: 1300, hi: 1950, ticks: [1300, 1500, 1700, 1900], x: [1300, 1500, 1700, 1900], rows: [[1304, 1936, 'மதிலகம் ஆவணங்கள்', '1304–1936'], [1742, 1873, 'நில வருவாய், நீதிமன்றம்', '1742–1873']] }, ''), A('bars', { rows: [['மதிலகம்', 3500, '3,500 சுருணை', BLUE], ['நில வருவாய்', 13000, '13,000 சுருணை', ORANGE]] }, 'குறுகிய காலம், ஆனால் கூடுதல் சுருணைகள்')],
    'lost-tamil-math-books': A('scene', { s: 'lost' }, 'பெயர் மட்டும் எஞ்சியவை'),
    'kanakkathikaram-avaiyadakkam': A('scene', { s: 'firefly' }, 'ஆசிரியர் தம்மை ஒப்பிடும் உவமை'),
    'manuscript-counts-and-editions': A('split', { rows: [{ head: 'சுமார் 65 கணக்கு நூல் சுவடிகள்', total: 43, of: 65, unit: 'கணக்கதிகாரம்', parts: [39, 2, 2], names: ['தமிழ்நாடு 39', 'பிற மாநிலங்கள் 2', 'பிரான்ஸ், டென்மார்க் 2'] }] }, 'நிறமில்லாத பகுதி: பிற பெயர் கொண்டவை'),
    'cubit-lengths-by-building-type': A('segs', { rows: [['வீடு', [[24, BLUE]], '24 விரல்'], ['கோயில்', [[25, ORANGE]], '25 விரல்'], ['அரண்மனை', [[26, PURPLE]], '26 விரல்'], ['வழி, மடம்', [[27, GREEN]], '27 விரல்']] }, 'ஒரே முழம், நான்கு நீளங்கள்'),
    'time-by-straw-and-water-bowl': [A('segs', { x: [16], rows: [['துரும்பு', [[16, '#c9a24a']], '16 கண்டம்']] }, ''), A('scene', { s: 'bowl', x: [1] }, 'பகலில் துரும்பு; இரவிலும் பகலிலும் வட்டில்')],
    'water-quality-by-weight': A('segs', { rows: [['உத்தமம்', [[12, BLUE]], '12 பலம்'], ['மத்திமம்', [[13, SKY]], '13 பலம்'], ['அதமம்', [[14, BROWN]], '14 பலம்']] }, 'ஒரு நாழி நீரின் எடை: குறைந்தால் நல்ல நீர்'),
    'alloy-proportions-bronze-brass': A('segs', { x: [8, 2, 7, 3], rows: [['வெண்கலம்', [[8, '#c8733a', '8 செம்பு'], [2, '#9aa3ad', '2 ஈயம்']], ''], ['பித்தளை', [[7, '#c8733a', '7 செம்பு'], [3, '#7fb2d9', '3 துத்தம்']], '']] }, 'பத்துப் பங்கில் எத்தனை பங்கு'),
    'magic-squares-chakkaram': A('scene', { s: 'magic', x: range(25).map((i) => i + 1) }, '1 முதல் 25 வரை கொண்ட 5×5 சக்கரம் ஒன்று: எப்படிக் கூட்டினாலும் 65'),
    'marakkal-table-carries-into-kalam': [A('pack', { n: 100, per: 12, small: 'மரக்கால்', big: 'கலம்' }, ''), A('pack', { n: 20, per: 12, small: 'மரக்கால்', big: 'கலம்' }, 'ஒரு பெட்டி = 12 மரக்கால் = ஒரு கலம்')],
    'ensuvadi-capacity-tables-and-totals': A('pack', { n: 10, per: 8, small: 'நாழி', big: 'மரக்கால்' }, '10 நாழி = 1 மரக்கால் 2 நாழி: ஒரு பெட்டி ஒரு மரக்கால்'),
    'kanakkathikaram-title-explained': A('joins', { rows: [['கணக்கு', 'அதிகாரம்', 'கணக்கதிகாரம்']] }, 'இரு சொற்கள், ஒரு நூலின் பெயர்'),
    'soil-grades-by-indicator-plants': A('groups', { list: [['உத்தமம்', GREEN, ['குவளை', 'சடை கரந்தை', 'காவேடு', 'காவேளை', 'பவளக்கொடி', 'புல்']], ['மத்திமம்', ORANGE, ['செருப்பை', 'துராய்', 'கண்டங்கத்திரி', 'வேல்', 'அறுகு', 'சாமை', 'கேழ்வரகு']], ['அதமம்', BROWN, ['பொடுதலை', 'பொரி', 'விரை', 'துடப்பம்', 'பருத்தி']]] }, 'நிலத்தின் தரத்தைக் காட்டும் செடிகள்'),
    'aanikkovai-gold-assay-section': A('scene', { s: 'touch' }, 'பொன்னின் மாற்றுப் பகுதியில் வரும் ஆணியும் உரைக்கல்லும்'),
    'recreational-puzzle-types': A('items', { list: [['➕', 'கூட்டுத்தொகை'], ['🍰', 'பின்னப்பங்கு'], ['🤲', 'பங்கிடுதல்'], ['=', 'சரிக்குச் சரி'], ['🌸', 'பூக்கள்'], ['🧺', 'சந்தை'], ['🎁', 'பிரித்துக் கொடுத்தல்'], ['🔢', 'சக்கரம்'], ['coin', 'கூட்டு விலை'], ['🧩', 'தனித்த கணக்குகள்'], ['🧮', 'தொகைக் கணக்குகள்'], ['📜', 'கணக்குப் பாடல்கள்']] }, 'பொழுதுபோக்குக் கணக்குகளின் பன்னிரண்டு வகை'),
    'inscriptions-360-day-accounting-year': A('flow', { steps: [['32 பலம்', 'ஒரு நாள்'], ['360 நாள்', 'ஓர் ஆண்டு', '×'], ['11,520 பலம்', 'சர்க்கரை', '=']] }, 'திருமுக்கூடல் கணக்கு'),
    'tranquebar-1713-malabar-arithmetic': A('spans', { lo: 2, hi: 6, ticks: [2, 3, 4, 5, 6], x: [2, 3, 4, 5, 6], rows: [[2, 4, 'ஓலையில் படியெடுத்தல்', 'இரண்டு முதல் நான்கு மணி'], [4, 6, 'கணக்கு', 'நான்கு முதல் ஆறு மணி']] }, 'பள்ளியின் பிற்பகல், 1713'),
    'tinnai-arithmetic-curriculum-sequence': A('flow', { steps: [['பொன்னிலக்கம்', 'எண்களும் பின்னங்களும்'], ['நெல்லிலக்கம்', 'நெல் அளவைகள்'], ['எண்சுவடி', 'பெருக்கல் வாய்பாடு'], ['குழிமாற்று', 'வர்க்க வாய்பாடு']] }, 'கற்கும் வரிசை'),
    'uvs-en-charithiram-tinnai-arithmetic': A('flow', { steps: [['மணல்', 'எழுதிப் பழகுதல்'], ['ஓலை', 'எழுத்தாணியால்'], ['மனக்கணக்கு', 'மனப்பாடமாக']] }, 'திண்ணைப் பள்ளியில்'),
    'warren-1825-shell-computation-lunar-eclipse': A('scene', { s: 'shells' }, 'இரு கால அளவுகள் ஓடுகளில் — அடுக்கும் விதத்தை விளக்க வரைந்த படம்'),
    'tamil-solar-year-vakya-365-15-31-15': A('flow', { steps: [['365 நாள்', ''], ['15 நாழிகை', '', '+'], ['31 விநாடி', '', '+'], ['15 தற்பரை', '', '+']] }, 'ஒரு சூரிய ஆண்டின் நீளம்'),
    'kuli-ma-veli-modern-equivalents-tanjore-1906': A('chain', { from: 'சதுர அடி', steps: [[144, 'குழி'], [100, 'மா'], [20, 'வேலி']], x: [1] }, 'கெசட்டியர் (1906) பதிவு செய்த கிராம வழக்கு'),
    'manaiyadi-sastram-viral-muzham-table': A('chain', { from: 'அணு', steps: [[8, 'புல்நுனி'], [8, 'நுண்மணல்'], [8, 'எள்'], [8, 'நெல்'], [8, 'துவரை'], [8, 'விரல்'], [6, 'கால் முழம்'], [4, 'முழம்']], total: '1 முழம் = 4 × 6 = 24 விரல்', x: [1, 4, 6, 8] }, 'அணுவிலிருந்து முழம் வரை'),
    // texts and printings
    'kanakkatikaram-early-printed-editions': A('line', { plain: true, lo: 1853, hi: 1864, marks: [[1855, 'இராட்சத'], [1856, 'நள, ஆடி'], [1857, 'நள, தை'], [1862, 'நூல் சொல்வது']] }, '1862-க்கு முன்பே மூன்று அச்சுப் படிகள்'),
    'encuvati-printed-1866-alakunilai': A('line', { plain: true, lo: 1864, hi: 1873, marks: [[1865, 'மர்டாக் பட்டியல்'], [1866, 'அக்ஷய'], [1869, 'சுக்கில'], [1872, 'ஆங்கிரச']] }, 'அச்சான எண்சுவடிகள்'),
    'ponnilakkam-nellilakkam-printed-1863': A('items', { list: [['கீ', 'சிற்றெண்கள்', '“கீழ்” வரிசை'], ['½', 'இடையெண்கள்', 'முந்திரி முந்திரியாக'], ['௲', 'பேரெண்கள்', 'கோடி வரை']] }, 'மூன்று வரிசை எண்கள்'),
    'adyar-74385-kanakkatikaram-palm-leaf': A('items', { list: [['🌿', '34 ஓலைகள்', 'பனையோலை'], ['✍️', 'பக்கத்துக்கு ஏறத்தாழ 8 வரி', 'எழுத்தாணியால்'], ['📷', '44 படங்கள்', 'இணையத்தில்']] }, 'அடையாறு நூலகம், சென்னை — எண் 74385'),
    // the 1868 printing and what is taken from it
    'kanakkatikaram-1868-vidyavilasa-printing': A('line', { plain: true, lo: 1860, hi: 1936, marks: [[1868, 'நூலகப் பட்டியல்'], [1928, 'கோப்புப் பெயர்']] }, 'பிரபவ ஆண்டு அறுபது ஆண்டுக்கு ஒருமுறை வரும்'),
    'animal-lifespans-in-one-verse': A('bars', { rows: [['யானை, மனிதர்', 100, '100'], ['ஒட்டகம்', 73, '73'], ['குதிரை', 32, '32'], ['எருமைக்கடா', 30, '30'], ['பசு, எருது', 20, '20'], ['நாய்', 15, '15'], ['ஆடு', 12, '12']] }, 'உரை தரும் வயது, ஆண்டுகளில்'),
    'army-units-pathathi-thandu-akkuroni': A('flow', { steps: [['பதாதி', 'யானை 10 · தேர் 3 · குதிரை 100 · காலாள் 1000'], ['தண்டு', '82 பதாதி', '× 82'], ['அக்குரோணி', '100 தண்டு', '× 100']] }, 'படையின் மூன்று படிகள்'),
    'land-test-by-refilling-a-pit': A('scene', { s: 'pits' }, 'தோண்டிய மண்ணாலேயே குழியை நிரப்பினால்'),
    'cudamani-ullamudaiyan-vakya-ganitam': A('scene', { s: 'moon', x: [13, 10, 35, 1, 2, 248] }, 'ஒவ்வொரு வாக்கியமும் முந்தையதோடு அதே அளவு'),
  };

  const REPLAY = '<button type="button" class="pa-replay" data-replay aria-label="மீண்டும் இயக்கு" title="மீண்டும் இயக்கு">↻</button>';
  const list = (id) => (ART[id] ? [].concat(ART[id]) : []);
  /** The picture for one evidence item, or '' when there is none. */
  // drawn icons in place of emoji (icons.js), so the pictures look the same on every device
  const Icons = typeof module !== 'undefined' && module.exports ? require('./icons.js') : (typeof self !== 'undefined' ? self : this).Icons;
  const drawn = (html) => (Icons ? Icons.swap(html) : html);
  function forItem(id) {
    const specs = list(id);
    if (!specs.length) return '';
    const cap = specs.map((s) => s.cap).filter(Boolean).join(' ');
    return drawn(`<figure class="ha anim">${specs.map((s) => `<div class="ha-in k-${s.kind}">${KIND[s.kind](s)}</div>`).join('')}<figcaption><span>${esc(cap)}</span>${REPLAY}</figcaption></figure>`);
  }

  // ---- overview: how a number was written, age by age --------------------------------------------------
  /** Every panel rests on one of the evidence items; tapping it opens that item. */
  const STORY = [
    { id: 'tamil-brahmi-numerals', tab: 'inscriptions', when: 'ஏறத்தாழ 3-ஆம் நூ.', what: 'மூன்று கோடுகள்', where: 'தொண்டூர்க் கல்வெட்டு', bg: 'stone', strokes: 3 },
    { id: 'tamil-brahmi-numerals', tab: 'inscriptions', when: 'ஏறத்தாழ 6-ஆம் நூ.', what: 'சொல்லாக', where: 'திருநாதர்குன்று', bg: 'stone', text: 'ஐம்பத்தேழு' },
    { id: 'uttaramerur-numeral-signs-kuli-sum', tab: 'inscriptions', when: '10-ஆம் நூ.', what: '2495 — குறிகளாக', where: 'உத்தரமேரூர்', bg: 'stone', text: T.toTraditional(2495) },
    { id: 'no-place-value-in-tamil-numerals', tab: 'inscriptions', when: 'சுவடிகளில்', what: '2225 — ஏழு குறிகள்', where: 'ஓலை', bg: 'palm', text: T.toTraditional(2225) },
    { id: 'kanita-tipikai-1825-zero', tab: 'editions', when: '1825', what: '1825 — இடமதிப்பில்', where: 'அச்சான கணித தீபிகை', bg: 'paper', text: T.toTamilDigits(1825) },
    { id: 'unicode-tamil-supplement-fraction-measure-signs', tab: 'inscriptions', when: '2019', what: '51 பழைய குறிகள்', where: 'யூனிகோடு 12.0', bg: 'screen', text: '௰ ௱ ௲' },
  ];
  const story = () => `<figure class="ha hs-story anim"><ol>${STORY.map((s, i) => `<li><a href="#/history/${s.tab}/${s.id}"><small class="wh a" style="${d(i * 900)}">${esc(s.when)}</small>
    <span class="slab ${s.bg} p" style="${d(i * 900 + 100)}">${s.strokes ? range(s.strokes).map((k) => `<i class="gx" style="${d(i * 900 + 400 + k * 200)}"></i>`).join('') : `<b>${letters(s.text).map((g, k) => `<span class="wr" style="${d(i * 900 + 400 + k * 90)}">${esc(g)}</span>`).join('')}</b>`}</span>
    <b class="a" style="${d(i * 900 + 500)}">${esc(s.what)}</b><small class="a" style="${d(i * 900 + 560)}">${esc(s.where)}</small></a></li>`).join('')}</ol><figcaption><span>ஒவ்வொன்றையும் தொட்டால் அதன் சான்று திறக்கும். எழுத்து வடிவங்கள் இன்றைய அச்சில் தரப்பட்டுள்ளன.</span>${REPLAY}</figcaption></figure>`;

  /** The three kinds of arithmetic manuscript, in the order the data lists them. */
  const msKind = (i) => [
    () => svg(320, 74, `${leafBar(6, 8, 308, 24, '<circle cx="104" cy="20" r="3" fill="#fff"/>')}${leafBar(6, 40, 308, 24, '<circle cx="104" cy="52" r="3" fill="#fff"/>')}${[['௧', '௰', '௨', '௨௰', '௩', '௩௰'], ['௪', '௪௰', '௫', '௫௰', '௬', '௬௰']].map((r, j) => r.map((g, k) => tx([32, 72, 140, 186, 236, 284][k], 25 + j * 32, g, { z: 15, b: 1, c: INK, k: 'wr sy', st: d(200 + (j * 6 + k) * 140) })).join('')).join('')}`, 'sc'),
    SCENE.roll,
    () => svg(320, 84, `${range(4).map((k) => `<g class="dr" style="${d((3 - k) * 160)}">${leafBar(14 + k * 2, 50 - k * 12, 290, 22)}</g>`).join('')}<path d="M104 8v70M216 8v70" stroke="#d33f2c" stroke-width="3" class="fd" style="${d(800)}"/><g class="fd" style="${d(900)}">${tx(160, 29, 'கணக்கதிகாரம்', { z: 14, b: 1, c: INK })}</g>`, 'sc'),
  ][i];
  const msType = (i) => (msKind(i) ? drawn(`<figure class="ha anim">${msKind(i)()}</figure>`) : '');

  /** Printed editions on one scale of years. */
  function editionLine(years) {
    const ys = [...new Set(years.filter(Boolean))].sort((a, b) => a - b);
    if (ys.length < 3) return '';
    const n = (y) => years.filter((x) => x === y).length;
    return `<figure class="ha anim">${KIND.line({ plain: true, lo: ys[0] - 5, hi: ys[ys.length - 1] + 5, marks: ys.map((y) => [y, n(y) > 1 ? `${n(y)} பதிப்பு` : '']) })}<figcaption><span>அச்சுப் பதிப்புகள் ஒரே கால அளவில்</span>${REPLAY}</figcaption></figure>`;
  }

  return { ART, STORY, MAGIC, KIND, list, forItem, story, msType, editionLine, num };
});

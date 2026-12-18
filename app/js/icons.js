/*
 * icons.js — one drawn icon for every emoji the pictures used to show, so that the app looks the same on
 * every phone. One style throughout: a 24 × 24 box, flat colour, one dark outline of the same weight.
 *   Icons.svg('🐘')   the drawing for that emoji ('' when there is none)
 *   Icons.has('🐘')   whether there is one
 *   Icons.swap(text)  a piece of plain text with every known emoji in it replaced by its drawing
 * Animals share one four-legged body and people one figure, varied by a few features (horns, trunk, mane,
 * crown …), which keeps them alike in weight and size. No drawing contains text.
 * Works in the browser (window.Icons) and in Node (module.exports).
 */
(function (root, factory) {
  if (typeof module !== 'undefined' && module.exports) module.exports = factory();
  else root.Icons = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const S = '#3a3a3c';                       // the one outline colour
  const W = 1.1;                             // and weight
  const st = `stroke="${S}" stroke-width="${W}" stroke-linejoin="round" stroke-linecap="round"`;
  // an attribute given in extra wins over the shared outline (the first of two wins in SVG)
  const p = (d, fill = 'none', extra = '') => `<path d="${d}" fill="${fill}" ${extra} ${st}/>`;
  const c = (cx, cy, r, fill = 'none') => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}" ${st}/>`;
  const e = (cx, cy, rx, ry, fill = 'none', extra = '') => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${fill}" ${extra} ${st}/>`;
  const r = (x, y, w, h, fill = 'none', rx = 1) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}" ${st}/>`;
  const dot = (cx, cy, rr = 0.9) => `<circle cx="${cx}" cy="${cy}" r="${rr}" fill="${S}"/>`;
  const SKIN = '#e9bb8d', GOLD = '#f5b82e', LEAF = '#4caf50', WOOD = '#b98a55', WATER = '#5ac8fa', RED = '#ff5a4f', CREAM = '#fff6e3';

  /** a four-legged animal seen from the side, head to the right */
  function quad(o) {
    const col = o.c, hy = o.neck ? 6.5 : 9.5, hr = o.head || 3;
    return [
      o.tail === 'up' ? p('M5 12q-3-2-1.500-6', 'none') : o.tail === 'curl' ? p('M4.800 12q-2.600-.5-2-2.600t2.200-.4', 'none') : o.tail === 'long' ? p('M5 11.500q-3.500 1-3 7', 'none') : p('M5 12q-2.500 1.500-2.500 5', 'none'),
      ...[6.3, 9.2, 13.4, 16.1].map((x) => r(x, 15.3, 1.9, 5.6, col, 0.6)),
      e(11.5, 13, 7, o.fat ? 5 : 4.2, col),
      o.hump ? p('M11 9.200q2.500-3.600 5 0Z', col) : '',
      o.neck ? p('M15 11.500 17 6.500 20 8.500 18 13Z', col) : '',
      o.mane ? p('M15.200 11 16.800 6.200', 'none', `stroke-width="2.4" stroke="${o.mane}"`) : '',
      o.ear === 'big' ? e(16.6, hy + 0.6, 2.6, 3.4, col) : '',
      c(18.6, hy, hr, col),
      o.ear === 'point' ? p(`M16.800 ${hy - 2.4}l.6-2.800 1.800 1.800ZM19.800 ${hy - 2.800}l1.600-2.200.4 2.800Z`, col) : '',
      o.ear === 'flop' ? p(`M17 ${hy - 1.800}q-2.200.6-1.600 4 1.800-.4 2.400-2.400Z`, o.dark || col) : '',
      o.ear === 'round' ? c(16.9, hy - 2.6, 1.2, col) + c(20.3, hy - 2.6, 1.2, col) : '',
      o.horn === 'up' ? p(`M17.200 ${hy - 2.400}q-1.800-2.600.2-4.400M20 ${hy - 2.400}q1.800-2.600-.2-4.400`, 'none', 'stroke-width="1.500"') : '',
      o.horn === 'wide' ? p(`M16.600 ${hy - 1.800}q-4.200-.6-4.200-4.400M20.600 ${hy - 1.800}q3.400-1 2.600-4.800`, 'none', 'stroke-width="1.600"') : '',
      o.horn === 'back' ? p(`M17.600 ${hy - 2.600}q-2.800-1.800-4.400-.4M19.400 ${hy - 2.800}q-2.200-2.600-4.800-1.800`, 'none', 'stroke-width="1.300"') : '',
      o.trunk ? p(`M20.800 ${hy + 1.400}q2.400 3.400.6 7.600-1 1.400-2.200.4`, 'none', `stroke-width="2.400" stroke="${col}"`) + p(`M20.800 ${hy + 1.400}q2.400 3.400.6 7.600-1 1.400-2.200.4`, 'none', 'stroke-width=".7"') : '',
      o.tusk ? p(`M19 ${hy + 2.200}q.4 2.200 2.400 2.400`, 'none', 'stroke="#fff" stroke-width="1.500"') + p(`M19 ${hy + 2.200}q.4 2.200 2.400 2.400`, 'none', 'stroke-width=".5"') : '',
      o.snout ? e(21.4, hy + 0.7, 1.5, 1.3, o.snout) : '',
      o.beard ? p(`M19.400 ${hy + 2.700}l.3 2.600`, 'none') : '',
      o.stripes ? p('M8 9.600l-.8 6.600M11 9l-.6 8M14 9.400l-.2 7', 'none', `stroke="${S}" stroke-width="1.300"`) : '',
      o.spots ? e(9.5, 12.3, 1.8, 1.3, S) + e(13.6, 14.3, 1.4, 1, S) : '',
      dot(19.5, hy - 0.4, 0.7),
    ].join('');
  }
  /** a standing person */
  function person(o = {}) {
    const col = o.c || '#5b8def', hair = o.hair || '#3b2a20', k = o.small ? 0.82 : 1;
    const g = [
      o.stick ? p('M19.500 10v11.500', 'none', `stroke="${WOOD}" stroke-width="1.600"`) : '',
      o.arm ? p('M15 13 19.500 7.500', 'none', `stroke="${SKIN}" stroke-width="2.200"`) + p('M9 13 5 16', 'none', `stroke="${SKIN}" stroke-width="2.200"`) : '',
      p(o.skirt ? 'M9 11.500h6l3.500 10h-13Z' : 'M8.200 12.500q3.800-2.400 7.600 0L17 21.500H7Z', col),
      o.bun ? c(12, 2.6, 1.7, hair) : '',
      c(12, 6.8, 3.4, SKIN),
      p('M8.600 6.600q.4-3.800 3.400-3.800t3.400 3.800q-3.400-1.800-6.800 0Z', hair),
      o.long ? p('M8.700 6.600q-1 3.400.3 6M15.300 6.600q1 3.400-.3 6', 'none', `stroke="${hair}" stroke-width="1.700"`) : '',
      o.crown ? p('M8.800 3.600 9.600.600 11 2.600 12 .2 13 2.600 14.400.600 15.200 3.600Z', GOLD) : '',
      o.beard ? p('M9.400 8.400q2.600 3.800 5.200 0', '#f2f2f2') : '',
    ].join('');
    return k === 1 ? g : `<g transform="translate(${12 * (1 - k)} ${22 * (1 - k)}) scale(${k})">${g}</g>`;
  }
  const leafOn = (x, y) => p(`M${x} ${y}q2.600-3 5.200-1.400-1.400 3-5.200 1.400Z`, LEAF);

  const D = {
    // ---- people ----
    '🧑': () => person(), '👩': () => person({ c: '#e86a92', bun: 1 }), '👦': () => person({ c: '#34a853', small: 1 }), '🧒': () => person({ c: '#ff9f43', small: 1 }),
    '👸': () => person({ c: '#b56be0', crown: 1, long: 1, skirt: 1 }), '👴': () => person({ c: '#8d99ae', hair: '#f2f2f2', beard: 1, stick: 1 }),
    '👵': () => person({ c: '#a78bba', hair: '#f2f2f2', bun: 1, stick: 1 }), '💃': () => person({ c: RED, bun: 1, skirt: 1, arm: 1 }),
    '🚶': () => person({ c: '#4b9fd5' }) + p('M9.500 21.500 8 23.200M14.500 21.500 16.400 23', 'none', 'stroke-width="1.500"'),
    '🧑‍🤝‍🧑': () => `<g transform="translate(-4.300 2.200) scale(.82)">${person({ c: '#34a853' })}</g><g transform="translate(6.300 2.200) scale(.82)">${person({ c: '#ff9f43' })}</g>`,
    '👑': () => p('M3.500 18 2.500 8l5 4.500L12 5l4.500 7.500 5-4.500-1 10Z', GOLD) + c(12, 14.5, 1.3, RED),
    '🤲': () => p('M3 12q1.500 7 8.600 7.600V13.600q-1.600-4-3.600-3.400l1 3.400Q5.400 9.200 3 12Z', SKIN) + p('M21 12q-1.500 7-8.600 7.600V13.600q1.600-4 3.600-3.400l-1 3.400q3.600-4.400 6-1.600Z', SKIN),
    '👁️': () => p('M2 12q10-9.500 20 0-10 9.500-20 0Z', '#fff') + c(12, 12, 3.6, '#7a5230') + dot(12, 12, 1.5),
    // ---- animals ----
    '🐘': () => quad({ c: '#a3acb8', head: 3.6, ear: 'big', trunk: 1, tusk: 1, fat: 1 }), '🐅': () => quad({ c: '#f5a33c', ear: 'round', stripes: 1, tail: 'long' }),
    '🐂': () => quad({ c: '#b5835a', horn: 'up', hump: 1 }), '🐄': () => quad({ c: '#fbfbfb', horn: 'up', spots: 1, snout: '#f6b7c0' }),
    '🐃': () => quad({ c: '#6d7480', horn: 'wide', fat: 1 }), '🐐': () => quad({ c: '#e8d9bf', horn: 'back', beard: 1, tail: 'up' }),
    '🐎': () => quad({ c: '#a8683a', neck: 1, mane: '#3b2a20', ear: 'point', tail: 'long' }), '🐕': () => quad({ c: '#d9a865', ear: 'flop', dark: '#9a6a34', tail: 'up' }),
    '🐖': () => quad({ c: '#f6b7c0', snout: '#ee8fa0', ear: 'point', tail: 'curl', fat: 1 }), '🐗': () => quad({ c: '#7a5a43', snout: '#5d4130', tusk: 1, mane: '#3b2a20', ear: 'point' }),
    '🐈': () => quad({ c: '#b9bec7', ear: 'point', tail: 'up' }),
    '🐸': () => e(12, 14.5, 8.5, 6, '#6cc04a') + c(7.6, 8.6, 2.6, '#6cc04a') + c(16.4, 8.6, 2.6, '#6cc04a') + dot(7.6, 8.6, 1.1) + dot(16.4, 8.6, 1.1) + p('M8 16q4 2.400 8 0', 'none'),
    '🐦': () => p('M3 9.500l3.400 1.400', 'none', 'stroke-width="1.500"') + e(11.5, 13, 6.6, 5, '#6fb7e9') + c(17, 8.4, 3.2, '#6fb7e9') + p('M19.800 8l2.700.9-2.700 1Z', GOLD) + p('M8.500 12.500q3.500-2.600 6 1.500-3 2.200-6-1.500Z', '#4a90c2') + dot(17.6, 7.8, 0.7) + p('M10.500 18v3M13.500 18v3', 'none'),
    '🐜': () => p('M9 13 5.500 9M9 14.500l-4 1M9 16l-3 3.500M13.500 13l2-4.500M13.500 15l3.500 1M13 16.500l2.500 3.500M19.500 9.500 21.500 6M18.500 9.200 18 5.500', 'none') + c(7.4, 14.6, 3.2, '#5a3a2a') + c(12.4, 14.2, 2.2, '#5a3a2a') + c(17.6, 11.6, 2.8, '#5a3a2a'),
    '🐝': () => e(8.5, 8, 4, 2.6, '#dff1ff', 'transform="rotate(-25 8.500 8)"') + e(14.5, 7.2, 4, 2.6, '#dff1ff', 'transform="rotate(20 14.500 7.200)"') + e(12, 14, 7, 4.6, GOLD) + p('M9.500 9.900v8.200M13 9.500v9', 'none', 'stroke-width="1.700"') + dot(17, 13, 0.8),
    '🦎': () => p('M3 19q4-1 5.500-4.500T13 8.500q2-1.800 4.500-1.800', 'none', 'stroke-width="3.600" stroke="#6cc04a"') + p('M3 19q4-1 5.500-4.500T13 8.500q2-1.800 4.500-1.800', 'none', 'stroke-width=".8"') + e(18.6, 6.4, 2.8, 2, '#6cc04a') + p('M8 13 5 12M9.500 16.500l2.800 1.400M11.500 9 9 7.500M14 10.500l2.600 1.600', 'none') + dot(19.4, 5.9, 0.6),
    '🐚': () => p('M12 3q8.500 3.500 8.500 10.500 0 6-8.500 7.500-8.500-1.500-8.500-7.500Q3.500 6.500 12 3Z', '#fbe9d0') + p('M12 3v18M12 3 7 19.500M12 3l5 16.500', 'none', 'stroke-width=".7"'),
    // ---- plants and food ----
    '🌾': () => p('M12 22V7', 'none', `stroke="#c79a3a" stroke-width="1.400"`) + [0, 1, 2, 3].map((i) => e(9.4, 6.5 + i * 3.2, 1.5, 2.4, GOLD, `transform="rotate(-30 9.400 ${6.5 + i * 3.2})"`) + e(14.6, 6.5 + i * 3.2, 1.5, 2.4, GOLD, `transform="rotate(30 14.600 ${6.5 + i * 3.2})"`)).join('') + e(12, 3.6, 1.5, 2.4, GOLD),
    '🍚': () => p('M4 12a8 5.200 0 0 1 16 0Z', '#fff') + p('M2.500 12h19q-.8 7.500-9.500 7.500T2.500 12Z', '#4b9fd5'),
    '🥛': () => p('M7 3.500h10l-1.400 17H8.400Z', '#f2f7fb') + p('M7.500 8.500h9l-1 12H8.500Z', '#fff'),
    '🧈': () => p('M3.500 12 14 8.500l6.500 3.500v5L10 20.500 3.500 17Z', '#ffe27a') + p('M3.500 12 10 15.500l10.500-3.500M10 15.500v5', 'none'),
    '🍌': () => p('M4 6.500q2 10.500 15.500 10.500l1.500 2Q7 21.500 2.500 7.500Z', '#ffd84d'),
    '🍬': () => p('M2.500 8.500 7 12l-4.500 3.500ZM21.500 8.500 17 12l4.500 3.500Z', '#ff9ec4') + e(12, 12, 5.6, 4.4, '#ff6fa8') + p('M9.500 8.500l5 7', 'none', 'stroke="#fff" stroke-width="1.400"'),
    '🥬': () => p('M12 21.500q-8-3.500-7-12 3-.5 4.500 2 .2-5.500 2.500-8.500 2.300 3 2.500 8.500 1.500-2.500 4.500-2 1 8.500-7 12Z', '#7ccf5a') + p('M12 21V8', 'none', 'stroke-width=".8"'),
    '🍃': () => p('M4 20q-1-13 16-16 1 15-13 15.500', LEAF) + p('M4 20 14.500 9.500', 'none', 'stroke-width=".8"'),
    '🌰': () => p('M12 21.500q-8.500-3-8.500-9.500 0-2 1.500-2h14q1.500 0 1.500 2 0 6.500-8.500 9.500Z', '#a8683a') + p('M4 10q0-5.500 8-6.500 8 1 8 6.500Z', '#7a4a26'),
    '🌱': () => p('M12 21.500V11', 'none', `stroke="${LEAF}" stroke-width="1.600"`) + p('M12 12q-1-6-7.500-6 0 6.500 7.500 6Z', LEAF) + p('M12 10q.5-5 6.500-5.500.5 6-6.500 5.500Z', '#7ccf5a'),
    '🌿': () => p('M12 22V4', 'none', `stroke="${LEAF}" stroke-width="1.300"`) + [0, 1, 2].map((i) => p(`M12 ${17 - i * 5}q-5-.5-6-4.500 5-.5 6 4.500Z`, LEAF) + p(`M12 ${15 - i * 5}q5-.5 6-4.500-5-.5-6 4.500Z`, '#7ccf5a')).join(''),
    '🌸': () => [0, 72, 144, 216, 288].map((a) => e(12, 6.6, 3, 4.2, '#ffb3cf', `transform="rotate(${a} 12 12)"`)).join('') + c(12, 12, 2.3, GOLD),
    '🪷': () => p('M12 4q4 5 0 13.500-4-8.500 0-13.500Z', '#ff8fb8') + p('M5 8q5.500 1.500 7 9.500Q5 16 5 8ZM19 8q-5.500 1.500-7 9.500Q19 16 19 8Z', '#ffb3cf') + p('M3 17.500q9 5 18 0', 'none', `stroke="${LEAF}" stroke-width="1.800"`),
    '🥭': () => p('M13 4.500q7.500 2 6.500 9-1.200 7-8 7T3.500 14q-.5-7 9.500-9.500Z', '#ffb02e') + leafOn(12.5, 5),
    '🍋': () => p('M3 12q2-6.500 9-6.500t9 6.500q-2 6.500-9 6.500T3 12Z', '#ffe14d') + p('M3 12l-1.500-.6M21 12l1.500-.6', 'none'),
    '🥥': () => c(12, 12.5, 8.6, '#8a5a34') + dot(9.4, 9.6, 1) + dot(13.6, 9, 1) + dot(11.8, 12.6, 1),
    '🍆': () => p('M17.500 6.500q4 5.500-2 11t-10.500 2q-3-2 0-5.500 5-6 12.500-7.500Z', '#7b4bb3') + p('M15 4l2.500 2.500 3-1-1.500 4-3.500-1.500Z', LEAF),
    '🥒': () => p('M4 18.500Q3 15 8.500 9.500T19 4q2.500 1 1 4.500-3.500 7.500-11 11-4 1.500-5-1Z', '#6cc04a') + dot(9, 14.5, 0.6) + dot(13, 10.5, 0.6) + dot(16.5, 7.5, 0.6),
    '🍰': () => p('M3 12.500 21 8v11H3Z', '#ffe3ef') + p('M3 12.500 21 8l-9-4.500Z', '#ff9ec4') + p('M3 16h18', 'none') + c(12, 5.2, 1.3, RED),
    '🌳': () => r(10.6, 13, 2.8, 8.5, WOOD, 0.6) + p('M12 2.500q5 0 6 4 4 1.500 2.500 5.500-1.500 3.500-8.500 3.500T3.500 12Q2 8 6 6.500q1-4 6-4Z', LEAF),
    '🌴': () => p('M11 22q.5-7 2-12', 'none', `stroke="${WOOD}" stroke-width="2.200"`) + p('M13 10Q8 4.500 2.500 8.500 8.500 8.500 13 10ZM13 10q5-5.500 9-1-5-.5-9 1ZM13 10Q9.500 3.500 14.500 2q1 4-1.500 8ZM13 10q-6 0-8 5 6-.5 8-5ZM13 10q5 .5 6.500 5.500-5-1-6.500-5.500Z', LEAF),
    // ---- things ----
    '💧': () => p('M12 2.500q7 8.500 7 13a7 6.500 0 0 1-14 0q0-4.500 7-13Z', WATER),
    '🌊': () => p('M2 9q3-3.500 5 0t5 0 5 0 5 0M2 14.500q3-3.500 5 0t5 0 5 0 5 0M2 20q3-3.500 5 0t5 0 5 0 5 0', 'none', `stroke="#2f8fd6" stroke-width="1.800"`),
    '⛵': () => p('M11.500 2.500v13.500H3.500ZM13 6l7 10h-7Z', '#fff') + p('M2 17.500h20l-3 4H5Z', WOOD),
    '🌍': () => c(12, 12, 9.2, WATER) + p('M7 6.500q4 .5 4 3.500-1 2-3.500 2.500-2 1.500-3.500-.5.5-4 3-5.500ZM14 12q4-1.500 6 2-1 5-5 5.500-2-3.500-1-7.500Z', LEAF),
    '⚖️': () => p('M12 4v16M7 20.500h10M4.500 7.500h15', 'none', 'stroke-width="1.400"') + p('M1.800 14.500 4.500 7.500l2.700 7Z', 'none') + p('M16.800 14.500 19.500 7.500l2.700 7Z', 'none') + p('M1.500 14.500h6q-.5 3-3 3t-3-3ZM16.500 14.500h6q-.5 3-3 3t-3-3Z', GOLD),
    '🔢': () => r(3, 3, 18, 18, '#e8f0ff', 3) + [0, 1, 2].map((i) => [0, 1, 2].map((j) => dot(7.5 + j * 4.5, 7.5 + i * 4.5, 1.2)).join('')).join(''),
    '⏳': () => p('M6 2.500h12M6 21.500h12', 'none', 'stroke-width="1.500"') + p('M7 2.500q0 6 5 9.500 5-3.500 5-9.500ZM7 21.500q0-6 5-9.500 5 3.500 5 9.500Z', '#f2f7fb') + p('M9 6q3 3.500 6 0ZM8.500 20.500q3.500-5.500 7 0Z', GOLD),
    '🏘️': () => p('M2 12 7.500 7l5.500 5v8.500H2Z', CREAM) + p('M1 12.500 7.500 6.500l6.500 6', 'none', `stroke="${RED}" stroke-width="1.500"`) + p('M12.500 13.500 17.500 9l5 4.500v7H12.500Z', '#ffe3c2') + p('M11.500 14 17.500 8.500l6 5.500', 'none', `stroke="#b5562f" stroke-width="1.500"`) + r(6, 15.5, 3, 5, WOOD, 0.4),
    '🏛️': () => p('M2.500 9 12 3l9.500 6Z', '#e9e4da') + r(2.5, 19, 19, 2.4, '#e9e4da', 0.4) + [5, 10.2, 15.4].map((x) => r(x, 9.6, 3, 9.2, '#f6f2ea', 0.4)).join(''),
    '🛕': () => p('M12 1.500v2.500', 'none') + p('M9.500 4h5l1.200 4h-7.400ZM7.500 8h9l1.500 5h-12ZM5 13h14l1.500 8.500h-17Z', '#e0a45c') + r(10, 16, 4, 5.5, '#5d4220', 0.4),
    '🌌': () => r(2.5, 2.5, 19, 19, '#24244a', 4) + p('M5 17q7-2 14-10', 'none', 'stroke="#8f8fd8" stroke-width="2.600"') + [[7, 7], [16.5, 15.5], [10.5, 12.5], [17, 6.5], [6.5, 14]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r=".9" fill="#ffe58a"/>`).join(''),
    '📿': () => [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => { const a = i * 36 * Math.PI / 180; return c(+(12 + 7.6 * Math.cos(a)).toFixed(1), +(10.5 + 7.6 * Math.sin(a)).toFixed(1), 1.7, '#a8683a'); }).join('') + p('M12 18.100v4', 'none', `stroke="${RED}" stroke-width="1.600"`),
    '📏': () => `<g transform="rotate(-35 12 12)">${r(1.5, 8.5, 21, 7, GOLD, 1)}${p('M5 8.500v3M8.500 8.500v2M12 8.500v3M15.500 8.500v2M19 8.500v3', 'none', 'stroke-width=".9"')}</g>`,
    '🥁': () => p('M4 8v9q0 3 8 3t8-3V8', '#c2532c') + e(12, 8, 8, 3, CREAM) + p('M6.500 10.600l2 8.800M12 11v9M17.500 10.600l-2 8.800', 'none', 'stroke-width=".8"'),
    '🏺': () => p('M9 3h6v2.500q4.500 3 4.500 8t-4 8h-7q-4-3-4-8t4.500-8Z', '#c97b4a') + p('M6.500 10.500h11', 'none', 'stroke-width=".8"') + p('M9 6.500q-4 0-4 4M15 6.500q4 0 4 4', 'none'),
    '📅': () => r(3, 4.5, 18, 16.5, '#fff', 2.4) + p('M3 9.500h18', 'none', `stroke="${RED}" stroke-width="3.400"`) + p('M7.500 2.500v4M16.500 2.500v4', 'none', 'stroke-width="1.500"') + [0, 1].map((i) => [0, 1, 2].map((j) => dot(7.5 + j * 4.5, 13.5 + i * 3.6, 0.9)).join('')).join(''),
    '➕': () => p('M12 4v16M4 12h16', 'none', `stroke="#34a853" stroke-width="3.600"`),
    '🧺': () => p('M3 10.500h18l-2.200 10H5.200Z', '#d9a865') + p('M6 10.500q0-7 6-7t6 7', 'none', 'stroke-width="1.400"') + p('M8.500 10.500l1 10M12 10.500v10M15.500 10.500l-1 10M4 14.500h16', 'none', 'stroke-width=".7"'),
    '🎁': () => r(3.5, 10, 17, 11, RED, 1.2) + r(2.5, 6.5, 19, 4, '#ff7b72', 1) + p('M12 6.500v14.500', 'none', `stroke="${GOLD}" stroke-width="2.400"`) + p('M12 6.500q-5-1-4-3.500 2.500-1.500 4 3.500 1.500-5 4-3.500 1 2.500-4 3.500Z', GOLD),
    '🧩': () => p('M4 8h4.500q-1.500-4 1.500-4t1.500 4H16v4.500q4-1.500 4 1.500t-4 1.500V20H4Z', '#5b8def'),
    '🧮': () => r(2.5, 3.5, 19, 17, CREAM, 2) + p('M2.500 8.500h19M2.500 12.200h19M2.500 15.900h19', 'none', 'stroke-width=".7"') + [[6, 8.5, RED], [9.4, 8.5, RED], [15, 12.2, '#5b8def'], [18.4, 12.2, '#5b8def'], [7.5, 15.9, '#34a853'], [11, 15.9, '#34a853'], [14.5, 15.9, '#34a853']].map(([x, y, f]) => c(x, y, 1.7, f)).join(''),
    '📜': () => p('M6 4h13v13.500q0 3-3 3H5q2.500-.5 2.500-3V6.500Q7.500 4 6 4Z', CREAM) + p('M6 4Q3.500 4 3.500 6.500t2.500 2.500h1.500', CREAM) + p('M10.500 8.500h6M10.500 11.500h6M10.500 14.500h4', 'none', 'stroke-width=".9"'),
    '✍️': () => p('M4 20l1-4.500L16.500 4l3.500 3.500L8.500 19Z', GOLD) + p('M4 20l1-4.500 3.500 3.500ZM14.500 6l3.500 3.500', '#3a3a3c'),
    '✍': () => D['✍️'](),
    '📷': () => r(2.5, 7, 19, 13, '#6b7280', 2.4) + p('M8 7l1.500-3h5L16 7Z', '#6b7280') + c(12, 13.5, 4, '#dff1ff') + c(12, 13.5, 1.7, '#3a3a3c'),
    '🛡️': () => p('M12 2.500 20 5.500v6q0 6.500-8 10-8-3.500-8-10v-6Z', '#8d99ae') + p('M12 6v12M7.500 11h9', 'none', `stroke="${GOLD}" stroke-width="1.800"`),
    '🏹': () => p('M5 3q11 1.500 12 16', 'none', `stroke="${WOOD}" stroke-width="2"`) + p('M5 3 17 19', 'none', 'stroke-width=".7"') + p('M3.500 20.500 20 4', 'none', 'stroke-width="1.300"') + p('M20.500 3.500l-4.500.5 4 4Z', '#8d99ae'),
    '🪔': () => p('M12 2.500q3 3.500 0 7-3-3.500 0-7Z', '#ff9f43') + p('M3 12.500h18q-1 6.500-9 6.500T3 12.500Z', '#c97b4a') + p('M9.500 21.500h5', 'none', 'stroke-width="1.500"'),
    '☀️': () => c(12, 12, 4.6, '#ffd60a') + p('M12 2v3M12 19v3M2 12h3M19 12h3M4.900 4.900 7 7M17 17l2.100 2.100M19.100 4.900 17 7M7 17l-2.100 2.100', 'none', `stroke="#f0a500" stroke-width="1.600"`),
    '🌇': () => r(2.5, 2.5, 19, 19, '#ffd9a8', 4) + c(12, 14, 5, '#ff9f43') + p('M2.500 17h19v2.500q0 2-2 2h-15q-2 0-2-2Z', '#5b6b8c') + p('M5 17v-5h3.500v5M11 17V9h3v8M16.500 17v-4H19.500v4', '#5b6b8c'),
    '🌙': () => p('M16.500 3A9.500 9.500 0 1 0 21 16.500 7.800 7.800 0 0 1 16.500 3Z', '#ffe58a'),
    '🛏️': () => p('M2.500 20V6M21.500 20v-6', 'none', 'stroke-width="1.600"') + r(2.5, 12.5, 19, 4.5, '#8fb7e8', 1) + r(4, 9.5, 5.5, 3.5, '#fff', 1.2),
    '♦️': () => p('M12 2.500 20 12l-8 9.500L4 12Z', RED),
    '💎': () => p('M6.500 4h11L22 9.500 12 21 2 9.500Z', '#7fd3f7') + p('M2 9.500h20M9 4 7.500 9.500 12 21l4.500-11.500L15 4', 'none', 'stroke-width=".8"'),
    '🔷': () => p('M12 2.500 20 12l-8 9.500L4 12Z', '#3d8bfd'),
    '🏠': () => p('M4 11.500v9.500h16v-9.500', CREAM) + p('M2 12 12 3.500 22 12', 'none', `stroke="${RED}" stroke-width="1.800"`) + r(10, 14.5, 4, 6.5, WOOD, 0.4),
    '📦': () => p('M3 7.500 12 3.500l9 4v9.500l-9 4-9-4Z', '#d9a865') + p('M3 7.500l9 4 9-4M12 11.500V21', 'none') + p('M7.500 5.500l9 4', 'none', `stroke="${CREAM}" stroke-width="1.800"`),
    '⚫': () => c(12, 12, 6.5, '#2c2c2e'),
    '🎯': () => c(12, 12, 9.5, '#fff') + c(12, 12, 6.4, RED) + c(12, 12, 3.2, '#fff') + dot(12, 12, 1.2),
    '⛏️': () => p('M4.500 20 14 10.500', 'none', `stroke="${WOOD}" stroke-width="2.200"`) + p('M8.500 4Q16 3 20.500 10.500 17.500 9 14 10.500T8.500 4Z', '#8d99ae'),
    '↕': () => p('M12 3.500v17M7.500 8 12 3.500 16.500 8M7.500 16l4.500 4.500L16.500 16', 'none', 'stroke-width="1.800"'),
    '🛤️': () => p('M9 2.500 3.500 21.500M15 2.500l5.500 19', 'none', `stroke="#8d99ae" stroke-width="1.600"`) + p('M7.800 6.500h8.400M6.900 10.500h10.200M5.700 14.500h12.600M4.600 18.500h14.800', 'none', `stroke="${WOOD}" stroke-width="1.700"`),
    '💍': () => c(12, 15, 6.2, 'none') + `<circle cx="12" cy="15" r="6.200" fill="none" stroke="${GOLD}" stroke-width="2.200"/>` + p('M9.500 7.500 12 3l2.500 4.500L12 9.500Z', '#7fd3f7'),
    '💬': () => p('M3 5.500q0-2 2-2h14q2 0 2 2v9q0 2-2 2h-7.500L6.500 21v-4.500H5q-2 0-2-2Z', '#fff') + dot(8, 10, 1) + dot(12, 10, 1) + dot(16, 10, 1),
    '📖': () => p('M12 6.500q-4-3-9-1.500v14q5-1.500 9 1.500 4-3 9-1.500v-14q-5-1.500-9 1.500Z', CREAM) + p('M12 6.500v14', 'none') + p('M5.500 9q2.500-.5 4 .5M5.500 12.500q2.500-.5 4 .5M14.500 9.500q1.500-1 4-.5M14.500 13q1.500-1 4-.5', 'none', 'stroke-width=".8"'),
    '🔤': () => r(2.5, 5, 19, 14, '#e8f0ff', 3) + p('M6 15.500 8.500 8.500 11 15.500M6.900 13h3.200M13.500 8.500v7h2.800q2 0 2-2t-2-1.800h-2.800 2.400q1.700 0 1.700-1.600t-1.700-1.600Z', 'none', 'stroke-width="1.200"'),
    '📱': () => r(6.5, 2, 11, 20, '#fff', 2.4) + r(8.2, 5, 7.6, 12, '#dff1ff', 0.6) + dot(12, 19.4, 0.8),
    '🔥': () => p('M12 2.500q1 4.500 4.500 7 3 2.500 3 6a7.500 6.500 0 0 1-15 0q0-3 2-5 .5 2.500 2 3.500Q8 8 12 2.500Z', '#ff9f43') + p('M12 12q3 2.500 3 5a3 3 0 0 1-6 0q0-2.500 3-5Z', '#ffd60a'),
    '🎉': () => p('M3 21 8.500 7.500l8 8Z', GOLD) + p('M5 16l3.500 3M6.500 12l6 5.500', 'none', 'stroke-width=".8"') + p('M13 6q1.500-2 0-3.500M17 9.500q2.500-.5 3.500-3M18 13.500q2 0 3 1.500', 'none', `stroke="${RED}" stroke-width="1.500"`) + dot(16.5, 4.5, 1) + dot(20.5, 10.5, 1) + dot(11, 3, 0.9),
    '⚖': () => D['⚖️'](),
  };

  const cache = {};
  const has = (k) => Object.prototype.hasOwnProperty.call(D, k);
  const svg = (k) => (has(k) ? cache[k] || (cache[k] = `<svg class="kd-ico" viewBox="0 0 24 24" aria-hidden="true">${D[k]()}</svg>`) : '');
  // longest first, so that a joined emoji is not taken for its first part
  const keys = Object.keys(D).sort((a, b) => b.length - a.length);
  const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const RE = new RegExp(keys.map(esc).join('|'), 'gu');
  const swap = (text) => String(text).replace(RE, (m) => svg(m));
  return { svg, has, swap, keys: Object.keys(D), STROKE: S, WEIGHT: W };
});

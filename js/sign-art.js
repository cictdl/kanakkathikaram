/*
 * sign-art.js — each old number sign drawn as the quantity it stands for (numbers page, the குறிகள் step).
 *   ௧ … ௯   that many dots in a three-by-three frame; the empty places stay as outlines
 *   ௰        a rod of ten cells
 *   ௱        a square of ten rods: a hundred cells
 *   ௲        ten such squares stacked: a thousand
 * The glyph on every tile comes from tamil.js, and the cells drawn are counted in app/tests/sign-art.test.js.
 * Works in the browser (window.SignArt) and in Node (module.exports).
 */
(function (root, factory) {
  if (typeof module !== 'undefined' && module.exports) module.exports = factory(require('./tamil.js'));
  else root.SignArt = factory(root.Tamil);
})(typeof self !== 'undefined' ? self : this, function (T) {
  'use strict';
  const range = (n) => Array.from({ length: n }, (_, i) => i);
  const d = (ms) => `--d:${Math.round(ms)}ms`;
  const NAMES = { 1: 'ஒன்று', 2: 'இரண்டு', 3: 'மூன்று', 4: 'நான்கு', 5: 'ஐந்து', 6: 'ஆறு', 7: 'ஏழு', 8: 'எட்டு', 9: 'ஒன்பது', 10: 'பத்து', 100: 'நூறு', 1000: 'ஆயிரம்' };
  const VALUES = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 100, 1000];
  // the colour of each place comes from the shared palette
  const PAL = typeof module !== 'undefined' && module.exports ? require('./palette.js') : (typeof self !== 'undefined' ? self : this).Palette;
  const BLUE = PAL.PLACE[1], ORANGE = PAL.PLACE[10], GREEN = PAL.PLACE[100], PURPLE = PAL.PLACE[1000];
  const svg = (n, body) => `<svg class="sg-pic" viewBox="0 0 72 72" data-n="${n}" role="img" aria-label="${n}">${body}</svg>`;

  /** n dots filling a 3 × 3 frame from the top left */
  const units = (n, t) => svg(n, range(9).map((i) => {
    const x = 16 + (i % 3) * 20, y = 16 + Math.floor(i / 3) * 20;
    return i < n ? `<circle class="p" data-cell="1" cx="${x}" cy="${y}" r="7" fill="${BLUE}" style="${d(t + i * 90)}"/>` : `<circle cx="${x}" cy="${y}" r="6.500" fill="none" stroke="#c7c7cc" stroke-width="1" stroke-dasharray="2 2"/>`;
  }).join(''));
  /** one rod: ten cells in a column */
  const rod = (t) => svg(10, range(10).map((i) => `<rect class="p" data-cell="1" x="31" y="${3 + i * 6.6}" width="10" height="5.800" rx="1.200" fill="${ORANGE}" style="${d(t + i * 60)}"/>`).join(''));
  /** ten rods side by side: a hundred cells; each rod is one piece that holds ten */
  const flat = (t) => svg(100, range(10).map((c) => `<g class="p" data-rod="10" style="${d(t + c * 80)}">${range(10).map((r) => `<rect data-cell="1" x="${3 + c * 6.6}" y="${3 + r * 6.6}" width="5.800" height="5.800" rx="1" fill="${GREEN}"/>`).join('')}</g>`).join(''));
  /** ten squares of a hundred, stacked: a thousand */
  const block = (t) => svg(1000, range(10).map((k) => {
    const y = 58 - k * 4.4;
    return `<g class="p" data-flat="100" style="${d(t + k * 90)}"><path d="M4 ${y}l22-10h42l-22 10Z" fill="${PURPLE}" opacity="${(0.45 + k * 0.055).toFixed(2)}" stroke="#fff" stroke-width=".8"/><path d="M4 ${y}v4h42v-4M46 ${y + 4}l22-10v-4" fill="none" stroke="${PURPLE}" stroke-width=".9"/></g>`;
  }).join(''));
  const picture = (n, t = 0) => (n < 10 ? units(n, t) : n === 10 ? rod(t) : n === 100 ? flat(t) : block(t));

  /** how many single things a picture shows: dots and cells, rods of ten, squares of a hundred */
  const count = (html) => (html.match(/data-flat="100"/g) || []).length * 100 || (html.match(/data-cell="1"/g) || []).length;

  function tiles() {
    return `<div class="sg anim"><ol class="sg-grid">${VALUES.map((n, i) => `<li class="${n >= 10 ? 'big' : ''}" style="${d(i * 110)}">
        <b class="glyph">${T.toTraditional(n)}</b>${picture(n, i * 110 + 150)}<span>${NAMES[n]}</span><small>${n.toLocaleString('en-IN')}</small></li>`).join('')}</ol>
      <p class="sg-chain">${[[10, 1, 'ஒன்று'], [100, 10, 'பத்து'], [1000, 100, 'நூறு']].map(([a, b, nm], i) => `<span class="a" style="${d(1500 + i * 300)}"><b class="glyph">${T.toTraditional(a)}</b> = 10 × <b class="glyph">${T.toTraditional(b)}</b> <small>(பத்து ${nm})</small></span>`).join('')}</p>
      <p class="sg-cap"><span>ஒவ்வொரு குறியும் அது குறிக்கும் அளவோடு. ௧ முதல் ௯ வரை புள்ளிகள்; ௰ பத்துக் கட்டங்களின் கம்பி; ௱ பத்துக் கம்பிகளின் சதுரம்; ௲ பத்துச் சதுரங்களின் அடுக்கு. சுழியத்துக்குக் குறி இல்லை: இல்லாத இடத்தை எழுதவே வேண்டியதில்லை.</span><button type="button" class="pa-replay" data-replay aria-label="மீண்டும் இயக்கு" title="மீண்டும் இயக்கு">↻</button></p></div>`;
  }
  return { VALUES, NAMES, picture, count, tiles };
});

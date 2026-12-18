/*
 * write-art.js — one number written the old way and the modern way, joined place by place (numbers page).
 * The old writing names every place it uses with a sign (௲ ௱ ௰) and simply leaves out a place that is empty;
 * the modern writing has no signs, so every place must be filled and an empty one needs a zero.
 *   model(n)   for 1 ≤ n ≤ 9999: the old groups (digit + sign) and the modern columns, place by place
 *   render(n)  the picture: old groups above, columns below, a line from each group to its column;
 *              a column with no line is a zero
 * app/tests/write-art.test.js checks the groups against tamil.js and counts the lines and zeros.
 * Works in the browser (window.WriteArt) and in Node (module.exports).
 */
(function (root, factory) {
  if (typeof module !== 'undefined' && module.exports) module.exports = factory(require('./tamil.js'));
  else root.WriteArt = factory(root.Tamil);
})(typeof self !== 'undefined' ? self : this, function (T) {
  'use strict';
  const d = (ms) => `--d:${Math.round(ms)}ms`;
  const PLACES = [[1000, 'ஆயிரம்', '௲'], [100, 'நூறு', '௱'], [10, 'பத்து', '௰'], [1, 'ஒன்று', '']];
  // the colour of each place comes from the shared palette
  const PAL = typeof module !== 'undefined' && module.exports ? require('./palette.js') : (typeof self !== 'undefined' ? self : this).Palette;
  const COL = PAL.PLACE, INK = PAL.INK;
  const EXAMPLES = [2005, 1998, 3040, 7000, 110, 9999];
  const MAX = 9999;

  function model(n) {
    n = Math.floor(Number(n));
    if (!(n >= 1 && n <= MAX)) return null;
    const cols = PLACES.map(([p, name, sign]) => ({ place: p, name, sign, digit: Math.floor(n / p) % 10 })).filter((c) => c.place <= n);
    // a group is the digit and the sign of its place; a lone 1 before a sign is not written (௰ is ten, ௲ a thousand)
    const groups = cols.filter((c) => c.digit).map((c) => ({ place: c.place, digit: c.digit, text: (c.sign && c.digit === 1 ? '' : T.toTraditional(c.digit)) + c.sign }));
    return { n, cols, groups, old: groups.map((g) => g.text).join(''), zeros: cols.filter((c) => !c.digit).length };
  }

  function render(n) {
    const m = model(n);
    if (!m) return '';
    const W = 320, gx = (i) => W / m.groups.length * (i + 0.5), cx = (j) => W / m.cols.length * (j + 0.5);
    const cw = Math.min(64, W / m.cols.length - 10);
    const lines = m.groups.map((g, i) => { const j = m.cols.findIndex((c) => c.place === g.place); return `<path class="ln" data-place="${g.place}" pathLength="1" d="M${gx(i).toFixed(1)} 58C${gx(i).toFixed(1)} 84 ${cx(j).toFixed(1)} 74 ${cx(j).toFixed(1)} 100" fill="none" stroke="${COL[g.place]}" stroke-width="2.4" stroke-linecap="round" style="${d(700 + i * 350)}"/>`; }).join('');
    const top = m.groups.map((g, i) => `<g class="p" data-group="${g.place}" style="${d(i * 220)}"><rect x="${(gx(i) - 30).toFixed(1)}" y="14" width="60" height="44" rx="12" fill="${COL[g.place]}" opacity=".16"/><text x="${gx(i).toFixed(1)}" y="46" text-anchor="middle" font-size="26" font-weight="600" fill="${INK[g.place]}">${g.text}</text></g>`).join('');
    const bottom = m.cols.map((c, j) => `<g class="${c.digit ? 'p' : 'p zero'}" data-col="${c.place}" data-digit="${c.digit}" style="${d(c.digit ? 900 + m.groups.findIndex((g) => g.place === c.place) * 350 : 900 + m.groups.length * 350 + 200)}"><rect x="${(cx(j) - cw / 2).toFixed(1)}" y="100" width="${cw}" height="46" rx="10" fill="${c.digit ? '#fff' : '#fff5f5'}" stroke="${c.digit ? COL[c.place] : PAL.ZERO}" stroke-width="${c.digit ? 1.6 : 2}" ${c.digit ? '' : 'stroke-dasharray="4 3"'}/><text x="${cx(j).toFixed(1)}" y="133" text-anchor="middle" font-size="27" font-weight="700" fill="${c.digit ? '#1d1d1f' : PAL.ZERO}">${c.digit}</text><text x="${cx(j).toFixed(1)}" y="162" text-anchor="middle" font-size="10.500" fill="#515154">${c.name}</text></g>`).join('');
    const count = [...m.old].length;
    return `<figure class="wa anim" data-n="${m.n}" data-zeros="${m.zeros}">
      <svg viewBox="0 0 ${W} 184" role="img" aria-label="${m.old} = ${m.n}"><text x="4" y="10" font-size="10.500" fill="#515154">பழைய எழுத்து: சொல்வது போலவே</text>${lines}${top}${bottom}<text x="4" y="180" font-size="10.500" fill="#515154">இன்றைய எழுத்து: இடமதிப்பு</text></svg>
      <figcaption><span>பழைய முறையில் <b>${count}</b> குறி${count > 1 ? 'கள்' : ''}; இன்றைய முறையில் <b>${m.cols.length}</b> இலக்க${m.cols.length > 1 ? 'ங்கள்' : 'ம்'}${m.zeros ? `, அவற்றில் <b class="z">${m.zeros}</b> சுழியம் — காலி இடத்தைக் காக்க மட்டும்` : '; காலி இடம் இல்லாததால் சுழியம் தேவைப்படவில்லை'}.</span><button type="button" class="pa-replay" data-replay aria-label="மீண்டும் இயக்கு" title="மீண்டும் இயக்கு">↻</button></figcaption></figure>`;
  }
  return { EXAMPLES, MAX, PLACES, model, render };
});

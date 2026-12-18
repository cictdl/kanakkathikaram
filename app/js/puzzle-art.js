/*
 * puzzle-art.js — a picture of the solution for every puzzle.
 * Each puzzle id maps to a function that WORKS THE PUZZLE FORWARD from the stored answer
 * (doubling flowers, gatekeepers' halves, races, shares …) and returns
 *   { g: [graphics], check: {answerKey: computedValue}, ok: [[what, boolean]] }.
 * The tests (app/tests/puzzle-art.test.js) assert that every `check` equals the stored answer
 * and every `ok` holds, so a picture can never disagree with the answer it illustrates.
 * Works in the browser (window.PuzzleArt) and in Node (module.exports).
 */
(function (root, factory) {
  const api = factory();
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.PuzzleArt = api;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const r9 = (v) => (Number.isInteger(v) ? v : Math.round(v * 1e9) / 1e9);
  const fmt = (v) => (typeof v === 'number' && isFinite(v)
    ? r9(v).toLocaleString('en-IN', { maximumFractionDigits: 5 }) : String(v));
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const sum = (a) => a.reduce((s, x) => s + x, 0);
  const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);

  // ---- graphic builders -------------------------------------------------------------------------
  const St = (op, cap, fn) => ({ op, cap, fn });
  const M = (k, cap) => St('×' + fmt(k), cap, (v) => v * k);
  const S = (k, cap) => St('−' + fmt(k), cap, (v) => v - k);
  const A = (k, cap) => St('+' + fmt(k), cap, (v) => v + k);
  const D = (k, cap) => St('÷' + fmt(k), cap, (v) => v / k);
  /** flow: a value carried through a chain of operations */
  function flow(title, start, steps, o = {}) {
    const vals = [start];
    for (const s of steps) vals.push(r9(s.fn(vals[vals.length - 1])));
    return { type: 'flow', title, vals, steps, unit: o.unit || '', startCap: o.startCap || '', endCap: o.endCap || '', end: vals[vals.length - 1] };
  }
  /** series: one bar per item (days, shares, joints …) */
  const series = (title, vals, o = {}) => ({ type: 'series', title, vals, hi: o.hi || [], xLabel: o.xLabel || '', unit: o.unit || '', caption: o.caption || '', total: r9(sum(vals)) });
  /** parts: stacked bars, one row each; parts in a row share colours by position. each: rows are in different units, so every row is drawn full width */
  const parts = (title, names, rows, o = {}) => ({ type: 'parts', title, names, rows: rows.map(([label, values]) => ({ label, values, total: r9(sum(values)) })), unit: o.unit || '', caption: o.caption || '', each: !!o.each });
  const bars = (title, items, o = {}) => ({ type: 'bars', title, items, ref: o.ref || null, unit: o.unit || '', caption: o.caption || '' });
  /** lines: running totals over days, with the first day the predicate holds marked */
  function lines(title, o) {
    let meet = null;
    for (let d = 1; d <= o.max; d++) if (o.meet(d)) { meet = d; break; }
    const N = o.days || Math.ceil((meet || o.max) * 1.08);
    const step = o.step || Math.max(1, Math.ceil(N / 160));
    const xs = []; for (let t = 0; t <= N + 1e-9; t += step) xs.push(r9(t));
    return { type: 'lines', title, meet, xs, lines: o.lines.map((l) => ({ ...l, pts: xs.map((t) => l.f(t)) })), target: o.target || null, meetCap: o.meetCap || '', caption: o.caption || '' };
  }
  const grid = (title, rows, o = {}) => ({ type: 'grid', title, rows, groups: o.groups || [], small: !!o.small, caption: o.caption || '' });
  const rem = (title, rows, o = {}) => ({ type: 'rem', title, rows: rows.map(([n, d]) => ({ n, d, q: Math.floor(n / d), r: n % d })), caption: o.caption || '' });
  function jars(title, caps, start, moves) {
    const states = [start.slice()];
    for (const [a, b] of moves) {
      const s = states[states.length - 1].slice();
      const amt = Math.min(s[a], caps[b] - s[b]);
      if (amt <= 0) throw new Error('empty pour');
      s[a] -= amt; s[b] += amt; states.push(s);
    }
    return { type: 'jars', title, caps, states, moves };
  }

  // ---- shared puzzle patterns ----------------------------------------------------------------------
  const days = (d) => `நாள் ${d}`;
  const shrines = (start, mults, offer, cap) => flow('பூக்களின் பயணம்', start, mults.flatMap((m, i) => [
    M(m, i === 0 ? cap : ''), S(offer, `கோயில் ${i + 1}-இல் சாத்தல்`)]), { unit: 'பூ', startCap: 'கொண்டு வந்தவை', endCap: 'மீதி' });
  const ofWhole = (title, total, names, fracs, rest, unit) => {
    const vals = fracs.map((f) => r9(total * f)).concat(rest);
    return parts(title, names, [[`மொத்தம் ${fmt(total)}`, vals]], { unit });
  };
  const askPrice = (title, money, fr, who) => parts(title, ['மற்ற மூவரின் பணம்', 'தம் பணத்தில் ஒரு பங்கு'],
    money.map((m, i) => [`${who[i]} (${fr[i]})`, [sum(money) - m, r9(m * (fr[i] === '½' ? 1 / 2 : 1 / Number(fr[i].split('/')[1])))]]), { unit: 'பணம்', caption: 'நான்கு வரிகளும் ஒரே நீளம் — அதுவே விலை.' });
  const tri = (n, hi) => series(`1 + 2 + … + ${fmt(n)}`, range(1, n), { hi, xLabel: 'ஒவ்வொருவருக்கும்', caption: `படிக்கட்டு போல உயரும் கூட்டுத்தொகை = ${fmt(n)} × ${fmt(n + 1)} ÷ 2` });
  const queens = ['முதல்', 'இரண்டாம்', 'மூன்றாம்', 'நான்காம்', 'ஐந்தாம்', 'ஆறாம்', 'ஏழாம்', 'எட்டாம்'].map((s) => s + ' தேவி');
  const sons4 = ['மூத்தவன்', 'இரண்டாமவன்', 'மூன்றாமவன்', 'இளையவன்'];
  const chase = (title, slowName, slow, fastName, maxDay) => lines(title, {
    max: maxDay,
    meet: (d) => d * (d + 1) / 2 >= slow * d,
    lines: [{ label: `${slowName} — நாளுக்கு ${slow} காதம்`, f: (t) => slow * Math.floor(t) }, { label: `${fastName} — 1, 2, 3, … காதம்`, f: (t) => Math.floor(t) * (Math.floor(t) + 1) / 2 }],
    meetCap: 'பிடித்த நாள்', caption: `நாய் ஓடியது 1 + 2 + … + n = n(n+1)/2; இது ${slow} × n-க்குச் சமமாக n + 1 = ${2 * slow}.`,
  });
  const magicRows = (n, per) => {
    // queen i takes pairs (k, n+1−k) so every queen's pearls total the same
    const rows = [];
    for (let i = 0; i < n / per; i++) {
      const low = []; for (let j = 0; j < per / 2; j++) low.push(j % 2 === 0 ? j * (n / per) + i + 1 : (j + 1) * (n / per) - i);
      rows.push([...low, ...low.map((k) => n + 1 - k)].sort((a, b) => a - b));
    }
    return rows;
  };

  // ---- the puzzles --------------------------------------------------------------------------------
  const P = {
    'gift-1': () => { const s = series('நாள்தோறும் தானம் (360 நாள்)', range(1, 360), { xLabel: 'நாள்', unit: 'பொன்', caption: 'மொத்தம் = 360 × 361 ÷ 2' }); return { g: [s], check: { total: s.total } }; },
    'gift-2': () => { const v = []; for (let x = 1; x <= 65536; x *= 2) v.push(x); const s = series('ஒவ்வொரு நாளும் இருமடங்கு', v, { xLabel: 'நாள்', unit: 'பொன்', hi: [[v.length - 1, '65,536']], caption: 'மொத்தம் = இன்றையதன் இருமடங்கு − 1' }); return { g: [s], check: { days: v.length, total: s.total } }; },
    'mango-1': () => {
      const f = flow('நான்கு வாசல்கள்', 496, range(1, 4).map((i) => D(2, `வாசல் ${i}-இல் பாதி நின்றனர்`)), { unit: 'பேர்', startCap: 'மொத்தப் படை', endCap: 'தோப்புக்குள்' });
      const s = tri(31, [[30, '31']]);
      return { g: [f, s], check: { soldiers: 496, inside: f.end, mangoes: s.total }, ok: [['பழம் = படை', s.total === 496]] };
    },
    'mango-2': () => {
      const f = flow('பத்து வாசல்கள்', 2096128, range(1, 10).map((i) => D(2, `வாசல் ${i}`)), { unit: 'பேர்', startCap: 'மொத்தப் படை', endCap: 'தோட்டத்துக்குள்' });
      const s = tri(2047, []);
      return { g: [f, s], check: { soldiers: 2096128, firstGate: 2096128 - f.vals[1], inside: f.end, mangoes: s.total }, ok: [['பழம் = படை', s.total === 2096128]] };
    },
    'tower-1': () => {
      const f = flow('ஒவ்வொரு நிலையிலும் பாதி', 8640000, range(1, 8).map((i) => D(2, `நிலை ${i}`)), { unit: 'பேர்', endCap: '9-ஆம் நிலைக்கு' });
      const items = range(1, 8).map((i) => ({ label: `நிலை ${i}`, value: f.vals[i - 1] - f.vals[i] })).concat([{ label: 'நிலை 9', value: f.end }]);
      const b = bars('சாய்ந்த கோபுரம் — சமப்படுத்துமுன்', items.reverse(), { unit: 'பேர்', ref: { value: 8640000 / 9, label: 'சமமாக்கினால்' } });
      return { g: [f, b], check: { ninth: f.end, perLevel: 8640000 / 9 } };
    },
    'dogpig-1': () => { const l = chase('நாயும் பன்றியும்', 'பன்றி', 30, 'நாய்', 200); return { g: [l], check: { days: l.meet, distance: 30 * l.meet } }; },
    'dog-chases-boar-1': () => { const l = chase('நாயும் காட்டுப்பன்றியும்', 'காட்டுப்பன்றி', 100, 'நாய்', 400); return { g: [l], check: { days: l.meet } }; },
    'messengers-race-1': () => {
      const l = lines('இரு தூதர்கள்', { max: 100, meet: (d) => 25 * d >= 150 + 15 * d, lines: [{ label: 'முதல் தூதர் — 10 நாள் முன்னே, நாளுக்கு 15', f: (t) => 150 + 15 * t }, { label: 'இரண்டாம் தூதர் — நாளுக்கு 25', f: (t) => 25 * t }], meetCap: 'சந்திப்பு', caption: 'முன்னிலை 150 காதம்; நாளுக்கு 10 காதம் நெருங்குகிறார்.' });
      return { g: [l], check: { days: l.meet } };
    },
    'king-learns-verses-1': () => {
      const l = lines('கற்றதும் மறந்ததும்', { max: 2000, meet: (d) => d * 5 / 6 >= 700 - 1e-9, target: { value: 700, label: '700 செய்யுள்' }, lines: [{ label: 'கற்றவை (நாளுக்கு 1½)', f: (t) => 1.5 * t }, { label: 'மறந்தவை (நாளுக்கு ⅔)', f: (t) => 2 * t / 3 }, { label: 'நினைவில் நிற்பவை (நாளுக்கு ⅚)', f: (t) => 5 * t / 6 }], meetCap: 'நாள்', caption: '1½ − ⅔ = ⅚ செய்யுள் ஒரு நாளில்; 700 ÷ ⅚ = 840.' });
      return { g: [l], check: { days: l.meet } };
    },
    'chameleon-palm-tree-1': () => {
      const h = (t) => { const d = Math.floor(t); return t - d > 0 ? 8 * d + 12 : 8 * d; };
      const l = lines('பனையேறும் ஓணான் (விரலில்)', { max: 200, step: 0.5, meet: (d) => 8 * (d - 1) + 12 >= 768, target: { value: 768, label: 'உச்சி 768 விரல்' }, lines: [{ label: 'ஓணான் உயரம் — பகலில் 12 ஏறி, 4 வழுக்கும்', f: h }], meetCap: 'உச்சியை அடைந்த நாள்', caption: '32 முழம் = 64 சாண் = 768 விரல்; நாளுக்கு நிகர உயர்வு 8 விரல். கடைசி நாளில் வழுக்குவதற்கு முன்பே உச்சி.' });
      return { g: [l], check: { days: l.meet } };
    },
    'bulls-1': () => { const p = parts('1001 பணம் — மூன்று துறைகளுக்கு', ['9-க்கு 1', '7-க்கு 1', '5-க்கு 1'], [['2205 எருதுகள்', [2205 / 9, 2205 / 7, 2205 / 5]]], { unit: 'பணம்' }); return { g: [p], check: { bulls: 2205, post1: 245, post2: 315, post3: 441 }, ok: [['மொத்தம் 1001', p.rows[0].total === 1001]] }; },
    'bulls-2': () => {
      const taxed = 11250 * 7 / 10, tolls = [15, 9, 7, 5].map((k) => taxed / k), levy = 11250 * 8 / 10 * 2 / 10;
      const p = parts('5900 பணம் எங்கே போனது?', ['துறை 1', 'துறை 2', 'துறை 3', 'துறை 4', 'மகமை'], [['11,250 எருதுகள்', [...tolls, levy]]], { unit: 'பணம்' });
      return { g: [p], check: { bulls: 11250, tolls: sum(tolls), levy }, ok: [['மொத்தம் 5900', p.rows[0].total === 5900]] };
    },
    'sparrows-1': () => { const p = parts('நூறு ஆகும் வழி', ['பறந்தவை', 'அத்தனை', 'அதில் பாதி', 'அதில் பாதி', 'நீ'], [['100', [36, 36, 18, 9, 1]]], { unit: 'குருவி' }); return { g: [p], check: { sparrows: 36 }, ok: [['100', p.rows[0].total === 100]] }; },
    'lemons-1': () => { const p = ofWhole('எலுமிச்சை பங்கு', 360, ['நடனமாது ½', 'தம்பி ¼', 'மனைவி ⅛', 'மகன் 1/9', 'மீதி'], [1 / 2, 1 / 4, 1 / 8, 1 / 9], 5, 'பழம்'); return { g: [p], check: { lemons: p.rows[0].total } }; },
    'arrows-1': () => { const p = ofWhole('அம்புகள் போன இடம்', 420, ['படை ⅓', 'தேர் ¼', 'யானை ⅕', 'தளபதி ⅙', 'அரசன்', 'மீதி'], [1 / 3, 1 / 4, 1 / 5, 1 / 6], [15, 6], 'அம்பு'); return { g: [p], check: { arrows: p.rows[0].total } }; },
    'coconuts-1': () => { const p = ofWhole('தேங்காய் பங்கு', 72, ['மனைவி ½', 'பாட்டன் ¼', 'தாய் ⅛', 'தம்பி 1/9', 'மீதி'], [1 / 2, 1 / 4, 1 / 8, 1 / 9], 1, 'காய்'); return { g: [p], check: { coconuts: p.rows[0].total } }; },
    'broken-pearl-necklace-1': () => {
      const T = 5760, v = [T / 5 + T / 6, T / 3, T / 10 + T / 16, T / 8, 72];
      const p = parts('அறுந்த முத்துமாலை', ['தரை ⅕+⅙', 'மெத்தை ⅓', 'அரசன் 1/10+1/16', 'அரசி ⅛', 'சரத்தில்'], [[`${fmt(T)} முத்து`, v]], { unit: 'முத்து' });
      return { g: [p], check: { totalPearls: p.rows[0].total, floor: v[0], bed: v[1], king: v[2], queen: v[3] } };
    },
    'hundred-1': () => { const p = parts('நூறு காய், நூறு காசு', ['பறங்கி (5 காசு)', 'கத்தரி (20-க்கு 1)', 'வெள்ளரி (1 காசு)'], [['எண்ணிக்கை', [19, 80, 1]], ['விலை (காசு)', [95, 4, 1]]]); return { g: [p], check: { pumpkins: 19, brinjals: 80, cucumbers: 1 }, ok: [['100 காய்', p.rows[0].total === 100], ['100 காசு', p.rows[1].total === 100]] }; },
    'hundred-2': () => { const p = parts('நூறு ஆடை, நூறு பணம்', ['சித்தாடை (½)', 'புறச்சேலை (5)', 'பச்சவடம் (10)'], [['எண்ணிக்கை', [90, 9, 1]], ['விலை (பணம்)', [45, 45, 10]]]); return { g: [p], check: { small: 90, sari: 9, wrap: 1 }, ok: [['100', p.rows[0].total === 100], ['100 பணம்', p.rows[1].total === 100]] }; },
    'hundred-3': () => { const p = parts('இருபது விலங்கு, இருபது படி பால்', ['எருமை (4)', 'பசு (½)', 'ஆடு (¼)'], [['எண்ணிக்கை', [3, 15, 2]], ['பால் (படி)', [12, 7.5, 0.5]]]); return { g: [p], check: { buffaloes: 3, cows: 15, goats: 2 }, ok: [['20', p.rows[0].total === 20], ['20 படி', p.rows[1].total === 20]] }; },
    'flowers-1': () => { const f = shrines(7, [2, 2, 2], 8, 'குளத்தில்'); return { g: [f], check: { picked: 7, each: 8 }, ok: [['மீதி 0', f.end === 0]] }; },
    'flowers-2': () => { const f = shrines(31, [5, 5, 5], 125, 'நனைத்ததும்'); return { g: [f], check: { brought: 31, each: 125 }, ok: [['மீதி 0', f.end === 0]] }; },
    'flowers-3': () => { const f = shrines(61, [2, 2, 3, 6], 72, 'சுனையில்'); return { g: [f], check: { brought: 61, each: 72 }, ok: [['மீதி 0', f.end === 0]] }; },
    'flowers-4': () => { const f = shrines(5300614271, [10, 20, 30, 40, 50, 60, 70], 50400000000, 'பிள்ளையார் முன்'); return { g: [f], check: { brought: 5300614271 }, ok: [['மீதி 0', f.end === 0]] }; },
    'flowers-5': () => { const f = shrines(101001, [10, 100, 1000], 1000000, 'தீர்த்தம்'); return { g: [f], check: { picked: 101001, offered: 1000000 }, ok: [['மீதி 0', f.end === 0]] }; },
    'temple-flowers-1': () => { const f = shrines(1001, [10, 1000], 10000, 'கோயிலில்'); return { g: [f], check: { brought: 1001, offered: 10000 }, ok: [['மீதி 0', f.end === 0]] }; },
    'market-1': () => {
      const st = [50, 30, 10], m = [49, 28, 7];
      const a = parts('வெற்றிலை — காலையும் மாலையும்', ['காலையில் (7-க்கு 1 காசு)', 'மாலையில் (ஒன்று 3 காசு)'], st.map((s, i) => [['மூத்தவன்', 'நடுவன்', 'இளையவன்'][i], [m[i], s - m[i]]]), { unit: 'இலை' });
      const b = parts('கொண்டு வந்த காசு', ['காலை', 'மாலை'], st.map((s, i) => [['மூத்தவன்', 'நடுவன்', 'இளையவன்'][i], [m[i] / 7, (s - m[i]) * 3]]), { unit: 'காசு', caption: 'மூவருக்கும் 10 காசு.' });
      return { g: [a, b], check: { eldest: 49, middle: 28, youngest: 7 }, ok: b.rows.map((r) => ['10 காசு', r.total === 10]) };
    },
    'market-2': () => {
      const ks = range(1, 10).reverse(), first = ks.map((k) => 2 * k - 1);
      const a = parts('மிளகு (பலம்) — முதல் விலையிலும் பிறகும்', ['முதல் விலையில் விற்றது', 'மீதி (பின்னர் விற்றது)'], ks.map((k, i) => [`${k} பணம் பெற்றவன்`, [r9(first[i] * 5.25), r9(10 * k - first[i] * 5.25)]]), { unit: 'பலம்', caption: 'பத்துப் பேரும் கொண்டு வந்தது 20 பணம்.' });
      const ok = ks.map((k, i) => ['20 பணம்', r9(first[i] + (10 * k - first[i] * 5.25) * 4) === 20]);
      return { g: [a], check: { eldestFirstSale: first[0], eldestLeft: a.rows[0].values[1], youngestLeft: a.rows[9].values[1] }, ok };
    },
    'market-3': () => {
      const st = [100, 75, 50, 25], x = st.map((s) => (8 * s - 100) / 10);
      const a = parts('பாக்கு (பலம்)', ['முதல் விலையில் (1⅜ பலம் = 1 பணம்)', 'பின் விலையில் (⅛ பலம் = 1 பணம்)'], st.map((s, i) => [sons4[i], [x[i] * 1.375, s - x[i] * 1.375]]), { unit: 'பலம்' });
      const b = parts('கொண்டு வந்த பணம்', ['முதல் விலை', 'பின் விலை'], st.map((s, i) => [sons4[i], [x[i], (s - x[i] * 1.375) * 8]]), { unit: 'பணம்' });
      return { g: [a, b], check: { eldest: x[0], second: x[1], third: x[2], youngest: x[3] }, ok: b.rows.map((r) => ['100', r9(r.total) === 100]) };
    },
    'market-4': () => {
      const goods = [[11461, 39], [73, 42]];
      const a = parts('சரக்கு (பலம்)', ['காலை (73 பலம் = 1 பணம்)', 'மாலை (1 பலம் = 52 பணம்)'], [['மூத்தவன்', goods[0]], ['இளையவன்', goods[1]]], { unit: 'பலம்' });
      const b = parts('பெற்ற பணம்', ['காலை', 'மாலை'], goods.map((g, i) => [['மூத்தவன்', 'இளையவன்'][i], [g[0] / 73, g[1] * 52]]), { unit: 'பணம்', caption: 'சரக்கில் சிறு பகுதியே மாலையில் — ஆனால் பணத்தில் பெரும்பங்கு அதுவே.' });
      return { g: [a, b], check: { elderMorning: 11461, elderEvening: 39, youngerMorning: 73, youngerEvening: 42 }, ok: [['சரக்கு', a.rows[0].total === 11500 && a.rows[1].total === 115], ['2185', b.rows.every((r) => r.total === 2185)]] };
    },
    'ants-eat-sesame-1': () => { const f = flow('ஒரு கலம் எள்', 1, [M(96, 'நாழி'), M(115200, 'எள்'), D(5, 'எறும்புக்கு 5')], { startCap: 'கலம்', endCap: 'எறும்புகள்' }); return { g: [f], check: { ants: f.end } }; },
    'lotus-pond-1': () => { const f = flow('800 கோல் ஆழம்', 800, [M(16, 'சாண்'), M(12, 'விரல்'), M(8, 'நெல்'), M(8, 'எள்')], { startCap: 'கோல்', endCap: 'எள் = நாட்கள்' }); return { g: [f], check: { days: f.end } }; },
    'cat-drinks-milk-1': () => { const f = flow('முந்திரிப் பூனை', 6.05, [M(40, 'செவிடு'), D(320, 'முந்திரி = 1/320')], { startCap: 'படி (முழுப் பூனை)', endCap: 'செவிடு' }); return { g: [f], check: { milk: f.end } }; },
    'kiluvai-birds-paddy-1': () => { const f = flow('500 கலம் விதை நெல்', 500, [M(12, 'மரக்கால்'), M(8, 'நாழி'), M(8, 'ஆழாக்கு'), M(5, 'செவிடு'), M(360, 'நெல்'), D(4, 'குருவிக்கு 4')], { startCap: 'கலம்', endCap: 'கிளுவைகள்' }); return { g: [f], check: { birds: f.end } }; },
    'pit-digger-wages-1': () => { const f = flow('ஆள் உயரம் எத்தனை எள்?', 1, [M(8, 'சாண்'), M(12, 'விரல்'), M(8, 'நெல்'), M(8, 'எள்'), M(8, 'எள்ளுக்கு 8 கலம்')], { startCap: 'ஆள் உயரம்', endCap: 'கலம் நெல்' }); return { g: [f], check: { wage: f.end } }; },
    'price-of-loads-1': () => { const f = flow('பாரத்திலிருந்து துலாத்துக்கு', 56, [D(20, '1 துலாம்'), M(7.5, '7½ துலாம்')], { unit: 'பணம்', startCap: '1 பாரம்' }); return { g: [f], check: { price: f.end } }; },
    'horse-price-by-marks-1': () => { const f = flow('இலக்கணங்களுக்கு விலை', 50, [D(40, '4 × 10 இலக்கணம்'), M(56, '7 × 8 இலக்கணம்')], { unit: 'பொன்', startCap: '4 குதிரை' }); return { g: [f], check: { price: f.end } }; },
    'dancers-pay-1': () => { const f = flow('ஆள் × வயதுக்குக் கூலி', 10, [D(80, '8 பேர் × 10 வயது'), M(56, '7 பேர் × 8 வயது')], { unit: 'பொன்' }); return { g: [f], check: { pay: f.end } }; },
    'lamp-wicks-1': () => { const f = flow('இழை × விளக்கு × நாழிகை', 225, [M(48, 'எண்ணெய் ⅛ → 6: 48 மடங்கு'), D(1800, '240 விளக்கு × 7½ நாழிகை')], { startCap: '3 × 5 × 15', endCap: 'இழைகள்' }); return { g: [f], check: { threads: f.end } }; },
    'sandalwood-block-1': () => { const f = flow('நீளம் × அகலம் × மணம்', 4500, [D(600, '100 × 6 × 1'), M(1080, '80 × 9 × 1½')], { unit: 'பொன்' }); return { g: [f], check: { price: f.end } }; },
    'giant-sweet-cube-1': () => { const f = flow('30 சாண் கனசதுரம்', 30, [M(30, 'ஒரு அடுக்கு'), M(30, 'நாட்கள்'), D(360, 'ஆண்டுகள்')], { startCap: 'ஒரு வரிசை' }); return { g: [f], check: { days: f.vals[2], years: f.end } }; },
    'krishna-saree-pond-1': () => {
      const f = flow('குளத்தின் ஓரம்', 576, [M(4, 'சுற்றளவு (முழம்)'), M(3, 'ஒரு முழத்துக்கு 3 பெண்கள்')], { startCap: 'ஒரு பக்கம் (முழம்)', endCap: 'பெண்கள்' });
      return { g: [f], check: { side: 576, perimeter: f.vals[1], women: f.end }, ok: [['பரப்பு = சேலைகள்', 576 * 576 === f.end * 16 * 3]] };
    },
    'elephant-herd-1': () => { const f = flow('பிரிந்து பிரிந்து …', 9450, [D(3, 'புனங்கள்'), D(5, 'வழிகள்'), D(7, 'குளங்கள்'), D(9, 'சோலைகள்'), D(10, 'வாசல்கள்')], { unit: 'யானை', endCap: 'ஒவ்வொரு குழுவிலும்' }); return { g: [f], check: { elephants: 9450 }, ok: [['1', f.end === 1]] }; },
    'horses-ten-forts-1': () => { const r = rem('2520 — ஒவ்வொரு கோட்டையிலும் மீதியின்றி', range(2, 10).map((d) => [2520, d]), { caption: '2520 = 1 முதல் 10 வரை எல்லா எண்களின் மீ.பொ.ம.' }); return { g: [r], check: { horses: 2520, perGateFort10: 2520 / 10 }, ok: [['மீதி 0', r.rows.every((x) => x.r === 0)]] }; },
    'necklace-1': () => { const r = rem('மாலை 300 முத்து', [...range(2, 7).map((d) => [300, d]), [301, 7]], { caption: '7-க்கு ஒன்று குறைவு; தனியே வைத்த முத்தைச் சேர்த்தால் 301 = 7 × 43.' }); return { g: [r], check: { total: 301, each: 301 / 7 }, ok: [['2–6', r.rows.slice(0, 5).every((x) => x.r === 0)], ['7', r.rows[5].r === 6 && r.rows[6].r === 0]] }; },
    'thieves-1': () => { const r = rem('22,522 — மீதிகள்', [3, 5, 7, 9, 11, 13, 15].map((d) => [22522, d]), { caption: 'ஒவ்வொரு முறையும் மீதி வகுஎண்ணில் பாதிக்கு ஒன்று குறைவு.' }); return { g: [r], check: { loot: 22522 }, ok: r.rows.map((x) => ['மீதி', x.r === (x.d - 1) / 2]) }; },
    'woodapple-1': () => { const r = rem('119 விளாம்பழம்', range(2, 7).map((d) => [119, d]), { caption: 'ஒன்று சேர்த்தால் 120 — 2 முதல் 6 வரை எல்லாவற்றாலும் வகுபடும்.' }); return { g: [r], check: { fruits: 119 }, ok: r.rows.map((x) => ['மீதி', x.r === (x.d === 7 ? 0 : x.d - 1)]) }; },
    'oil-mongers-1': () => { const j = jars('ஏழு ஊற்றல்கள்', [8, 5, 3], [8, 0, 0], [[0, 1], [1, 2], [2, 0], [1, 2], [0, 1], [1, 2], [2, 0]]); const last = j.states[j.states.length - 1]; return { g: [j], check: { share: last[0], minPours: j.moves.length }, ok: [['4,4,0', last.join() === '4,4,0']] }; },
    'fort-four-gates-horses-1': () => {
      const st = [[125, 225, 305, 369]];
      for (let a = 0; a < 4; a++) { const s = st[st.length - 1].slice(), y = s[a]; for (let i = 0; i < 4; i++) if (i !== a) { s[i] -= y; s[a] += y; } st.push(s); }
      const names = ['கிழக்கு', 'தெற்கு', 'மேற்கு', 'வடக்கு'];
      const p = parts('ஒவ்வொரு தாக்குதலுக்குப் பின்னும்', names, st.map((s, i) => [i ? `${names[i - 1]} தாக்குதல் பின்` : 'தொடக்கம்', s]), { unit: 'குதிரை', caption: 'மொத்தம் மாறாது (1024); கடைசியில் நான்கும் 256.' });
      return { g: [p], check: { east: 125, south: 225, west: 305, north: 369, total: 1024 }, ok: [['256 ×4', st[4].every((x) => x === 256)]] };
    },
    'ship-1': () => {
      const st = [[6735, 3375, 1695, 855, 435, 225, 120]];
      for (let a = 0; a < 7; a++) { const s = st[st.length - 1].slice(); for (let i = 0; i < 7; i++) if (i !== a) { s[a] -= s[i]; s[i] *= 2; } st.push(s); }
      const p = parts('தேங்காய் கைமாறும் வரிசை', range(1, 7).map((i) => `கப்பல் ${i}`), st.map((s, i) => [i ? `கப்பல் ${i} கொடுத்த பின்` : 'தொடக்கம்', s]), { unit: 'காய்', caption: 'மொத்தம் 13,440 மாறாது; கடைசியில் ஒவ்வொன்றிலும் 1,920.' });
      const c = {}; st[0].forEach((v, i) => { c['ship' + (i + 1)] = v; });
      return { g: [p], check: c, ok: [['1920', st[7].every((x) => x === 1920)]] };
    },
    'price-of-a-pearl-1': () => { const m = [24, 18, 16, 15], p = askPrice('நான்கு மகன்கள் சொன்ன விலை', m, ['½', '1/3', '1/4', '1/5'], sons4); return { g: [p], check: { son1: 24, son2: 18, son3: 16, son4: 15, price: p.rows[0].total }, ok: [['சம விலை', p.rows.every((r) => r.total === 61)]] }; },
    'price-of-an-elephant-1': () => { const m = [480, 360, 320, 280], p = askPrice('நான்கு மந்திரிகள் சொன்ன விலை', m, ['½', '1/3', '1/4', '1/7'], ['முதல் மந்திரி', 'இரண்டாம்', 'மூன்றாம்', 'நான்காம்']); return { g: [p], check: { m1: 480, m2: 360, m3: 320, m4: 280, price: p.rows[0].total }, ok: [['சம விலை', p.rows.every((r) => r.total === 1200)], ['1440', sum(m) === 1440]] }; },
    'horse-four-merchants-1': () => {
      const m = [480, 450, 432, 420], fr = [4, 5, 6, 7];
      const p = parts('குதிரைக்குக் கொடுத்ததும் மீதியும்', ['குதிரைக்கு', 'மீதி'], m.map((x, i) => [`செட்டி ${i + 1} (1/${fr[i]})`, [x / fr[i], x - x / fr[i]]]), { unit: 'பணம்' });
      return { g: [p], check: { c1: 480, c2: 450, c3: 432, c4: 420, price: sum(p.rows.map((r) => r.values[0])) }, ok: [['360', p.rows.every((r) => r.values[1] === 360)]] };
    },
    'four-brothers-gem-trade-1': () => {
      const p = parts('பரிமாற்றத்துக்குப் பின்', ['தம்மிடம் மீந்தவை', 'மூவரிடமிருந்து பெற்றவை'], [['மூத்தவன் (97 முத்து)', [485, 680]], ['இரண்டாமவன் (5 மாணிக்கம்)', [600, 565]], ['மூன்றாமவன் (2 வைரம்)', [960, 205]], ['நான்காமவன் (7 நீலம்)', [560, 605]]], { unit: 'பணம்' });
      return { g: [p], check: { total: 500 + 960 + 2400 + 800, each: p.rows[0].total, pearlsKept: 97 }, ok: [['சமம்', p.rows.every((r) => r.total === 1165)]] };
    },
    'cattle-1': () => { const p = parts('போட்ட பணம், பெற்ற மாடு', ['முதலாமவன்', 'இரண்டாமவன்'], [['பணம்', [80, 32]], ['மாடுகள்', [70, 28]]]); return { g: [p], check: { first: 70, second: 28 }, ok: [['98', p.rows[1].total === 98], ['விகிதம்', 80 * 28 === 32 * 70]] }; },
    'mango-3': () => { const p = parts('மாம்பழப் பங்கு', ['அறுத்தவன்', 'பொறுக்கியவன்'], [['முதலில் (2 : 1)', [4, 2]], ['ஒன்று கொடுத்த பின்', [3, 3]]], { unit: 'பழம்' }); return { g: [p], check: { total: 6, picker: 4 } }; },
    'bees-1': () => {
      const g = grid('வண்டுகளும் தாமரைகளும்', [['🪷🐝', '🪷🐝', '🪷🐝', '🐝'], ['🪷🐝🐝', '🪷🐝🐝', '🪷', '']].map((r, i) => r.map((t) => ({ t, g: i }))), { groups: ['பூவுக்கு ஒரு வண்டு — ஒரு வண்டு மிச்சம்', 'பூவுக்கு இரண்டு — ஒரு பூ வெறுமை'] });
      return { g: [g], check: { bees: 4, flowers: 3 } };
    },
    'square-pearl-strings-1': () => { const g = grid('361 முத்து = 19 × 19', range(1, 19).map(() => range(1, 19).map(() => ({ t: '', g: 0 }))), { small: true, groups: ['ஒரு வரிசை = ஒரு வடம்'] }); return { g: [g], check: { strings: 19, perString: 19 }, ok: [['361', 19 * 19 === 361]] }; },
    'nine-pearls-three-queens-1': () => {
      const rows = [[2, 7, 6], [9, 5, 1], [4, 3, 8]];
      const g = grid('மூன்று தேவியருக்கு ஒன்பது முத்து (விலை பணத்தில்)', rows.map((r, i) => r.map((t) => ({ t, g: i }))), { groups: queens.slice(0, 3).map((q, i) => `${q} — ${sum(rows[i])}`) });
      return { g: [g], check: { pearls: 3, value: sum(rows[0]) }, ok: [['15', rows.every((r) => sum(r) === 15)], ['1–9', rows.flat().sort((a, b) => a - b).join() === range(1, 9).join()]] };
    },
    'sixty-four-pearls-eight-queens-1': () => {
      const rows = magicRows(64, 8);
      const g = grid('எட்டுத் தேவியர், அறுபத்து நான்கு முத்து', rows.map((r, i) => r.map((t) => ({ t, g: i }))), { groups: queens.map((q) => `${q} — 260`), caption: 'k-உம் 65 − k-உம் சேர்ந்த நான்கு இணைகள் — ஒவ்வொரு இணையும் 65.' });
      return { g: [g], check: { total: sum(range(1, 64)), pearls: 8, value: sum(rows[0]) }, ok: [['260', rows.every((r) => sum(r) === 260)], ['1–64', rows.flat().sort((a, b) => a - b).join() === range(1, 64).join()]] };
    },
    'buffalo-milk-square-1': () => {
      const rows = magicRows(16, 4);
      const g = grid('பதினாறு எருமைகள் (நாழி பால்)', rows.map((r, i) => r.map((t) => ({ t, g: i }))), { groups: queens.slice(0, 4).map((q) => `${q} — 34 நாழி`), caption: 'k-உம் 17 − k-உம் ஓர் இணை; ஒவ்வொருத்திக்கும் இரண்டு இணைகள்.' });
      return { g: [g], check: { buffaloes: 4, milk: sum(rows[0]) }, ok: [['34', rows.every((r) => sum(r) === 34)], ['1–16', rows.flat().sort((a, b) => a - b).join() === range(1, 16).join()]] };
    },
    'gold-bars-three-sons-1': () => {
      const rows = [Array(8).fill('½'), [...Array(4).fill('¾'), ...Array(4).fill('¼')], [...Array(4).fill('¾'), ...Array(4).fill('¼')]];
      const val = { '¼': 0.25, '½': 0.5, '¾': 0.75 };
      const g = grid('வெட்டாமல் பங்கிடுதல் (மாத்து)', rows.map((r, i) => r.map((t) => ({ t, g: i }))), { groups: ['மூத்தவன் — 4 மாத்து', 'இரண்டாமவன் — 4 மாத்து', 'இளையவன் — 4 மாத்து'] });
      return { g: [g], check: { bars: 8, value: sum(rows[0].map((t) => val[t])), threeQuarter: 4 }, ok: [['4', rows.every((r) => sum(r.map((t) => val[t])) === 4)]] };
    },
    'four-balance-weights-1': () => { const b = bars('நான்கு கற்கள் (பணவிடை)', [0.25, 0.75, 2.25, 6.75].map((v, i) => ({ label: `கல் ${i + 1}`, value: v })), { caption: 'ஒவ்வொன்றும் முந்தியதன் மும்மடங்கு; கூட்டுத்தொகை 10. கல்லை எதிர்த் தட்டிலோ பொன்னுடனோ வைத்து ¼ முதல் 10 வரை எல்லாம் நிறுக்கலாம்.' }); return { g: [b], check: { w1: 0.25, w2: 0.75, w3: 2.25, w4: 6.75 }, ok: [['10', sum(b.items.map((x) => x.value)) === 10]] }; },
    'horse-trader-four-kings-1': () => {
      const f = flow('நான்கு அரண்மனைகள்', 61, range(1, 4).flatMap((i) => [S(1, `அரசன் ${i}: வாயிலில்`), D(2, 'அரசனுக்குப் பாதி'), S(1, 'வெளியே')]), { unit: 'குதிரை', endCap: 'வீட்டுக்கு' });
      return { g: [f], check: { horses: 61 }, ok: [['1', f.end === 1]] };
    },
    'three-houses-gatekeepers-1': () => {
      const f = flow('மூன்று வீடுகள்', 2.625, range(1, 3).flatMap((i) => [S(1, `வீடு ${i}: நுழைய`), M(2, 'பரிசு'), S(1, 'வெளியேற')]), { unit: 'பணம்', endCap: 'வெறுங்கை' });
      return { g: [f], check: { money: 2.625 }, ok: [['0', f.end === 0]] };
    },
    'three-markets-tolls-1': () => {
      const f = flow('மூன்று பேட்டைகள்', 6.85, [4, 5, 6].flatMap((m, i) => [S(m, `பேட்டை ${i + 1}: நுழைவு`), M(m, 'வணிகம்'), S(m, 'வெளியேற')]), { unit: 'பணம்', endCap: 'ஒன்றுமில்லை' });
      return { g: [f], check: { capital: 6.85 }, ok: [['0', f.end === 0]] };
    },
    'lemons-2': () => {
      const f = flow('ஐந்து வாயிற்காவலர்கள்', 94, range(1, 5).map((i) => St('½ + 1', `காவலன் ${i}`, (v) => v - (v / 2 + 1))), { unit: 'பழம்', endCap: 'அரசனுக்கு' });
      return { g: [f], check: { lemons: 94 }, ok: [['1', f.end === 1]] };
    },
    'sweets-1': () => {
      const f = flow('இரவில் நடந்தது', 25, range(1, 3).flatMap((i) => [S(1, `மருமகன் ${i}: நண்பனுக்கு`), St('−⅓', 'தின்றது', (v) => v * 2 / 3)]), { unit: 'பணியாரம்', endCap: 'காலையில்' });
      return { g: [f], check: { cakes: 25, morning: f.end / 3 }, ok: [['முழு எண்', f.vals.every(Number.isInteger)]] };
    },
    'groom-friends-sweets-1': () => {
      const f = flow('இரவில் நடந்தது', 81, range(1, 2).map((i) => St('−⅓', `நண்பன் ${i}`, (v) => v * 2 / 3)), { unit: 'பணியாரம்', endCap: 'காலையில் நால்வருக்கு' });
      return { g: [f], check: { sweets: 81 }, ok: [['9 வீதம்', f.end / 4 === 9]] };
    },
    'betel-servers-sweets-1': () => {
      const f = flow('நான்கு நண்பர்கள்', 765, range(1, 4).flatMap((i) => [S(1, `நண்பன் ${i}: ஏவலனுக்கு`), St('−¼', 'எடுத்தது', (v) => v * 3 / 4)]), { unit: 'பணியாரம்', endCap: 'கடைசிப் பங்கீடு' });
      return { g: [f], check: { sweets: 765, finalShare: f.end / 4 }, ok: [['முழு எண்', f.vals.every(Number.isInteger)]] };
    },
    'lemons-3': () => {
      const f = flow('நான்கு தேவியர்', 522, [S(1, 'அரசன் வைத்தது'), ...range(1, 4).flatMap((i) => [S(i, `தேவி ${i}: பிள்ளைகளுக்கு`), St('−¼', 'எடுத்தது', (v) => v * 3 / 4)]), A(1, 'அரசனின் பழம்')], { unit: 'பழம்', endCap: 'நால்வருக்கு' });
      return { g: [f], check: { lemons: 522, share: f.end / 4 }, ok: [['முழு எண்', f.vals.every(Number.isInteger)]] };
    },
    'pearls-1': () => {
      const f = flow('இரவில் ஏழு தேவியர்', 5764801, range(1, 7).map((i) => St('−⅐', `தேவி ${i}`, (v) => v * 6 / 7)), { unit: 'முத்து', endCap: 'காலையில் எழுவருக்கு' });
      return { g: [f], check: { total: 5764801, firstQueen: 5764801 / 7, morning: f.end / 7 }, ok: [['முழு எண்', f.vals.every(Number.isInteger)]] };
    },
    'servants-1': () => {
      const f = flow('நான்கு கோட்டைகள்', 28680, [St('½ நிற்க', 'கோட்டை 1', (v) => v / 2), St('⅔ நிற்க', 'கோட்டை 2', (v) => v / 3), St('¾ நிற்க', 'கோட்டை 3', (v) => v / 4), St('⅘ நிற்க', 'கோட்டை 4', (v) => v / 5)], { unit: 'பேர்', startCap: 'படை', endCap: 'உள்ளே' });
      const s = tri(239, [[238, '239']]);
      const c = { army: 28680, inside: f.end }; range(1, 4).forEach((i) => { c['fort' + i] = f.vals[i - 1] - f.vals[i]; });
      return { g: [f, s], check: c, ok: [['சம்பளம் = படை', s.total === 28680]] };
    },
    'milk-1': () => { const v = range(1, 24).map((k) => r9(k * 240 / 300)); const s = series('24 வாசல்காரர்கள் செலுத்தியது', v, { xLabel: 'வாசல்', unit: 'பணம்', hi: [[4, '4'], [23, '19.2']], caption: '1 + 2 + … + 24 = 300 பங்கு; 24 பொன் = 240 பணம்; ஒரு பங்கு ⅘ பணம்.' }); return { g: [s], check: { shares: 300, perShare: v[0], fifth: v[4], last: v[23] }, ok: [['240', s.total === 240]] }; },
    'sugarcane-1': () => { const v = range(0, 11).map((k) => r9(1.275 - k * 0.05)); const s = series('அடியிலிருந்து நுனி வரை (12 கணு)', v, { xLabel: 'கணு', unit: 'பணம்', hi: [[0, '1.275'], [11, '0.725']] }); return { g: [s], check: { bottom: v[0], top: v[11] }, ok: [['12 பணம்', s.total === 12]] }; },
    'chemakalam-1': () => { const v = range(1, 7).map((k) => k * 10.5 / 28); const s = series('ஏழு வளையங்கள் (உள்ளிருந்து வெளியே)', v, { xLabel: 'வளையம்', unit: 'பலம்', hi: [[0, '⅜'], [3, '1½'], [6, '2⅝']], caption: '1 + 2 + … + 7 = 28 பங்கு; 10½ ÷ 28 = ⅜ பலம்.' }); return { g: [s], check: { ring1: v[0], ring4: v[3], ring7: v[6] }, ok: [['10½', s.total === 10.5]] }; },
    'herdsman-1': () => { const v = range(1, 360).map((d) => 360 - d); const s = series('நாள்தோறும் மேய்ந்த பசுக்கள்', v, { xLabel: 'நாள்', unit: 'பசு', caption: 'முக்கோணப் பரப்பு = 359 × 360 ÷ 2 பசு-நாள்; 360-க்கு 1 பணம்.' }); return { g: [s], check: { cowDays: s.total, wage: s.total / 360 } }; },
    'queens-flowers-1': () => {
      const f = flow('ஒரு தேவியின் பங்கு', 3000, [St('−(½+⅕+¼)', 'சிவன், முருகன், பிள்ளையார்', (v) => v / 20), St('−(½+⅕+1/10)', 'தந்தை, தோழி, கணவன்', (v) => v / 5), S(29, 'தானம் 20, பிள்ளை 9')], { unit: 'பூ', endCap: 'தனக்கு' });
      const p = parts('மூவர் பறித்தவை', ['முதல்', 'இரண்டாம்', 'மூன்றாம்'], [['9000 பூ', [2997, 3000, 3003]]], { unit: 'பூ' });
      return { g: [p, f], check: { queen1: 2997, queen2: 3000, queen3: 3003 }, ok: [['1', f.end === 1], ['9000', p.rows[0].total === 9 * 1000]] };
    },
    // ---- from the 1868 printing ----
    'forty-nine-pearls-seven-queens-1': () => {
      // the seven shares printed with the problem (p. 37): write 1–49 seven to a row; each share is one slanting line of that square
      const rows = [[1, 9, 17, 25, 33, 41, 49], [10, 18, 26, 34, 42, 43, 2], [19, 27, 35, 36, 44, 3, 11], [39, 47, 6, 14, 15, 23, 31], [30, 38, 46, 5, 13, 21, 22], [28, 29, 37, 45, 4, 12, 20], [48, 7, 8, 16, 24, 32, 40]];
      const slant = (v) => (((v - 1) % 7 - Math.floor((v - 1) / 7)) % 7 + 7) % 7;
      const g = grid('ஏழு தேவியர், நாற்பத்தொன்பது முத்து — நூல் தரும் பங்கீடு', rows.map((r, i) => r.map((t) => ({ t, g: i }))), { groups: queens.slice(0, 7).map((q) => `${q} — 175`), caption: '1 முதல் 49 வரை வரிசைக்கு ஏழாக எழுதினால், ஒவ்வொரு பங்கும் ஒரு சாய்வு வரிசை: ஒவ்வொரு முறையும் 8 கூடுகிறது.' });
      // the second sharing, from the table later in the book (pp. 58–59): each row starts 7 lower than the last and climbs by 6, wrapping at 49
      const rows2 = [[7, 13, 19, 25, 31, 37, 43], [49, 6, 12, 18, 24, 30, 36], [42, 48, 5, 11, 17, 23, 29], [35, 41, 47, 4, 10, 16, 22], [28, 34, 40, 46, 3, 9, 15], [21, 27, 33, 39, 45, 2, 8], [14, 20, 26, 32, 38, 44, 1]];
      const g2 = grid('நூலின் பிற்பகுதியில் உள்ள இன்னொரு பங்கீடு', rows2.map((r, i) => r.map((t) => ({ t, g: i }))), { groups: queens.slice(0, 7).map((q) => `${q} — 175`), caption: 'ஒவ்வொரு வரிசையிலும் 6 வீதம் கூடுகிறது; 49-ஐத் தாண்டினால் 49 கழிகிறது. இரண்டு பங்கீட்டிலும் வரிசைகளின் கூட்டுத்தொகை மட்டுமே சமம்.' });
      const whole = (rs) => rs.flat().sort((x, y) => x - y).join() === range(1, 49).join();
      return { g: [g, g2], check: { total: sum(range(1, 49)), pearls: rows[0].length, value: sum(rows[0]) }, ok: [
        ['175', rows.every((r) => sum(r) === 175) && rows2.every((r) => sum(r) === 175)], ['1–49', whole(rows) && whole(rows2)],
        ['சாய்வு', rows.every((r) => r.every((v) => slant(v) === slant(r[0]))) && new Set(rows.map((r) => slant(r[0]))).size === 7],
        ['+6', rows2.every((r, i) => r.every((v, j) => v === (((7 - 7 * i + 6 * j - 1) % 49) + 49) % 49 + 1))]] };
    },
    'servant-ten-rings-1': () => {
      const w = [1, 2, 4, 8, 16, 32, 64, 128, 90, 15];
      // the fewest rings that make each wage from 1 to 360
      const best = Array(361).fill(Infinity); best[0] = 0;
      for (const x of w) for (let s = 360; s >= x; s--) best[s] = Math.min(best[s], best[s - x] + 1);
      const b = bars('பத்து மோதிரங்கள் (வராகனெடை)', w.map((v, i) => ({ label: `மோதிரம் ${i + 1}`, value: v })), { caption: 'முதல் எட்டும் இரட்டித்துச் செல்கின்றன — மொத்தம் 255; 90, 15 சேர 360. 1 முதல் 360 வரை எந்த நாளுக்கும் கூலி அமையும்.' });
      return { g: [b], check: { eight: sum(w.slice(0, 8)), rest: sum(w.slice(8)), rings100: best[100] }, ok: [['360', sum(w) === 360], ['1–360', best.every((n) => n <= w.length)]] };
    },
    'paddy-buy-sell-profit-1': () => {
      const am = flow('காலை: 10 மரக்கால் வாங்கி, 8 வீதம் விற்றது', 10, [S(8, 'விற்றதும் போட்ட 1 பணம் திரும்பியது'), D(8, '8 மரக்கால் = 1 பணம்')], { startCap: 'மரக்கால்', endCap: 'லாபம் (பணம்)' });
      const pm = flow('மாலை: 8 மரக்கால் வாங்கி, 10 வீதம் விற்றது', 10, [S(8, 'கையில் இருந்தது'), D(10, '10 மரக்கால் = 1 பணம்')], { startCap: 'மரக்கால்', endCap: 'நட்டம் (பணம்)' });
      const net = r9(am.end - pm.end);
      const b = bars('லாபமும் நட்டமும்', [{ label: 'காலை லாபம்', value: am.end }, { label: 'மாலை நட்டம்', value: pm.end }, { label: 'நிகர லாபம்', value: net }], { unit: 'பணம்', caption: 'இரு வேளையிலும் வித்தியாசம் 2 மரக்கால்; ஆனால் அதன் விலை காலையில் ¼, மாலையில் 1/5.' });
      return { g: [am, pm, b], check: { morning: am.end, evening: pm.end, net } };
    },
    'four-farmers-tax-share-1': () => {
      const land = [6.75, 5.25, 4.5, 7.5], tax = land.map((x) => r9(x * 100 / sum(land)));
      const p = parts('நிலத்துக்கு ஏற்ப இறை', ['முதலாமவன்', 'இரண்டாமவன்', 'மூன்றாமவன்', 'நான்காமவன்'], [['நிலம் (வேலி)', land], ['இறை (பொன்)', tax]], { each: true, caption: 'இரண்டு பட்டைகளிலும் பங்குகளின் விகிதம் ஒன்றே: 24 வேலிக்கு 100 பொன்.' });
      return { g: [p], check: { first: tax[0], second: tax[1], third: tax[2], fourth: tax[3] }, ok: [['24', p.rows[0].total === 24], ['100', p.rows[1].total === 100]] };
    },
    'tax-collector-overcharge-1': () => {
      const took = [2, 3, 4, 6].map((k) => 60 / k), fair = took.map((x) => r9(x * 60 / sum(took)));
      const p = parts('வாங்கியதும் செலுத்த வேண்டியதும்', ['½ பங்கு', '⅓ பங்கு', '¼ பங்கு', '⅙ பங்கு'], [['வாங்கியது', took], ['சரியான பங்கு', fair]], { unit: 'பணம்' });
      return { g: [p], check: { collected: p.rows[0].total, half: fair[0], third: fair[1], quarter: fair[2], sixth: fair[3] }, ok: [['60', p.rows[1].total === 60]] };
    },
  };

  // ---- renderers (HTML/SVG; colours come from CSS: .pa-c0 … .pa-c7) -----------------------------
  const C = (i) => `pa-c${i % 8}`;
  const u = (unit) => (unit ? ` <small>${esc(unit)}</small>` : '');
  const cap = (s) => (s ? `<p class="pa-cap">${esc(s)}</p>` : '');
  const R = {
    flow(g) {
      const step = Math.min(220, 2400 / (2 * g.vals.length)), dl = (k) => `style="--d:${Math.round(k * step)}ms"`;
      const node = (v, i) => `<span class="pa-node ${i === 0 ? 'first' : ''} ${i === g.vals.length - 1 ? 'last' : ''}" ${dl(2 * i)}>${fmt(v)}${i === 0 && g.startCap ? `<small>${esc(g.startCap)}</small>` : ''}${i === g.vals.length - 1 && g.endCap ? `<small>${esc(g.endCap)}</small>` : ''}</span>`;
      let h = node(g.vals[0], 0);
      g.steps.forEach((s, i) => { h += `<span class="pa-op" ${dl(2 * i + 1)}><b>${esc(s.op)}</b>${s.cap ? `<small>${esc(s.cap)}</small>` : ''}</span>${node(g.vals[i + 1], i + 1)}`; });
      return `<div class="pa-flow">${h}</div>${g.unit ? `<p class="pa-cap">அலகு: ${esc(g.unit)}</p>` : ''}`;
    },
    series(g) {
      const n = g.vals.length, max = Math.max(...g.vals), W = 600, H = 150, bw = W / n, gap = n > 60 ? 0 : Math.min(4, bw * 0.2);
      const hi = new Map(g.hi);
      const rects = g.vals.map((v, i) => { const h = max ? (v / max) * (H - 18) : 0; return `<rect style="--d:${Math.round(i * Math.min(40, 1400 / n))}ms" class="${hi.has(i) ? 'hi' : ''}" x="${(i * bw + gap / 2).toFixed(2)}" y="${(H - h).toFixed(2)}" width="${Math.max(0.6, bw - gap).toFixed(2)}" height="${h.toFixed(2)}"><title>${esc(g.xLabel)} ${i + 1}: ${fmt(v)} ${esc(g.unit)}</title></rect>`; }).join('');
      const labels = [...hi].map(([i, t]) => { const x = Math.min(W - 20, Math.max(20, i * bw + bw / 2)); const h = (g.vals[i] / max) * (H - 18); return `<text class="lab" x="${x.toFixed(1)}" y="${(H - h - 4).toFixed(1)}" text-anchor="middle">${esc(t)}</text>`; }).join('');
      return `<svg class="pa-series" viewBox="0 0 ${W} ${H + 22}" role="img" aria-label="${esc(g.title)}">${rects}${labels}
        <text class="ax" x="0" y="${H + 18}">${esc(g.xLabel)} 1</text><text class="ax" x="${W}" y="${H + 18}" text-anchor="end">${esc(g.xLabel)} ${n}</text></svg>
        <p class="pa-cap">மொத்தம்: <b>${fmt(g.total)}</b>${u(g.unit)}</p>${cap(g.caption)}`;
    },
    parts(g) {
      const max = Math.max(...g.rows.map((r) => r.total));
      const rows = g.rows.map((r, ri) => `<li style="--d:${ri * 260}ms"><span class="pa-lbl">${esc(r.label)}</span>
        <span class="pa-stack" style="width:${(g.each ? 100 : 100 * r.total / max).toFixed(2)}%">${r.values.map((v, i) => (v > 0 ? `<i class="${C(i)}" style="flex:${v}" title="${esc(g.names[i] || '')}: ${fmt(v)}"></i>` : '')).join('')}</span>
        <span class="pa-vals">${r.values.map((v, i) => `<span><i class="dot ${C(i)}"></i>${fmt(v)}</span>`).join('')}<span class="tot">= ${fmt(r.total)}${u(g.unit)}</span></span></li>`).join('');
      return `<div class="pa-legend">${g.names.map((nm, i) => `<span><i class="dot ${C(i)}"></i>${esc(nm)}</span>`).join('')}</div><ul class="pa-parts">${rows}</ul>${cap(g.caption)}`;
    },
    bars(g) {
      const max = Math.max(...g.items.map((x) => x.value), g.ref ? g.ref.value : 0);
      const ref = g.ref ? `<span class="pa-ref" style="left:${(100 * g.ref.value / max).toFixed(2)}%"></span>` : '';
      return `<ul class="pa-bars">${g.items.map((x, i) => `<li style="--d:${i * 120}ms"><span class="pa-lbl">${esc(x.label)}</span><span class="pa-track"><i class="${C(i)}" style="width:${(100 * x.value / max).toFixed(2)}%"></i>${ref}</span><span class="pa-num">${fmt(x.value)}${u(g.unit)}</span></li>`).join('')}</ul>
        ${g.ref ? `<p class="pa-cap"><span class="pa-refkey"></span> ${esc(g.ref.label)}: <b>${fmt(g.ref.value)}</b>${u(g.unit)}</p>` : ''}${cap(g.caption)}`;
    },
    lines(g) {
      const W = 600, H = 220, pad = 6, xs = g.xs, xmax = xs[xs.length - 1];
      const ymax = Math.max(...g.lines.flatMap((l) => l.pts), g.target ? g.target.value : 0) * 1.05;
      const X = (t) => pad + (t / xmax) * (W - 2 * pad), Y = (v) => H - (v / ymax) * (H - 10);
      const paths = g.lines.map((l, i) => `<polyline pathLength="1" style="--d:${i * 350}ms" class="${C(i)}" points="${l.pts.map((v, k) => `${X(xs[k]).toFixed(1)},${Y(v).toFixed(1)}`).join(' ')}"/>`).join('');
      const tgt = g.target ? `<line class="tgt" x1="0" x2="${W}" y1="${Y(g.target.value).toFixed(1)}" y2="${Y(g.target.value).toFixed(1)}"/><text class="ax" x="${W - 4}" y="${(Y(g.target.value) - 5).toFixed(1)}" text-anchor="end">${esc(g.target.label)}</text>` : '';
      const mk = g.meet ? `<g class="pa-meet" style="--d:${1500 + (g.lines.length - 1) * 350}ms"><line class="meet" x1="${X(g.meet).toFixed(1)}" x2="${X(g.meet).toFixed(1)}" y1="0" y2="${H}"/><text class="mk" x="${Math.min(X(g.meet) - 6, W - 4).toFixed(1)}" y="20" text-anchor="end">${esc(g.meetCap)} ${g.meet}</text></g>` : '';
      return `<div class="pa-legend">${g.lines.map((l, i) => `<span><i class="dot ${C(i)}"></i>${esc(l.label)}</span>`).join('')}</div>
        <svg class="pa-lines" viewBox="0 0 ${W} ${H + 22}" role="img" aria-label="${esc(g.title)}"><line class="base" x1="0" x2="${W}" y1="${H}" y2="${H}"/>${tgt}${paths}${mk}
        <text class="ax" x="0" y="${H + 17}">நாள் 0</text><text class="ax" x="${W}" y="${H + 17}" text-anchor="end">நாள் ${fmt(xmax)}</text></svg>${cap(g.caption)}`;
    },
    grid(g) {
      const cols = Math.max(...g.rows.map((r) => r.length)), cnt = g.rows.flat().length, st = Math.min(70, 1600 / cnt);
      let k = 0;
      return `<div class="pa-grid ${g.small ? 'small' : ''}" style="--cols:${cols}">${g.rows.map((r) => r.map((c) => `<span style="--d:${Math.round(k++ * st)}ms" class="${c.t === '' && !g.small ? 'empty' : C(c.g)}">${esc(c.t)}</span>`).join('')).join('')}</div>
        ${g.groups.length ? `<div class="pa-legend">${g.groups.map((nm, i) => `<span><i class="dot ${C(i)}"></i>${esc(nm)}</span>`).join('')}</div>` : ''}${cap(g.caption)}`;
    },
    rem(g) {
      return `<ul class="pa-rem">${g.rows.map((x, i) => `<li style="--d:${i * 220}ms"><span class="pa-eq">${fmt(x.n)} ÷ ${x.d} = ${fmt(x.q)}, மீதி <b>${x.r}</b></span>
        <span class="pa-dots" title="${x.d}-இல் ${x.r}">${range(1, x.d).map((k) => `<i style="--d:${i * 220 + 200 + k * 45}ms" class="${k <= x.r ? 'on' : ''}"></i>`).join('')}</span></li>`).join('')}</ul>${cap(g.caption)}`;
    },
    jars(g) {
      const jar = (v, c) => `<span class="pa-jar" style="--h:${(100 * c / 8).toFixed(1)}%"><i style="height:${(100 * v / c).toFixed(1)}%"></i><b>${v}</b></span>`;
      const st = (s, i) => `<div class="pa-state" style="--d:${i * 420}ms"><div class="pa-jars">${s.map((v, k) => jar(v, g.caps[k])).join('')}</div><small>${i === 0 ? 'தொடக்கம்' : `${i}. ${g.caps[g.moves[i - 1][0]]} → ${g.caps[g.moves[i - 1][1]]}`}</small></div>`;
      return `<div class="pa-jarrow">${g.states.map(st).join('')}</div><p class="pa-cap">குடங்கள்: 8, 5, 3 படி. முடிவில் 8-படிக் குடத்தில் 4, 5-படிக் குடத்தில் 4.</p>`;
    },
  };

  /** rects: rectangles drawn to one common scale (e.g. a field and the equal-area rectangle the rule turns it into) */
  R.rects = function (g) {
    const W = 600, Hmax = 190, gap = 28, n = g.items.length;
    const sw = sum(g.items.map((x) => x.w)), mh = Math.max(...g.items.map((x) => x.h));
    const k = Math.min((W - gap * (n - 1)) / sw, Hmax / mh), H = Math.max(40, mh * k);
    let x0 = 0;
    const body = g.items.map((it, i) => {
      const w = Math.max(4, it.w * k), h = Math.max(4, it.h * k);
      const s = `<g class="pa-rect ${C(it.c ?? i)}" style="--d:${i * 380}ms"><rect x="${x0.toFixed(1)}" y="${(H - h + 2).toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" rx="3"><title>${esc(it.label)}: ${fmt(it.w)} × ${fmt(it.h)}</title></rect></g>`;
      x0 += w + gap;
      return s;
    }).join('');
    return `<svg class="pa-rects" viewBox="0 0 ${W} ${(H + 4).toFixed(0)}" role="img" aria-label="${esc(g.title)}">${body}</svg>
      <div class="pa-legend">${g.items.map((it, i) => `<span><i class="dot ${C(it.c ?? i)}"></i>${esc(it.label)}: <b>${fmt(it.w)} × ${fmt(it.h)} = ${fmt(it.w * it.h)}</b></span>`).join('')}</div>${cap(g.caption)}`;
  };
  const rects = (title, items, o = {}) => ({ type: 'rects', title, items, caption: o.caption || '' });

  const figure = (g, animate) => `<figure class="pa-fig${animate ? ' anim' : ''}"><figcaption><span>${esc(g.title)}</span>${animate ? '<button type="button" class="pa-replay" data-replay aria-label="மீண்டும் இயக்கு" title="மீண்டும் இயக்கு">↻</button>' : ''}</figcaption>${R[g.type](g)}</figure>`;
  /** Render any list of graphics; animate=false for live re-renders (e.g. while typing in a calculator). */
  // drawn icons in place of emoji (icons.js), so the pictures look the same on every device
  const Icons = typeof module !== 'undefined' && module.exports ? require('./icons.js') : (typeof self !== 'undefined' ? self : this).Icons;
  const drawn = (html) => (Icons ? Icons.swap(html) : html);
  function renderList(list, animate = true) {
    const ok = (list || []).filter(Boolean);
    return ok.length ? drawn(`<div class="pa">${ok.map((g) => figure(g, animate)).join('')}</div>`) : '';
  }
  const cache = {};
  function build(id) { if (!(id in cache)) cache[id] = P[id] ? P[id]() : null; return cache[id]; }
  function render(id) {
    const b = build(id);
    return b ? renderList(b.g) : '';
  }
  return { build, render, renderList, ids: Object.keys(P), fmt, kit: { St, M, S, A, D, flow, series, parts, bars, grid, rem, rects, range, sum } };
});

/*
 * method-art.js — live pictures for the calculators on the கணக்கு முறைகள் screens.
 * Each entry takes the current inputs (v), the computed outputs (o) and the method record (m) and returns a
 * list of graphics drawn with the PuzzleArt kit: the rule as a chain of steps, shares as bars, and — for land
 * and gold — the "equal rectangle" the rule turns a field or a melt into (length × width, or fineness × weight).
 * Pictures are drawn from the same numbers the calculator shows, so they always match the answer.
 * Works in the browser (window.MethodArt) and in Node (module.exports) for the tests.
 */
(function (root, factory) {
  const api = factory(root.PuzzleArt || (typeof require !== 'undefined' ? require('./puzzle-art.js') : null));
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.MethodArt = api;
})(typeof self !== 'undefined' ? self : this, function (PA) {
  'use strict';
  const { St, M, S, A, D, flow, series, parts, bars, grid, rem, rects, range, sum } = PA.kit;
  const fmt = PA.fmt;
  const short = (s) => { const x = /^(.*?)\s*\(([^)]*)\)\s*$/.exec(s || ''); return x ? (x[2].length < x[1].length ? x[2] : x[1]) : (s || ''); };
  const lab = (m, key, list = 'inputs') => short(((m[list] || []).find((i) => i.key === key) || {}).labelTa || key);
  const unit = (m, key, list = 'inputs') => (((m[list] || []).find((i) => i.key === key) || {}).unitTa || '');
  const outUnit = (m) => unit(m, (m.outputs && m.outputs[0] && m.outputs[0].key) || 'result', 'outputs');
  const eq = (title, len, wid, cap) => rects(title, [{ label: 'சமமான நீள்சதுரம்', w: len, h: wid }], { caption: cap });
  /** the averaging rules: (a + c) ÷ 2 × (b + d) ÷ 2 */
  const avg4 = (v, m, a, c, b, d) => [
    flow('விதி படிப்படியாக', v[a], [A(v[c], lab(m, c)), D(2, 'சராசரி நீளம்'), St(`× ${fmt((v[b] + v[d]) / 2)}`, `(${lab(m, b)} + ${lab(m, d)}) ÷ 2`, (x) => x * (v[b] + v[d]) / 2)], { startCap: lab(m, a), endCap: 'குழி' }),
    eq('வயலை நீள்சதுரமாக்குதல்', (v[a] + v[c]) / 2, (v[b] + v[d]) / 2, 'எதிரெதிர்ப் பக்கங்களின் சராசரியே நீளமும் அகலமும்.'),
  ];

  const P = {
    // ---------- general ----------
    'pumpkin-seeds': (v, o) => [
      flow('விதைகள் — முதல் வழி', v.ridges, [M(3), M(6), M(5), D(2), M(3)], { startCap: 'கீற்றுகள்', endCap: 'விதைகள்' }),
      flow('விதைகள் — மற்றொரு வழி', v.ridges, [M(3), M(4), M(5), D(2), M(3)], { startCap: 'கீற்றுகள்', endCap: 'விதைகள்' }),
    ],
    'jackfruit-segments': (v) => [flow('முள்ளிலிருந்து சுளை', v.thorns, [M(6), D(5)], { startCap: 'முட்கள்', endCap: 'சுளைகள்' })],
    'series-sum': (v, o) => {
      const n = Math.floor(v.n), g = [flow('விதி', v.n, [D(2), St(`× ${fmt(v.n + 1)}`, 'n + 1', (x) => x * (v.n + 1))], { startCap: 'n', endCap: 'கூட்டுத்தொகை' })];
      if (n >= 1 && n <= 400 && n === v.n) g.push(series(`1 + 2 + … + ${n}`, range(1, n), { xLabel: '', caption: 'படிக்கட்டின் பரப்பு = பாதிச் சதுரம் + பாதி மூலைவிட்டம்.' }));
      return g;
    },
    'table-sum': (v) => [flow('ஒரு வரிசையின் கூட்டுத்தொகை', v.n, [M(600, '× 100 × 6'), St(`− ${fmt(5 * v.n)}`, `${fmt(v.n)} × 5`, (x) => x - 5 * v.n)], { endCap: 'கூட்டுத்தொகை' })],
    'think-of-a-number': (v, o) => [flow('நினைத்த எண்', v.nines, [M(4, 'ஒன்பதுகள் × 4'), A(o.result - 4 * v.nines, 'பாதிகளைப் பொறுத்து')], { startCap: 'ஒன்பதுகள்', endCap: 'நினைத்த எண்' })],
    'remainder-puzzle': (v, o) => [
      parts('70, 21, 15 என்ற மூன்று கட்டைகள்', ['70 × 3-இன் மீதி', '21 × 5-இன் மீதி', '15 × 7-இன் மீதி'], [['கூட்டுத்தொகை', [70 * v.r3, 21 * v.r5, 15 * v.r7]]]),
      flow('105 நீக்குதல்', o.sum, [St('மீதி ÷ 105', '105-இன் மடங்குகளை நீக்கு', () => o.number)], { endCap: 'எண்' }),
      Number.isInteger(o.number) && o.number >= 0 ? rem('சரிபார்ப்பு', [[o.number, 3], [o.number, 5], [o.number, 7]], { caption: '70 என்பது 5, 7-ஆல் வகுபடும், 3-ஆல் வகுத்தால் 1 மீதி; 21, 15-உம் அப்படியே.' }) : null,
    ],
    'chessboard-paddy': (v, o) => {
      const n = Math.max(0, Math.min(64, Math.floor(v.squares)));
      return [grid('சதுரங்கப் பலகை — ஒவ்வொரு கட்டத்திலும் இருமடங்கு', range(0, 7).map((r) => range(1, 8).map((c) => { const k = r * 8 + c; return k <= n ? { t: k, g: r } : { t: '', g: 0 }; })), { caption: `கடைசிக் கட்டம் வரை மொத்தம் 2^${n} நெல் = ${PA.fmt(Number(o.grains))} ஏறத்தாழ.` })];
    },
    'bronze-brass': (v, o) => [parts('கலவை', ['செம்பு', 'வெள்ளீயம்', 'துத்தநாகம்'], [['வெண்கலம்', [v.copperBronze, o.tin, 0]], ['பித்தளை', [v.copperBrass, 0, o.zinc]]], { unit: 'பலம்' })],
    'naazhi-weight': (v, o, m) => [bars('ஒரு அளவின் எடை, பொருளுக்கு ஏற்ப', m.outputs.map((x) => ({ label: short(x.labelTa), value: o[x.key] })), { unit: unit(m, m.outputs[0].key, 'outputs') })],
    'grains-per-naazhi': (v, o, m) => [bars('மணிகளின் எண்ணிக்கை', m.outputs.map((x) => ({ label: short(x.labelTa), value: o[x.key] })), { caption: 'சிறிய மணி, அதிக எண்ணிக்கை.' })],
    'saka-kali-year': (v, o) => [flow('ஆண்டுக் கணக்கு', v.cycles, [M(60, 'சுற்றுகள் × 60'), A(v.yearInCycle, 'சுற்றில் ஆண்டு'), A(349, 'சக ஆண்டு'), A(3179, 'கலி ஆண்டு')], { startCap: 'சுற்றுகள்', endCap: 'கலி' })],
    // ---------- gold: fineness × weight is the pure gold, which never changes ----------
    'gold-equivalent': (v, o) => [rects('மாற்று × எடை = தூய பொன் (மாறாது)', [{ label: `${fmt(v.maatru1)} மாற்று`, w: v.weight1, h: v.maatru1 }, { label: `${fmt(v.maatru2)} மாற்று`, w: o.result, h: v.maatru2 }], { caption: 'அகலம் = எடை, உயரம் = மாற்று; இரண்டு செவ்வகங்களின் பரப்பும் சமம்.' })],
    'gold-price': (v, o) => [flow('விலை', v.price1, [St(`÷ ${fmt(v.maatru1 * v.weight1)}`, 'மாற்று × எடை', (x) => x / (v.maatru1 * v.weight1)), St(`× ${fmt(v.maatru2 * v.weight2)}`, 'புதிய மாற்று × எடை', (x) => x * v.maatru2 * v.weight2)], { startCap: 'முதல் விலை', endCap: 'விலை' })],
    'gold-mixing': (v, o) => {
      const items = range(1, 5).filter((i) => v['w' + i] > 0).map((i) => ({ label: `${fmt(v['m' + i])} மா.`, w: v['w' + i], h: v['m' + i] }));
      return [rects('உருக்கும் முன்னும் பின்னும்', [...items, { label: `${fmt(o.maatru)} மாற்று`, w: o.totalWeight, h: o.maatru, c: 7 }], { caption: 'சிறு செவ்வகங்களின் பரப்புகளின் கூட்டுத்தொகை = கடைசிச் செவ்வகத்தின் பரப்பு.' })];
    },
    'silver-added': (v, o) => [
      rects('தூய பொன் மாறாது', [{ label: `${fmt(v.maatru1)} மாற்று`, w: v.gold, h: v.maatru1 }, { label: `${fmt(v.maatru2)} மாற்று`, w: o.totalWeight, h: v.maatru2 }]),
      parts('உருக்கிய பின் எடை', ['பொன்', 'சேர்த்த வெள்ளி'], [['மொத்தம்', [v.gold, o.silver]]]),
    ],
    'unknown-maatru': (v, o) => [rects('புடமிட்ட முன்னும் பின்னும்', [{ label: `? = ${fmt(o.result)} மாற்று`, w: v.weightBefore, h: o.result }, { label: `${fmt(v.maatruAfter)} மாற்று`, w: v.weightAfter, h: v.maatruAfter }], { caption: 'கழிவு நீங்கினாலும் தூய பொன் (பரப்பு) அதேதான்.' })],
    'palanquin-share': (v, o) => [parts('பங்கு', range(1, 5).map((i) => `${i}-ஆம் ஆள் (${fmt(v['s' + i])})`), [[`மொத்தம் ${fmt(v.total)}`, range(1, 5).map((i) => o['share' + i])]])],
    'gold-paddy-compound': (v, o) => [flow('கூட்டு விகிதம்', v.paddy1, [St(`× ${fmt(v.measure1)} ÷ ${fmt(v.measure2)}`, 'அளவு மாற்றம்', (x) => x * v.measure1 / v.measure2), St(`× ${fmt(v.maatru2)} ÷ ${fmt(v.maatru1)}`, 'மாற்று மாற்றம்', (x) => x * v.maatru2 / v.maatru1), St(`× ${fmt(v.gold2)} ÷ ${fmt(v.gold1)}`, 'எடை மாற்றம்', (x) => x * v.gold2 / v.gold1)], { startCap: 'முதல் நெல்', endCap: 'நெல்' })],
    // ---------- grain ----------
    'paddy-price': (v) => [flow('நெல்லுக்கு விலை', v.kalam, [M(12, 'மரக்கால்'), St(`÷ ${fmt(v.rateKalam * 12 + v.rateMarakkal)}`, 'ஒரு பணத்துக்கு மரக்கால்', (x) => x / (v.rateKalam * 12 + v.rateMarakkal))], { startCap: 'கலம்', endCap: 'பணம்' })],
    'five-ears-yield': (v) => [flow('ஐந்து கதிரிலிருந்து ஒரு மா நிலத்தின் விளைச்சல்', v.grains, [D(5, 'ஒரு கதிருக்கு'), D(20, 'ஒரு மாவால் (1/20) பெருக்க'), M(3, 'மூன்றால் பெருக்க')], { startCap: 'ஐந்து கதிரின் நெல்மணிகள்', endCap: 'கலம் நெல்' })],
    'paddy-to-rice': (v, o) => [flow('குத்தினால் அரிசி', v.paddyKalam, [St(`× ${fmt(v.riceNaazhi)} ÷ ${fmt(v.paddyNaazhi)}`, 'அரிசி : நெல்', (x) => x * v.riceNaazhi / v.paddyNaazhi)], { startCap: 'நெல் (கலம்)', endCap: 'அரிசி (கலம்)' }), bars('நெல்லும் அரிசியும்', [{ label: 'நெல்', value: v.paddyKalam }, { label: 'அரிசி', value: o.riceKalam }], { unit: 'கலம்' })],
    'rice-to-paddy': (v, o) => [flow('வேண்டிய நெல்', v.riceKalam, [St(`× ${fmt(v.paddyNaazhi)} ÷ ${fmt(v.riceNaazhi)}`, 'நெல் : அரிசி', (x) => x * v.paddyNaazhi / v.riceNaazhi)], { startCap: 'அரிசி (கலம்)', endCap: 'நெல் (கலம்)' })],
    'remeasure': (v, o, m) => {
      const ms = ['m1', 'm2', 'm3', 'm4', 'm5'].filter((k) => v[k] > 0);
      return [flow('மறு அளவு', v.count1, [M(v.measure1, 'பழைய அளவு'), St(`÷ ${fmt(sum(ms.map((k) => v[k])))}`, 'புதிய அளவுகள் சேர்த்து', (x) => x / sum(ms.map((k) => v[k])))], { endCap: 'எண்ணிக்கை' }),
        parts('புதிய அளவுகள் ஒன்றாக', ms.map((k) => lab(m, k)), [['ஒரு முறை அளக்க', ms.map((k) => v[k])]])];
    },
    'measure-price': (v) => [flow('அளவும் விலையும்', v.price1, [St(`÷ ${fmt(v.kalam1 * v.measure1)}`, 'பழைய கலம் × அளவு', (x) => x / (v.kalam1 * v.measure1)), St(`× ${fmt(v.kalam2 * v.measure2)}`, 'புதிய கலம் × அளவு', (x) => x * v.kalam2 * v.measure2)], { startCap: 'முதல் விலை', endCap: 'விலை' })],
    // ---------- water and stone ----------
    'sluice-fill-time': (v, o, m) => {
      const ks = ['t1', 't2', 't3', 't4'].filter((k) => v[k] > 0);
      return [bars('தனித்தனியாகவும் சேர்ந்தும்', [...ks.map((k) => ({ label: lab(m, k), value: v[k] })), { label: 'எல்லாம் சேர்ந்து', value: o.result }], { unit: outUnit(m), caption: 'சேர்ந்து திறந்தால் வேகமான மதகை விடவும் குறைந்த நேரம்.' }),
        parts('ஒரு நாழிகையில் நிரம்புவது (60 நாழிகை = முழுக் குளம்)', ks.map((k) => lab(m, k)), [['மொத்த வேகம்', ks.map((k) => 60 / v[k])]])];
    },
    'stone-split': (v, o) => [flow('கல்லறுப்பு', v.L * v.W * v.H, [St(`÷ ${fmt(v.l * v.w * v.h)}`, 'ஒரு பலகையின் கனம்', (x) => x / (v.l * v.w * v.h))], { startCap: `${fmt(v.L)} × ${fmt(v.W)} × ${fmt(v.H)}`, endCap: 'பலகைகள்' }),
      rects('முகப்பு (நீளம் × அகலம்)', [{ label: 'கல்', w: v.L, h: v.W }, { label: 'பலகை', w: v.l, h: v.w }])],

    // ---------- land ----------
    rectangle_naarchathuram: (v) => [eq('நீள்சதுர வயல்', v.a, v.b, 'நீளம் × அகலம் = குழி.')],
    square_perunkuzhi: (v) => [rects('சதுர வயல்', [{ label: 'சதுரம்', w: v.s, h: v.s }], { caption: 'பக்கம் × பக்கம் = குழி.' }), v.s <= 30 && v.s >= 1 && Number.isInteger(v.s) ? grid(`${fmt(v.s * v.s)} குழி`, range(1, v.s).map(() => range(1, v.s).map(() => ({ t: '', g: 0 }))), { small: true }) : null],
    quadrilateral_average_sides: (v, o, m) => avg4(v, m, 'a', 'c', 'b', 'd'),
    trapezium_one_end_narrow: (v, o, m) => avg4(v, m, 'a', 'c', 'b', 'd'),
    small_rod_chirukuzhi: (v, o, m) => [avg4(v, m, 'a', 'c', 'b', 'd')[0], flow('சிறுகோலிலிருந்து பெருங்குழிக்கு', ((v.a + v.c) / 2) * ((v.b + v.d) / 2), [M(v.mattu, lab(m, 'mattu')), D(16)], { startCap: 'சிறுகுழி', endCap: 'குழி' })],
    rhombus_diagonals: (v, o, m) => [flow('விதி', v.d1, [D(2), M(v.d2, lab(m, 'd2'))], { startCap: lab(m, 'd1'), endCap: 'குழி' }), eq('சமமான நீள்சதுரம்', v.d1 / 2, v.d2, 'ஒரு மூலைவிட்டத்தின் பாதி × மற்றது.')],
    triangle_muchathiram: (v, o, m) => [flow('விதி', v.a, [A(v.b, lab(m, 'b')), D(2), St(`× ${fmt(v.c / 2)}`, `${lab(m, 'c')} ÷ 2`, (x) => x * v.c / 2)], { startCap: lab(m, 'a'), endCap: 'குழி' }), eq('சமமான நீள்சதுரம்', (v.a + v.b) / 2, v.c / 2)],
    arrow_field_ambu: (v, o, m) => [flow('விதி', v.head, [D(2), M(v.len, lab(m, 'len'))], { startCap: lab(m, 'head'), endCap: 'குழி' }), eq('சமமான நீள்சதுரம்', v.len, v.head / 2)],
    circle_area_vattam: (v, o) => [flow('விதி', v.C, [D(2), St(`× ${fmt(v.d / 2)}`, 'விட்டம் ÷ 2', (x) => x * v.d / 2)], { startCap: 'சுற்றளவு', endCap: 'குழி' }), eq('வட்டத்தை விரித்தால்', v.C / 2, v.d / 2, 'அரைச் சுற்றளவு × ஆரம் — வட்டத்தைத் துண்டுகளாக்கி அடுக்கினால் கிடைக்கும் நீள்சதுரம்.')],
    circle_circumference_from_diameter: (v, o) => [flow('விட்டத்திலிருந்து சுற்றளவு', v.d, [M(2), St('× 4/20', 'நான்கு மா', (x) => x * 4 / 20), M(8)], { startCap: 'விட்டம்', endCap: 'சுற்றளவு' }), bars('சுற்றளவு : விட்டம்', [{ label: 'விட்டம்', value: v.d }, { label: 'சுற்றளவு', value: o.circumference }], { caption: 'விகிதம் 3⅕ (இன்றைய π ≈ 3.1416).' })],
    circle_diameter_from_circumference: (v) => [flow('சுற்றளவிலிருந்து விட்டம்', v.C, [St('× (6/20 + 1/80)', 'ஆறு மா அரைக்காணி', (x) => x * (6 / 20 + 1 / 80))], { startCap: 'சுற்றளவு', endCap: 'விட்டம்' })],
    polygon_quarter_perimeter: (v) => [flow('விதி', v.P, [D(4, 'கால் சுற்றளவு'), St(`× ${fmt(v.P / 4)}`, 'அதுவே மீண்டும்', (x) => x * v.P / 4)], { startCap: 'சுற்றளவு', endCap: 'குழி' }), rects('சமமான சதுரம்', [{ label: 'சதுரம்', w: v.P / 4, h: v.P / 4 }])],
    bow_field_segment: (v, o, m) => [flow('விதி', v.c, [A(v.h, lab(m, 'h')), D(2), M(v.h, lab(m, 'h'))], { startCap: lab(m, 'c'), endCap: 'குழி' }), eq('சமமான நீள்சதுரம்', (v.c + v.h) / 2, v.h)],
    drum_field_thudi_maththalam: (v, o, m) => [flow('விதி', v.w1 + v.w2 + v.w3, [D(3, 'சராசரி அகலம்'), M(v.L, lab(m, 'L'))], { startCap: 'மூன்று அகலம்', endCap: 'குழி' }), eq('சமமான நீள்சதுரம்', v.L, (v.w1 + v.w2 + v.w3) / 3)],
    irregular_mean_length_width: (v) => [eq('சராசரி நீளம் × சராசரி அகலம்', (v.l1 + v.l2 + v.l3) / 3, (v.w1 + v.w2 + v.w3) / 3)],
    curved_band_irai: (v) => [eq('சமமான நீள்சதுரம்', (v.Li + v.Lo) / 2, (v.Li + v.Lo) / 8, 'சராசரி நீளம் × அதன் கால் பங்கு.')],
    rod_conversion_kuzhimaaral: (v, o) => [flow('கோல் மாறினால்', v.K, [M(v.L1 * v.L1, `${fmt(v.L1)}²`), D(v.L2 * v.L2, `${fmt(v.L2)}²`)], { startCap: 'பழைய குழி', endCap: 'புதிய குழி' }), rects('ஒரு குழியின் அளவு', [{ label: 'பழைய கோல்', w: v.L1, h: v.L1 }, { label: 'புதிய கோல்', w: v.L2, h: v.L2 }], { caption: 'பெரிய கோலின் குழி பெரிது — எண்ணிக்கை குறையும்.' })],
    unknown_rod_length: (v, o) => [flow('கோலின் நீளம்', v.L1 * v.L1, [M(v.K1), D(v.K2), St('√', 'வர்க்கமூலம்', Math.sqrt)], { startCap: `${fmt(v.L1)}²`, endCap: 'கோல்' })],
    obstacle_deduction_utkurai: (v, o) => [parts('நிலத்திலிருந்து தடைகளை நீக்குதல்', ['பயன்படும் நிலம்', 'தடைகள்'], [[`மொத்தம் ${fmt(v.K)} குழி`, [o.net, o.deduction]]], { unit: 'குழி' })],
    kuzhi_to_maa_veli: (v, o) => [flow('குழியிலிருந்து வேலிக்கு', v.K, [D(v.kpm, 'ஒரு மாவுக்குக் குழி'), D(20, 'ஒரு வேலி = 20 மா')], { startCap: 'குழி', endCap: 'வேலி' })],
  };

  /** Graphics for a method with the given inputs/outputs, or [] if the numbers can't be drawn. */
  function graphics(m, v, o) {
    const f = P[m.id];
    if (!f) return [];
    const bad = (x) => typeof x === 'number' && (!isFinite(x) || x < 0);
    if (Object.values(v).some(bad)) return [];
    // drop any picture that would contain a non-finite number (e.g. a divisor left at 0)
    const finite = (x) => (typeof x === 'number' ? isFinite(x) : Array.isArray(x) ? x.every(finite)
      : x && typeof x === 'object' ? Object.values(x).every(finite) : true);
    try { return f(v, o, m).filter((g) => g && finite(g)); } catch (e) { return []; }
  }
  function render(m, v, o, animate) { return PA.renderList(graphics(m, v, o), animate); }
  return { graphics, render, ids: Object.keys(P) };
});

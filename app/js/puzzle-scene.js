/*
 * puzzle-scene.js — an animated picture of the QUESTION for every puzzle (the solution has its own
 * pictures in puzzle-art.js). A scene shows only what the question tells you and leaves "?" where the
 * answer goes. The specs are data, so app/tests/puzzle-scene.test.js can
 *   - run each journey, split and remainder list against the stored answer,
 *   - check that every number shown is in the question, and that no answer is given away.
 * `extra` lists numbers the question states only in words ("split into three, ate one part" → 1/3).
 * Ordinals (gate 1, gate 2 …) are wrapped in <i class="no"> so the tests can tell them from data.
 * Works in the browser (window.PuzzleScene) and in Node (module.exports).
 */
(function (root, factory) {
  const api = factory();
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.PuzzleScene = api;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const num = (v) => Number(v).toLocaleString('en-IN');
  const no = (i) => `<i class="no">${i}</i>`;
  const VULGAR = { '1/2': '½', '1/4': '¼', '3/4': '¾' }; // the smaller glyphs (⅕, ⅛ …) are hard to read at this size
  const fr = (a, b) => VULGAR[`${a}/${b}`] || `${a}/${b}`;
  const Q = '<b class="q">?</b>';
  const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
  const d = (ms) => `--d:${Math.round(ms)}ms`;

  // ---- icons: a few drawn here, the rest emoji -----------------------------------------------------
  const svg = (body, vb = '0 0 24 24') => `<svg viewBox="${vb}" aria-hidden="true">${body}</svg>`;
  const DRAWN = {
    coin: svg('<circle cx="12" cy="12" r="9.5" fill="#f5b82e" stroke="#b9801a" stroke-width="1.3"/><circle cx="12" cy="12" r="6.3" fill="none" stroke="#b9801a" stroke-width="1"/>'),
    pearl: svg('<circle cx="12" cy="12" r="9" fill="#eef1f7" stroke="#a9b3c6" stroke-width="1.2"/><ellipse cx="9" cy="8.5" rx="3" ry="2" fill="#fff"/>'),
    gate: svg('<path d="M3 21V10a9 9 0 0 1 18 0v11h-4.5V11a4.5 4.5 0 0 0-9 0v10Z" fill="#b98a55" stroke="#7a5a2e" stroke-width="1.1"/><path d="M7.5 21V11a4.5 4.5 0 0 1 9 0v10Z" fill="#5d4220"/>'),
    fort: svg('<path d="M2 21V7h3v2.5h3V7h3v2.5h2V7h3v2.5h3V7h3v14Z" fill="#b08d63" stroke="#7a5a2e" stroke-width="1.1"/><path d="M9.5 21v-4.5a2.5 2.5 0 0 1 5 0V21Z" fill="#5d4220"/>'),
    house: svg('<path d="M2.5 11 12 4l9.5 7Z" fill="#c1543c"/><path d="M4.5 11h15v10h-15Z" fill="#f0d9b5" stroke="#b08d63"/><path d="M10 21v-6h4v6Z" fill="#7a5a2e"/>'),
    tower: svg('<path d="M4 21h16l-1.5-4h-13ZM6 16.5h12L16.800 13H7.200ZM8 12.500h8L15 9H9ZM9.500 8.500h5L13.500 5h-3Z" fill="#c9974f" stroke="#7a5a2e" stroke-width=".8"/><path d="M12 5V2" stroke="#7a5a2e" stroke-width="1.4"/>'),
    toll: svg('<path d="M4 21V5" stroke="#7a5a2e" stroke-width="2.4"/><path d="M4 8h17" stroke="#d33f2c" stroke-width="3.2"/><path d="M8.500 8h3.500M15.500 8H19" stroke="#fff" stroke-width="3.200"/>'),
    pumpkin: svg('<ellipse cx="12" cy="14" rx="9.500" ry="7.300" fill="#f08a24"/><ellipse cx="12" cy="14" rx="4.500" ry="7.300" fill="none" stroke="#c2640f" stroke-width="1.100"/><path d="M12 7c0-2 .6-3.600 2.600-4.200" stroke="#4f7a28" stroke-width="2.200" fill="none"/>'),
    woodapple: svg('<circle cx="12" cy="12.500" r="8.500" fill="#b7a37a" stroke="#7d6b45" stroke-width="1.200"/><circle cx="9" cy="10" r="1" fill="#7d6b45"/><circle cx="14" cy="14" r="1" fill="#7d6b45"/><circle cx="14.500" cy="9" r=".8" fill="#7d6b45"/>'),
    sweet: svg('<ellipse cx="12" cy="14" rx="9" ry="6" fill="#c9812f" stroke="#8f5717" stroke-width="1.100"/><ellipse cx="12" cy="12" rx="9" ry="5.600" fill="#e2a24d"/>'),
    stone: svg('<path d="M5 20 6.500 9h11L19 20Z" fill="#8e8e93" stroke="#55555a" stroke-width="1.100"/><path d="M9.500 9a2.500 2.500 0 0 1 5 0" fill="none" stroke="#55555a" stroke-width="1.800"/>'),
    seed: svg('<ellipse cx="12" cy="12" rx="4" ry="7.500" fill="#d8b25a" stroke="#97752a" stroke-width="1.100" transform="rotate(35 12 12)"/>'),
    sack: svg('<path d="M8 6h8l-1.500 3C19 11 20.500 15 19.500 20h-15C3.500 15 5 11 9.500 9Z" fill="#caa46b" stroke="#8a6732" stroke-width="1.100"/><path d="M8.500 8.500h7" stroke="#8a6732" stroke-width="1.600"/>'),
    sari: svg('<path d="M4 4h16v16H4Z" fill="#d6336c"/><path d="M4 4h16v3H4ZM4 17h16v3H4Z" fill="#f5b82e"/>'),
    cloth: svg('<path d="M4 6h16v12H4Z" fill="#4dabf7"/><path d="M4 6h16v2H4Z" fill="#1c7ed6"/>'),
    wrap: svg('<path d="M4 4h16v16H4Z" fill="#37b24d"/><path d="M4 9h16M4 15h16M9 4v16M15 4v16" stroke="#d8f5a2" stroke-width="1.200"/>'),
    bar: svg('<path d="M3 17 6 9h12l3 8Z" fill="#f5b82e" stroke="#b9801a" stroke-width="1.200"/>'),
    nut: svg('<ellipse cx="12" cy="13" rx="7" ry="8" fill="#c26a2d" stroke="#7d3f14" stroke-width="1.100"/><path d="M7 9c3-2.500 7-2.500 10 0" stroke="#e9b78c" stroke-width="1.600" fill="none"/>'),
    sandal: svg('<path d="M3 9 15 5l6 4-12 4Z" fill="#e0b27a"/><path d="M3 9v6l6 4v-6ZM9 13l12-4v6L9 19Z" fill="#c08a4c" stroke="#8a5d2a" stroke-width=".8"/>'),
    floor: svg('<path d="M2 18 6 7h12l4 11Z" fill="#d9c3a0" stroke="#9c7f52" stroke-width="1.1"/><path d="M4 12.500h16M12 7v11M8.500 7 7 18M15.500 7 17 18" stroke="#9c7f52" stroke-width=".9"/>'),
    cane: svg('<path d="M5 21 17 3" stroke="#7aa43a" stroke-width="4.500" stroke-linecap="round"/><path d="m8 14.500 3 2M12 8.500l3 2" stroke="#4c6f1c" stroke-width="1.500"/>'),
  };
  const EMOJI = {
    king: '👑', army: '🛡️', mango: '🥭', lemon: '🍋', coconut: '🥥', flower: '🌸', temple: '🛕', bull: '🐂', cow: '🐄', buffalo: '🐃', goat: '🐐',
    horse: '🐎', elephant: '🐘', dog: '🐕', pig: '🐖', boar: '🐗', bird: '🐦', ant: '🐜', cat: '🐈', bee: '🐝', lizard: '🦎', person: '🧑', man: '🧑',
    queen: '👸', son: '👦', child: '🧒', dancer: '💃', walker: '🚶', arrow: '🏹', leaf: '🍃', brinjal: '🍆', cucumber: '🥒', milk: '🥛', lamp: '🪔',
    ship: '⛵', morning: '☀️', evening: '🌇', bed: '🛏️', hand: '🤲', verse: '📜', ruby: '♦️', diamond: '💎', sapphire: '🔷', home: '🏠', friend: '🧑‍🤝‍🧑', night: '🌙', goods: '📦', pepper: '⚫',
  };
  const ic = (name, cls = '') => `<span class="ic ${cls}" aria-hidden="true">${DRAWN[name] || EMOJI[name] || name}</span>`;

  // ---- journey steps: [what it does to the running amount, how it is written] -----------------------
  // x is the unknown "same amount each time" of the flower puzzles
  const op = (f, badge, cap, kind) => ({ f, badge, cap: cap || '', kind });
  const times = (k, cap) => op((v) => v * k, `×${num(k)}`, cap, 'up');
  const leave = (a, b, cap) => op((v) => v * (1 - a / b), `−${fr(a, b)}`, cap, 'dn');
  const give = (k, cap) => op((v) => v - k, `−${num(k)}`, cap, 'dn');
  const offer = (cap) => op((v, x) => v - x, '−?', cap, 'dn');
  const add = (k, cap) => op((v) => v + k, `+${num(k)}`, cap, 'up');
  const into = (k, cap) => op((v) => v / k, `÷${num(k)}`, cap, 'dv');
  const note = (text, cap, must) => op((v) => { if (must && !must(v)) return NaN; return v; }, text, cap, 'nt');
  const stop = (icon, name, ops, o = {}) => ({ icon, name, ops, ...o });
  /** n alike stops; long runs show the first two and the last, with "…" between */
  const alike = (n, icon, name, ops) => range(1, n).map((i) => stop(icon, `${name} ${no(i)}`, typeof ops === 'function' ? ops(i) : ops, { skip: n > 5 && i > 2 && i < n }));

  const road = (token, start, stops, end, o = {}) => ({ type: 'road', token, start, stops, end, ...o });
  const split = (bars, o = {}) => ({ type: 'split', bars, ...o });
  const piece = (a, b, label, icon) => ({ a, b, label, icon });
  const rest = (n, label, icon) => ({ n, label, icon });
  const series = (icon, vals, label, foot, o = {}) => ({ type: 'series', icon, vals, label, foot, ...o });
  const cards = (o) => ({ type: 'cards', ...o });
  const people = (rows, o = {}) => ({ type: 'people', rows, ...o });
  const ratio = (a, b, foot) => ({ type: 'ratio', a, b, foot });
  const left = (icon, rows, unit) => ({ type: 'left', icon, rows, unit });

  const sons = ['மூத்தவன்', 'இரண்டாமவன்', 'மூன்றாமவன்', 'இளையவன்'];
  const shrine = (k, i, o) => stop('temple', `கோயில் ${no(i + 1)}`, [times(k, 'பூ பெருகும்'), o || offer('சாத்தும் பூ (ஒரே அளவு)')]);

  // ---- the scenes ------------------------------------------------------------------------------------
  const S = {
    'gift-1': series('coin', [1, 2, 3, '…', 360], 'நாள்', 'ஒவ்வொரு நாளும் 1 பொன் கூடுகிறது. 360 நாளில் மொத்தம் ?', { pos: [1, 2, 3, null, 360] }),
    'gift-2': series('coin', [1, 2, 4, 8, '…', 65536], 'நாள்', 'ஒவ்வொரு நாளும் 2 மடங்கு; இன்று 65,536 பொன். இன்று எத்தனையாவது நாள்? மொத்தம் ?', { pos: [1, 2, 3, 4, null, '?'] }),
    'mango-1': road('army', { name: 'அரசனின் படை', key: 'soldiers' }, alike(4, 'gate', 'வாசல்', [leave(1, 2, 'பாதிப் பேர் நிற்பர்')]), { icon: 'mango', name: 'தோப்புக்குள்', key: 'inside' }, { foot: 'உள்ளே சென்றோர் 1, 2, 3, … என்று பழம் எடுத்தனர்; சேர்த்தால் படையில் ஆளுக்கு 1 பழம்.' }),
    'mango-2': road('army', { name: 'அரசனின் படை', key: 'soldiers' }, alike(10, 'gate', 'வாசல்', [leave(1, 2, 'பாதிப் பேர் நிற்பர்')]), { icon: 'mango', name: 'தோட்டத்துக்குள்', key: 'inside' }, { foot: 'உள்ளே சென்றோர் 1, 2, 3, … என்று பழம் எடுத்தனர்; சேர்த்தால் படையில் ஆளுக்கு 1 பழம்.' }),
    'tower-1': road('army', { name: 'ஏறிய வீரர்', n: 8640000 }, alike(8, 'tower', 'நிலை', [leave(1, 2, 'பாதிப் பேர் நிற்பர்')]), { icon: 'king', name: `நிலை ${no(9)}`, key: 'ninth' }, { up: true, foot: 'கோபுரம் அசைந்தது! பிறகு எல்லோரையும் 9 நிலைகளிலும் சமமாக நிறுத்தினான்: ஒரு நிலைக்கு ?' }),
    'servants-1': road('army', { name: 'அரசனின் படை', key: 'army' }, [[1, 2], [2, 3], [3, 4], [4, 5]].map(([a, b], i) => stop('fort', `கோட்டை ${no(i + 1)}`, [leave(a, b, 'நிற்போர்')])), { icon: 'coin', name: 'உள்ளே சென்றோர்', key: 'inside' }, { foot: 'உள்ளே கூலி 1, 2, 3, … பணம்; மொத்தக் கூலி = படையில் ஆளுக்கு 1 பணம்.' }),
    'dogpig-1': { type: 'race', a: { icon: 'pig', name: 'பன்றி', text: 'நாளுக்கு 30 காதம்', per: 30 }, b: { icon: 'dog', name: 'நாய்', text: 'நாளுக்கு 1, 2, 3, … காதம்', grow: true }, foot: 'முதல் சில நாள்களில் நாய் வெகுவாகப் பின்தங்குகிறது. எந்த நாளில் பிடிக்கும்? எவ்வளவு தூரத்தில்?' },
    'dog-chases-boar-1': { type: 'race', a: { icon: 'boar', name: 'பன்றி', text: 'நாளுக்கு 100 காதம்', per: 100 }, b: { icon: 'dog', name: 'நாய்', text: 'நாளுக்கு 1, 2, 3, … காதம்', grow: true }, foot: 'முதல் சில நாள்களில் நாய் வெகுவாகப் பின்தங்குகிறது. எந்த நாளில் பிடிக்கும்?' },
    'messengers-race-1': { type: 'race', a: { icon: 'walker', name: 'முதல் தூதன்', text: 'நாளுக்கு 15 காதம்; 10 நாள் முன்பே புறப்பட்டான்', per: 15, lead: 150 }, b: { icon: 'walker', name: 'இரண்டாம் தூதன்', text: 'நாளுக்கு 25 காதம்', per: 25 }, foot: 'இடைவெளி நாள்தோறும் குறைகிறது. எத்தனை நாளில் எட்டிப் பிடிப்பான்?' },
    'bulls-1': road('bull', { name: 'எருதுகள்', key: 'bulls' }, [9, 7, 5].map((k, i) => stop('toll', `துறை ${no(i + 1)}`, [note(`${k} எருதுக்கு 1 பணம்`, '', (v) => v % k === 0)])), { icon: 'coin', name: 'மூன்று துறைக்கும் சேர்த்து', show: '1001 பணம்' }, { foot: 'எருதுகள் எத்தனை? ஒவ்வொரு துறைக்கும் எவ்வளவு?', sum: (a) => [9, 7, 5].reduce((s, k) => s + a.bulls / k, 0) === 1001 }),
    'bulls-2': road('bull', { name: 'எருதுகள்', key: 'bulls' }, [
      ...[15, 9, 7, 5].map((k, i) => stop('toll', `துறை ${no(i + 1)}`, [note(`${k} எருதுக்கு 1 பணம்`, i === 0 ? 'எல்லாத் துறைக்கும்: 10-க்கு 3 எருது விலக்கு' : '', (v) => Number.isInteger(v * 7 / 10 / k))])),
      stop('temple', 'மகமை', [note('10 எருதுக்கு 2 பணம்', '10-க்கு 2 எருது விலக்கு')])], { icon: 'coin', name: 'எல்லாம் சேர்த்து', show: '5900 பணம்' }, { foot: 'எருதுகள் எத்தனை? துறைகளுக்கு எவ்வளவு? மகமைக்கு எவ்வளவு?', sum: (a) => Math.abs([15, 9, 7, 5].reduce((s, k) => s + a.bulls * 0.7 / k, 0) + a.bulls * 0.8 / 10 * 2 - 5900) < 1e-6 }),
    'sparrows-1': { type: 'eq', icon: 'bird', parts: [['நாங்கள்', 1], ['இன்னும் அத்தனை', 1], ['அதில் பாதி', 1 / 2], ['அதிலும் பாதி', 1 / 4], ['நீயும்', null]], total: 100, key: 'sparrows', plus: 1, extra: [1 / 4], foot: 'பறந்து சென்ற குருவிகள் எத்தனை?' },
    'lemons-1': split([{ icon: 'lemon', name: 'மொத்தப் பழம்', key: 'lemons', parts: [piece(1, 2, 'நடனமாது', 'dancer'), piece(1, 4, 'தம்பி', 'man'), piece(1, 8, 'மனைவி', 'queen'), piece(1, 9, 'மகன்', 'son'), rest(5, 'மீதி', 'lemon')] }]),
    'arrows-1': split([{ icon: 'arrow', name: 'மொத்த அம்பு', key: 'arrows', parts: [piece(1, 3, 'சேனை', 'army'), piece(1, 4, 'தேர்கள்', '🎯'), piece(1, 5, 'யானைகள்', 'elephant'), piece(1, 6, 'படைத்தலைவன்', 'horse'), rest(15, 'அரசன்', 'king'), rest(6, 'தூணியில்', 'arrow')] }]),
    'broken-pearl-necklace-1': split([{ icon: 'pearl', name: 'மாலையின் முத்துகள்', key: 'totalPearls', parts: [piece(1, 5, 'தரை', 'floor'), piece(1, 6, 'தரை', 'floor'), piece(1, 3, 'மெத்தை', 'bed'), piece(1, 10, 'அரசன் கை', 'king'), piece(1, 16, 'அரசன் கை', 'king'), piece(1, 8, 'அரசி கை', 'queen'), rest(72, 'கயிற்றில்', 'pearl')] }]),
    'coconuts-1': split([{ icon: 'coconut', name: 'மொத்தத் தேங்காய்', key: 'coconuts', parts: [piece(1, 2, 'மனைவி', 'queen'), piece(1, 4, 'தாத்தா', '👴'), piece(1, 8, 'தாய்', '👵'), piece(1, 9, 'தம்பி', 'son'), rest(1, 'மீதி', 'coconut')] }]),
    'queens-flowers-1': split([
      { icon: 'flower', name: 'ஒரு தேவியின் பங்கு', total: 3000, parts: [piece(1, 2, 'சிவன்', 'temple'), piece(1, 5, 'முருகன்', 'temple'), piece(1, 4, 'விநாயகர்', 'temple'), rest(150, 'வீட்டுக்கு', 'home')], hideRest: true },
      { icon: 'home', name: 'வீட்டுக்குக் கொண்டு வந்தது', total: 150, parts: [piece(1, 2, 'தந்தை', '👴'), piece(1, 5, 'தோழி', 'queen'), piece(1, 10, 'கணவர்', 'king'), rest(20, 'தானம்', 'hand'), rest(9, 'பிள்ளை', 'child'), rest(1, 'தனக்கு', 'flower')] }],
    { foot: 'முதல் தேவி பறித்தது ?; இரண்டாமவள் 3 அதிகம்; மூன்றாமவள் இன்னும் 3 அதிகம். மூவரும் சேர்த்துச் சமமாகப் பிரித்தனர்.' }),
    'horse-four-merchants-1': split([[4, 'c1'], [5, 'c2'], [6, 'c3'], [7, 'c4']].map(([k, key], i) => ({ icon: 'man', name: `செட்டியார் ${no(i + 1)}`, key, parts: [piece(1, k, 'குதிரைக்கு', 'horse'), rest(360, 'மீதி', 'coin')] })), { foot: 'ஒவ்வொருவரிடமும் மீதி 360 பணம். முதலில் இருந்தது எவ்வளவு? குதிரையின் விலை ?', slim: true }),
    'hundred-1': { type: 'shop', items: [['pumpkin', 'பறங்கிக்காய்', '1-க்கு 5 காசு'], ['brinjal', 'கத்தரிக்காய்', '20-க்கு 1 காசு'], ['cucumber', 'வெள்ளரிக்காய்', '1-க்கு 1 காசு']], goal: ['100 காய்', '100 காசு'] },
    'hundred-2': { type: 'shop', items: [['cloth', 'சித்தாடை', '1-க்கு ½ பணம்'], ['sari', 'புறச்சேலை', '1-க்கு 5 பணம்'], ['wrap', 'பச்சவடம்', '1-க்கு 10 பணம்']], goal: ['100 ஆடை', '100 பணம்'] },
    'hundred-3': { type: 'shop', items: [['buffalo', 'எருமை', '4 படி பால்'], ['cow', 'பசு', '½ படி பால்'], ['goat', 'ஆடு', '¼ படி பால்']], goal: ['20 கால்நடை', '20 படி பால்'] },
    'flowers-1': road('flower', { name: 'பறித்த பூ', key: 'picked' }, [2, 2, 2].map((k, i) => shrine(k, i)), { icon: 'home', name: 'மீதி', n: 0, show: 'ஒன்றும் இல்லை' }, { x: 'each' }),
    'flowers-2': road('flower', { name: 'கொண்டு வந்த பூ', key: 'brought' }, [5, 5, 5].map((k, i) => shrine(k, i)), { icon: 'home', name: 'மீதி', n: 0, show: 'ஒன்றும் இல்லை' }, { x: 'each' }),
    'flowers-3': road('flower', { name: 'கொண்டு வந்த பூ', key: 'brought' }, [2, 2, 3, 6].map((k, i) => shrine(k, i)), { icon: 'home', name: 'மீதி', n: 0, show: 'ஒன்றும் இல்லை' }, { x: 'each' }),
    'flowers-4': road('flower', { name: 'கொண்டு வந்த பூ', key: 'brought' }, range(1, 7).map((i) => shrine(i * 10, i - 1, op((v) => v - 5040e7, '−5040 கோடி', 'சாத்தும் பூ', 'dn'))), { icon: 'home', name: 'மீதி', n: 0, show: 'ஒன்றும் இல்லை' }),
    'flowers-5': road('flower', { name: 'பறித்த பூ', key: 'picked' }, [10, 100, 1000].map((k, i) => shrine(k, i)), { icon: 'home', name: 'மீதி', n: 0, show: 'ஒன்றும் இல்லை' }, { x: 'offered' }),
    'temple-flowers-1': road('flower', { name: 'கொண்டு வந்த பூ', key: 'brought' }, [10, 1000].map((k, i) => shrine(k, i)), { icon: 'home', name: 'மீதி', n: 0, show: 'ஒன்றும் இல்லை' }, { x: 'offered' }),
    'market-1': people([['மூத்தவன்', '50 வெற்றிலை', 50], ['நடு மகன்', '30 வெற்றிலை', 30], ['இளையவன்', '10 வெற்றிலை', 10]], { icon: 'son', good: 'leaf', prices: [['morning', 'காலை', '7 இலை → 1 காசு'], ['evening', 'மாலை', '1 இலை → 3 காசு']], goal: 'ஒவ்வொருவரும் கொண்டு வந்தது 10 காசு', foot: 'காலையில் விற்ற இலை ஒவ்வொருவருக்கும் எத்தனை?' }),
    'market-2': people([10, 9, 8, null, 1].map((v, i) => (v ? [i === 0 ? 'மூத்தவன்' : i === 4 ? 'இளையவன்' : '', `${v} பணம்`, v] : ['…', '', 0])), { icon: 'son', good: 'pepper', prices: [['goods', 'வாங்கியது', '1 பணம் → 10 பலம்'], ['morning', 'முதல் விலை', '5¼ பலம் → 1 பணம்'], ['evening', 'பிந்தைய விலை', '¼ பலம் → 1 பணம்']], goal: 'ஒவ்வொருவரும் கொண்டு வந்தது 20 பணம்' }),
    'market-3': people([[1, 1], [3, 4], [1, 2], [1, 4]].map(([a, b], i) => [sons[i], `${a === b ? 1 : fr(a, b)} துலாம்`, a / b]), { icon: 'son', good: 'nut', prices: [['goods', 'அளவு', '1 துலாம் = 100 பலம்'], ['morning', 'முதல் விலை', '1 3/8 பலம் → 1 பணம்'], ['evening', 'பிந்தைய விலை', '1/8 பலம் → 1 பணம்']], goal: 'ஒவ்வொருவரும் கொண்டு வந்தது 100 பணம்' }),
    'market-4': people([['மூத்தவன்', '10 பொன்', 100], ['இளையவன்', '1 பணம்', 1]], { icon: 'son', good: 'goods', prices: [['goods', 'வாங்கியது', '1 பணம் → 115 பலம்'], ['morning', 'காலை', '73 பலம் → 1 பணம்'], ['evening', 'மாலை', '1 பலம் → 52 பணம்']], goal: 'ஒவ்வொருவரும் கொண்டு வந்தது 218 பொன் 5 பணம்', foot: '1 பொன் = 10 பணம்.' }),
    'cattle-1': people([['ஒருவன்', '8 பொன்', 80], ['மற்றவன்', '32 பணம்', 32]], { icon: 'man', good: 'coin', goal: 'வாங்கியது 98 மாடுகள்', goalIcon: 'cow', foot: '1 பொன் = 10 பணம். போட்ட பணத்துக்கு ஏற்பப் பிரித்தால் ஆளுக்கு எத்தனை?' }),
    'price-of-a-pearl-1': people([2, 3, 4, 5].map((k, i) => [sons[i], `மற்ற மூவர் பணம் + தன் பணத்தில் ${fr(1, k)}`]), { icon: 'son', goal: 'நான்கும் ஒரே விலை: ஒரு முத்து', goalIcon: 'pearl', ask: true, talk: true }),
    'price-of-an-elephant-1': people([2, 3, 4, 7].map((k, i) => [`மந்திரி ${no(i + 1)}`, `மற்ற மூவர் சம்பளம் + தன் சம்பளத்தில் ${fr(1, k)}`]), { icon: 'man', goal: 'நான்கும் ஒரே விலை: ஒரு யானை', goalIcon: 'elephant', ask: true, talk: true, foot: 'நால்வரின் சம்பளமும் சேர்த்து 1440 பணம்.' }),
    'four-brothers-gem-trade-1': people([['மூத்தவன்', '100 முத்து × 5 பணம்', 500, 'pearl'], ['இரண்டாமவன்', '8 மாணிக்கம் × 120 பணம்', 960, 'ruby'], ['மூன்றாமவன்', '5 வைரம் × 480 பணம்', 2400, 'diamond'], ['இளையவன்', '10 நீலக்கல் × 80 பணம்', 800, 'sapphire']], { icon: 'son', goal: 'ஒவ்வொருவரும் மற்ற மூவருக்கும் ஆளுக்கு 1 கல் கொடுத்தனர்', goalIcon: 'diamond' }),
    'ants-eat-sesame-1': ratio({ icon: 'ant', lines: ['1 எறும்பு'], out: '5 எள்' }, { icon: 'sack', lines: ['1 கலம் எள்', '= 96 நாழி', '1 நாழி = 1,15,200 எள்'], out: `${Q} எறும்பு` }),
    'kiluvai-birds-paddy-1': ratio({ icon: 'bird', lines: ['1 கிளுவை'], out: '4 நெல்' }, { icon: 'sack', lines: ['500 கலம் விதைநெல்'], out: `${Q} கிளுவை` }),
    'cat-drinks-milk-1': ratio({ icon: 'cat', lines: ['ஒரு முழுப் பூனை'], out: '6 1/20 படி பால்' }, { icon: 'cat', small: true, lines: ['1/320 பூனை', '(முந்திரிப் பூனை)'], out: `${Q} செவிடு` }, '1 படி = 40 செவிடு'),
    'horse-price-by-marks-1': ratio({ icon: 'horse', lines: ['4 குதிரை', '10 இலட்சணம்'], out: '50 பொன்' }, { icon: 'horse', lines: ['7 குதிரை', '8 இலட்சணம்'], out: `${Q} பொன்` }),
    'price-of-loads-1': ratio({ icon: 'sack', lines: ['1 பாரம்', '= 20 துலாம்'], out: '56 பணம்' }, { icon: 'sack', small: true, lines: ['7½ துலாம்'], out: `${Q} பணம்` }),
    'pit-digger-wages-1': ratio({ icon: '⛏️', lines: ['ஆழம் 1 எள்'], out: '8 கலம் நெல்' }, { icon: 'man', lines: ['ஆழம் ஓர் ஆள் உயரம்', '= 8 சாண்'], out: `${Q} கலம் நெல்` }, '8 எள் = 1 நெல்; 8 நெல் = 1 விரல்; 12 விரல் = 1 சாண்'),
    'lamp-wicks-1': ratio({ icon: 'lamp', lines: ['5 விளக்கு', '3 இழைத் திரி', '15 நாழிகை'], out: '1/8 அளவு எண்ணெய்' }, { icon: 'lamp', lines: ['240 விளக்கு', `${Q} இழைத் திரி`, '7½ நாழிகை'], out: '6 அளவு எண்ணெய்' }),
    'sandalwood-block-1': ratio({ icon: 'sandal', lines: ['100 சாண் நீளம்', '6 சாண் அகலம்', 'மணம் 1 காதம்'], out: '4500 பொன்' }, { icon: 'sandal', lines: ['80 சாண் நீளம்', '9 சாண் அகலம்', 'மணம் 1½ காதம்'], out: `${Q} பொன்` }),
    'dancers-pay-1': ratio({ icon: 'dancer', lines: ['8 பேர்', '10 வயது'], out: '10 பொன்' }, { icon: 'dancer', lines: ['7 பேர்', '8 வயது'], out: `${Q} பொன்` }),
    'lotus-pond-1': { type: 'climb', kind: 'pond', lines: [['↕', 'ஆழம் 800 கோல்'], ['🌱', 'நாளுக்கு 1 எள் அளவு வளர்ச்சி']], foot: '1 கோல் = 16 சாண்; 1 சாண் = 12 விரல்; 1 விரல் = 8 நெல்; 1 நெல் = 8 எள். நீர்மட்டம் எட்ட எத்தனை நாள்?' },
    'chameleon-palm-tree-1': { type: 'climb', kind: 'palm', lines: [['↕', 'உயரம் 32 முழம்'], ['▲', 'நாள்தோறும் 1 சாண் ஏறும்'], ['▼', 'பிறகு 4 விரல் சறுக்கும்']], foot: '1 முழம் = 2 சாண்; 1 சாண் = 12 விரல். எந்த நாளில் உச்சி?' },
    'king-learns-verses-1': { type: 'tank', plus: ['+3 பாடல்', '2 நாளில் கற்பது'], minus: ['−2 பாடல்', '3 நாளில் மறப்பது'], goal: '700 பாடல்', foot: 'நினைவில் 700 பாடல் நிற்க எத்தனை நாள்?' },
    'elephant-herd-1': road('elephant', { name: 'யானைக் கூட்டம்', key: 'elephants' }, [[3, '🌿', 'புனங்கள்'], [5, '🛤️', 'வழிகள்'], [7, '💧', 'குளங்கள்'], [9, '🌳', 'சோலைகள்'], [10, 'gate', 'வாசல்கள்']].map(([k, icon, name]) => stop(icon, name, [into(k, 'சமமாகப் பிரியும்')])), { icon: 'elephant', name: 'எங்கும் மீதி இல்லை', n: 1, show: '✓' }, { foot: 'இப்படிப் பிரியக்கூடிய மிகச் சிறிய கூட்டம் எது?' }),
    'horses-ten-forts-1': road('horse', { name: 'குதிரைக் கூட்டம்', key: 'horses' }, alike(10, 'fort', 'கோட்டை', (k) => [note(`${k === 1 || k === 2 || k === 10 ? k : no(k)} வாசல்`, 'சமமாகப் பிரிந்து செல்லும்', (v) => v % k === 0)]), { icon: '💧', name: 'எங்கும் மீதி இல்லை', show: '✓' }, { foot: 'மிகக் குறைந்த குதிரைகள் எத்தனை? பத்தாம் கோட்டையில் வாசலுக்கு எத்தனை?' }),
    'oil-mongers-1': { type: 'jars', caps: [8, 5, 3], from: [8, 0, 0], to: [4, 4, 0], foot: 'அளவுப் படி இல்லை: ஒரு கலசம் காலியாகும் வரை, அல்லது மற்றது நிறையும் வரை மட்டுமே ஊற்றலாம். குறைந்தது எத்தனை முறை ஊற்ற வேண்டும்?' },
    'fort-four-gates-horses-1': { type: 'rounds', icon: 'horse', names: ['கிழக்கு', 'தெற்கு', 'மேற்கு', 'வடக்கு'], compass: true, rule: 'தாக்கப்படும் வாசலில் எத்தனை குதிரையோ, மற்ற ஒவ்வொரு வாசலும் அத்தனை அனுப்பும்.', foot: 'நான்கு தாக்குதலுக்குப் பின் எல்லா வாசலிலும் சம எண்ணிக்கை. முதலில் எத்தனை இருந்தன?' },
    'ship-1': { type: 'rounds', icon: 'ship', names: range(1, 7).map((i) => `கப்பல் ${no(i)}`), rule: 'முறை வரும் கப்பல், மற்ற ஆறு கப்பல்களிலும் உள்ள சுமையை இரு மடங்காக்கும்.', foot: 'ஏழு முறைக்குப் பின் ஒவ்வொரு கப்பலிலும் 1,920 தேங்காய். முதலில் எத்தனை?' },
    'horse-trader-four-kings-1': road('horse', { name: 'புறப்பட்ட குதிரைகள்', key: 'horses' }, alike(4, 'king', 'மன்னன்', [give(1, 'காவலன்'), leave(1, 2, 'மன்னன்'), give(1, 'காவலன்')]), { icon: 'home', name: 'வீடு திரும்பியது', n: 1, show: '1 குதிரை' }),
    'lemons-2': road('lemon', { name: 'பறித்த பழம்', key: 'lemons' }, alike(5, 'gate', 'வாசல்', [leave(1, 2, 'பாதி'), give(1, 'மேலும்')]), { icon: 'king', name: 'அரசனுக்கு', n: 1, show: '1 பழம்' }),
    'lemons-3': road('lemon', { name: 'கொண்டு வந்த பழம்', key: 'lemons' }, [
      stop('king', 'அரசன்', [give(1, 'எடுத்து வைத்தது')]),
      ...range(1, 4).map((i) => stop('queen', `தேவி ${no(i)}`, [give(i, 'பிள்ளைகளுக்கு'), leave(1, 4, 'தன் பங்கு')])),
      stop('king', 'அரசன்', [add(1, 'வைத்திருந்தது'), into(4, 'நால்வருக்கும்')])], { icon: 'queen', name: 'கடைசிப் பங்கு', key: 'share' }),
    'pearls-1': road('pearl', { name: 'முத்துக் குவியல்', key: 'total' }, [...alike(7, 'queen', 'தேவி', [leave(1, 7, 'இரவில் எடுத்தது')]), stop('morning', 'விடியல்', [into(7, 'எழுவருக்கும்')])], { icon: 'queen', name: 'காலைப் பங்கு', key: 'morning' }, { extra: [1 / 7] }),
    'sweets-1': road('sweet', { name: 'சுட்ட பணியாரம்', key: 'cakes' }, [...alike(3, 'night', 'மாப்பிள்ளை', [give(1, 'தோழனுக்கு'), leave(1, 3, 'தின்றது')]), stop('morning', 'விடியல்', [into(3, 'மூவருக்கும்')])], { icon: 'sweet', name: 'காலைப் பங்கு', key: 'morning' }, { extra: [1 / 3] }),
    'groom-friends-sweets-1': road('sweet', { name: 'சுட்ட பணியாரம்', key: 'sweets' }, [...alike(2, 'night', 'தோழன்', [leave(1, 3, 'தின்றது')]), stop('morning', 'விடியல்', [into(4, 'நால்வருக்கும்')])], { icon: 'sweet', name: 'ஒருவருக்கு', n: 9, show: '9 பணியாரம்' }, { extra: [1 / 3] }),
    'betel-servers-sweets-1': road('sweet', { name: 'பணியாரக் குவியல்', key: 'sweets' }, [...alike(4, 'man', 'தோழன்', [give(1, 'பணியாளருக்கு'), leave(1, 4, 'தன் பங்கு')]), stop('morning', 'கடைசியில்', [into(4, 'மீண்டும் சமமாக')])], { icon: 'sweet', name: 'கடைசிப் பங்கு', key: 'finalShare' }, { extra: [1 / 4] }),
    'three-houses-gatekeepers-1': road('coin', { name: 'கொண்டு சென்ற பணம்', key: 'money' }, alike(3, 'house', 'வீடு', [give(1, 'உள்ளே போக'), times(2, 'பரிசு'), give(1, 'வெளியே வர')]), { icon: 'hand', name: 'கடைசியில்', n: 0, show: 'வெறுங்கை' }),
    'three-markets-tolls-1': road('coin', { name: 'முதல்', key: 'capital' }, [4, 5, 6].map((k, i) => stop('toll', `பேட்டை ${no(i + 1)}`, [give(k, 'நுழைவு'), times(k, 'வியாபாரம்'), give(k, 'வெளியேற')])), { icon: 'hand', name: 'கடைசியில்', n: 0, show: 'ஒன்றும் இல்லை' }),
    'necklace-1': road('pearl', { name: 'மொத்த முத்து', key: 'total' }, [stop('king', 'அரசன்', [give(1, 'தனியே எடுத்தது')]),
      ...range(1, 6).map((k) => stop('son', `மகன் ${no(k)}`, [note(`${k < 4 ? k : no(k)} சம மாலை`, 'மீதி இல்லை', (v) => v % k === 0)], { skip: k > 3 && k < 6 })),
      stop('son', `மகன் ${no(7)}`, [add(1, 'எடுத்து வைத்தது'), into(7, 'சம மாலை')])], { icon: 'son', name: 'ஒவ்வொரு மகனுக்கும்', key: 'each' }),
    'buffalo-milk-square-1': cards({ nums: range(1, 16), icon: 'buffalo', unit: 'நாழி பால்', to: ['queen', 4, 'தேவியர்'], foot: 'ஒவ்வொரு தேவிக்கும் சம எண்ணிக்கை எருமை, சம அளவு பால்.' }),
    'nine-pearls-three-queens-1': cards({ nums: range(1, 9), icon: 'pearl', unit: 'பணம்', to: ['queen', 3, 'தேவியர்'], foot: 'ஒவ்வொரு தேவிக்கும் சம எண்ணிக்கை முத்து, சம மதிப்பு.' }),
    'sixty-four-pearls-eight-queens-1': cards({ nums: range(1, 64), icon: 'pearl', unit: 'பணம்', to: ['queen', 8, 'தேவியர்'], foot: 'முதல் முத்து 1 பணம் … 64-ஆவது முத்து 64 பணம். ஒவ்வொரு தேவிக்கும் சம எண்ணிக்கை, சம மதிப்பு.', tiny: true }),
    'gold-bars-three-sons-1': cards({ groups: [['¼', 8], ['½', 8], ['¾', 8]], icon: 'bar', unit: 'மாத்து', to: ['child', 3, 'பிள்ளைகள்'], foot: 'கட்டியை வெட்டாமல், ஒவ்வொருவருக்கும் சம எண்ணிக்கை, சம மாத்து.' }),
    'square-pearl-strings-1': cards({ heap: 'pearl', heapLabel: '361 முத்து', unit: '', foot: 'வடங்கள் ? , ஒரு வடத்தில் முத்துகள் ? — இரண்டும் ஒரே எண்.' }),
    'milk-1': series('milk', [1, 2, 3, '…', 24], 'வாசல்', '24 பொன் அபராதத்தை 24 காவலரும் 1, 2, 3, … 24 பங்காகக் கட்டினர். (1 பொன் = 10 பணம்) ஒரு பங்கு எவ்வளவு?', { pos: [1, 2, 3, null, 24], unit: 'பங்கு' }),
    'herdsman-1': series('cow', [359, 358, '…', 0], 'நாள்', '360 பசுக்களில் நாள்தோறும் காலையில் 1 குறைகிறது. முழு மந்தைக்கு ஒரு நாள் கூலி 1 பணம். மொத்தக் கூலி ?', { pos: [1, 2, null, 360], extra: [358, 0] }),
    'sugarcane-1': { type: 'cane', n: 12, foot: 'மொத்த அபராதம் 12 பணம். அடிக் கரணைக்கு மிக அதிகம்; மேலே போகப் போக ஒவ்வொன்றுக்கும் 1/20 பணம் குறைவு.' },
    'chemakalam-1': { type: 'rings', n: 7, extra: [3, 5, 6], foot: 'மொத்த எடை 10½ பலம். உள்ளிருந்து வெளியாக 1, 2, … 7 பங்கு.' },
    'thieves-1': left('coin', [[3, 1], [5, 2], [7, 3], [9, 4], [11, 5], [13, 6], [15, 7]], 'பேர்'),
    'woodapple-1': left('woodapple', [[2, 1], [3, 2], [4, 3], [5, 4], [6, 5], [7, 0]], 'பழமாக'),
    'mango-3': { type: 'panels', panels: [
      { t: 'பங்கு', body: `<div class="row">${ic('man')} அறுப்பவன் ${ic('mango')}${ic('mango')}</div><div class="row">${ic('man')} பொறுக்குபவன் ${ic('mango')}</div><small>2 பங்கு : 1 பங்கு</small>` },
      { t: 'வழியில்', body: `<div class="row">${ic('man')} <span class="fly">${ic('mango')}</span> → ${ic('man')}</div><small>1 பழம் கொடுத்ததும் இருவருக்கும் சமம்!</small>` }], foot: 'பறித்த பழங்கள் எத்தனை?' },
    'bees-1': { type: 'panels', panels: [
      { t: 'பூவுக்கு 1 வண்டு', body: `<div class="row bees"><span class="fl">${ic('bee', 'buzz')}${ic('flower')}</span><span class="fl">${ic('bee', 'buzz')}${ic('flower')}</span><span>…</span><span class="fl lone">${ic('bee', 'buzz')}</span></div><small>1 வண்டுக்குப் பூ இல்லை</small>` },
      { t: 'பூவுக்கு 2 வண்டு', body: `<div class="row bees"><span class="fl"><span>${ic('bee', 'buzz')}${ic('bee', 'buzz')}</span>${ic('flower')}</span><span>…</span><span class="fl lone">${ic('flower')}</span></div><small>1 பூ காலி</small>` }], foot: 'வண்டுகள் எத்தனை? பூக்கள் எத்தனை?' },
    'giant-sweet-cube-1': { type: 'cube', foot: 'நாளுக்கு 1 × 1 × 1 சாண் துண்டு. எத்தனை நாள் வரும்? (ஆண்டு = 360 நாள்)' },
    'four-balance-weights-1': { type: 'scale', foot: '¼, ½, ¾, 1, 1¼, … 10 பணவிடை வரை எந்த எடையும் இந்த 4 கற்களால் நிறுக்க வேண்டும்; கற்களை இரு தட்டிலும் வைக்கலாம்.' },
    // ---- from the 1868 printing ----
    'forty-nine-pearls-seven-queens-1': cards({ nums: range(1, 49), icon: 'pearl', unit: 'பணம்', to: ['queen', 7, 'தேவியர்'], foot: 'முதல் முத்து 1 பணம் … 49-ஆவது முத்து 49 பணம். ஒவ்வொரு தேவிக்கும் சம எண்ணிக்கை, சம மதிப்பு.', tiny: true }),
    'servant-ten-rings-1': series('💍', [1, 2, 4, 8, '…'], 'மோதிரம்', '10 மோதிரங்கள், மொத்தம் 360 வராகனெடை. முதல் 8 மோதிரங்கள் இரட்டித்துச் செல்கின்றன; மற்ற 2 மோதிரங்கள் ?', { pos: [1, 2, 3, 4, null] }),
    'paddy-buy-sell-profit-1': ratio({ icon: 'morning', lines: ['வாங்கியது: 1 பணத்துக்கு 10 மரக்கால்', 'விற்றது: 1 பணத்துக்கு 8 மரக்கால்'], out: `லாபம் ${Q}` }, { icon: 'evening', lines: ['வாங்கியது: 1 பணத்துக்கு 8 மரக்கால்', 'விற்றது: 1 பணத்துக்கு 10 மரக்கால்'], out: `நட்டம் ${Q}` }, 'காலையும் மாலையும் சேர்த்து நிகர லாபம் எவ்வளவு?'),
    'four-farmers-tax-share-1': people([['முதலாமவன்', '6¾ வேலி', 6.75], ['இரண்டாமவன்', '5¼ வேலி', 5.25], ['மூன்றாமவன்', '4½ வேலி', 4.5], ['நான்காமவன்', '7½ வேலி', 7.5]], { icon: 'man', good: '🌾', goal: 'ஊரின் இறை 100 பொன்', foot: 'மொத்த நிலம் 24 வேலி. நிலத்தின் அளவுக்கு ஏற்ப ஒவ்வொருவரும் எத்தனை பொன்?' }),
    'tax-collector-overcharge-1': people([['பாதிப் பங்குக்காரன்', '30 பணம்', 30], ['3-இல் ஒரு பங்குக்காரன்', '20 பணம்', 20], ['4-இல் ஒரு பங்குக்காரன்', '15 பணம்', 15], ['6-இல் ஒரு பங்குக்காரன்', '10 பணம்', 10]], { icon: 'man', good: 'coin', goal: 'குத்தகைப் பணம் 60 மட்டுமே', foot: 'வாங்கிய மொத்தம் எவ்வளவு? 60 மட்டும் வரும்படி அதே விகிதத்தில் பிரித்தால் ஒவ்வொருவருக்கும் எவ்வளவு?' }),
    'krishna-saree-pond-1': { type: 'pond', foot: 'பெண்கள் எத்தனை? சுனையின் ஒரு பக்கம் எத்தனை முழம்? (24 விரல் = 1 முழம்; 2 சாண் = 1 முழம்)' },
  };

  // ---- renderers -----------------------------------------------------------------------------------------
  const R = {};
  /** "…?" in plain text becomes the highlighted question mark */
  const foot = (t, ms = 0) => (t ? `<p class="ps-foot" style="${d(ms)}">${esc(t).replace(/&lt;i class=&quot;no&quot;&gt;(\d+)&lt;\/i&gt;/g, (_, k) => no(k))}</p>` : '');

  R.road = (s) => {
    const rows = [{ icon: s.token, name: s.start.name, show: s.start.n != null ? num(s.start.n) : null }, ...s.stops, { ...s.end, last: true }];
    const vis = []; let dots = false;
    rows.forEach((r) => { if (r.skip) { if (!dots) vis.push({ dots: true }); dots = true; } else { vis.push(r); dots = false; } });
    const step = Math.min(750, 5200 / vis.length);
    // captions only where they change: alike stops would repeat them
    const caps = (r) => (r && r.ops ? r.ops.map((o) => o.cap).join('|') : null);
    const li = vis.map((r, i) => {
      if (r.dots) return `<li class="more" style="${d(i * step)}"><span></span><span></span><span class="bd">⋮</span></li>`;
      const badges = r.ops ? r.ops.map((o, j) => `<span class="op ${o.kind}" style="${d(i * step + 160 + j * 170)}"><b>${o.badge}</b>${o.cap && caps(vis[i - 1]) !== caps(r) && !(vis[i - 1] || {}).dots ? `<small>${esc(o.cap)}</small>` : ''}</span>`).join('')
        : `<span class="op ${r.last ? 'end' : 'st'}" style="${d(i * step + 160)}"><b>${r.show || Q}</b></span>`;
      return `<li class="${r.last ? 'last' : r.ops ? '' : 'first'}" style="${d(i * step)}"><span class="pt"></span>${ic(r.icon)}<span class="bd"><span class="nm">${r.name}</span><span class="ops">${badges}</span></span></li>`;
    }).join('');
    return `<div class="ps-road${s.up ? ' up' : ''}" style="--t:${Math.round((vis.length - 1) * step)}ms"><span class="tok">${ic(s.token)}</span><ol>${li}</ol></div>${foot(s.foot, vis.length * step)}`;
  };

  R.split = (s) => {
    let t = 0;
    const out = s.bars.map((b) => {
      const fs = b.parts.filter((p) => p.b), rs = b.parts.filter((p) => !p.b);
      const remain = 1 - fs.reduce((a, p) => a + p.a / p.b, 0), rn = rs.reduce((a, p) => a + p.n, 0);
      const w = b.parts.map((p) => (p.b ? p.a / p.b : remain * p.n / rn));
      const seg = b.parts.map((p, i) => `<span class="sg c${p.b ? i % 6 : 'r'}" style="flex:${w[i].toFixed(5)} 1 0;${d(t + 500 + i * 320)}"></span>`).join('');
      const key = b.parts.map((p, i) => `<li style="${d(t + 560 + i * 320)}"><i class="dot c${p.b ? i % 6 : 'r'}"></i>${ic(p.icon)}<b>${p.b ? fr(p.a, p.b) : b.hideRest ? '' : num(p.n)}</b> ${esc(p.label)}</li>`).join('');
      t += 500 + b.parts.length * (s.slim ? 160 : 320);
      return `<div class="ps-split${s.slim ? ' slim' : ''}"><div class="hd">${ic(b.icon)}<span>${b.name}</span>${Q}</div><div class="bar">${seg}</div><ul>${key}</ul></div>`;
    }).join('');
    return out + foot(s.foot, t);
  };

  R.race = (s) => {
    const D = 5, pos = (r) => { const o = [r.lead || 0]; for (let k = 1; k <= D; k++) o.push(o[k - 1] + (r.grow ? k : r.per)); return o; };
    const pa = pos(s.a), pb = pos(s.b), max = Math.max(pa[D], pb[D]);
    const lane = (r, p, cls) => {
      const pc = p.map((v) => v / max * 100);
      const seg = range(1, D).map((k) => `<i style="left:${pc[k - 1].toFixed(2)}%;width:${(pc[k] - pc[k - 1]).toFixed(2)}%;${d((k - 1) * 800)}"></i>`).join('');
      return `<div class="lane ${cls}"><div class="hd"><b>${esc(r.name)}</b> <span>${esc(r.text)}</span></div><div class="trk">${pc[0] ? `<i class="lead" style="left:0;width:${pc[0].toFixed(2)}%"></i>` : ''}${seg}<span class="run" style="${pc.map((v, k) => `--p${k}:${v.toFixed(2)}%`).join(';')}">${ic(r.icon, 'flip')}</span></div></div>`;
    };
    return `<div class="ps-race">${lane(s.a, pa, 'a')}${lane(s.b, pb, 'b')}<small class="days">முதல் ${no(D)} நாள்</small></div>${foot(s.foot, D * 800)}`;
  };

  R.series = (s) => {
    const nums = s.vals.filter((v) => typeof v === 'number'), max = Math.max(...nums);
    const cols = s.vals.map((v, i) => (v === '…' ? `<li class="gap" style="${d(i * 420)}"><span>…</span></li>`
      : `<li style="${d(i * 420)}"><b>${num(v)}</b><span class="col" style="height:${Math.max(v ? 4 : 0, v / max * 96).toFixed(1)}px"></span>${ic(s.icon)}<small>${s.label} ${s.pos[i] === '?' ? Q : no(s.pos[i])}</small></li>`)).join('');
    return `<ol class="ps-series">${cols}</ol>${foot(s.foot, s.vals.length * 420)}`;
  };

  R.people = (s) => {
    const max = Math.max(1, ...s.rows.map((r) => r[2] || 0));
    const rows = s.rows.map((r, i) => (r[0] === '…' ? `<li class="more" style="${d(i * 300)}">⋮</li>`
      : `<li style="${d(i * 300)}">${ic(s.icon)}<span class="bd"><span class="nm">${r[0]}</span><span class="${s.talk ? 'say' : 'val'}">${ic(r[3] || s.good || '💬')}${r[1]}</span>${r[2] ? `<span class="trk"><i style="--w:${(r[2] / max * 100).toFixed(1)}%;${d(i * 300 + 150)}"></i></span>` : ''}</span></li>`)).join('');
    let t = s.rows.length * 300 + 200;
    const pr = (s.prices || []).map(([icon, name, txt], i) => `<span class="tag" style="${d(t + i * 350)}">${ic(icon)}<small>${esc(name)}</small><b>${esc(txt)}</b></span>`).join('');
    t += (s.prices || []).length * 350;
    return `<ul class="ps-people">${rows}</ul>${pr ? `<div class="ps-tags">${pr}</div>` : ''}<p class="ps-goal" style="${d(t)}">${ic(s.goalIcon || 'coin')}<span>${esc(s.goal)}${s.ask ? ` = ${Q}` : ''}</span></p>${foot(s.foot, t + 300)}`;
  };

  R.ratio = (s) => {
    const box = (b, i) => `<div class="bx" style="${d(i * 1500)}">${ic(b.icon, b.small ? 'small' : '')}${b.lines.map((l, j) => `<span class="ln" style="${d(i * 1500 + 250 + j * 220)}">${l}</span>`).join('')}<span class="ar" style="${d(i * 1500 + 300 + b.lines.length * 220)}">↓</span><b class="ot" style="${d(i * 1500 + 450 + b.lines.length * 220)}">${b.out}</b></div>`;
    return `<div class="ps-ratio">${box(s.a, 0)}<span class="vs" style="${d(1300)}">→</span>${box(s.b, 1)}</div>${foot(s.foot, 3000)}`;
  };

  R.left = (s) => {
    const rows = s.rows.map(([n, r], i) => {
      const grp = `<span class="gp">${'<i></i>'.repeat(n)}</span>`;
      return `<li style="${d(i * 420)}"><span class="nm">${n} ${esc(s.unit)}</span><span class="gps">${grp}<em>…</em>${r ? `<span class="lo">${'<i></i>'.repeat(r)}</span>` : ''}</span><b class="${r ? 'r' : 'z'}" style="${d(i * 420 + 250)}">${r ? `மீதி ${r}` : 'மீதி இல்லை'}</b></li>`;
    }).join('');
    return `<p class="ps-goal" style="${d(0)}">${ic(s.icon)}<span>மொத்தம் ${Q}</span></p><ol class="ps-left">${rows}</ol>`;
  };

  R.shop = (s) => `<div class="ps-shop">${s.items.map(([icon, name, p], i) => `<div class="it" style="${d(i * 350)}">${ic(icon)}<b>${esc(name)}</b><small>${esc(p)}</small><span class="slot">${Q}</span></div>`).join('')}</div>
    <p class="ps-goal" style="${d(1250)}"><span>${Q} + ${Q} + ${Q} = <b>${esc(s.goal[0])}</b>, மொத்தம் <b>${esc(s.goal[1])}</b></span></p>`;

  R.eq = (s) => {
    const p = s.parts.map(([name, k], i) => `${i ? `<span class="pl" style="${d(i * 520 - 120)}">+</span>` : ''}<span class="pc" style="${d(i * 520)}"><b>${k == null ? '1' : k === 1 ? '?' : `${k === 1 / 2 ? '½' : '¼'} × ?`}</b><small>${esc(name)}</small></span>`).join('');
    return `<div class="ps-sky">${range(1, 7).map((i) => `<span style="${d(i * 260)};--y:${(i * 37) % 60}%">${ic(s.icon, 'flip')}</span>`).join('')}</div>
      <div class="ps-eq">${p}<span class="pl" style="${d(s.parts.length * 520 - 120)}">=</span><span class="pc tot" style="${d(s.parts.length * 520)}"><b>${num(s.total)}</b></span></div>${foot(s.foot, s.parts.length * 520 + 300)}`;
  };

  R.cards = (s) => {
    let body, t;
    if (s.heap) {
      const N = 60; t = 1500;
      body = `<div class="ps-heap">${range(1, N).map((i) => `<i style="${d(i * 20)}">${DRAWN[s.heap]}</i>`).join('')}</div><p class="ps-goal" style="${d(t)}">${ic(s.heap)}<b>${esc(s.heapLabel)}</b></p>`;
    } else if (s.groups) {
      t = 2000;
      body = s.groups.map(([lbl, n], g) => `<div class="ps-grp"><b>${lbl} ${esc(s.unit)}</b><span>${range(1, n).map((i) => `<i style="${d(g * 600 + i * 60)}">${DRAWN[s.icon]}</i>`).join('')}</span><small>× ${n}</small></div>`).join('');
    } else {
      const st = Math.min(110, 2400 / s.nums.length); t = s.nums.length * st + 200;
      body = `<div class="ps-cards${s.tiny ? ' tiny' : ''}">${s.nums.map((v, i) => `<span style="${d(i * st)}">${s.tiny ? '' : ic(s.icon)}<b>${no(v)}</b></span>`).join('')}</div><p class="ps-unit">${ic(s.icon)} எண் = ${esc(s.unit)}</p>`;
    }
    const to = s.to ? `<div class="ps-to">${range(1, s.to[1]).map((i) => `<span style="${d(t + i * 150)}">${ic(s.to[0])}${Q}</span>`).join('')}</div><p class="ps-unit">${s.to[1]} ${esc(s.to[2])}</p>` : '';
    return body + to + foot(s.foot, t + 800);
  };

  R.rounds = (s) => {
    const cell = (n, i) => `<li class="r${i}" style="${d(700 + i * 900)}">${ic(s.icon)}<small>${n}</small>${Q}</li>`;
    return `<p class="ps-rule">${esc(s.rule)}</p><ol class="ps-rounds${s.compass ? ' cmp' : ''}">${s.names.map(cell).join('')}${s.compass ? `<li class="mid">${ic('fort')}</li>` : ''}</ol>${foot(s.foot, 700 + s.names.length * 900)}`;
  };

  R.climb = (s) => `<div class="ps-climb ${s.kind}"><div class="sc">${s.kind === 'palm' ? `<span class="crown">🌴</span><span class="trunk"></span><span class="who">${ic('lizard')}</span>` : `<span class="water"></span><span class="stem"><span class="bloom">🌸</span></span><span class="lvl">நீர்மட்டம்</span>`}</div>
    <ul>${s.lines.map(([a, t], i) => `<li style="${d(300 + i * 400)}"><b>${a}</b> ${esc(t)}</li>`).join('')}</ul></div>${foot(s.foot, 1800)}`;

  R.tank = (s) => `<div class="ps-tank"><div class="in"><b>${esc(s.plus[0])}</b><small>${esc(s.plus[1])}</small><span class="drop">${ic('verse')}</span></div>
    <div class="pot"><span class="fill"></span><span class="goal">${esc(s.goal)}</span><span class="hd">${ic('king')}</span></div>
    <div class="out"><b>${esc(s.minus[0])}</b><small>${esc(s.minus[1])}</small><span class="drop">${ic('verse')}</span></div></div>${foot(s.foot, 1500)}`;

  R.jars = (s) => {
    const set = (v, cls) => `<div class="set ${cls}">${v.map((x, i) => `<span class="jr" style="height:${34 + s.caps[i] * 8}px;width:${30 + s.caps[i] * 3}px"><i style="height:${x / s.caps[i] * 100}%"></i><b>${x || ''}</b><small>${s.caps[i]} படி</small></span>`).join('')}</div>`;
    return `<div class="ps-jars"><div><small>இப்போது</small>${set(s.from, 'f')}</div><span class="vs">→ ${Q}</span><div><small>கடைசியில்</small>${set(s.to, 't')}</div></div>${foot(s.foot, 1800)}`;
  };

  R.cane = (s) => `<div class="ps-cane">${range(1, s.n).map((i) => `<span style="--h:${(40 - i * 1.5).toFixed(1)}px;${d(i * 130)}">${no(i)}</span>`).join('')}</div><div class="ps-ends"><span>${Q} அடிக் கரணை</span><span>நுனிக் கரணை ${Q}</span></div>${foot(s.foot, s.n * 130 + 200)}`;

  R.rings = (s) => `<svg class="ps-rings" viewBox="0 0 220 220" role="img" aria-label="ஏழு சுற்று">${range(1, s.n).reverse().map((i) => `<circle class="${i % 2 ? 'a' : 'b'}" cx="110" cy="110" r="${12 + i * 13.5}" style="${d(i * 260)}"/>`).join('')}${range(1, s.n).map((i) => `<text x="${(110 + 5.5 + i * 13.5 - (i === 1 ? 7 : 0)).toFixed(1)}" y="114.500" style="${d(i * 260 + 150)}">${i}</text>`).join('')}</svg>${foot(s.foot, s.n * 260 + 300)}`;

  R.panels = (s) => `<div class="ps-panels">${s.panels.map((p, i) => `<div class="pn" style="${d(i * 1200)}"><b>${esc(p.t)}</b>${p.body}</div>`).join('')}</div>${foot(s.foot, 2400)}`;

  R.cube = (s) => {
    const X = 130, Y = 112, u = 8.2, N = 10, ax = [0.866 * u, 0.5 * u], bx = [-0.866 * u, 0.5 * u], z = -u;
    const P = (a, b, c) => `${(X + a * ax[0] + b * bx[0]).toFixed(1)},${(Y + a * ax[1] + b * bx[1] + c * z).toFixed(1)}`;
    const face = (cls, ...p) => `<polygon class="${cls}" points="${p.join(' ')}"/>`;
    let g = '';
    for (let i = 1; i < N; i++) g += `<path d="M${P(i, 0, N)} L${P(i, N, N)} L${P(i, N, 0)} M${P(0, i, N)} L${P(N, i, N)} L${P(N, i, 0)} M${P(0, N, i)} L${P(N, N, i)} L${P(N, 0, i)}"/>`;
    const small = `<g class="bit"><polygon class="top" points="216,40 225,45 216,50 207,45"/><polygon class="lf" points="207,45 216,50 216,60 207,55"/><polygon class="rt" points="225,45 216,50 216,60 225,55"/></g>`;
    return `<div class="ps-cube"><svg viewBox="0 0 260 210" role="img" aria-label="30 சாண் கனசதுரப் பணியாரம்">${face('top', P(0, 0, N), P(N, 0, N), P(N, N, N), P(0, N, N))}${face('lf', P(0, N, N), P(N, N, N), P(N, N, 0), P(0, N, 0))}${face('rt', P(N, 0, N), P(N, N, N), P(N, N, 0), P(N, 0, 0))}<g class="ln">${g}</g>${small}
      <text x="72" y="192" text-anchor="middle">30 சாண்</text><text x="190" y="192" text-anchor="middle">30 சாண்</text><text x="20" y="122">30</text></svg></div>${foot(s.foot, 1400)}`;
  };

  R.scale = (s) => `<div class="ps-scale"><svg viewBox="0 0 300 150" role="img" aria-label="தராசு"><path class="post" d="M150 26V138M112 140H188"/><g class="beam"><path d="M60 28H240"/><g class="pan"><path class="str" d="M60 28 38 92M60 28 82 92"/><path class="dish" d="M28 92H92Q86 106 60 106Q34 106 28 92Z"/><path class="gold" d="M44 92 49 78H71L76 92Z"/></g><g class="pan"><path class="str" d="M240 28 218 92M240 28 262 92"/><path class="dish" d="M208 92H272Q266 106 240 106Q214 106 208 92Z"/><rect class="st" x="226" y="70" width="28" height="22" rx="3"/><text x="240" y="86" text-anchor="middle">?</text></g></g></svg>
    <div class="ps-stones">${[18, 23, 29, 36].map((w, i) => `<span style="width:${w + 6}px;height:${w}px;${d(500 + i * 260)}">?</span>`).join('')}</div></div>${foot(s.foot, 1700)}`;

  R.pond = (s) => {
    const n = 11, dots = [];
    for (let e = 0; e < 4; e++) for (let i = 0; i < n; i++) { const a = 22 + i * 13.6; dots.push(e === 0 ? [a, 16] : e === 1 ? [164, a] : e === 2 ? [180 - a, 164] : [16, 180 - a]); }
    return `<div class="ps-pond"><svg viewBox="0 0 180 180" role="img" aria-label="சதுரச் சுனை"><rect class="w" x="24" y="24" width="132" height="132" rx="4"/><rect class="cl" x="24" y="24" width="132" height="132" rx="4"/>${dots.map(([x, y], i) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="5" style="${d(i * 45)}"/>`).join('')}<text x="90" y="95" text-anchor="middle">?</text></svg>
      <ul><li style="${d(1400)}">${ic('hand')} விளிம்பில் ஒருத்தியின் இரு கைகள்: <b>8 விரல்</b></li><li style="${d(1900)}">${ic('sari')} கிழித்த ஒரு சேலை: <b>16 முழம் × 6 சாண்</b></li><li style="${d(2400)}">ஆளுக்கு 1 சேலை; துணி மீதி இல்லை</li></ul></div>${foot(s.foot, 2800)}`;
  };

  // drawn icons in place of emoji (icons.js), so the pictures look the same on every device
  const Icons = typeof module !== 'undefined' && module.exports ? require('./icons.js') : (typeof self !== 'undefined' ? self : this).Icons;
  const drawn = (html) => (Icons ? Icons.swap(html) : html);
  function render(id) {
    const s = S[id];
    return !s ? '' : drawn(`<figure class="pa-fig ps anim"><figcaption><span>கணக்கு — படமாக</span><button type="button" class="pa-replay" data-replay aria-label="மீண்டும் இயக்கு" title="மீண்டும் இயக்கு">↻</button></figcaption>${R[s.type](s)}</figure>`);
  }
  /** the same picture without its heading and replay button, so it can sit inside a link (the home page's puzzle of the day) */
  const preview = (id) => (S[id] ? drawn(`<div class="pa-fig ps anim">${R[S[id].type](S[id])}</div>`) : '');
  return { render, preview, spec: (id) => S[id], ids: Object.keys(S) };
});

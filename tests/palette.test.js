// Quantity colours: one colour per place value and per material, and no colour standing for two things.
// Run with:  node --test app/tests
const test = require('node:test');
const assert = require('node:assert/strict');
const P = require('../js/palette.js');
const Sign = require('../js/sign-art.js');
const Write = require('../js/write-art.js');
const Practice = require('../js/practice-art.js');
const Home = require('../js/home-art.js');
const methods = [...require('../data/methods.json'), ...require('../data/land.json').methods];
const units = require('../data/units.json');

test('eight places from one to a crore, each with its own colour and a darker ink', () => {
  const places = Object.keys(P.PLACE).map(Number);
  assert.deepEqual(places, [1, 10, 100, 1000, 10000, 100000, 1000000, 10000000]);
  assert.equal(new Set(Object.values(P.PLACE)).size, places.length);
  assert.deepEqual(Object.keys(P.INK).map(Number), places);
  const all = [...Object.values(P.PLACE), ...Object.values(P.MATERIAL), P.ZERO];
  assert.equal(new Set(all).size, all.length, 'no colour is used for two kinds of quantity');
  for (const c of [...all, ...Object.values(P.INK)]) assert.match(c, /^#[0-9a-f]{6}$/);
});

test('a value belongs to the place of its old group', () => {
  for (const [v, p] of [[5, 1], [40, 10], [900, 100], [2000, 1000], [45000, 1000], [300000, 100000], [20000000, 10000000]]) assert.equal(P.placeOf(v), p, `${v}`);
});

test('the pictures of place values use the palette', () => {
  for (const [n, p] of [[7, 1], [10, 10], [100, 100], [1000, 1000]]) assert.ok(Sign.picture(n).includes(P.PLACE[p]), `sign ${n}`);
  const w = Write.render(2005);
  assert.ok(w.includes(P.PLACE[1000]) && w.includes(P.PLACE[1]) && w.includes(P.ZERO));
  assert.ok(!w.includes(P.PLACE[100]) && !w.includes(P.PLACE[10]), 'no colour for a place that is not written');
  // practice blocks: every piece worth v is drawn in the colour of v
  if (Practice.blocks) {
    const h = Practice.blocks(1234);
    for (const m of h.matchAll(/data-v="(\d+)"[^>]*>(<svg.*?<\/svg>)/g)) assert.ok(m[2].includes(P.PLACE[+m[1]]), `block of ${m[1]}`);
  }
  // the date: each sign in the ink of its place
  const d = Home.today(new Date(2026, 11, 18));
  for (const [g, p] of [['௲', 1000], ['௰', 10]]) assert.ok(new RegExp(`--sc:${P.INK[p]}"><b>${g}</b>`).test(d), g);
});

test('every section of rules and every unit system has a material colour', () => {
  for (const m of methods) assert.ok(P.SECTION[m.section || 'நிலம்'], `section ${m.section}`);
  for (const s of units.measures) assert.ok(P.SYSTEM[s.systemId], `system ${s.systemId}`);
  assert.equal(P.section('பொன்'), P.MATERIAL.gold);
  assert.equal(P.system('land'), P.section('நிலம்'), 'land is one colour on both pages');
  assert.ok(P.dot('#123456').includes('--qc:#123456'));
});

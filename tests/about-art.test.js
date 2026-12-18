// About page motion graphics (app/js/about-art.js): every mark drawn must come from the app's own data.
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const A = require('../js/about-art.js');

const data = (f) => JSON.parse(fs.readFileSync(path.join(__dirname, '../data', f), 'utf8'));
const mss = data('history_manuscripts.json');
const evidence = data('history_evidence.json');
const units = data('units.json');
const methods = data('methods.json');
const land = data('land.json');
const puzzles = ['A', 'B', 'C', 'D'].flatMap((k) => { const p = data(`puzzles_${k}.json`); return Array.isArray(p) ? p : p.puzzles || p.items; });
const list = (x, k) => (Array.isArray(x) ? x : x[k] || x.items);
// the same shape the app bundles into KD_DATA
const D = { puzzles, methods: list(methods, 'methods'), land, units, history: { evidence: list(evidence, 'evidence'), manuscripts: mss } };
const count = (html, re) => (html.match(re) || []).length;
const sum = (a) => a.reduce((x, y) => x + y, 0);

test('author: the verse on the leaf is the verse in the data, and each lit word is in it once', () => {
  const a = mss.author, verse = a.selfReferenceVerse.text, html = A.author(a);
  const plain = html.match(/<div class="ab-olai">(.*?)<\/div>/s)[1].replace(/<\/span>/g, '\n').replace(/<[^>]+>/g, '').trim();
  assert.equal(plain, verse.trim());
  assert.equal(count(html, /<span class="ln wr"/g), verse.split('\n').length);
  const facts = a.factsTa.join(' ');
  for (const w of A.WHO) {
    assert.equal(verse.split(w.phrase).length - 1, 1, `"${w.phrase}" once in the verse`);
    assert.ok(html.includes(`>${w.phrase}</mark>`), `"${w.phrase}" is lit`);
    assert.ok(facts.includes(w.as || w.val), `"${w.as || w.val}" is in the author record`);
    assert.ok(html.includes(`<b>${w.val}</b>`));
  }
  assert.equal(count(html, /<mark /g), A.WHO.length);
  assert.ok(html.includes(a.selfReferenceVerse.ref));
  assert.equal(A.author(null), '');
  assert.equal(A.author({}), '');
});

test('sixty rules: the kinds and their numbers are those the data records, and they add up', () => {
  const fact = mss.author.factsTa.find((f) => f.includes('60 சூத்திரங்க'));
  assert.ok(fact, 'the record of the sixty rules');
  for (const [name, n] of A.SUTRAS) assert.ok(fact.includes(`${name} ${n}`), `${name} ${n}`);
  assert.equal(sum(A.SUTRAS.map((s) => s[1])), 60);
  const html = A.sutras();
  assert.equal(count(html, /<i class="p" data-g=/g), 60);
  A.SUTRAS.forEach(([name, n], g) => {
    assert.equal(count(html, new RegExp(`<i class="p" data-g="${g}"`, 'g')), n, name);
    assert.ok(html.includes(`</i>${name} <b>${n}</b>`), `${name} in the legend`);
  });
  assert.ok(html.includes('data-count="60"'));
  assert.ok(fact.includes('112–113') && html.includes('112–113'), 'the page the count comes from');
});

test('page map: every mark is a page that an item in the app cites', () => {
  const lanes = A.pageLanes(D), html = A.pageMap(D);
  const pg = (x) => (x.source && x.source.printedPage != null ? [x.source.printedPage] : []);
  const sp = (x) => (x.sourcePages && x.sourcePages.printed) || [];
  const expect = {
    history: [D.history.evidence, pg], fractions: [units.fractions.filter((f) => f.fromBook), sp], measures: [units.measures, sp],
    methods: [[...D.methods, ...land.methods], pg], puzzles: [puzzles, pg], 'history/manuscripts': [mss.manuscripts, pg],
  };
  assert.deepEqual(lanes.map((l) => l.route), Object.keys(expect));
  const max = Number(html.match(/data-max="(\d+)"/)[1]);
  assert.equal(max % 100, 0);
  for (const l of lanes) {
    const [items, pagesOf] = expect[l.route];
    const cited = [...new Set(items.flatMap(pagesOf).map(Number))].sort((a, b) => a - b);
    assert.deepEqual(l.pages, cited, `${l.route}: pages`);
    assert.equal(l.count, items.filter((x) => pagesOf(x).length).length, `${l.route}: count`);
    assert.ok(l.count > 0 && cited[0] >= 1 && cited[cited.length - 1] <= max, `${l.route}: within the book`);
    for (const p of cited) assert.equal(l.at[p], items.filter((x) => pagesOf(x).map(Number).includes(p)).length, `${l.route}: items on p. ${p}`);
    // the lane as drawn
    const lane = html.match(new RegExp(`<a class="ln" href="#/${l.route}".*?</a>`, 's'))[0];
    assert.deepEqual([...lane.matchAll(/<i data-p="(\d+)"/g)].map((m) => +m[1]), cited);
    assert.ok(lane.includes(`<span class="n">${l.count}</span> · பக். ${cited[0]}`));
    for (const m of lane.matchAll(/<i data-p="(\d+)" data-n="\d+" style="left:([\d.]+)%;--w:([\d.]+);--d:(\d+)ms/g)) {
      assert.ok(Math.abs(+m[2] - (+m[1] - 1) / (max - 1) * 100) < 0.01, `p. ${m[1]} at its place`);
      assert.ok(+m[3] > 0 && +m[3] <= 1);
      assert.ok(Math.abs(+m[4] - (300 + +m[1] / max * A.SWEEP)) <= 1, `p. ${m[1]} shows as the line reaches it`);
    }
  }
  // the numbers on the page match the tiles above the map
  // … except for what is taken from the 1868 printing, which has no page in the 1998 book; the caption says so
  const other = [...D.methods, ...land.methods, ...puzzles].filter((x) => x.source && x.source.edition).length;
  assert.equal(lanes.find((l) => l.route === 'puzzles').count + lanes.find((l) => l.route === 'methods').count, puzzles.length + D.methods.length + land.methods.length - other);
  assert.ok(other > 0 && html.includes(`1868 அச்சுப் பதிப்பிலிருந்து சேர்த்த ${other} இதில் வராது`));
  assert.equal(A.pageMap({}), '');
});

test('page map: the scale is marked every hundred pages', () => {
  const html = A.pageMap(D), max = Number(html.match(/data-max="(\d+)"/)[1]);
  const ax = [...html.match(/<div class="ab-ax".*?<\/div>/s)[0].matchAll(/left:([\d.]+)%">(\d+)</g)].map((m) => [+m[1], +m[2]]);
  assert.deepEqual(ax.map((a) => a[1]), [1, ...Array.from({ length: max / 100 }, (_, i) => (i + 1) * 100)]);
  for (const [x, p] of ax) assert.ok(Math.abs(x - (p - 1) / (max - 1) * 100) < 0.01);
});

test('steps: each of the five steps on the page has its picture', () => {
  const src = fs.readFileSync(path.join(__dirname, '../js/views/about.js'), 'utf8');
  const steps = src.match(/const steps = \[(.*)\];/)[1].split('], [').length;
  assert.equal(steps, 5);
  assert.equal(A.steps, steps);
  for (let i = 0; i < steps; i++) {
    const svg = A.flowIcon(i);
    assert.ok(svg.startsWith(`<svg class="fi fi-${i}"`) && svg.endsWith('</svg>'));
    assert.ok(!/undefined|NaN/.test(svg));
  }
  assert.equal(A.flowIcon(5), '');
  // three lines are checked, three ticks are drawn
  assert.equal(count(A.flowIcon(3), /class="draw tick"/g), 3);
});

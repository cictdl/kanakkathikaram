// What the app takes from the 1868 printing (its second witness): every such piece names a page of that
// printing, readings set beside the 1998 text are complete, and the edition itself is recorded with its sources.
// Run with:  node --test app/tests
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');

const dir = path.join(__dirname, '..', 'data');
const read = (n) => JSON.parse(fs.readFileSync(path.join(dir, n), 'utf8'));
const puzzles = fs.readdirSync(dir).filter((f) => /^puzzles_.*\.json$/.test(f)).sort().flatMap(read);
const methods = [...read('methods.json'), ...read('land.json').methods];
const ext = read('history_external.json').items;
const PAGES = 72; // the printing has 72 pages
const page = (n) => Number.isInteger(n) && n >= 1 && n <= PAGES;
const squash = (s) => s.replace(/\s+/g, '');

test('every puzzle and method names its source: a page of the 1998 edition or of the 1868 printing', () => {
  for (const x of [...puzzles, ...methods]) {
    const s = x.source || {};
    if (s.edition) {
      assert.equal(s.edition, '1868', x.id);
      assert.ok(page(s.page), `${x.id}: page ${s.page} of the 1868 printing`);
      assert.equal(s.printedPage, undefined, `${x.id}: a 1998 page does not belong on an 1868 item`);
    } else assert.ok(Number.isInteger(s.printedPage), `${x.id}: needs the 1998 page`);
  }
  assert.equal(puzzles.filter((p) => p.source.edition).length, 5);
  assert.deepEqual(methods.filter((m) => m.source.edition).map((m) => m.id), ['five-ears-yield']);
});

test('readings from the 1868 printing: a page, a note in both languages, whole verses', () => {
  const withReading = [...puzzles, ...methods].filter((x) => x.edition1868);
  assert.equal(withReading.length, 8);
  for (const x of withReading) {
    const v = x.edition1868;
    assert.ok(page(v.page), `${x.id}: page`);
    assert.ok(v.noteTa && v.noteTa.length > 60 && v.noteEn && v.noteEn.length > 40, `${x.id}: note`);
    assert.ok(!x.source.edition, `${x.id}: a reading is set beside a 1998 item, not an 1868 one`);
    if (v.verse) assert.equal(v.verse.split('\n').length, 4, `${x.id}: a venba has four lines`);
  }
  // the line the 1998 edition leaves unfinished, and the year count it stands for
  const forts = puzzles.find((p) => p.id === 'horses-ten-forts-1');
  assert.ok(squash(forts.edition1868.verse).endsWith('எண்ணுங்கோளேழாண்டிருந்து.'));
  assert.equal(Number(forts.answerFields[0].value), 7 * 360);
  // the misprints it settles
  assert.ok(methods.find((m) => m.id === 'paddy-to-rice').edition1868.verse.startsWith('நெல்லோடரிசி'));
  assert.ok(methods.find((m) => m.id === 'jackfruit-segments').edition1868.verse.includes('வேண்டாஞ்சுளை'));
});

test('the printing is recorded with its library sources, and appears in the list of editions', () => {
  const it = ext.find((i) => i.id === 'kanakkatikaram-1868-vidyavilasa-printing');
  assert.ok(it && it.kind === 'text' && it.verification === 'verified');
  assert.ok(it.sources.some((s) => s.url.includes('rmrl_14044_1868')), 'the dated library copy');
  assert.ok(it.sources.some((s) => s.url.includes('tdl.48257')), 'the scan that was read');
  assert.deepEqual(it.editions.map((e) => e.year), [1868]);
  // both years of the sixty-year cycle are explained, since the scan is labelled with the later one
  for (const y of ['1868', '1928']) assert.ok(it.summaryTa.includes(y) && it.summaryEn.includes(y), y);
  const book = read('history_manuscripts.json').printedEditions.map((e) => e.year);
  assert.ok(!book.includes(1868), 'not already listed from the 1998 edition');
});

test('old practice taken from the printing cites its pages; the numbers in the text are the rule\'s', () => {
  const from = ext.filter((i) => i.edition === '1868');
  assert.deepEqual(from.map((i) => i.id).sort(), ['animal-lifespans-in-one-verse', 'army-units-pathathi-thandu-akkuroni', 'land-test-by-refilling-a-pit']);
  for (const i of from) {
    assert.ok(/1868 அச்சுப் பதிப்பு, (?:பக்|ப)\. \d+/.test(i.quote.ref), `${i.id}: page reference`);
    assert.ok(i.sources[0].url.includes('rmrl_14044_1868'), i.id);
    assert.equal(i.centuryCE, null, `${i.id}: no date is claimed for the practice`);
  }
  // one pathathi, then 82 of them, then 100 of those
  const unit = { chariots: 3, elephants: 10, horses: 100, foot: 1000 };
  const army = from.find((i) => i.id.startsWith('army')).summaryTa;
  for (const n of [unit.chariots * 82, unit.elephants * 82, unit.chariots * 82 * 100]) assert.ok(army.includes(n.toLocaleString('en-IN')), `${n}`);
  assert.ok(army.includes('8,20,000') && army.includes('82,00,000'));
  // the verse's products are the gloss's numbers
  const ages = from.find((i) => i.id.startsWith('animal')).summaryTa;
  for (const [a, b] of [[4, 5], [6, 5], [4, 8], [4, 3], [3, 5]]) assert.ok(ages.includes(`${a} × ${b} = ${a * b}`), `${a} × ${b}`);
});

test('the author\'s verse in both printings: each listed difference is really there', () => {
  const a = read('history_manuscripts.json').author;
  const old = a.selfReferenceVerse.text, v = a.selfReferenceVerse1868;
  assert.equal(v.text.split('\n').length, old.split('\n').length);
  assert.equal(v.differs.length, 5);
  for (const [x, y] of v.differs) {
    assert.ok(old.includes(x), `1998 text has “${x}”`);
    assert.ok(squash(v.text).includes(squash(y)), `1868 text has “${y}”`);
    assert.ok(!squash(old).includes(squash(y)), `“${y}” is not in the 1998 text`);
  }
  // what the verse is quoted for does not change
  for (const w of ['பொன்னிநாட்டு', 'முகரியம்பெரும்பதி', 'கொறுக்கையர்', 'புத்தன்புதல்வன்', 'காரி']) assert.ok(squash(v.text).includes(w) && squash(old).includes(w), w);
});

test('the yield rule: five ears, a fifth, one maa, three times', () => {
  const m = methods.find((x) => x.id === 'five-ears-yield');
  const f = new Function('grains', `return (${m.formula});`);
  assert.equal(f(500), 15);
  assert.equal(m.workedExample.result, 15);
  assert.equal(m.verse.split('\n').length, 4);
});

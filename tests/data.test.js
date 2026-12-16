// Checks the book-derived data files: formulas reproduce the worked examples, puzzle answers are numbers,
// unit chains are positive. Run with:  node --test app/tests
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');

const dir = path.join(__dirname, '..', 'data');
const read = (n) => { const f = path.join(dir, n); return fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : null; };
// formulas may return exact whole numbers as BigInt (e.g. 2^64 grains); compare as numbers
const close = (a, b) => { const x = Number(a), y = Number(b); return Math.abs(x - y) <= 1e-6 * Math.max(1, Math.abs(y)); };

const methods = [...(read('methods.json') || []), ...((read('land.json') || {}).methods || [])];

test('method formulas reproduce their worked examples', () => {
  for (const m of methods) {
    const keys = (m.inputs || []).map((i) => i.key);
    const fn = new Function(...keys, `"use strict"; return (${m.formula});`);
    const ex = m.workedExample;
    if (!ex || ex.result == null || typeof ex.result === 'string') continue;
    const r = fn(...keys.map((k) => Number(ex.inputs[k])));
    if (typeof ex.result === 'object') {
      for (const [k, v] of Object.entries(ex.result)) {
        if (typeof v === 'number') assert.ok(close(r[k], v), `${m.id}.${k}: got ${r[k]}, expected ${v}`);
      }
    } else {
      const got = typeof r === 'object' ? r[(m.outputs || [{}])[0].key] : r;
      assert.ok(close(got, Number(ex.result)), `${m.id}: got ${got}, expected ${ex.result}`);
    }
  }
});

test('every puzzle has numeric answers and steps', () => {
  const puzzles = fs.readdirSync(dir).filter((f) => /^puzzles_.*\.json$/.test(f)).sort().flatMap((f) => read(f) || []);
  const ids = new Set();
  for (const p of puzzles) {
    assert.ok(!ids.has(p.id), 'duplicate id ' + p.id);
    ids.add(p.id);
    assert.ok(p.titleTa && p.problemTa, p.id + ' missing text');
    assert.ok(p.answerFields && p.answerFields.length, p.id + ' has no answer');
    for (const f of p.answerFields) assert.ok(Number.isFinite(Number(f.value)), `${p.id}.${f.key} not numeric`);
    assert.ok((p.solutionStepsTa || []).length, p.id + ' has no steps');
  }
});

test('unit chains are positive numbers', () => {
  const u = read('units.json');
  if (!u) return;
  for (const s of u.measures || []) {
    (s.units || []).forEach((x, i) => {
      if (i === 0) return;
      assert.ok(Number(x.perPrevious) > 0, `${s.systemId}: ${x.nameTa} perPrevious=${x.perPrevious}`);
    });
  }
});

test('history: book evidence cites a page; outside items cite a published source', () => {
  const kinds = ['literature', 'commentary', 'inscription', 'copperplate', 'manuscript', 'numeral-form', 'numeral', 'practice', 'text'];
  const ids = new Set();
  const check = (it) => {
    assert.ok(it.id && !ids.has(it.id), 'missing or duplicate history id ' + it.id);
    ids.add(it.id);
    assert.ok(it.titleTa && it.summaryTa, it.id + ': missing Tamil text');
    assert.ok(kinds.includes(it.kind), `${it.id}: unknown kind ${it.kind}`);
    assert.ok(it.centuryCE == null || Number.isInteger(it.centuryCE), it.id + ': centuryCE must be an integer or null');
    if (it.quote) assert.ok(it.quote.text && it.quote.workTa, it.id + ': quote needs text and work');
  };
  for (const it of read('history_evidence.json') || []) {
    check(it);
    assert.ok(it.source && Number.isInteger(it.source.printedPage), it.id + ': needs the book page');
  }
  const ext = read('history_external.json') || { items: [] };
  for (const it of ext.items || []) {
    check(it);
    assert.ok(['verified', 'partly'].includes(it.verification), it.id + ': only verified items may be shown');
    assert.ok((it.sources || []).some((s) => /^https?:\/\//.test(s.url || '') && s.title), it.id + ': needs a source with a title and link');
  }
});

test('history: manuscript lists are well formed', () => {
  const m = read('history_manuscripts.json');
  if (!m) return;
  for (const key of ['overviewTa', 'manuscriptTypes', 'collections', 'manuscripts', 'lostWorks', 'relatedWorks', 'printedEditions']) {
    assert.ok(Array.isArray(m[key]), key + ' must be a list');
  }
  for (const x of m.manuscripts) assert.ok(x.titleTa, 'manuscript without a title');
  for (const e of m.printedEditions) assert.ok(e.year == null || Number.isInteger(e.year), 'edition year must be an integer or null');
});

// The question scenes must tell the same story as the question: each journey, split and remainder list is
// run against the stored answer, every number shown must come from the question, and no answer may leak.
// Run with:  node --test app/tests
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const Scene = require('../js/puzzle-scene.js');

const dir = path.join(__dirname, '..', 'data');
const puzzles = fs.readdirSync(dir).filter((f) => /^puzzles_.*\.json$/.test(f))
  .flatMap((f) => JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')));
const answers = (p) => Object.fromEntries(p.answerFields.map((f) => [f.key, Number(f.value)]));
const close = (a, b) => Math.abs(a - b) <= 1e-6 * Math.max(1, Math.abs(b));

test('every puzzle has a question scene', () => {
  assert.deepEqual(puzzles.filter((p) => !Scene.ids.includes(p.id)).map((p) => p.id), []);
  assert.deepEqual(Scene.ids.filter((id) => !puzzles.some((p) => p.id === id)), []);
  for (const p of puzzles) {
    const h = Scene.render(p.id);
    assert.ok(h.length > 200 && !/NaN|undefined|Infinity|\[object/.test(h), `${p.id}: bad render`);
  }
});

test('journeys, splits and remainders work out with the stored answer', () => {
  for (const p of puzzles) {
    const s = Scene.spec(p.id), a = answers(p);
    if (s.type === 'road') {
      let v = s.start.key ? a[s.start.key] : s.start.n;
      assert.ok(Number.isFinite(v), `${p.id}: no starting amount`);
      for (const st of s.stops) for (const o of st.ops) v = o.f(v, a[s.x]);
      assert.ok(Number.isFinite(v), `${p.id}: a step on the way does not divide evenly`);
      const end = s.end.key ? a[s.end.key] : s.end.n;
      if (end !== undefined) assert.ok(close(v, end), `${p.id}: journey ends with ${v}, expected ${end}`);
      if (s.sum) assert.ok(s.sum(a), `${p.id}: total`);
    }
    if (s.type === 'split') {
      for (const b of s.bars) {
        const total = b.key ? a[b.key] : b.total;
        const got = b.parts.reduce((t, x) => t + (x.b ? total * x.a / x.b : x.n), 0);
        assert.ok(close(got, total), `${p.id}: parts add to ${got}, total ${total}`);
      }
    }
    if (s.type === 'left') for (const [n, r] of s.rows) assert.equal(Object.values(a)[0] % n, r, `${p.id}: ÷${n}`);
    if (s.type === 'eq') assert.ok(close(s.parts.reduce((t, [, k]) => t + (k || 0) * a[s.key], s.plus), s.total), p.id);
  }
});

const VULGAR = { '½': '1/2', '¼': '1/4', '¾': '3/4', '⅓': '1/3', '⅔': '2/3', '⅕': '1/5', '⅘': '4/5', '⅙': '1/6', '⅛': '1/8', '⅜': '3/8', '⅖': '2/5', '⅗': '3/5' };
/** Every number in a text, as values: 86,40,000 · 7½ · 6 1/20 · 1/8 */
function numbers(text) {
  const t = text.replace(/[½¼¾⅓⅔⅕⅘⅙⅛⅜⅖⅗]/g, (c) => ' ' + VULGAR[c] + ' ').replace(/(\d),(?=\d)/g, '$1');
  const out = [];
  for (const m of t.matchAll(/(?:(\d+)\s+)?(\d+)\s*\/\s*(\d+)|\d+(?:\.\d+)?/g)) {
    if (m[3]) { out.push((m[1] ? Number(m[1]) : 0) + Number(m[2]) / Number(m[3])); if (m[1]) out.push(Number(m[1])); } else out.push(Number(m[0]));
  }
  return out;
}
/** Numbers the question gives, whether as digits or as words. */
function given(p) {
  const ta = p.problemTa, en = p.problemEn || '', set = numbers(ta).concat(numbers(en));
  for (const m of ta.matchAll(/(\d+)-இல் (?:ஒரு|(\d+)) பங்/g)) set.push((m[2] ? Number(m[2]) : 1) / Number(m[1]));
  const words = [[/(ஒரு|ஓர்|ஒன்ற|ஒவ்வொ|முதல்)/, 1], [/(இரண்ட|இரு |இருமட)/, 2], [/(மூன்ற|மூவர|மூவ)/, 3], [/(நான்க|நால்வ)/, 4], [/ஐந்/, 5], [/ஆற/, 6], [/(ஏழ|எழுவ)/, 7], [/எட்ட/, 8], [/ஒன்ப/, 9], [/(பத்த)/, 10], [/பன்னிர/, 12],
    [/(பாதி|அரை)/, 0.5], [/கால்/, 0.25], [/முக்கால்/, 0.75], [/நூற/, 100], [/ஆயிர/, 1000]];
  for (const [re, v] of words) if (re.test(ta)) set.push(v);
  const enWords = { 'half': 0.5, 'one-third': 1 / 3, 'one third': 1 / 3, 'quarter': 0.25, 'fifth': 0.2, 'sixth': 1 / 6, 'seventh': 1 / 7, 'eighth': 1 / 8, 'ninth': 1 / 9 };
  for (const [w, v] of Object.entries(enWords)) if (en.includes(w)) set.push(v);
  return set;
}
const has = (set, v) => set.some((x) => Math.abs(x - v) < 1e-9);

test('scenes show only numbers from the question, and never an answer', () => {
  const problems = [];
  for (const p of puzzles) {
    const html = Scene.render(p.id).replace(/<(?:svg|span) [^>]*class="ic[^>]*>/g, ' ');
    const text = html.replace(/<i class="no">[^<]*<\/i>/g, ' ').replace(/<[^>]+>/g, ' | ').replace(/&[a-z#0-9]+;/g, ' ');
    const from = given(p).concat(Scene.spec(p.id).extra || []);
    const shown = numbers(text.replace(/−|×|÷|\+/g, ' '));
    for (const v of new Set(shown)) if (!has(from, v)) problems.push(`${p.id}: ${v} is not in the question`);
    const ordinals = [...html.matchAll(/<i class="no">(\d+)<\/i>/g)].map((m) => Number(m[1]));
    for (const f of p.answerFields) {
      const v = Number(f.value);
      if (!has(from, v) && (has(shown, v) || (v > 64 && has(ordinals, v)))) problems.push(`${p.id}: gives away ${f.key} = ${v}`);
    }
  }
  assert.deepEqual(problems, []);
});

// Splits each puzzle's quoted manuscript passage into the question (kept in "verse", shown above the answer
// boxes) and the manuscript's own working/answer ("verseAnswer", shown only with the solution), and records
// notes on printed misprints ("verseNoteTa").
// Usage: node tools/apply-verse-splits.js <result.json> [--dry]
// <result.json> is the saved result of the "split-puzzle-passages" workflow: { result: { batches: [{splits, verdicts}] } }
//
// A split is applied only if questionPart + answerPart reproduces the stored passage exactly (whitespace
// aside). When the checker moved the split point, its version is used under the same test.
const fs = require('fs');
const path = require('path');

const resultFile = process.argv[2];
const dry = process.argv.includes('--dry');
if (!resultFile) { console.error('usage: node tools/apply-verse-splits.js <result.json> [--dry]'); process.exit(1); }
const result = JSON.parse(fs.readFileSync(resultFile, 'utf8')).result;
const dir = path.join(__dirname, '..', 'app', 'data');
const cache = {};
const file = (f) => (cache[f] = cache[f] || JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')));
const norm = (s) => String(s || '').replace(/\s+/g, '');
const report = { split: [], whole: [], answerInsideVerse: [], notes: [], rejected: [], leakWarnings: [], unverified: [] };

/** Digit forms of an answer value that would give it away if they appeared in the question part. */
function forms(value) {
  const v = Number(value);
  if (!Number.isInteger(v) || v < 10) return [];
  const out = [String(v), v.toLocaleString('en-IN')];
  if (v >= 100000) out.push(`${Math.floor(v / 100000)} லக்ஷத்து ${v % 100000}`);
  return out;
}

for (const batch of (result.batches || []).filter(Boolean)) {
  for (const s of batch.splits || []) {
    const it = file(s.file).find((x) => x.id === s.id);
    if (!it) { report.rejected.push(`${s.id}: not found`); continue; }
    const full = it.verseAnswer ? it.verse + '\n' + it.verseAnswer : it.verse; // re-runnable
    const v = (batch.verdicts || []).find((x) => x.id === s.id);
    if (!v) report.unverified.push(s.id);

    let q = s.hasAnswerPart ? s.questionPart : full;
    let a = s.hasAnswerPart ? s.answerPart : '';
    if (v && !v.ok && v.betterQuestionPart) { q = v.betterQuestionPart; a = v.betterAnswerPart || ''; }
    else if (v && !v.ok && (v.leak || v.cutTooEarly)) { report.rejected.push(`${s.id}: checker rejected the split without an alternative — ${(v.leak || v.cutTooEarly).slice(0, 160)}`); q = full; a = ''; }

    if (norm(q + a) !== norm(full)) { report.rejected.push(`${s.id}: parts do not reproduce the stored passage — left whole`); q = full; a = ''; }

    const leaks = it.answerFields.flatMap((f) => forms(f.value)).filter((x) => q.includes(x));
    if (leaks.length && a) report.leakWarnings.push(`${s.id}: question part still contains ${[...new Set(leaks)].join(', ')}`);

    it.verse = q.trim();
    if (a.trim()) { it.verseAnswer = a.trim(); report.split.push(s.id); } else { delete it.verseAnswer; report.whole.push(s.id); }
    // a metrical verse that names its own answer: the app keeps it folded until the learner asks for it
    const inside = !a.trim() && (s.answerInsideVerse || leaks.length > 0);
    if (inside) { it.verseHasAnswer = true; report.answerInsideVerse.push(s.id); } else delete it.verseHasAnswer;

    const note = v && v.verseNoteOk === false ? (v.betterVerseNoteTa || '') : (s.verseNoteTa || '');
    if (note) { it.verseNoteTa = note; report.notes.push(s.id); } else delete it.verseNoteTa;
  }
}

if (!dry) for (const [f, content] of Object.entries(cache)) fs.writeFileSync(path.join(dir, f), JSON.stringify(content, null, 1) + '\n');
console.log(JSON.stringify({ ...report, counts: Object.fromEntries(Object.entries(report).map(([k, x]) => [k, x.length])) }, null, 1));
console.log(dry ? '(dry run: nothing written)' : 'written: ' + Object.keys(cache).join(', '));

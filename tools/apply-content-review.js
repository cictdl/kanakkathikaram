// Applies an independent second check of the puzzles and calculators to app/data.
// Usage: node tools/apply-content-review.js <review.json> [--dry]
// <review.json> is the saved result of the "verify-puzzles-and-calculators" workflow:
//   { result: { puzzles: [{verdicts, decisions}], methods: [{verdicts, decisions}] } }
//
// Policy
//  - Wording fixes (verse as printed, page number, Tamil of the statement, steps, hint, title, notes on
//    method meaning) are taken from the checker.
//  - Anything that changes what a learner must type or what a calculator computes — answer values, the
//    numbers/relations in a problem statement, a formula, a worked example — is changed ONLY on the
//    arbiter's decision. A dispute with no arbiter decision is left untouched and reported.
//  - Every checked item gains  review: {by, severity, arbitrated}  and the remarks in reviewNotes.
const fs = require('fs');
const path = require('path');

const reviewFile = process.argv[2];
const dry = process.argv.includes('--dry');
if (!reviewFile) { console.error('usage: node tools/apply-content-review.js <review.json> [--dry]'); process.exit(1); }
const review = JSON.parse(fs.readFileSync(reviewFile, 'utf8')).result;
const dataDir = path.join(__dirname, '..', 'app', 'data');
const OFFSET = 17;
const load = (f) => JSON.parse(fs.readFileSync(path.join(dataDir, f), 'utf8'));
const files = {};
const getFile = (f) => (files[f] = files[f] || load(f));
const listOf = (f) => (f === 'land.json' ? getFile(f).methods : getFile(f));

const report = { changed: [], unresolved: [], manual: [], counts: {} };
const bump = (k) => { report.counts[k] = (report.counts[k] || 0) + 1; };
const setPage = (it, p) => { it.source = { ...(it.source || {}), printedPage: p, pdfPage: p + OFFSET }; };

function decisionsFor(batch, id) {
  if (batch.decisions === null) return null; // arbiter needed but produced nothing
  return (batch.decisions || []).filter((d) => d.id === id);
}
const pick = (ds, ...fields) => (ds || []).find((d) => fields.includes(d.field));

// ---------------------------------------------------------------------------- puzzles
for (const batch of (review.puzzles || []).filter(Boolean)) {
  for (const v of batch.verdicts || []) {
    const it = listOf(v.file).find((x) => x.id === v.id);
    if (!it) { report.unresolved.push(`${v.id}: not found in ${v.file}`); continue; }
    const ds = decisionsFor(batch, v.id);
    const disputed = !v.answersOk || !v.uniqueOk || (!v.problemOk && v.severity === 'major');
    const did = [];

    if (!v.verseOk && v.correctedVerse && it.verse !== v.correctedVerse) { it.verse = v.correctedVerse; did.push('verse'); bump('puzzle verse'); }
    if (!v.pageOk && v.correctPrintedPage > 0) { setPage(it, v.correctPrintedPage); did.push('page'); bump('puzzle page'); }
    if (v.correctedTitleTa && v.correctedTitleTa !== it.titleTa) { it.titleTa = v.correctedTitleTa; did.push('title'); bump('puzzle title'); }
    if (!v.hintOk && v.correctedHintTa) { it.hintTa = v.correctedHintTa; did.push('hint'); bump('puzzle hint'); }
    if (!v.traditionalOk && v.correctedTraditionalMethodTa) { it.traditionalMethodTa = v.correctedTraditionalMethodTa; did.push('traditional method'); bump('puzzle traditional'); }
    if (!v.difficultyOk && [1, 2, 3].includes(v.suggestedDifficulty) && v.suggestedDifficulty !== it.difficulty) { it.difficulty = v.suggestedDifficulty; did.push('difficulty'); bump('puzzle difficulty'); }

    let stepsFromArbiter = null;
    if (disputed) {
      if (ds === null || !ds.length) {
        report.unresolved.push(`${v.id}: answer/statement disputed but no arbiter decision — left unchanged (${(v.answerIssues || []).concat(v.problemIssues || []).join(' | ').slice(0, 300)})`);
      } else {
        const a = pick(ds, 'answerFields', 'uniqueness');
        const p = pick(ds, 'problemTa', 'uniqueness');
        for (const d of ds) {
          if (d.decision === 'keep-original') continue;
          if (d.finalAnswers && d.finalAnswers.length) {
            for (const fa of d.finalAnswers) {
              const f = it.answerFields.find((x) => x.key === fa.key);
              if (!f) { report.unresolved.push(`${v.id}: arbiter names unknown answer field ${fa.key}`); continue; }
              if (f.value !== fa.value) { did.push(`answer ${fa.key}: ${f.value} → ${fa.value}`); f.value = fa.value; bump('puzzle answer'); }
              if (fa.valueText) f.valueText = fa.valueText; else delete f.valueText;
            }
          } else if (d.decision === 'accept-checker' && ['answerFields', 'uniqueness'].includes(d.field)) {
            for (const fa of v.correctedAnswers || []) {
              const f = it.answerFields.find((x) => x.key === fa.key);
              if (f && f.value !== fa.value) { did.push(`answer ${fa.key}: ${f.value} → ${fa.value}`); f.value = fa.value; if (fa.valueText) f.valueText = fa.valueText; else delete f.valueText; bump('puzzle answer'); }
            }
          }
          if (['problemTa', 'uniqueness'].includes(d.field)) {
            const ta = d.finalText || (d.decision === 'accept-checker' ? v.correctedProblemTa : '');
            const enText = d.finalTextEn || (d.decision === 'accept-checker' ? v.correctedProblemEn : '');
            if (ta && ta !== it.problemTa) { it.problemTa = ta; did.push('statement (arbiter)'); bump('puzzle statement'); }
            if (enText) it.problemEn = enText;
          }
          if (d.field === 'verse' && d.finalText) { it.verse = d.finalText; did.push('verse (arbiter)'); }
          if (d.finalStepsTa && d.finalStepsTa.length) stepsFromArbiter = d.finalStepsTa;
        }
        void a; void p;
      }
    } else {
      // undisputed: language / completeness fixes to the statement
      if (v.correctedProblemTa && v.correctedProblemTa !== it.problemTa) { it.problemTa = v.correctedProblemTa; did.push('statement wording'); bump('puzzle statement wording'); }
      if (v.correctedProblemEn && v.correctedProblemEn !== it.problemEn) { it.problemEn = v.correctedProblemEn; did.push('English statement'); }
    }
    if (stepsFromArbiter) { it.solutionStepsTa = stepsFromArbiter; did.push('steps (arbiter)'); bump('puzzle steps'); }
    else if (!v.stepsOk && (v.correctedSolutionStepsTa || []).length) { it.solutionStepsTa = v.correctedSolutionStepsTa; did.push('steps'); bump('puzzle steps'); }

    if ((v.answerIssues || []).length && v.answersOk && v.uniqueOk) report.manual.push(`${v.id}: ${v.answerIssues.join(' | ')}`);
    it.review = { by: 'second checker: solved independently and compared with the page image', severity: v.severity, arbitrated: !!(disputed && ds && ds.length) };
    it.reviewNotes = v.notes + (ds && ds.length ? ' || ARBITER: ' + ds.map((d) => `${d.field}: ${d.decision} — ${d.reason}`).join(' | ') : '');
    if (did.length) report.changed.push(`${v.id}: ${did.join('; ')}`);
    bump('puzzles checked');
  }
}

// ---------------------------------------------------------------------------- calculators
for (const batch of (review.methods || []).filter(Boolean)) {
  for (const v of batch.verdicts || []) {
    const it = listOf(v.file).find((x) => x.id === v.id);
    if (!it) { report.unresolved.push(`${v.id}: not found in ${v.file}`); continue; }
    const ds = decisionsFor(batch, v.id);
    const disputed = !v.formulaOk || !v.modernFormulaOk || !v.exampleOk;
    const did = [];

    if (!v.verseOk && v.correctedVerse && it.verse !== v.correctedVerse) { it.verse = v.correctedVerse; did.push('verse'); bump('method verse'); }
    if (!v.pageOk && v.correctPrintedPage > 0) { setPage(it, v.correctPrintedPage); did.push('page'); bump('method page'); }
    if (v.correctedTitleTa && v.correctedTitleTa !== it.titleTa) { it.titleTa = v.correctedTitleTa; did.push('title'); bump('method title'); }
    if (v.correctedMeaningTa && v.correctedMeaningTa !== it.meaningTa) { it.meaningTa = v.correctedMeaningTa; did.push('meaning'); bump('method meaning'); }
    if (v.correctedMeaningEn && v.correctedMeaningEn !== it.meaningEn) { it.meaningEn = v.correctedMeaningEn; }
    if (!v.stepsOk && (v.correctedStepsTa || []).length) { it.stepsTa = v.correctedStepsTa; did.push('steps'); bump('method steps'); }
    if (!v.modernNoteOk && v.correctedModernNoteTa) { it.modernNoteTa = v.correctedModernNoteTa; did.push('modern note'); bump('method modern note'); }

    if (disputed) {
      if (ds === null || !ds.length) {
        report.unresolved.push(`${v.id}: formula/example disputed but no arbiter decision — left unchanged (${(v.formulaIssues || []).join(' | ').slice(0, 300)})`);
      } else {
        for (const d of ds) {
          if (d.decision === 'keep-original') continue;
          if (d.field === 'formula') { const f = d.finalText || v.correctedFormula; if (f && f !== it.formula) { did.push(`formula: ${it.formula} → ${f}`); it.formula = f; bump('method formula'); } }
          if (d.field === 'modernFormula') { const f = d.finalText || v.correctedModernFormula; if (f && f !== it.modernFormula) { did.push(`modernFormula: ${it.modernFormula} → ${f}`); it.modernFormula = f; bump('method modernFormula'); } }
          if (d.field === 'workedExample') {
            const raw = d.finalText || v.correctedWorkedExampleJson;
            try { const ex = JSON.parse(raw); if (ex && ex.inputs) { it.workedExample = ex; did.push('worked example'); bump('method example'); } }
            catch { report.unresolved.push(`${v.id}: arbiter's worked example is not valid JSON`); }
          }
          if (d.field === 'verse' && d.finalText) { it.verse = d.finalText; did.push('verse (arbiter)'); }
          if (d.finalStepsTa && d.finalStepsTa.length) { it.stepsTa = d.finalStepsTa; did.push('steps (arbiter)'); }
          // "other" decisions name the field they replace as "KEY: <name>" at the start of the reason
          const key = d.field === 'other' ? (/^KEY:\s*([A-Za-z]+)/.exec(d.reason) || [])[1] : null;
          if (key && d.finalText) {
            if (['inputs', 'outputs', 'source'].includes(key)) {
              try { it[key] = JSON.parse(d.finalText); did.push(key + ' (arbiter)'); bump('method ' + key); }
              catch { report.unresolved.push(`${v.id}: arbiter's ${key} is not valid JSON`); }
            } else if (key === 'meaningTa') { it.meaningTa = d.finalText; if (d.finalTextEn) it.meaningEn = d.finalTextEn; did.push('meaning (arbiter)'); }
            else if (key === 'titleTa') { it.titleTa = d.finalText; if (d.finalTextEn) it.titleEn = d.finalTextEn; did.push('title (arbiter)'); }
            else if (['modernNoteTa', 'notes'].includes(key)) { it[key] = d.finalText; did.push(key + ' (arbiter)'); }
            else report.unresolved.push(`${v.id}: arbiter decision for unhandled field ${key}`);
          } else if (d.field === 'other' && !key) report.unresolved.push(`${v.id}: arbiter "other" decision without a KEY: ${d.reason.slice(0, 80)}`);
        }
      }
    }
    if ((v.ioIssues || []).length) report.manual.push(`${v.id} (inputs/outputs): ${v.ioIssues.join(' | ')}`);
    it.review = { by: 'second checker: formulas re-run on the book examples and compared with the page image', severity: v.severity, arbitrated: !!(disputed && ds && ds.length) };
    it.reviewNotes = `${v.notes} || CHECKS: ${v.checksRun}` + (ds && ds.length ? ' || ARBITER: ' + ds.map((d) => `${d.field}: ${d.decision} — ${d.reason}`).join(' | ') : '');
    if (did.length) report.changed.push(`${v.id}: ${did.join('; ')}`);
    bump('calculators checked');
  }
}

if (!dry) for (const [f, content] of Object.entries(files)) fs.writeFileSync(path.join(dataDir, f), JSON.stringify(content, null, 1) + '\n');
console.log(JSON.stringify(report, null, 1));
console.log(dry ? '(dry run: nothing written)' : 'written: ' + Object.keys(files).join(', '));

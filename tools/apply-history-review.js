// Applies the result of an independent proof-reading pass to app/data/history_evidence.json.
// Usage: node tools/apply-history-review.js <review.json>
// <review.json> is the saved result of the "verify-history-from-book" workflow:
//   { result: { evidence: [{verdicts:[…]}], gaps: [{drafts:[…], verdicts:[…]}] } }
// Each evidence item gains  review: {by:'second reader', severity}  and the checker's notes in reviewNotes.
const fs = require('fs');
const path = require('path');

const reviewFile = process.argv[2];
if (!reviewFile) { console.error('usage: node tools/apply-history-review.js <review.json>'); process.exit(1); }
const review = JSON.parse(fs.readFileSync(reviewFile, 'utf8')).result;
const file = path.join(__dirname, '..', 'app', 'data', 'history_evidence.json');
const items = JSON.parse(fs.readFileSync(file, 'utf8'));
const byId = new Map(items.map((x) => [x.id, x]));
const OFFSET = 17; // pdf page = printed page + 17
const stats = { summary: 0, summaryEn: 0, title: 0, quote: 0, ref: 0, page: 0, period: 0, added: 0, skipped: [] };

for (const v of review.evidence.flatMap((b) => b.verdicts || [])) {
  const it = byId.get(v.id);
  if (!it) { stats.skipped.push('unknown id ' + v.id); continue; }
  if (v.correctedSummaryTa && v.correctedSummaryTa !== it.summaryTa) { it.summaryTa = v.correctedSummaryTa; stats.summary++; }
  if (v.correctedSummaryEn && v.correctedSummaryEn !== it.summaryEn) { it.summaryEn = v.correctedSummaryEn; stats.summaryEn++; }
  if (v.correctedTitleTa && v.correctedTitleTa !== it.titleTa) { it.titleTa = v.correctedTitleTa; stats.title++; }
  if (!v.quoteOk && v.correctedQuote && it.quote) { it.quote.text = v.correctedQuote; stats.quote++; }
  if (!v.citationOk && it.quote) {
    // "subtraction-words" deliberately shows the true source (நன்னூல்) with a note on what the book prints
    if (v.correctedWorkTa && v.id !== 'subtraction-words') it.quote.workTa = v.correctedWorkTa;
    if (v.correctedRef) { it.quote.ref = v.correctedRef; stats.ref++; }
  }
  if (!v.pageOk && v.correctPrintedPage > 0) { it.source = { printedPage: v.correctPrintedPage, pdfPage: v.correctPrintedPage + OFFSET }; stats.page++; }
  if (v.periodOk === false && it.centuryCE != null) { it.centuryCE = null; stats.period++; } // no numeric date in the book
  it.review = { by: 'second reader, against the page image', severity: v.severity };
  it.reviewNotes = v.notes;
}

for (const g of review.gaps || []) {
  for (const d of g.drafts || []) {
    const v = (g.verdicts || []).find((x) => x.id === d.id);
    if (!v || !v.accept) { stats.skipped.push(`not accepted: ${d.id}${v && v.duplicateOf ? ' (covered by ' + v.duplicateOf + ')' : ''}`); continue; }
    if (byId.has(d.id)) { stats.skipped.push('already present: ' + d.id); continue; }
    const page = v.correctPrintedPage > 0 ? v.correctPrintedPage : d.printedPage;
    const item = {
      id: d.id, kind: d.kind, periodTa: d.periodTa || '', centuryCE: d.centuryCE ? d.centuryCE : null,
      titleTa: d.titleTa, titleEn: d.titleEn,
      summaryTa: v.correctedSummaryTa || d.summaryTa,
      // the checker corrected only the Tamil; the English is re-derived separately when that happened
      summaryEn: v.correctedSummaryTa ? '' : d.summaryEn,
      quote: d.quoteText ? { text: v.correctedQuote || d.quoteText, workTa: d.quoteWorkTa, ref: d.quoteRef } : null,
      mathTopicTa: d.mathTopicTa,
      source: { printedPage: page, pdfPage: page + OFFSET },
      confidence: v.correctedQuote ? 'medium' : 'high',
      notes: d.why,
      review: { by: 'second reader, against the page image', severity: v.correctedSummaryTa || v.correctedQuote ? 'minor' : 'none' },
      reviewNotes: v.notes,
      addedBy: 'completeness pass (' + g.critic + ')',
    };
    items.push(item); byId.set(item.id, item); stats.added++;
  }
}

fs.writeFileSync(file, JSON.stringify(items, null, 1) + '\n');
console.log(JSON.stringify(stats, null, 1));
console.log('items now:', items.length, '| need English summary:', items.filter((x) => !x.summaryEn).map((x) => x.id).join(', '));

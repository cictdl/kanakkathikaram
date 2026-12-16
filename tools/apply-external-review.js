// Applies an independent re-verification of the outside-the-book history items to app/data/history_external.json.
// Usage: node tools/apply-external-review.js <review.json>
// <review.json> is the saved result of the "verify-and-extend-outside-history" workflow:
//   { result: { reverify: [{verdicts:[…]}], sweep: [{proposed:[…], verdicts:[…]}] } }
// Rules: a rejected item leaves "items" and is recorded under "rejected"; a new item is added only if its
// checker accepted it and at least one working source remains.
const fs = require('fs');
const path = require('path');

const reviewFile = process.argv[2];
if (!reviewFile) { console.error('usage: node tools/apply-external-review.js <review.json>'); process.exit(1); }
const review = JSON.parse(fs.readFileSync(reviewFile, 'utf8')).result;
const file = path.join(__dirname, '..', 'app', 'data', 'history_external.json');
const data = JSON.parse(fs.readFileSync(file, 'utf8'));
data.rejected = data.rejected || [];
const stats = { confirmed: 0, fixed: 0, rejected: [], summary: 0, quote: 0, tamilScript: 0, sourcesDropped: 0, sourcesAdded: 0, added: [], notAdded: [], unchecked: [] };
const isUrl = (u) => /^https?:\/\//.test(u || '');

function mergeSources(item, dead, extra) {
  const deadSet = new Set((dead || []).map((u) => String(u).trim()));
  const kept = (item.sources || []).filter((s) => !deadSet.has(String(s.url).trim()));
  // never leave an item without a source: keep the originals if every one was reported dead
  if (kept.length) { stats.sourcesDropped += (item.sources || []).length - kept.length; item.sources = kept; }
  for (const s of extra || []) {
    if (isUrl(s.url) && s.title && !item.sources.some((x) => x.url === s.url)) { item.sources.push({ title: s.title, url: s.url }); stats.sourcesAdded++; }
  }
}

const verdicts = new Map((review.reverify || []).flatMap((b) => b.verdicts || []).map((v) => [v.id, v]));
const keep = [];
for (const it of data.items) {
  const v = verdicts.get(it.id);
  if (!v) { stats.unchecked.push(it.id); keep.push(it); continue; }
  if (v.verdict === 'reject') {
    data.rejected.push({ claim: it.titleEn || it.titleTa, reason: 'Second checker could not support it: ' + v.notes });
    stats.rejected.push(it.id);
    continue;
  }
  if (v.correctedSummaryTa && v.correctedSummaryTa !== it.summaryTa) { it.summaryTa = v.correctedSummaryTa; stats.summary++; }
  if (v.correctedSummaryEn) it.summaryEn = v.correctedSummaryEn;
  if (v.correctedTitleTa) it.titleTa = v.correctedTitleTa;
  if (it.quote) {
    if (!v.quoteOk && v.correctedQuote) { it.quote.text = v.correctedQuote; stats.quote++; }
    if (v.correctedRef) it.quote.ref = v.correctedRef;
    if (v.tamilScriptQuote) { it.quote.tamilText = v.tamilScriptQuote; it.quote.tamilBasis = v.tamilScriptBasis || 'converted'; stats.tamilScript++; }
  }
  if (v.centuryCE) it.centuryCE = v.centuryCE; // 0 = the checker could not source a date: keep what was there
  mergeSources(it, v.deadOrWrongSources, v.extraSources);
  it.verification = 'verified';
  it.review = { by: 'second checker, sources reopened', verdict: v.verdict };
  it.reviewNotes = v.notes;
  if (v.verdict === 'fix') stats.fixed++; else stats.confirmed++;
  keep.push(it);
}
data.items = keep;

const ids = new Set(data.items.map((x) => x.id));
for (const g of review.sweep || []) {
  for (const d of g.proposed || []) {
    const v = (g.verdicts || []).find((x) => x.id === d.id);
    if (!v || !v.accept) { stats.notAdded.push(`${d.id}${v ? (v.duplicateOf ? ' (duplicate of ' + v.duplicateOf + ')' : ' (not supported)') : ' (unchecked)'}`); continue; }
    if (ids.has(d.id)) { stats.notAdded.push(d.id + ' (id exists)'); continue; }
    const item = {
      id: d.id, kind: d.kind, titleTa: d.titleTa, titleEn: d.titleEn, periodTa: d.periodTa || '',
      centuryCE: v.centuryCE || d.centuryCE || null,
      summaryTa: v.correctedSummaryTa || d.summaryTa,
      summaryEn: v.correctedSummaryEn || (v.correctedSummaryTa ? '' : d.summaryEn),
      quote: d.quoteText ? { text: v.correctedQuote || d.quoteText, workTa: d.quoteWorkTa, ref: v.correctedRef || d.quoteRef } : null,
      mathTopicTa: d.mathTopicTa,
      sources: (d.sources || []).filter((s) => isUrl(s.url) && s.title),
      verification: 'verified',
      notes: d.notes,
      review: { by: 'second checker, sources reopened', verdict: v.correctedSummaryTa || v.correctedQuote ? 'fix' : 'confirmed' },
      reviewNotes: v.notes,
      addedBy: 'research sweep (' + g.angle + ')',
    };
    mergeSources(item, v.deadOrWrongSources, v.extraSources);
    if (!item.sources.length) { stats.notAdded.push(d.id + ' (no working source)'); continue; }
    data.items.push(item); ids.add(item.id); stats.added.push(item.id);
  }
}

fs.writeFileSync(file, JSON.stringify(data, null, 1) + '\n');
console.log(JSON.stringify(stats, null, 1));
console.log('items now:', data.items.length, '| rejected list:', data.rejected.length,
  '| need English summary:', data.items.filter((x) => !x.summaryEn).map((x) => x.id).join(', ') || 'none');

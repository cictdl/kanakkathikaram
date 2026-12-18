/* வரலாறு — where mathematics appears in early Tamil literature, inscriptions and manuscripts.
 * Data: App.data.history = { evidence: [...from the book], external: {items: [...verified outside sources]}, manuscripts: {...} }
 */
(function () {
  const TABS = [
    ['overview', 'மேலோட்டம்', 'Overview'],
    ['literature', 'இலக்கியச் சான்றுகள்', 'Literature'],
    ['inscriptions', 'கல்வெட்டு, எண் வடிவம்', 'Inscriptions & numerals'],
    ['practice', 'பழைய கணக்கு முறைகள்', 'Old practice'],
    ['manuscripts', 'ஓலைச்சுவடிகள்', 'Manuscripts'],
    ['editions', 'ஆசிரியர், பதிப்புகள்', 'Author & editions'],
  ];
  const KIND_TA = {
    literature: 'இலக்கியம்', commentary: 'உரை', inscription: 'கல்வெட்டு', copperplate: 'செப்பேடு',
    manuscript: 'சுவடி', 'numeral-form': 'எண் வடிவம்', numeral: 'எண் வடிவம்', practice: 'வழக்கம்', text: 'கணக்கு நூல்',
  };
  const INSCRIPTION_KINDS = ['inscription', 'copperplate', 'numeral', 'numeral-form'];
  const PRACTICE_KINDS = ['manuscript', 'practice'];
  /** Which tab an evidence item belongs to. */
  const tabOf = (it) => (it.tab ? it.tab : INSCRIPTION_KINDS.includes(it.kind) ? 'inscriptions' : PRACTICE_KINDS.includes(it.kind) ? 'practice' : it.kind === 'text' ? 'editions' : 'literature');

  const H = () => App.data.history || {};
  /** Book items and verified outside items in one list; outside items carry external:true. */
  function allEvidence() {
    const book = (H().evidence || []).map((x) => ({ ...x, external: false }));
    const ext = ((H().external || {}).items || []).map((x) => ({ ...x, external: true }));
    return [...book, ...ext];
  }
  /**
   * Printed editions: those the 1998 edition lists, plus printings documented only in outside sources
   * (an outside item may carry editions: [{year, titleTa, publisherTa, placeTa, noteTa}]).
   */
  function allEditions() {
    const book = ((H().manuscripts || {}).printedEditions || []).map((e) => ({ ...e, external: false }));
    const ext = ((H().external || {}).items || []).flatMap((it) => (it.editions || []).map((e) => ({ ...e, external: true, sources: it.sources, itemId: it.id })));
    return [...book, ...ext].sort((x, y) => (x.year || 9999) - (y.year || 9999));
  }
  /** Group timeline entries (already in date order) by century: [[century, entries], …]. */
  function byCentury(line) {
    const groups = new Map();
    for (const t of line) {
      const c = t.year ? Math.ceil(t.year / 100) : t.c;
      if (!groups.has(c)) groups.set(c, []);
      groups.get(c).push(t);
    }
    return [...groups.entries()].sort((a, b) => a[0] - b[0]);
  }
  const century = (c) => (c == null ? '' : c < 0 ? `கி.மு. ${-c}ஆம் நூற்றாண்டு` : `கி.பி. ${c}ஆம் நூற்றாண்டு`);
  const safeUrl = (u) => (/^https?:\/\//i.test(String(u || '')) ? u : '');

  function sourceLine(it) {
    const { esc } = App;
    if (!it.external) return it.source && it.source.printedPage ? `<p class="note">ஆதாரம்: கணக்கதிகாரம் (1998 பதிப்பு), பக். ${esc(it.source.printedPage)}</p>` : '';
    const links = (it.sources || []).map((s) => (safeUrl(s.url)
      ? `<a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">${esc(s.title || s.url)}</a>` : esc(s.title || ''))).filter(Boolean);
    // the first three sources inline; the rest behind a fold so long reference lists don't swamp the card
    const first = links.slice(0, 3), rest = links.slice(3);
    return `<div class="note sources"><b>${it.edition === '1868' ? 'ஆதாரம் (கணக்கதிகாரம், 1868 அச்சுப் பதிப்பு):' : 'ஆதாரங்கள் (நூலுக்கு வெளியே):'}</b>
      <ol>${first.map((l) => `<li>${l}</li>`).join('')}</ol>
      ${rest.length ? `<details><summary>மேலும் ${rest.length} ஆதாரங்கள்</summary><ol start="4">${rest.map((l) => `<li>${l}</li>`).join('')}</ol></details>` : ''}
      ${it.verification === 'partly' ? '<p>சில விவரங்கள் மட்டும் உறுதிசெய்யப்பட்டவை.</p>' : ''}</div>`;
  }

  function card(it) {
    const { esc, en } = App;
    const when = [it.periodTa, century(it.centuryCE)].filter(Boolean).join(' · ');
    // Inscription passages published in Roman transliteration may also carry the same text in Tamil script
    // (quote.tamilText); the Tamil is shown first and the published transliteration under it.
    const qt = it.quote || {};
    const basis = qt.tamilBasis === 'converted' ? ' — வெளியிடப்பட்ட ரோமன் ஒலிபெயர்ப்பிலிருந்து தமிழ் எழுத்துக்கு மாற்றியது' : '';
    const q = qt.text ? `<div class="verse vrs anim">${String(qt.tamilText || qt.text).split('\n').map((l, i) => `<span class="vl" style="--d:${i * 130}ms">${esc(l)}</span>`).join('')}</div>
      ${qt.tamilText ? `<p class="translit" lang="ta-Latn">${esc(qt.text)}</p>` : ''}
      <p class="verse-meta">${esc([qt.workTa, qt.ref].filter(Boolean).join(' · '))}${basis}${qt.noteTa ? ` — ${esc(qt.noteTa)}` : ''}</p>` : '';
    return `<article class="card ev anim" id="ev-${esc(it.id)}">
      <h3>${esc(it.titleTa)}</h3>
      <p class="badges">
        <span class="badge">${esc(KIND_TA[it.kind] || it.kind || '')}</span>
        ${it.mathTopicTa ? `<span class="badge">${esc(it.mathTopicTa)}</span>` : ''}
        ${when ? `<span class="badge">${esc(when)}</span>` : ''}
        ${it.external ? `<span class="badge ext">${it.edition === '1868' ? '1868 அச்சுப் பதிப்பு' : 'நூலுக்கு வெளியே'}</span>` : ''}
        ${it.review ? `<span class="badge ok" title="${it.external ? 'இரண்டாம் சரிபார்ப்பாளர் ஆதாரங்களை மீண்டும் திறந்து பார்த்தார்' : 'இரண்டாம் வாசகர் நூலின் பக்கப் படத்துடன் ஒப்பிட்டார்'}">இருமுறை சரிபார்த்தது ✓</span>` : ''}
      </p>
      ${en(it.titleEn)}
      ${q}
      ${HistoryArt.forItem(it.id)}
      <p>${esc(it.summaryTa || '')}</p>
      ${en(it.summaryEn)}
      ${sourceLine(it)}
    </article>`;
  }

  function evidenceTab(items, introTa, introEn) {
    const { esc, en } = App;
    if (!items.length) return '<p class="muted">இப்பகுதிக்கான தரவு இன்னும் சேர்க்கப்படவில்லை.</p>';
    // chips only for topics with at least two items; the search box covers the rest
    const counts = {};
    items.forEach((i) => { if (i.mathTopicTa) counts[i.mathTopicTa] = (counts[i.mathTopicTa] || 0) + 1; });
    const topics = Object.keys(counts).filter((t) => counts[t] > 1).sort((a, b) => counts[b] - counts[a]);
    return `<p>${introTa}</p>${en(introEn)}
      <div class="field"><input type="search" id="listSearch" placeholder="தேடுக … (எ.கா. தொல்காப்பியம், பின்னம், வேலி)" aria-label="தேடுக" autocomplete="off"></div>
      ${topics.length > 1 ? `<div class="chips filter" id="topicChips"><button class="chip on" type="button" data-t="">எல்லாம் (${items.length})</button>${topics.map((t) => `<button class="chip" type="button" data-t="${esc(t)}">${esc(t)} (${counts[t]})</button>`).join('')}</div>` : ''}
      <div id="evList">${items.map(card).join('')}</div>
      <p class="muted" id="noMatch" hidden>பொருந்தும் சான்று இல்லை.</p>`;
  }

  /** Search box + topic chips over the evidence cards. */
  function wireEvidence(main, items) {
    const { $, $$ } = App;
    const box = $('#listSearch', main), cards = $$('.ev', main), none = $('#noMatch', main);
    if (!box) return;
    const hay = items.map((i) => [i.titleTa, i.titleEn, i.summaryTa, i.summaryEn, i.mathTopicTa, i.periodTa, i.quote && i.quote.text, i.quote && i.quote.workTa].join(' ').toLowerCase());
    let topic = '';
    const apply = () => {
      const words = box.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
      let shown = 0;
      cards.forEach((c, i) => {
        const ok = (!topic || items[i].mathTopicTa === topic) && words.every((w) => hay[i].includes(w));
        c.hidden = !ok;
        if (ok) shown++;
      });
      none.hidden = shown > 0;
    };
    box.addEventListener('input', apply);
    $$('#topicChips .chip', main).forEach((ch) => ch.addEventListener('click', () => {
      topic = ch.dataset.t;
      $$('#topicChips .chip', main).forEach((x) => x.classList.toggle('on', x === ch));
      apply();
    }));
  }

  function overviewTab() {
    const { esc, en } = App;
    const ev = allEvidence(), m = H().manuscripts || {};
    const dated = ev.filter((i) => i.centuryCE != null && tabOf(i) !== 'editions').map((i) => ({ c: i.centuryCE, year: null, label: i.titleTa, tab: tabOf(i), id: i.id, kind: KIND_TA[i.kind] || '' }));
    const eds = allEditions().filter((e) => e.year).map((e) => ({ c: Math.ceil(e.year / 100), year: e.year, label: `அச்சுப் பதிப்பு: ${e.titleTa || 'கணக்கதிகாரம்'}${e.editorTa ? ' — ' + e.editorTa : ''}${e.external ? ' (நூலுக்கு வெளியே)' : ''}`, tab: 'editions', id: null, kind: 'அச்சு' }));
    // The 1998 edition gives no date for the work; the 15th century is the commonly quoted estimate.
    const own = [{ c: 15, year: null, label: 'காரி நாயனார் கணக்கதிகாரத்தை இயற்றினார் — பொதுவாகச் சொல்லப்படும் காலம்; 1998 பதிப்பு காலம் குறிப்பிடவில்லை', tab: 'editions', id: null, kind: 'கணக்கு நூல்' }];
    const line = [...dated, ...own, ...eds].sort((a, b) => (a.year || a.c * 100 - 50) - (b.year || b.c * 100 - 50));
    const n = (x) => (Array.isArray(x) ? x.length : 0);
    const stats = [
      [ev.filter((i) => tabOf(i) === 'literature').length, 'இலக்கியச் சான்றுகள்', 'literature'],
      [ev.filter((i) => tabOf(i) === 'inscriptions').length, 'கல்வெட்டு, எண் வடிவச் சான்றுகள்', 'inscriptions'],
      [ev.filter((i) => tabOf(i) === 'practice').length, 'பழைய கணக்கு முறைகள்', 'practice'],
      [n(m.manuscripts), 'கணக்குச் சுவடிகள்', 'manuscripts'],
      [allEditions().length, 'அச்சுப் பதிப்புகள்', 'editions'],
    ].filter(([count]) => count);
    return `
      <div class="card">
        <p>கணக்கு நூல்கள் ஓலைச்சுவடிகளில்தான் நமக்குக் கிடைக்கின்றன; ஆனால் ஓலை சில நூற்றாண்டுகளுக்கு மேல் நிலைப்பதில்லை.
        அதற்கு முந்தைய காலத்துக் கணித அறிவை அறிய உதவுபவை <b>இலக்கியங்களில் வரும் குறிப்புகளும்</b>, நிலம், பொன், நெல் ஆகியவற்றை
        நுட்பமான பின்னங்களில் பதிவுசெய்த <b>கல்வெட்டுகளும் செப்பேடுகளும்</b> ஆகும்.</p>
        ${en('Maths texts survive on palm leaves, which rarely last more than a few centuries. For earlier periods the evidence is in literary references and in inscriptions and copper plates that record land, gold and grain in fine fractions.')}
        ${stats.length ? `<div class="stat-row anim">${stats.map(([c, l, t], i) => `<a class="stat" style="--d:${i * 120}ms" href="#/history/${t}"><b data-count="${c}">${c}</b><span>${esc(l)}</span></a>`).join('')}</div>` : ''}
        <p class="note">"நூலுக்கு வெளியே" என்று குறிக்கப்பட்டவை 1998 பதிப்பில் இல்லாதவை; அவற்றுக்கு வெளியிடப்பட்ட ஆதாரங்கள் தரப்பட்டுள்ளன. "1868 அச்சுப் பதிப்பு" என்று குறிக்கப்பட்டவை இதே நூலின் அந்தப் பழைய அச்சிலிருந்து, அதன் பக்க எண்ணுடன், எடுத்தவை. மற்றவை அனைத்தும் 1998 பதிப்பின் பக்க எண்ணுடன் உள்ளன.</p>
      </div>
      <div class="card"><h2>எண் எழுதிய வரலாறு</h2>
        <p>கல்லில் கீறிய கோடு முதல் கணினிக் குறி வரை — ஒரே எண்ணை எழுதும் முறை எப்படி மாறியது என்பதைக் காட்டும் ஆறு சான்றுகள்.</p>
        ${en('From strokes cut in rock to computer characters: six pieces of evidence for how numbers were written.')}
        ${HistoryArt.story()}</div>
      ${(m.overviewTa || []).length ? `<div class="card"><h2>சுவடிகளின் நிலை</h2>${m.overviewTa.map((p) => `<p>${esc(p)}</p>`).join('')}${(m.overviewEn || []).map((p) => en(p)).join('')}</div>` : ''}
      ${line.length > 1 ? `<div class="card"><h2>காலவரிசை</h2>
        ${centuryChart(line)}
        <ol class="timeline anim">${byCentury(line).map(([c, entries], i) => `<li style="--d:${Math.min(i * 110, 2000)}ms"><span class="when">${esc(century(c))} <small>(${entries.length})</small></span>
          <ul class="tl-items">${entries.map((t) => `<li>${t.year ? `<b>${esc(t.year)}</b> — ` : ''}<a href="#/history/${t.tab}${t.id ? '/' + encodeURIComponent(t.id) : ''}">${esc(t.label)}</a> <span class="badge">${esc(t.kind)}</span></li>`).join('')}</ul></li>`).join('')}</ol>
        <p class="note">காலம் குறிக்க முடிந்த சான்றுகள் மட்டும் இங்கு வரும். பழைய இலக்கியங்களின் காலம் ஆய்வாளர்களின் தோராயக் கணிப்பே; அதில் கருத்து வேறுபாடுகள் உண்டு. கல்வெட்டுகள், செப்பேடுகள், அச்சு நூல்கள் ஆகியவற்றின் காலம் உறுதியானது.</p></div>` : ''}`;
  }

  /** Columns, one per century, stacked by kind of evidence; they grow up one after another. */
  function centuryChart(line) {
    const { esc } = App;
    const KINDS = [['literature', 'இலக்கியம்', '#007aff'], ['inscriptions', 'கல்வெட்டு', '#ff9500'], ['practice', 'நடைமுறை', '#34c759'], ['editions', 'நூல், அச்சு', '#af52de']];
    const groups = new Map(byCentury(line));
    const cs = [...groups.keys()];
    const lo = Math.min(...cs), hi = Math.max(...cs);
    const max = Math.max(...[...groups.values()].map((g) => g.length));
    const cols = [];
    for (let c = lo, k = 0; c <= hi; c++, k++) {
      if (c === 0) continue;
      const g = groups.get(c) || [];
      const segs = KINDS.map(([t, , col]) => [g.filter((x) => x.tab === t).length, col]).filter(([n]) => n);
      cols.push(`<li title="${esc(century(c))}: ${g.length}"><span class="cc-bar" style="--h:${(g.length / max * 100).toFixed(1)}%;--d:${k * 70}ms">${segs.map(([n, col]) => `<i style="flex:${n};background:${col}"></i>`).join('')}</span>${g.length ? `<b>${g.length}</b>` : ''}<small>${c < 0 ? 'மு' + -c : c}</small></li>`);
    }
    return `<figure class="cc anim"><ol class="cc-cols" style="--n:${cols.length}">${cols.join('')}</ol>
      <figcaption><span class="muted">நூற்றாண்டு வாரியாகச் சான்றுகள் (கி.பி.)</span> ${KINDS.map(([, l, col]) => `<span class="cc-key"><i style="background:${col}"></i>${esc(l)}</span>`).join('')}</figcaption></figure>`;
  }
  /** Bars per library: maths manuscripts held, with the copies of கணக்கதிகாரம் among them. */
  function libraryBars(cols) {
    const { esc } = App;
    const rows = cols.filter((c) => c.count > 0).sort((a, b) => b.count - a.count);
    if (rows.length < 2) return '';
    const max = rows[0].count;
    return `<div class="lb-wrap anim"><ol class="lb-bars">${rows.map((c, i) => `<li><span class="lb-name">${esc(c.libraryTa)}</span>
        <span class="lb-track"><span class="lb-all" style="--w:${(c.count / max * 100).toFixed(1)}%;--d:${i * 90}ms"><span class="lb-kk" style="--w:${((c.kanakkathikaramCount || 0) / c.count * 100).toFixed(1)}%;--d:${i * 90 + 500}ms"></span></span></span>
        <span class="lb-val">${c.count}${c.kanakkathikaramCount != null ? ` · <b>${c.kanakkathikaramCount}</b>` : ''}</span></li>`).join('')}</ol>
      <p class="cc-cap"><span class="cc-key"><i style="background:#c7c7cc"></i>கணக்குச் சுவடிகள்</span><span class="cc-key"><i style="background:#ff9500"></i>அவற்றில் கணக்கதிகாரம்</span></p></div>`;
  }

  function manuscriptsTab() {
    const { esc, en } = App;
    const m = H().manuscripts || {};
    const pg = (s) => (s && s.printedPage ? `<span class="muted"> · பக். ${esc(s.printedPage)}</span>` : '');
    const list = m.manuscripts || [];
    // manuscripts known from outside the book's catalogue that can be seen online
    const online = allEvidence().filter((i) => tabOf(i) === 'manuscripts');
    if (!list.length && !(m.manuscriptTypes || []).length) return '<p class="muted">இப்பகுதிக்கான தரவு இன்னும் சேர்க்கப்படவில்லை.</p>';
    return `
      ${(m.manuscriptTypes || []).length ? `<div class="card"><h2>கணக்குச் சுவடிகளின் வகைகள்</h2>
        ${m.manuscriptTypes.map((t, i) => `<h3>${esc(t.nameTa)}${pg(t.source)}</h3>${HistoryArt.msType(i)}<p>${esc(t.descriptionTa || '')}</p>
          ${(t.examplesTa || []).length ? `<p class="muted">எடுத்துக்காட்டு: ${esc(t.examplesTa.join(', '))}</p>` : ''}`).join('')}</div>` : ''}
      ${(m.collections || []).length ? `<div class="card"><h2>சுவடிகள் உள்ள நூலகங்கள்</h2>
        ${libraryBars(m.collections)}
        <div class="table-wrap"><table><thead><tr><th>நூலகம்</th><th>இடம்</th><th class="num">கணக்குச் சுவடிகள்</th><th class="num">கணக்கதிகாரம்</th></tr></thead>
        <tbody>${m.collections.map((c) => `<tr><td>${esc(c.libraryTa)}<span class="en"> — ${esc(c.libraryEn || '')}</span>${c.notesTa ? `<br><small class="muted">${esc(c.notesTa)}</small>` : ''}</td>
          <td>${esc(c.placeTa || '')}</td><td class="num">${c.count == null ? '—' : esc(c.count)}</td><td class="num">${c.kanakkathikaramCount == null ? '—' : esc(c.kanakkathikaramCount)}</td></tr>`).join('')}</tbody></table></div></div>` : ''}
      ${(m.lostWorks || []).length ? `<div class="card"><h2>நூலில் பெயர் மட்டும் குறிப்பிடப்படும் நூல்கள்</h2>
        <p class="muted">இவற்றில் பலவற்றை "மறைந்துபோன நூல்கள்" என்று பதிப்பாசிரியர் குறிப்பிடுகிறார்; சிலவற்றைப் பற்றி, வேறு நூல் அவற்றைச் சுட்டுகிறது என்பதை மட்டுமே நூல் சொல்கிறது.</p>
        <div class="table-wrap"><table class="anim rows-in"><tbody>${m.lostWorks.map((w, i) => `<tr style="--d:${Math.min(i * 60, 1200)}ms"><td><b>${esc(w.titleTa)}</b></td><td>${esc(w.mentionedInTa || '')}${w.noteTa ? ' — ' + esc(w.noteTa) : ''}${pg(w.source)}</td></tr>`).join('')}</tbody></table></div></div>` : ''}
      ${(m.relatedWorks || []).length ? `<div class="card"><h2>கிடைக்கும் பிற தமிழ்க் கணக்கு நூல்கள்</h2>
        ${m.relatedWorks.map((w) => `<h3>${esc(w.titleTa)}${w.authorTa ? ` <small class="muted">— ${esc(w.authorTa)}</small>` : ''}${w.dateTa ? ` <span class="badge">${esc(w.dateTa)}</span>` : ''}</h3><p>${esc(w.noteTa || '')}${pg(w.source)}</p>`).join('')}</div>` : ''}
      ${list.length ? `<div class="card"><h2>சுவடிப் பட்டியல் (${list.length})</h2>
        <div class="field"><input type="search" id="msSearch" placeholder="தேடுக … (நூல் பெயர், நூலகம், எண்)" aria-label="சுவடிகளில் தேடுக" autocomplete="off"></div>
        <div class="table-wrap"><table id="msTable" class="anim rows-in"><thead><tr><th>சுவடி</th><th>நூலகம்</th><th>எண்</th></tr></thead>
        <tbody>${list.map((x, i) => `<tr style="--d:${Math.min(i * 40, 1200)}ms"><td>${x.isKanakkathikaram ? '<span class="badge ok">கணக்கதிகாரம்</span> ' : ''}${esc(x.titleTa)}${x.noteTa ? `<br><small class="muted">${esc(x.noteTa)}</small>` : ''}</td>
          <td>${esc(x.libraryTa || '')}</td><td>${esc(x.number || '')}</td></tr>`).join('')}</tbody></table></div>
        <p class="muted" id="msNone" hidden>பொருந்தும் சுவடி இல்லை.</p></div>` : ''}
      ${online.length ? `<h2>இணையத்தில் பார்க்கக்கூடிய சுவடிகள்</h2><p class="muted">நூலின் பட்டியலில் இல்லாதவை; படங்கள் அந்தந்தக் காப்பகத்தின் தளத்தில் உள்ளன.</p>${online.map(card).join('')}` : ''}`;
  }

  function editionsTab() {
    const { esc, en } = App;
    const m = H().manuscripts || {};
    const a = m.author, eds = allEditions();
    const hasOutside = eds.some((e) => e.external);
    const ext = ((H().external || {}).items || []).filter((i) => i.kind === 'text').map((x) => ({ ...x, external: true }));
    if (!a && !eds.length && !ext.length) return '<p class="muted">இப்பகுதிக்கான தரவு இன்னும் சேர்க்கப்படவில்லை.</p>';
    return `
      ${a ? `<div class="card"><h2>ஆசிரியர்: ${esc(a.nameTa || '')}</h2>
        ${[a.selfReferenceVerse, a.selfReferenceVerse2].filter((v) => v && v.text).map((v) => `<div class="verse">${esc(v.text)}</div><p class="verse-meta">${esc(v.ref || '')}</p>`).join('')}
        ${a.selfReferenceVerse1868 ? `<details class="ed2-fold"><summary>1868 அச்சுப் பதிப்பில் இதே பாடல்</summary>
          <div class="ed2"><div class="verse">${esc(a.selfReferenceVerse1868.text)}</div><p class="verse-meta">${esc(a.selfReferenceVerse1868.ref || '')}</p>
          <p>${esc(a.selfReferenceVerse1868.noteTa || '')}</p>
          <div class="table-wrap"><table class="ed2-diff"><thead><tr><th>1998 பதிப்பு</th><th>1868 அச்சுப் பதிப்பு</th></tr></thead>
          <tbody>${(a.selfReferenceVerse1868.differs || []).map(([x, y]) => `<tr><td>${esc(x)}</td><td>${esc(y)}</td></tr>`).join('')}</tbody></table></div></div></details>` : ''}
        ${(a.factsTa || []).length ? `<ul class="steps">${a.factsTa.map((f) => `<li>${esc(f)}</li>`).join('')}</ul>` : ''}
        ${(a.datingTa || []).length ? `<h3 style="margin-top:12px">காலம்</h3><ul class="steps">${a.datingTa.map((f) => `<li>${esc(f)}</li>`).join('')}</ul>` : ''}
        ${a.source && a.source.printedPage ? `<p class="note">ஆதாரம்: கணக்கதிகாரம் (1998 பதிப்பு), பக். ${esc(a.source.printedPage)}</p>` : ''}</div>` : ''}
      ${eds.length ? `<div class="card"><h2>அச்சுப் பதிப்புகள்</h2>
        ${hasOutside ? '<p>1998 பதிப்பு தான் அறிந்த மிகப் பழைய அச்சுப் பதிப்பாக 1862-ஐக் குறிப்பிடுகிறது. ஆனால் அதற்கு முந்தைய அச்சுப் படிகள் நூலகங்களில் உள்ளன; அவை கீழே "நூலுக்கு வெளியே" என்ற குறியுடன் சேர்க்கப்பட்டுள்ளன.</p>' : ''}
        ${HistoryArt.editionLine(eds.map((e) => e.year))}
        <ol class="timeline anim">${eds.map((e, i) => `<li style="--d:${Math.min(i * 140, 2000)}ms"><span class="when">${e.year ? esc(e.year) : 'ஆண்டு குறிக்கப்படவில்லை'}</span>
          <span><b>${esc(e.titleTa || 'கணக்கதிகாரம்')}</b>${e.external ? ' <span class="badge ext">நூலுக்கு வெளியே</span>' : ''}${e.usedTa ? ` <span class="badge ok">${esc(e.usedTa)}</span>` : ''}${[e.editorTa, e.publisherTa, e.placeTa].filter(Boolean).length ? ' — ' + esc([e.editorTa, e.publisherTa, e.placeTa].filter(Boolean).join(', ')) : ''}
          ${e.noteTa ? `<br><small class="muted">${esc(e.noteTa)}</small>` : ''}${e.source && e.source.printedPage ? `<small class="muted"> · பக். ${esc(e.source.printedPage)}</small>` : ''}${e.external && e.itemId ? ` <small><a href="#/history/editions/${encodeURIComponent(e.itemId)}">ஆதாரம் ›</a></small>` : ''}</span></li>`).join('')}</ol></div>` : ''}
      ${ext.length ? `<h2>பதிப்புகளும் பிற கணக்கு நூல்களும் — வெளி ஆதாரங்களிலிருந்து</h2>${ext.map(card).join('')}` : ''}
      ${en('Author, dating and printed editions as recorded in the 1998 edition; items marked "outside the book" cite other published sources. The 1868 printing is the one this app reads as a second witness.')}`;
  }

  App.view('history', {
    title: 'வரலாறு',
    render(main, params) {
      const { esc, en, $, $$ } = App;
      const tab = TABS.some((t) => t[0] === params[0]) ? params[0] : 'overview';
      const ev = allEvidence();
      const lit = ev.filter((i) => tabOf(i) === 'literature');
      const ins = ev.filter((i) => tabOf(i) === 'inscriptions');
      const prac = ev.filter((i) => tabOf(i) === 'practice');
      let body = '', items = null;
      if (tab === 'overview') body = overviewTab();
      if (tab === 'literature') { items = lit; body = evidenceTab(lit, 'தொல்காப்பியம் முதல் பிற்கால நூல்கள், உரைகள் வரை — எண்கள், பின்னங்கள், அளவைகள், கணக்கு முறைகள் பற்றி இலக்கியங்களில் வரும் குறிப்புகள்.', 'References to numbers, fractions, measures and reckoning in Tamil literature and commentaries.'); }
      if (tab === 'inscriptions') { items = ins; body = evidenceTab(ins, 'கல்வெட்டுகளிலும் செப்பேடுகளிலும் காணப்படும் எண் வடிவங்கள், நில அளவைகள், பின்னங்கள், நிறை–முகத்தல் அளவைகள்.', 'Numeral forms, land measures, fractions, weights and capacity measures in inscriptions and copper plates.'); }
      if (tab === 'practice') { items = prac; body = evidenceTab(prac, 'சுவடிகள் காட்டும் நடைமுறை: கூட்டல், பெருக்கல், வகுத்தல் செய்த விதம், எண்சுவடி வழிக் கல்வி, வரவு செலவுக் கணக்குகள், காலக் கணக்கு.', 'What the manuscripts show of practice: how the operations were done, learning from the eṇ-cuvaṭi primer, account-keeping and time reckoning.'); }
      if (tab === 'manuscripts') body = manuscriptsTab();
      if (tab === 'editions') body = editionsTab();

      main.innerHTML = `
        <div class="page-head">
          <h1>கணித வரலாறு</h1>
          <p>கல்வெட்டுகள், செப்பேடுகள், இலக்கியங்கள், ஓலைச்சுவடிகள் — பழந்தமிழரின் கணக்கு அறிவுக்கான சான்றுகள்.</p>
          ${en('Evidence for early Tamil mathematics in inscriptions, copper plates, literature and palm-leaf manuscripts.')}
        </div>
        <div class="chips filter">${TABS.map(([k, ta, e]) => `<a class="chip ${k === tab ? 'on' : ''}" href="#/history/${k}">${esc(ta)}<span class="en"> · ${e}</span></a>`).join('')}</div>
        ${body}`;

      if (items) wireEvidence(main, items);
      // deep link to one item, e.g. #/history/literature/akananuru-289-wall-tally
      const target = params[1] && document.getElementById('ev-' + params[1]);
      if (target) setTimeout(() => { target.scrollIntoView({ block: 'start' }); target.classList.add('flash'); }, 0);
      const ms = $('#msSearch', main);
      if (ms) {
        const rows = $$('#msTable tbody tr', main), hay = rows.map((r) => r.textContent.toLowerCase());
        ms.addEventListener('input', () => {
          const words = ms.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
          let shown = 0;
          rows.forEach((r, i) => { const ok = words.every((w) => hay[i].includes(w)); r.hidden = !ok; if (ok) shown++; });
          $('#msNone', main).hidden = shown > 0;
        });
      }
    },
  });
})();

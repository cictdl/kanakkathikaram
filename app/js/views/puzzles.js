(function () {
  const solvedKey = 'solved';
  const isSolved = (id) => (App.store.get(solvedKey, {})[id] === true);
  const markSolved = (id) => { const s = App.store.get(solvedKey, {}); s[id] = true; App.store.set(solvedKey, s); };

  /** Verse split into lines that unroll one after another, like reading down a palm leaf. */
  const verseLines = (text, cls = '') => `<div class="verse anim vrs ${cls}">${String(text).split('\n').map((l, i) => `<span class="vl" style="--d:${i * 140}ms">${App.esc(l)}</span>`).join('')}</div>`;
  /** Ring that fills to the share of puzzles solved. */
  function ring(done, total) {
    const C = 2 * Math.PI * 22, pct = total ? done / total : 0;
    return `<span class="pz-prog anim"><svg class="pr-ring" viewBox="0 0 56 56" aria-hidden="true"><circle cx="28" cy="28" r="22" class="bg"/><circle cx="28" cy="28" r="22" class="fg pz-fg" style="stroke-dasharray:${C.toFixed(1)};stroke-dashoffset:${(C * (1 - pct)).toFixed(1)};--len:${C.toFixed(1)}"/><text x="28" y="32" text-anchor="middle">${Math.round(pct * 100)}%</text></svg><span><b>${done} / ${total}</b> தீர்த்தவை</span></span>`;
  }
  /** A burst of confetti over el; removed when done. */
  function confetti(el) {
    if (document.documentElement.classList.contains('no-motion')) return;
    const COLS = ['#007aff', '#34c759', '#ff9500', '#ff2d55', '#5856d6', '#30b0c7', '#ffcc00'];
    const box = document.createElement('div');
    box.className = 'confetti';
    box.setAttribute('aria-hidden', 'true');
    box.innerHTML = Array.from({ length: 28 }, (_, i) => {
      const a = (i / 28) * Math.PI * 2 + Math.random() * .4, r = 70 + Math.random() * 90;
      return `<i style="--x:${(Math.cos(a) * r).toFixed(0)}px;--y:${(Math.sin(a) * r - 40).toFixed(0)}px;--r:${Math.round(Math.random() * 720 - 360)}deg;--d:${Math.round(Math.random() * 120)}ms;background:${COLS[i % COLS.length]}"></i>`;
    }).join('');
    el.appendChild(box);
    setTimeout(() => box.remove(), 1700);
  }

  App.view('puzzles', {
    title: 'புதிர்க் கணக்குகள்',
    render(main, params) {
      const { esc, en, stars } = App;
      const list = App.data.puzzles || [];
      const cats = [...new Set(list.map((p) => p.categoryTa).filter(Boolean))];
      const active = params[0] && cats.includes(params[0]) ? params[0] : null;
      const shown = (active ? list.filter((p) => p.categoryTa === active) : list)
        .slice().sort((a, b) => (a.difficulty || 1) - (b.difficulty || 1));
      const solved = list.filter((p) => isSolved(p.id)).length;
      main.innerHTML = `
        <div class="page-head">
          <h1>புதிர்க் கணக்குகள்</h1>
          <p>கணக்கதிகாரத்தின் வேடிக்கைக் கணக்குகள் — மாம்பழம், குருவிகள், பூக்கள், முத்துமாலை … செய்யுளைப் படித்து, விடையைக் கண்டுபிடியுங்கள்.</p>
          ${en('Recreational problems from the text — read the verse, work it out, check your answer, and reveal the method.')}
          ${list.length ? ring(solved, list.length) : ''}
        </div>
        ${list.length ? `
        <div class="chips filter">
          <a class="chip ${active ? '' : 'on'}" href="#/puzzles">எல்லாம் (${list.length})</a>
          ${cats.map((c) => `<a class="chip ${c === active ? 'on' : ''}" href="#/puzzles/${encodeURIComponent(c)}">${esc(c)}</a>`).join('')}
        </div>
        <div class="field"><input type="search" id="listSearch" placeholder="தேடுக … (எ.கா. மாம்பழம், முத்து, குதிரை)" aria-label="புதிர்களில் தேடுக" autocomplete="off"></div>
        <div class="list anim list-in">${shown.map((p, i) => `
          <a class="list-item" style="--d:${Math.min(i * 35, 900)}ms" href="#/puzzle/${encodeURIComponent(p.id)}">
            <span><span class="t">${isSolved(p.id) ? '✓ ' : ''}${esc(p.titleTa)}</span><br>
              <span class="s">${esc(p.categoryTa || '')}${p.source && p.source.printedPage ? ' · பக். ' + esc(p.source.printedPage) : ''}</span><span class="en">${esc(p.titleEn || '')}</span></span>
            <span class="diff" title="கடினம்">${stars(p.difficulty)}</span>
          </a>`).join('')}</div><p class="muted" id="noMatch" hidden>பொருந்தும் புதிர் இல்லை.</p>` : '<p class="muted">புதிர்கள் இன்னும் சேர்க்கப்படவில்லை.</p>'}`;
      App.listSearch(main, shown.map((p) => [p.titleTa, p.titleEn, p.categoryTa, p.problemTa].join(' ')));
    },
  });

  App.view('puzzle', {
    title: 'புதிர்',
    render(main, params) {
      const { esc, en, $, stars } = App;
      const list = App.data.puzzles || [];
      const idx = list.findIndex((x) => x.id === params[0]);
      const p = list[idx];
      if (!p) { main.innerHTML = '<p>இந்தப் புதிர் கிடைக்கவில்லை. <a href="#/puzzles">பட்டியலுக்குத் திரும்பு</a></p>'; return; }
      const next = list[(idx + 1) % list.length];
      const fields = p.answerFields || [];

      main.innerHTML = `
        <a class="back" href="#/puzzles">‹ புதிர்கள்</a>
        <div class="page-head">
          <h1>${esc(p.titleTa)}</h1>
          ${en(p.titleEn)}
          <span class="badge">${esc(p.categoryTa || '')}</span>
          <span class="badge">கடினம் <span class="diff">${stars(p.difficulty)}</span></span>
          ${p.source && p.source.printedPage ? `<span class="badge">நூல் பக். ${esc(p.source.printedPage)}</span>` : ''}
          ${p.review ? '<span class="badge ok" title="இரண்டாம் சரிபார்ப்பாளர் தனியாகத் தீர்த்து, நூலின் பக்கப் படத்துடன் ஒப்பிட்டார்">இருமுறை சரிபார்த்தது ✓</span>' : ''}
        </div>

        ${p.verse ? `<div class="card"><h3>சுவடியில் உள்ளபடி</h3>
          ${p.verseHasAnswer
            ? `<details><summary>செய்யுளைக் காட்டு — இதிலேயே விடையும் உள்ளது</summary>${verseLines(p.verse, 'vrs-gap')}</details>
               <p class="muted" style="margin:8px 0 0">முதலில் கீழே உள்ள கணக்கைத் தீர்க்க முயலுங்கள்.</p>`
            : `${verseLines(p.verse)}`}
          ${p.verseAnswer ? '<p class="verse-meta">சுவடி தரும் விடையும் செய்முறையும் "தீர்வைக் காட்டு" பகுதியில் உள்ளன.</p>' : ''}
          ${p.verseNoteTa ? '<p class="verse-meta">இப்பகுதியில் அச்சுப் பிழை உள்ளது (விளக்கம் தீர்வுப் பகுதியில்); கீழே "கணக்கு" பகுதியில் தரப்பட்ட எண்களைப் பின்பற்றுங்கள்.</p>' : ''}
          ${p.verseConfidence && p.verseConfidence !== 'high' ? '<p class="verse-meta">அச்சுப் படியிலிருந்து எடுத்தது; சில சொற்கள் உறுதியற்றவை.</p>' : ''}</div>` : ''}

        <div class="card">
          <h3>கணக்கு</h3>
          <p>${esc(p.problemTa)}</p>
          ${en(p.problemEn)}
          <form id="ansForm" autocomplete="off">
            <div class="row">${fields.map((f) => `
              <div class="field"><label for="a-${esc(f.key)}">${esc(f.labelTa)}${f.unitTa ? ` (${esc(f.unitTa)})` : ''}</label>
              <input id="a-${esc(f.key)}" data-key="${esc(f.key)}" inputmode="decimal"></div>`).join('')}
            </div>
            <div class="btn-row">
              <button class="btn" type="submit">சரிபார்</button>
              ${p.hintTa ? '<button class="btn ghost" type="button" id="hintBtn">குறிப்பு</button>' : ''}
            </div>
          </form>
          <div id="fb"></div>
          <p id="hint" class="note" hidden>${esc(p.hintTa || '')}</p>
        </div>

        <div class="card">
          <details id="sol"><summary>தீர்வைக் காட்டு</summary>
            <div class="pz-ans anim"><b>விடை:</b> ${fields.map((f, i) => `<span class="pz-chip" style="--d:${i * 180}ms">${esc(f.labelTa)} = <b>${esc(f.valueText || App.fmt(Number(f.value)))}</b> ${esc(f.unitTa || '')}</span>`).join('')}</div>
            ${window.PuzzleArt && PuzzleArt.render(p.id) ? `<h3 style="margin-top:14px">படமாக</h3>${PuzzleArt.render(p.id)}` : ''}
            ${(p.solutionStepsTa || []).length ? `<div class="anim steps-card pz-steps"><h3 class="steps-head">படிப்படியாக<button type="button" class="pa-replay" data-replay aria-label="மீண்டும் இயக்கு" title="மீண்டும் இயக்கு">↻</button></h3><ol class="steps">${p.solutionStepsTa.map((s, i) => `<li style="--d:${i * 300}ms">${esc(s)}</li>`).join('')}</ol></div>` : ''}
            ${p.traditionalMethodTa ? `<h3 style="margin-top:12px">நூல் சொல்லும் வழி</h3><p>${esc(p.traditionalMethodTa)}</p>` : ''}
            ${p.verseAnswer ? `<h3 style="margin-top:12px">சுவடி தரும் விடையும் செய்முறையும்</h3>${verseLines(p.verseAnswer)}` : ''}
            ${p.verseNoteTa ? `<p class="note"><b>அச்சுப் பிழை பற்றிய குறிப்பு:</b> ${esc(p.verseNoteTa)}</p>` : ''}
          </details>
        </div>
        ${next && next !== p ? `<a class="btn ghost" href="#/puzzle/${encodeURIComponent(next.id)}" style="text-decoration:none;display:inline-flex;align-items:center">அடுத்த புதிர் ›</a>` : ''}`;

      const hintBtn = $('#hintBtn');
      if (hintBtn) hintBtn.addEventListener('click', () => { const h = $('#hint'); h.hidden = false; h.classList.remove('pz-in'); void h.offsetWidth; h.classList.add('pz-in'); });
      $('#ansForm').addEventListener('submit', (e) => {
        e.preventDefault();
        let allOk = true, anyEmpty = false;
        for (const f of fields) {
          const el = $(`#a-${CSS.escape(f.key)}`);
          const raw = el.value.trim();
          if (!raw) { anyEmpty = true; continue; }
          let v;
          try { v = window.Tamil.toNumber(window.Tamil.parseFraction(raw)); } catch { v = NaN; }
          const ok = Math.abs(v - Number(f.value)) <= 1e-6 * Math.max(1, Math.abs(Number(f.value)));
          el.style.borderColor = ok ? 'var(--ok)' : 'var(--bad)';
          el.classList.remove('shake');
          if (!ok) { void el.offsetWidth; el.classList.add('shake'); }
          if (!ok) allOk = false;
        }
        const fb = $('#fb');
        if (anyEmpty) { fb.innerHTML = '<div class="feedback bad">எல்லாக் கட்டங்களிலும் விடையை உள்ளிடுக.</div>'; return; }
        if (allOk) { markSolved(p.id); fb.innerHTML = '<div class="feedback ok pz-pop">சரியான விடை! 🎉</div>'; confetti(fb.firstElementChild); }
        else fb.innerHTML = '<div class="feedback bad pz-in">இன்னும் சரியில்லை — மீண்டும் முயலுங்கள், அல்லது குறிப்பைப் பாருங்கள்.</div>';
      });
    },
  });
})();

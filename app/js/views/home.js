App.view('home', {
  title: '',
  render(main) {
    const d = App.data;
    const count = (arr) => (Array.isArray(arr) ? arr.length : 0);
    const nPuzzles = count(d.puzzles);
    const nMethods = count(d.methods) + count(d.land && d.land.methods);
    const tiles = [
      ['numbers', 'blue', '௲', 'தமிழ் எண்கள்', 'Tamil numerals', '௧ ௨ ௩ … ௰ ௱ ௲ — எண்களை எழுதவும் சொல்லவும்.'],
      ['fractions', 'orange', '¾', 'பின்னங்கள்', 'Fractions', 'முந்திரி முதல் முக்கால் வரை — பழைய பின்னப் பெயர்கள்.'],
      ['tables', 'green', '×', 'வாய்ப்பாடு', 'Tables', 'கால், அரைக்கால், மா வாய்ப்பாடுகள்.'],
      ['measures', 'teal', '⚖\uFE0E', 'அளவைகள்', 'Measures', 'நீட்டல், நிறுத்தல், முகத்தல், நில அளவைகள்.'],
      ['methods', 'indigo', '◫', 'கணக்கு முறைகள்', 'Methods', nMethods ? `நிலம், பொன், நெல் — ${nMethods} கணக்கீட்டு முறைகள்.` : 'நிலம், பொன், நெல் கணக்கீட்டு முறைகள்.'],
      ['puzzles', 'pink', '?', 'புதிர்க் கணக்குகள்', 'Puzzles', nPuzzles ? `செய்யுளில் அமைந்த ${nPuzzles} புதிர்கள்.` : 'செய்யுளில் அமைந்த புதிர்கள்.'],
      ['practice', 'purple', '✓', 'பயிற்சி', 'Practice', 'எண், பின்னம், அளவை — சிறு வினாடி வினா.'],
      ['history', 'brown', '௵', 'கணித வரலாறு', 'History', 'கல்வெட்டு, இலக்கியம், ஓலைச்சுவடிகளில் கணக்கின் சான்றுகள்.'],
      ['about', 'gray', '❧', 'நூல் பற்றி', 'About the book', 'காரி நாயனார், நூலின் அமைப்பு, மூலப் பதிப்பு.'],
    ];
    // Puzzle of the day: the same puzzle for everyone on a given date, cycling through the whole set.
    const puzzles = d.puzzles || [];
    const solved = App.store.get('solved', {});
    const nSolved = puzzles.filter((p) => solved[p.id]).length;
    const pct = puzzles.length ? (nSolved / puzzles.length) * 100 : 0;
    const now = new Date();
    const dayNo = Math.floor(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 86400000);
    const today = puzzles.length ? puzzles[dayNo % puzzles.length] : null;
    const firstLines = (v) => String(v || '').split('\n').slice(0, 2).join('\n');
    const daily = today ? `
      <a class="tile daily anim" href="#/puzzle/${encodeURIComponent(today.id)}">
        <span class="eyebrow">இன்றைய புதிர்</span>${solved[today.id] ? ' <span class="badge ok">தீர்த்தது ✓</span>' : ''}
        <strong>${App.esc(today.titleTa)}</strong>
        ${today.verse && !today.verseHasAnswer ? `<span class="verse">${App.esc(firstLines(today.verse))} …</span>`
          : `<span class="d">${App.esc(String(today.problemTa).slice(0, 140))} …</span>`}
        ${window.PuzzleScene && PuzzleScene.preview ? `<div class="dl-peek" aria-hidden="true">${PuzzleScene.preview(today.id)}</div>` : ''}
        <span class="dl-prog" aria-hidden="true"><i style="--w:${pct.toFixed(1)}%"></i></span>
        <span class="daily-foot"><span>${nSolved} / ${puzzles.length} புதிர்கள் தீர்த்துள்ளீர்கள்</span><span class="go">தீர்க்க ›</span></span>
      </a>` : '';

    /** A palm leaf that unfurls, is tied through its holes, and is then "written" line by line. */
    const leaf = `<svg class="leaf" viewBox="0 0 600 132" role="img" aria-label="ஓலைச்சுவடியில் தமிழ் எண்கள்">
      <defs><linearGradient id="lfG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f0dba8"/><stop offset=".55" stop-color="#e3c27f"/><stop offset="1" stop-color="#cfa65e"/></linearGradient></defs>
      <g class="lf-body"><path d="M18 66 C18 30 40 18 80 16 L520 16 C560 18 582 30 582 66 C582 102 560 114 520 116 L80 116 C40 114 18 102 18 66 Z" fill="url(#lfG)" stroke="#b8904a" stroke-width="1.2"/>
        ${[38, 56, 76, 94].map((y) => `<path d="M40 ${y} H560" stroke="#c99f58" stroke-width=".6" opacity=".55"/>`).join('')}</g>
      <circle class="lf-hole" cx="62" cy="66" r="6" fill="#8a6a35"/><circle class="lf-hole" cx="538" cy="66" r="6" fill="#8a6a35" style="--d:120ms"/>
      <path class="lf-cord" pathLength="1" d="M62 66 C52 98 34 122 14 130 M538 66 C548 98 566 122 586 130" fill="none" stroke="#7a4b22" stroke-width="2" stroke-linecap="round"/>
      <text class="lf-ln" x="300" y="49" style="--d:0ms">௧ ௨ ௩ ௪ ௫ ௬ ௭ ௮ ௯ ௰ ௱ ௲</text>
      <text class="lf-ln" x="300" y="89" style="--d:900ms">ஒன்று · பத்து · நூறு · ஆயிரம்</text>
    </svg>`;
    main.innerHTML = `
      <section class="hero anim">
        ${leaf}
        <h1>கணக்கதிகாரம்</h1>
        <p class="lead">சோழ நாட்டுக் கொறுக்கையூர் காரி நாயனார் இயற்றிய கணக்கதிகாரம், எண்கள், பின்னங்கள்,
        அளவைகள், நிலம்–பொன்–நெல் கணக்குகள், வேடிக்கைப் புதிர்கள் ஆகியவற்றைச் செய்யுள் வடிவில் சொல்லும் நூல்.
        அந்த நூலின் கணக்குகளை இன்றைய முறையில் செய்து பார்க்க இந்தச் செயலி உதவும்.</p>
        ${App.en('Kanakkathikaram, a 15th-century Tamil verse treatise by Kari Nayanar, covers numerals, fractions, measures, land/gold/grain reckoning and recreational puzzles. This app lets you explore and practise them.')}
      </section>
      ${window.HomeArt ? HomeArt.today(now) : ''}
      ${daily}
      <section class="tiles anim">
        ${tiles.map(([r, tint, ico, ta, enName, desc], i) => `
          <a class="tile" style="--d:${i * 80}ms" href="#/${r}">
            <span class="ico" data-tint="${tint}" aria-hidden="true">${(window.HomeArt && HomeArt.icon(r)) || ico}</span>
            <span class="tx"><strong>${ta}</strong>
            <span class="d">${App.esc(desc)}</span>
            <span class="en">${enName}</span></span>
          </a>`).join('')}
      </section>`;
    // the day's puzzle picture is only a peek: mark it when it is taller than its window (also after the phone is turned)
    const peek = main.querySelector('.dl-peek');
    if (peek) {
      const mark = () => peek.classList.toggle('cut', peek.scrollHeight > peek.clientHeight + 8);
      mark();
      if (window.ResizeObserver && peek.firstElementChild) new ResizeObserver(mark).observe(peek.firstElementChild);
    }
    // a tile's picture plays again when the pointer or the keyboard comes to it
    if (!document.documentElement.classList.contains('no-motion')) {
      main.querySelectorAll('.tiles .tile').forEach((t) => {
        const again = () => { const s = t.querySelector('.hi'); if (!s) return; s.style.setProperty('--t', '0ms'); s.classList.add('hold'); void s.getBoundingClientRect(); s.classList.remove('hold'); };
        t.addEventListener('pointerenter', again);
        t.addEventListener('focus', again);
      });
    }
  },
});

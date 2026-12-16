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
    const now = new Date();
    const dayNo = Math.floor(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 86400000);
    const today = puzzles.length ? puzzles[dayNo % puzzles.length] : null;
    const firstLines = (v) => String(v || '').split('\n').slice(0, 2).join('\n');
    const daily = today ? `
      <a class="tile daily" href="#/puzzle/${encodeURIComponent(today.id)}">
        <span class="eyebrow">இன்றைய புதிர்</span>${solved[today.id] ? ' <span class="badge ok">தீர்த்தது ✓</span>' : ''}
        <strong>${App.esc(today.titleTa)}</strong>
        ${today.verse && !today.verseHasAnswer ? `<span class="verse">${App.esc(firstLines(today.verse))} …</span>`
          : `<span class="d">${App.esc(String(today.problemTa).slice(0, 140))} …</span>`}
        <span class="daily-foot"><span>${nSolved} / ${puzzles.length} புதிர்கள் தீர்த்துள்ளீர்கள்</span><span class="go">தீர்க்க ›</span></span>
      </a>` : '';

    main.innerHTML = `
      <section class="hero">
        <h1>கணக்கதிகாரம்</h1>
        <p class="lead">சோழ நாட்டுக் கொறுக்கையூர் காரி நாயனார் இயற்றிய கணக்கதிகாரம், எண்கள், பின்னங்கள்,
        அளவைகள், நிலம்–பொன்–நெல் கணக்குகள், வேடிக்கைப் புதிர்கள் ஆகியவற்றைச் செய்யுள் வடிவில் சொல்லும் நூல்.
        அந்த நூலின் கணக்குகளை இன்றைய முறையில் செய்து பார்க்க இந்தச் செயலி உதவும்.</p>
        ${App.en('Kanakkathikaram, a 15th-century Tamil verse treatise by Kari Nayanar, covers numerals, fractions, measures, land/gold/grain reckoning and recreational puzzles. This app lets you explore and practise them.')}
      </section>
      ${daily}
      <section class="tiles">
        ${tiles.map(([r, tint, ico, ta, enName, desc]) => `
          <a class="tile" href="#/${r}">
            <span class="ico" data-tint="${tint}" aria-hidden="true">${ico}</span>
            <span class="tx"><strong>${ta}</strong>
            <span class="d">${App.esc(desc)}</span>
            <span class="en">${enName}</span></span>
          </a>`).join('')}
      </section>`;
  },
});

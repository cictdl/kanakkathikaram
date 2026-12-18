App.view('about', {
  title: 'நூல் பற்றி',
  render(main) {
    const { en, esc } = App;
    const d = App.data, n = (a) => (Array.isArray(a) ? a.length : 0), h = d.history || {};
    // the book's four parts, as palm leaves that fan out; each opens the matching part of the app
    const parts = [
      ['பாயிரம், பொதுச் செய்திகள்', 'எண்கள், பின்னங்கள், அளவைகள், மதிப்பீட்டு விதிகள்.', 'numbers', 'எண்கள்'],
      ['பொருள் பாகுபாடு', 'நிலம், பொன், நெல், அரிசி, கால், நீர், கல் பற்றிய கணக்குகள்.', 'methods', 'கணக்கு முறைகள்'],
      ['பொதுக் கணக்குகள்', 'கூட்டுத்தொகை, பின்னப் பங்கு, பங்கிடுதல், பூக்கள், சந்தை, தனித்த கணக்குகள், கணக்குப் பாடல்கள்.', 'puzzles', 'புதிர்கள்'],
      ['ஆணிக்கோவை, எண் சுவடி, பெருங்குழி', 'வாய்ப்பாடுகளும் அட்டவணைகளும்.', 'tables', 'வாய்ப்பாடு'],
    ];
    const leaves = `<ol class="ab-leaves anim">${parts.map(([t, desc, r, lbl], i) => `<li style="--d:${i * 260}ms;--tilt:${(i - 1.5) * 1.2}deg">
      <a href="#/${r}"><span class="ab-no">${'௧௨௩௪'[i]}</span><span class="ab-tx"><b>${esc(t)}</b><span>${esc(desc)}</span></span><span class="ab-go">${esc(lbl)} ›</span></a></li>`).join('')}</ol>`;
    // in this app, counted up
    const stats = [
      [n(d.puzzles), 'புதிர்கள்', 'puzzles'],
      [n(d.methods) + n(d.land && d.land.methods), 'கணக்கு முறைகள்', 'methods'],
      [n(d.units && d.units.measures), 'அளவை முறைகள்', 'measures'],
      [n(h.evidence) + n(h.external && h.external.items), 'வரலாற்றுச் சான்றுகள்', 'history'],
      [n(h.manuscripts && h.manuscripts.manuscripts), 'சுவடிகள் பட்டியலில்', 'history/manuscripts'],
    ].filter(([c]) => c);
    const statRow = `<div class="stat-row anim">${stats.map(([c, l, r], i) => `<a class="stat" style="--d:${i * 120}ms" href="#/${r}"><b data-count="${c}">${c}</b><span>${esc(l)}</span></a>`).join('')}</div>`;
    // how a verse travels from the printed book into the app
    const steps = [['📖', '1998 அச்சுப் பதிப்பு', 'சரசுவதி மகால் நூலகம்'], ['📷', 'வருடிய பக்கங்கள்', '716 பக்கம்'], ['🔤', 'எழுத்துணரி (OCR)', 'உரையாக மாற்றம்'], ['✍', 'சீர்செய்தல், சரிபார்த்தல்', 'பக்கப் படத்துடன் ஒப்பீடு'], ['📱', 'இந்தச் செயலி', 'புதிய விளக்கங்களுடன்']];
    const flow = `<ol class="ab-flow anim">${steps.map(([ic, t, s], i) => `<li style="--d:${i * 300}ms"><span class="ab-ic" aria-hidden="true">${(window.AboutArt && AboutArt.flowIcon(i)) || ic}</span><b>${esc(t)}</b><small>${esc(s)}</small></li>`).join('')}</ol>`;
    const art = window.AboutArt, who = art ? art.author(h.manuscripts && h.manuscripts.author) : '', map = art ? art.pageMap(d) : '';
    main.innerHTML = `
      <div class="page-head"><h1>நூல் பற்றி</h1></div>
      <div class="card">
        <h2>கணக்கதிகாரம்</h2>
        <p>கணக்கதிகாரம், பண்டைய மற்றும் இடைக்காலத் தமிழ்ச் சமூகத்தின் கணிதம், அளவியல், உலோகவியல், அன்றாடக் கணக்கியல்
        ஆகியவற்றைச் செய்யுள் வடிவில் விளக்கும் நூல். சோழ நாட்டுக் கொறுக்கையூரைச் சேர்ந்த, புத்தன் என்பவரின் புதல்வர்
        <b>காரி நாயனார்</b> இதனை இயற்றினார். பொதுவாகக் கி.பி. 15ஆம் நூற்றாண்டைச் சேர்ந்ததாகக் கருதப்படுகிறது.</p>
        ${en('Kanakkathikaram explains mathematics, measurement, metallurgy and everyday accounting in verse. Its author, Kari Nayanar son of Puthan, was from Korukkaiyur in the Chola country; the work is usually dated to the 15th century CE.')}
        ${who ? `<h3>ஆசிரியர் தம்மைப் பற்றி</h3>
        <p class="muted" style="margin-top:0">பாயிரத்தின் அகவலில் ஆசிரியர் தம் நாடு, ஊர், தந்தை, பெயர் ஆகியவற்றைத் தாமே சொல்கிறார்.</p>${who}` : ''}
        <h3>நூலின் அமைப்பு</h3>
        <p class="muted" style="margin-top:0">நான்கு பகுதிகள் — ஒவ்வோர் ஓலையையும் தொட்டால் செயலியில் அதற்குரிய பகுதி திறக்கும்.</p>
        ${leaves}
        ${art ? `<h3>அறுபது சூத்திரங்கள்</h3>${art.sutras()}` : ''}
      </div>
      <div class="card"><h2>இந்தச் செயலியில்</h2>${statRow}${map ? `<h3>நூலின் எந்தப் பக்கங்களிலிருந்து?</h3>${map}` : ''}</div>
      <div class="card">
        <h2>இந்தச் செயலியின் மூலம்</h2>
        <p>செய்யுள்களும் கணக்குகளும் தஞ்சாவூர் சரசுவதி மகால் நூலகம் வெளியிட்ட <cite>கணக்கதிகாரம் (தொகுப்பு நூல்)</cite>
        (வெளியீட்டு எண் 388, 1998; பதிப்பாசிரியர் திருமதி சத்தியபாமா காமேஸ்வரன்) பதிப்பிலிருந்து எடுக்கப்பட்டவை.
        ஒவ்வொரு கணக்கிலும் நூலின் பக்க எண் குறிக்கப்பட்டுள்ளது. விளக்கங்கள் இந்தச் செயலிக்காகப் புதிதாக எழுதப்பட்டவை.</p>
        <h3>நூலிலிருந்து செயலிக்கு</h3>
        ${flow}
        <p class="note">செய்யுள்கள் வருடப்பட்ட (scanned) பக்கங்களின் எழுத்துணரியிலிருந்து (OCR) சீர்செய்யப்பட்டவை; சில சொற்கள் தவறாக இருக்கலாம்.
        திருத்தங்களை வரவேற்கிறோம்.</p>
        ${en('Verses and problems are taken from the Saraswathi Mahal Library edition (Thanjavur, 1998). Page numbers are given for each item. Explanations are written afresh for this app. Verses were cleaned from OCR of scanned pages and may contain errors.')}
      </div>`;
  },
});

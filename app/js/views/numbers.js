App.view('numbers', {
  title: 'தமிழ் எண்கள்',
  render(main, params) {
    const T = window.Tamil, { esc, en, $ } = App;
    // three steps instead of one long page: how a number is written, the signs, the large numbers
    const TABS = [['write', 'எழுதும் முறை', 'Writing a number'], ['signs', 'குறிகள்', 'The signs'], ['big', 'பேரெண்கள்', 'Large numbers']];
    const tab = TABS.some((t) => t[0] === (params || [])[0]) ? params[0] : 'write';
    const tabs = `<div class="chips filter num-tabs">${TABS.map(([k, ta, e]) => `<a class="chip ${k === tab ? 'on' : ''}" href="#/numbers/${k}"${k === tab ? ' aria-current="page"' : ''}>${ta}<span class="en"> · ${e}</span></a>`).join('')}</div>`;
    const u = App.data.units || {};
    const nm = u.numerals || {};
    const digits = nm.digits || T.DIGITS.map((g, i) => ({ glyph: g, value: i }));
    const signs = (nm.specialSigns || []).filter((s) => s.coveredByBook);
    const measureSigns = (nm.measureSigns && nm.measureSigns.unicodeMappings) || [];
    const big = (u.numberNames && u.numberNames.largeNumberSystems) || [];
    const examples = (u.placeValueNotes && u.placeValueNotes.workedExamples || []).filter((e) => e.fromBook);
    const uta = App.data.unitsTa || {};
    const dnote = (g) => (uta.digitNotes || {})[g.glyph] || '';
    // English short-scale name for values written as "10^n"
    const shortScale = (v) => { const m = /^10\^(\d+)$/.exec(String(v || '').trim()); return m ? T.shortScaleName(+m[1]) : ''; };
    const toSup = (n) => String(n).replace(/[0-9]/g, (c) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[c]);
    /**
     * "பேரெண் ஏணி": one rung per name; each block is one கோடி (10⁷), so a name with k blocks is 10^(7k).
     * Well-known magnitudes are slotted between the rungs for scale (rounded, widely quoted estimates);
     * ladder-art.js draws each one as a picture and the whole ladder as one strip.
     */
    function ladder(sys) {
      const rows = (sys && sys.entries || []).map((e) => ({ e, n: +((/^10\^(\d+)$/.exec(String(e.value || '')) || [])[1]) })).filter((x) => x.n);
      if (rows.length < 2) return '';
      const LA = window.LadderArt, marks = LA ? LA.MARKS : [];
      const names = rows.map((r) => ({ name: App.taName(r.e.nameTa), n: r.n }));
      const max = rows[rows.length - 1].n / 7;
      const items = [];
      let mi = 0;
      for (const r of rows) {
        // a comparison goes in above the last name it is bigger than
        while (mi < marks.length && LA.span(marks[mi])[0] < r.n) items.push(LA.mark(marks[mi++], names));
        const k = r.n / 7, i = rows.indexOf(r), plain = (x) => String(x.e.nameTa).replace(/\s*[([].*$/, '');
        // the book prints அற்புதம், மகாஅற்புதம் a second time after உற்பலம் (p. 124); the row keeps the printed name and says so
        const again = /\[sic\]/.test(r.e.nameTa);
        items.push(`<li class="lad-row" style="--r:${k - 1}">
          <span class="lad-name">${esc(again ? plain(r) : App.taName(r.e.nameTa))}${again ? '<small class="lad-sic">நூலில் உள்ளபடி — இப்பெயர் இரண்டாம் முறை வருகிறது</small>' : ''}</span>
          <span class="lad-bar" role="img" aria-label="${k} கட்டங்கள்: கோடியை ${k} முறை பெருக்கியது" style="--k:${k};--max:${max}">${Array.from({ length: k }, (_, j) => `<i class="${j && j % 10 === 0 ? 'g10' : j && j % 5 === 0 ? 'g5' : ''}" style="--j:${j}"></i>`).join('')}<b class="lad-n">${k}</b></span>
          <span class="lad-val">10<sup>${r.n}</sup><small>1-க்குப் பின் ${r.n} சுழியங்கள்</small><small class="lad-eq">${i ? `= ${esc(plain(rows[i - 1]))} × கோடி` : '= நூறு × நூறாயிரம்'}</small></span>
        </li>`);
      }
      return `<div class="card ladder">
        <h2>பேரெண் ஏணி</h2>
        <p>ஒவ்வொரு கட்டமும் ஒரு <b>கோடி</b> (10<sup>7</sup>) மடங்கு. கோடிக்கு ஒரு கட்டம், மகாகோடிக்கு இரண்டு … அனந்தத்துக்கு முப்பது:
        ஒவ்வொரு பெயரும் முந்தைய பெயரின் கோடி மடங்கு. இடையில் உள்ள படங்கள் ஒப்பீட்டுக்கான அளவுகள்: ஒவ்வொன்றும் எந்த இரண்டு பெயர்களுக்கு
        நடுவில் விழுகிறது, கீழ்ப் பெயரின் எத்தனை மடங்கு என்பதைக் காட்டுகின்றன.</p>
        ${App.en('Each block is one crore (10⁷): every name is ten million times the one before. The pictures in between are familiar magnitudes: each shows which two names it falls between and how many of the lower name it is.')}
        ${LA ? LA.overview(names) : ''}
        <div class="lad-legend"><span><i></i> = 1 கோடி = 10<sup>7</sup> = 1,00,00,000 · கட்டங்கள் ஐந்து ஐந்தாகப் பிரிக்கப்பட்டுள்ளன; இறுதியில் உள்ள எண் கட்டங்களின் எண்ணிக்கை</span></div>
        <p><button type="button" class="btn ghost" id="ladAll" aria-expanded="false" data-show="எல்லா ${rows.length} பெயர்களையும் வரிசையாகக் காட்டு">எல்லா ${rows.length} பெயர்களையும் வரிசையாகக் காட்டு</button></p>
        <ol class="lad anim">${items.join('')}</ol>
        <p class="note">நூலின் உரை (பக். 123–124) ஒவ்வொரு பெயரையும் "நூறு நூறாயிரம் கொண்டது" என்று, முந்தையதன் கோடி மடங்காகச் சொல்கிறது; உற்பலத்துக்குப் பின் அற்புதம், மகாஅற்புதம் என்ற பெயர்கள் மீண்டும் அச்சாகியுள்ளன; "அனந்தத்துக்கு மேல் கணக்கு இல்லை" என்று முடிக்கிறது. ஒப்பீட்டு அளவுகள் அறிவியலில் பரவலாகச் சொல்லப்படும் தோராய மதிப்பீடுகள். அனந்தம் (10<sup>210</sup>) பேரண்டத்தின் எல்லா அணுக்களையும் விட 10<sup>130</sup> மடங்கு பெரியது.</p>
      </div>`;
    }
    /**
     * "கோடி — எவ்வளவு பெரியது?": base-ten blocks built up ×10 at a time — a cube, a rod of 10, a flat of 100,
     * a block of 1000; then the same three steps again with the 1000-block as the new unit (பத்தாயிரம்,
     * இலட்சம், பத்து இலட்சம்), and one more rod of ten to reach the கோடி. Every tile is drawn at the same size;
     * the grid lines show how many of the previous piece it holds. Below: what a crore means in the book's
     * own measures (paddy grains, p. 140) and in counting time.
     */
    /** ௨௲௨௱௨௰௫ acted out: the glyphs are written one by one, then each digit–sign pair is boxed and read. */
    function rule() {
      const groups = [['௨', '௲', '2 × 1000'], ['௨', '௱', '2 × 100'], ['௨', '௰', '2 × 10'], ['௫', '', '5']];
      let k = 0;
      const W = 170, G = 1300, S = 380;
      const body = groups.map(([dg, sg, lbl], i) => `${i ? `<span class="nr-plus" style="--d:${G + i * S - 150}ms">+</span>` : ''}<span class="nr-g" style="--d:${G + i * S}ms">
        <span class="nr-gl"><b class="glyph" style="--d:${k++ * W}ms">${dg}</b>${sg ? `<b class="glyph nr-sign" style="--d:${k++ * W}ms">${sg}</b>` : ''}</span><small>${lbl}</small></span>`).join('');
      return `<figure class="nr-rule anim" aria-label="௨௲௨௱௨௰௫ = 2 × 1000 + 2 × 100 + 2 × 10 + 5 = 2225">
        <div class="nr-row">${body}<span class="nr-plus" style="--d:${G + groups.length * S - 150}ms">=</span><span class="nr-total" style="--d:${G + groups.length * S}ms">2,225</span></div>
        <figcaption><button type="button" class="pa-replay" data-replay aria-label="மீண்டும் இயக்கு" title="மீண்டும் இயக்கு">↻</button> குறிக்கு முன் வரும் இலக்கம் பெருக்குகிறது; குழுக்கள் கூட்டப்படுகின்றன.</figcaption></figure>`;
    }
    // every place value has its colour (palette.js); the cubes, the builder and the columns all use it
    const PL = (window.Palette && Palette.PLACE) || {};
    function koti() {
      // isometric box W×H×D (x, y up, z) with grid lines every g units on the three visible faces
      const box = (W, H, D, g, tint) => {
        const c = Math.cos(Math.PI / 6), sn = 0.5;
        const P = (x, y, z) => [(x - z) * c, (x + z) * sn - y];
        const pts = [[0, H, 0], [W, H, 0], [W, H, D], [0, H, D], [W, 0, 0], [W, 0, D], [0, 0, D]].map((p) => P(...p));
        const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
        const minX = Math.min(...xs), minY = Math.min(...ys), w = Math.max(...xs) - minX, h = Math.max(...ys) - minY;
        const TW = 120, TH = 96, k = Math.min(TW / w, TH / h);
        const Q = (x, y, z) => { const [a, b] = P(x, y, z); return `${((a - minX) * k + (TW - w * k) / 2 + 4).toFixed(1)},${((b - minY) * k + (TH - h * k) / 2 + 4).toFixed(1)}`; };
        const poly = (cls, ps) => `<polygon class="${cls}" points="${ps.map((p) => Q(...p)).join(' ')}"/>`;
        let lines = '';
        const L = (a, b) => { lines += `M${Q(...a)}L${Q(...b)}`; };
        for (let x = g; x < W - 1e-9; x += g) { L([x, H, 0], [x, H, D]); L([x, 0, D], [x, H, D]); }
        for (let z = g; z < D - 1e-9; z += g) { L([0, H, z], [W, H, z]); L([W, 0, z], [W, H, z]); }
        for (let y = g; y < H - 1e-9; y += g) { L([W, y, 0], [W, y, D]); L([0, y, D], [W, y, D]); }
        return `<svg viewBox="0 0 128 104" class="kb-box" style="--f:${tint}" aria-hidden="true">
          ${poly('top', [[0, H, 0], [W, H, 0], [W, H, D], [0, H, D]])}${poly('right', [[W, 0, 0], [W, H, 0], [W, H, D], [W, 0, D]])}${poly('front', [[0, 0, D], [W, 0, D], [W, H, D], [0, H, D]])}
          <path class="grid" d="${lines}"/></svg>`;
      };
      const stages = [
        ['ஒன்று', '1', [1, 1, 1, 1], PL[1]],
        ['பத்து', '10', [10, 1, 1, 1], PL[10]],
        ['நூறு', '100', [10, 1, 10, 1], PL[100]],
        ['ஆயிரம்', '1,000', [10, 10, 10, 1], PL[1000]],
        ['பத்தாயிரம்', '10,000', [100, 10, 10, 10], PL[10000]],
        ['இலட்சம்', '1,00,000', [100, 10, 100, 10], PL[100000]],
        ['பத்து இலட்சம்', '10,00,000', [100, 100, 100, 10], PL[1000000]],
        ['கோடி', '1,00,00,000', [1000, 100, 100, 100], PL[10000000]],
      ];
      const step = 420;
      const tiles = stages.map(([ta, n, [W, H, D, g], tint], i) => `
        <figure class="kb-tile${i === stages.length - 1 ? ' koti' : ''}" style="--d:${i * step}ms">${i ? '<span class="kb-x">×10</span>' : ''}${box(W, H, D, g, tint)}<figcaption><b>${ta}</b><small>${n}</small></figcaption></figure>`).join('');
      // the book: 1 நாழி = 14,400 paddy grains, 1 கலம் = 96 நாழி = 13,82,400 grains (p. 140)
      const KOTI = 10000000, naazhi = KOTI / 14400, kalam = KOTI / 1382400;
      const sec = KOTI, days = Math.floor(sec / 86400), hrs = Math.floor((sec % 86400) / 3600);
      return `<div class="card kb-card">
        <h2>கோடி — எவ்வளவு பெரியது?</h2>
        <p>ஒன்றிலிருந்து தொடங்கி ஒவ்வொரு படியிலும் பத்து மடங்கு: ஒரு கட்டி → பத்துக் கட்டிகளின் கம்பி → நூறு கட்டிகளின் தட்டு → ஆயிரம் கட்டிகளின் கனசதுரம்.
        பிறகு அந்த ஆயிரக் கனசதுரத்தையே ஒரு கட்டியாகக் கொண்டு அதே மூன்று படிகள்; இன்னொரு ×10 — கோடி.</p>
        ${App.en('From one cube, ten times at every step: rod, flat, block of 1000; then the same three steps with the 1000-block as the unit, and one more ×10 makes a crore (10⁷, ten million).')}
        <div class="kb-row anim">${tiles}</div>
        <p class="pr-cap">எல்லாப் படங்களும் ஒரே அளவில் வரையப்பட்டவை; உண்மையில் ஒவ்வொன்றும் முந்தையதைவிடப் பத்து மடங்கு பெரியது. கோடுகள் முந்தைய துண்டுகளைக் காட்டுகின்றன.</p>
        <div class="kb-facts anim">
          <div class="kb-fact" style="--d:0ms"><b>${naazhi.toLocaleString('en-IN', { maximumFractionDigits: 0 })} நாழி</b><span>ஒரு கோடி நெல் மணிகள் ≈ ${naazhi.toLocaleString('en-IN', { maximumFractionDigits: 0 })} நாழி ≈ ${kalam.toLocaleString('en-IN', { maximumFractionDigits: 1 })} கலம் நெல் — நூலின் கணக்குப்படி ஒரு நாழியில் 14,400 நெல் (பக். 140).</span></div>
          <div class="kb-fact" style="--d:220ms"><b>${days} நாள் ${hrs} மணி</b><span>வினாடிக்கு ஒன்றாக, நிறுத்தாமல் இரவு பகலாக எண்ணினால் ஒரு கோடியை எட்ட ஆகும் நேரம் — ஏறத்தாழ நான்கு மாதம்.</span></div>
          <div class="kb-fact" style="--d:440ms"><b>1,00,00,000</b><span>ஒன்றுக்குப் பின் ஏழு சுழியங்கள் = 10<sup>7</sup> = ten million. பேரெண் ஏணியின் ஒவ்வொரு கட்டமும் இந்த ஒரு கோடி.</span></div>
        </div>
      </div>`;
    }
    const pow = (v) => esc(String(v)).replace(/10\^(\d+)/g, '10<sup>$1</sup>');

    main.innerHTML = `
      <div class="page-head">
        <h1>தமிழ் எண்கள்</h1>
        ${tabs}
        ${tab !== 'write' ? '' : `<p>பழைய சுவடிகளில் எண்கள் இடமதிப்பு (place value) இல்லாமல், சொல்வது போலவே எழுதப்பட்டன. ௧ முதல் ௯ வரை
        ஒன்பது இலக்கங்களும் ௰ (பத்து), ௱ (நூறு), ௲ (ஆயிரம்) என்ற மூன்று குறிகளும் உண்டு; சுழியம் இல்லை.
        ஒரு குறிக்கு முன் வரும் எண் அதைப் பெருக்கும், பின் வரும் எண் கூட்டப்படும்: ௨௲௨௱௨௰௫ = 2225.</p>
        ${en('Old manuscripts wrote numbers as they are spoken, with no place value and no zero: a digit before ௰ (10), ௱ (100) or ௲ (1000) multiplies it, a digit after it is added.')}
        ${rule()}`}
      </div>

      ${tab !== 'write' ? '' : `<div class="card">
        <h2>எண் மாற்றி</h2>
        <div class="field">
          <label for="numIn">எண்ணை உள்ளிடுக (1998, ௧௯௯௮ அல்லது ௲௯௱௯௰௮)</label>
          <input id="numIn" autocomplete="off" value="1998">
        </div>
        <div class="field">
          <label class="switch"><span>இலட்சத்துக்குப் பதில் பழந்தமிழ்ச் சொல் "நூறாயிரம்"</span><input type="checkbox" id="oldLakh"></label>
        </div>
        <div class="out" id="numOut"></div>
        <div id="numArt"></div>
        <p class="note">நூறாயிரம் (இலட்சம்) ௱௲ என எழுதப்படும்: ௰௧௱௲ = 11 × 100 × 1000. கோடிக்கும் மேற்பட்டவற்றுக்குக் குறி இல்லை;
        சுவடிகளில் அவை சொல்லாகவே எழுதப்பட்டன.</p>
      </div>

      ${window.WriteArt ? `<div class="card"><h2>பழைய எழுத்தும் இன்றைய எழுத்தும்</h2>
        <p>ஒரே எண், இரண்டு முறைகளில். பழைய முறை பயன்படும் இடத்துக்கு மட்டும் குறி எழுதுகிறது; இன்றைய முறையில் ஒவ்வோர் இடமும் நிரப்பப்பட வேண்டும் — காலி இடத்துக்குச் சுழியம்.</p>
        ${en('One number, written both ways. The old writing puts a sign only for a place that is used; modern writing must fill every place, with a zero for an empty one.')}
        <div class="chips" id="waChips">${WriteArt.EXAMPLES.map((n, i) => `<button type="button" class="chip${i ? '' : ' on'}" data-n="${n}">${n.toLocaleString('en-IN')}</button>`).join('')}</div>
        <div class="field" style="margin-top:10px"><label for="waIn">அல்லது 1 முதல் 9,999 வரை ஓர் எண்</label><input id="waIn" inputmode="numeric" autocomplete="off" value="${WriteArt.EXAMPLES[0]}"></div>
        <div id="waOut">${WriteArt.render(WriteArt.EXAMPLES[0])}</div></div>` : ''}

      ${examples.length ? `<div class="card"><h2>நூலில் உள்ள எடுத்துக்காட்டுகள்</h2>
        <div class="table-wrap"><table class="anim rows-in"><tbody>${examples.map((e, i) => `<tr style="--d:${i * 90}ms"><td class="glyph">${esc(e.tamil)}</td><td class="num">${Number(e.value).toLocaleString('en-IN')}</td><td class="muted">${esc(e.page ? 'நூல் ' + e.page.replace('pr', 'பக்.') : '')}</td></tr>`).join('')}</tbody></table></div>
      </div>` : ''}`}

      ${tab !== 'signs' ? '' : `${window.SignArt ? `<div class="card"><h2>குறியும் அளவும்</h2>
        <p>பழைய முறையில் பன்னிரண்டு குறிகள் போதும்: ஒன்று முதல் ஒன்பது வரை ஒன்பது இலக்கங்கள்; பத்து, நூறு, ஆயிரம் ஆகியவற்றுக்குத் தனிக் குறிகள்.</p>
        ${en('Twelve signs are enough in the old system: nine digits, and one sign each for ten, a hundred and a thousand. Each is drawn here as the quantity it stands for.')}
        ${SignArt.tiles()}</div>` : ''}
      <div class="card">
        <h2>எண் குறிகள்</h2>
        <div class="table-wrap"><table class="anim rows-in">
          <thead><tr><th>குறி</th><th class="num">மதிப்பு</th><th>பெயர்</th><th>குறிப்பு</th></tr></thead>
          <tbody>${digits.map((g, i) => `<tr style="--d:${i * 70}ms"><td class="glyph">${esc(g.glyph)}</td><td class="num">${esc(g.value)}</td><td>${esc(App.taName(g.nameTa || ''))}</td><td class="muted">${esc(dnote(g))}${dnote(g) ? '' : `<span class="en">${esc(g.note || '')}</span>`}</td></tr>`).join('')}
          ${signs.map((g, i) => `<tr style="--d:${(digits.length + i) * 70}ms"><td class="glyph">${esc(g.glyph)}</td><td class="num">—</td><td>${esc(g.nameTa)}</td><td class="muted">${esc(dnote(g))}${dnote(g) ? '' : `<span class="en">${esc(g.note || g.meaning || '')}</span>`}</td></tr>`).join('')}</tbody>
        </table></div>
        ${measureSigns.length ? `<h3 style="margin-top:14px">அளவைக் குறிகள்</h3>${uta.measureSignsTa ? `<p class="muted">${esc(uta.measureSignsTa)}</p>` : ''}
          <div class="chips anim chips-in">${measureSigns.map((m, i) => `<span class="chip" style="--d:${i * 60}ms"><span class="sym">${esc(m.glyph)}</span> ${esc(m.unitTa)}</span>`).join('')}</div>` : ''}
      </div>`}

      ${tab !== 'big' ? '' : koti() + ladder(big[0])}
      ${tab === 'big' && big.length ? `
      <div class="card">
        <h2>பேரெண்கள்</h2>
        <p>நூலின் முறைப்படி கோடிக்கு மேல் ஒவ்வொரு பெயரும் முந்தையதன் கோடி (10<sup>7</sup>) மடங்கு. இவை இன்று பரவலாகச் சொல்லப்படும் பட்டியல்களிலிருந்து வேறுபடுகின்றன.</p>
        ${uta.largeNoteTa ? `<p class="note">${esc(uta.largeNoteTa)}</p>` : ''}
        ${big.map((sys, i) => `
          <${i ? 'details' : 'div'}>${i ? `<summary>${esc(App.taName(sys.nameTa))} — மற்றொரு வரிசை</summary>` : `<h3>${esc(App.taName(sys.nameTa))}</h3>`}
          <div class="table-wrap"><table class="anim rows-in">
            ${(sys.entries || []).some((e) => shortScale(e.value)) ? '<thead><tr><th>பெயர்</th><th class="num">மதிப்பு</th><th class="wide-only">ஆங்கிலப் பெயர் (short scale)</th></tr></thead>' : ''}
            <tbody>${(sys.entries || []).map((e, j) => `<tr style="--d:${Math.min(j * 60, 1800)}ms"><td>${esc(App.taName(e.nameTa))}${shortScale(e.value) ? `<small class="narrow-only muted" lang="en">${esc(shortScale(e.value))}</small>` : ''}</td><td class="num">${pow(e.value || '')}</td>${shortScale(e.value) ? `<td class="muted wide-only" lang="en">${esc(shortScale(e.value))}</td>` : ''}</tr>`).join('')}</tbody>
          </table></div>
          <p class="note">${esc(App.pages(sys.sourcePages))}${i === 0 ? ' · ஆங்கிலப் பெயர்கள் "short scale" முறைப்படி: n-ஆவது "-illion" = 10<sup>3n+3</sup>. விஜின்டில்லியனுக்கு (10<sup>63</sup>) மேற்பட்ட பெயர்களின் எழுத்துக்கூட்டல் பட்டியலுக்குப் பட்டியல் சற்று மாறுபடும்.' : ''}</p>
          </${i ? 'details' : 'div'}>`).join('')}
      </div>` : ''}
    `;

    // the ladder shows its strip and comparisons first; the thirty rows open on request
    const more = $('#ladAll');
    if (more) more.addEventListener('click', () => {
      const lad = $('.lad', main), open = lad.classList.toggle('all');
      more.setAttribute('aria-expanded', open);
      more.textContent = open ? 'பெயர்களை மறை' : more.dataset.show;
    });
    const input = $('#numIn'), out = $('#numOut'), oldLakh = $('#oldLakh'), art = $('#numArt');
    if (!input) return;
    // old and modern writing side by side: example chips and a small box
    const waIn = $('#waIn'), waOut = $('#waOut');
    if (waIn) {
      const show = (v) => { const h = window.WriteArt.render(String(v).replace(/[,\s]/g, '')); if (h) waOut.innerHTML = h; main.querySelectorAll('#waChips .chip').forEach((c) => c.classList.toggle('on', c.dataset.n === String(v).replace(/[,\s]/g, ''))); };
      waIn.addEventListener('input', () => show(waIn.value));
      $('#waChips').addEventListener('click', (e) => { const c = e.target.closest('.chip'); if (c) { waIn.value = c.dataset.n; show(c.dataset.n); } });
    }
    const PLACE_TA = ['ஒன்று', 'பத்து', 'நூறு', 'ஆயிரம்', 'பத்தாயிரம்', 'இலட்சம்', 'பத்து இலட்சம்', 'கோடி', 'பத்துக் கோடி', 'நூறு கோடி', 'ஆயிரம் கோடி', 'பத்தாயிரம் கோடி'];
    let artTimer = 0, counter = 0;
    /**
     * How the old numeral is built: one chip per group (crore, lakh, thousand, hundred, ten, one), each the
     * digit-group written before its sign, sliding in while a counter runs up to the total; below it, the same
     * number in today's place-value columns, where a zero has to hold an empty place.
     */
    function build(n) {
      const parts = [];
      let r = n;
      for (const p of [10000000n, 100000n, 1000n, 100n, 10n, 1n]) {
        const d = p === 10000000n ? r / p : (r / p) * p;
        const v = p === 10000000n ? d * p : d;
        if (d) parts.push(v);
        r -= v;
      }
      const step = 260;
      const chips = parts.map((v, i) => `${i ? `<span class="pr-plus" style="--d:${i * step - 130}ms">+</span>` : ''}<span class="pr-chip" style="--d:${i * step}ms${window.Palette ? `;--pc:${PL[Palette.placeOf(v)]}` : ''}"><b class="glyph">${esc(T.toTraditional(v))}</b><small>${Number(v).toLocaleString('en-IN')}</small></span>`).join('');
      const tdig = T.toTamilDigits(n.toString()), L = tdig.length;
      const cols = L <= 12 ? `<div class="nb-cols" style="--n:${L}">${[...tdig].map((g, i) => { const place = L - 1 - i, zero = g === '௦'; return `<span class="nb-col${zero ? ' zero' : ''}" style="--d:${(parts.length + 1) * step + i * 110}ms${!zero && PL[10 ** place] ? `;--pc:${PL[10 ** place]}` : ''}"><small>${PLACE_TA[place]}</small><b class="glyph">${g}</b></span>`; }).join('')}</div>
        ${tdig.includes('௦') ? '<p class="pr-cap"><span class="nb-zkey"></span> சுழியம் (௦) — இன்றைய முறையில் காலியிடத்தைக் காக்கிறது; பழைய முறைக்கு அது தேவையில்லை, ஏனெனில் குறியே இடத்தைச் சொல்லும்.</p>' : ''}` : '';
      return `<figure class="pa-fig anim nb-fig"><figcaption><span>பழைய எண் எப்படி உருவாகிறது</span><button type="button" class="pa-replay" data-replay aria-label="மீண்டும் இயக்கு" title="மீண்டும் இயக்கு">↻</button></figcaption>
        <div class="pr-chips">${chips}<span class="pr-plus" style="--d:${parts.length * step - 130}ms">=</span><span class="pr-chip total" style="--d:${parts.length * step}ms"><b class="glyph">${esc(T.toTraditional(n))}</b><small class="nb-count" data-to="${n}" data-delay="${parts.length * step}">${Number(n).toLocaleString('en-IN')}</small></span></div>
        <p class="pr-cap">ஒவ்வொரு குறியும் தனக்கு முன் வரும் எண்ணைப் பெருக்குகிறது; குழுக்கள் ஒன்றோடொன்று கூட்டப்படுகின்றன.</p>
        ${cols ? `<p class="nb-sub">இன்றைய இடமதிப்பு முறையில் அதே எண்</p>${cols}` : ''}</figure>`;
    }
    /** counter in the total chip: runs from 0 to the number once its chip appears (skipped with reduce motion) */
    function runCounter() {
      cancelAnimationFrame(counter);
      const el = art.querySelector('.nb-count');
      if (!el || document.documentElement.classList.contains('no-motion')) return;
      const to = Number(el.dataset.to), delay = Number(el.dataset.delay), dur = 900, t0 = performance.now() + delay;
      const tick = (t) => {
        const k = Math.min(1, Math.max(0, (t - t0) / dur)), e = 1 - Math.pow(1 - k, 3);
        el.textContent = Math.round(to * e).toLocaleString('en-IN');
        if (k < 1) counter = requestAnimationFrame(tick);
      };
      counter = requestAnimationFrame(tick);
    }
    function draw(n) {
      clearTimeout(artTimer);
      artTimer = setTimeout(() => { art.innerHTML = n > 0n ? build(n) : ''; runCounter(); }, 350);
    }
    let firstOut = true, prevOut = [];
    function update() {
      const raw = input.value.trim();
      if (!raw) { out.innerHTML = ''; art.innerHTML = ''; return; }
      let n;
      try {
        n = T.parseTraditional(raw.replace(/,/g, ''));
      } catch (e) {
        out.innerHTML = `<p class="error">${esc(e.message)} — 0-9 அல்லது ௧-௯ ௰ ௱ ௲ மட்டும்.</p>`;
        art.innerHTML = '';
        return;
      }
      if (n > BigInt(Number.MAX_SAFE_INTEGER)) { out.innerHTML = '<p class="error">எண் மிகப் பெரியது.</p>'; art.innerHTML = ''; return; }
      const num = Number(n);
      out.classList.toggle('anim', firstOut);
      out.classList.toggle('out-in', firstOut);
      out.innerHTML = `
        <div class="out-item"><span class="label">இன்றைய எண்</span><span class="value">${num.toLocaleString('en-IN')}</span></div>
        <div class="out-item"><span class="label">பழைய முறை (௰ ௱ ௲ குறிகளுடன்)</span><span class="value big">${esc(T.toTraditional(n))}</span></div>
        <div class="out-item"><span class="label">தமிழ் இலக்கம் — இன்றைய இடமதிப்பு முறை</span><span class="value big">${T.toTamilDigits(n.toString())}</span></div>
        <div class="out-item"><span class="label">எழுத்தில்</span><span class="value">${esc(T.toWords(num, { oldLakh: oldLakh.checked }))}</span></div>`;
      if (!firstOut) {
        out.querySelectorAll('.out-item').forEach((it, i) => { if (prevOut[i] !== undefined && prevOut[i] !== it.querySelector('.value').textContent) it.classList.add('bump'); });
      }
      out.querySelectorAll('.out-item').forEach((it, i) => { it.style.setProperty('--d', i * 140 + 'ms'); });
      prevOut = [...out.querySelectorAll('.out-item .value')].map((v) => v.textContent);
      firstOut = false;
      draw(n);
    }
    art.addEventListener('click', (e) => { if (e.target.closest('[data-replay]')) runCounter(); });
    input.addEventListener('input', update);
    oldLakh.addEventListener('change', update);
    update();
  },
});

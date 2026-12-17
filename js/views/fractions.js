App.view('fractions', {
  title: 'பின்னங்கள்',
  render(main) {
    const T = window.Tamil, { esc, en, $, $$ } = App;
    const u = App.data.units || {};
    const systems = (u.fractionSystems || []).filter((s) => s.systemId !== 'frac_mel_v14' && s.units && s.units.length > 1);
    const popular = (u.fractions || []).filter((f) => f.group === 'கீழ்வாய்' && f.fromBook === false);
    const fmtPer = App.per;

    // ---------------------------------------------------------------- 320-cell graphics
    // One whole = 20 × 16 = 320 cells; each cell is one முந்திரி (1/320). Parts fill cells in reading order.
    const COLS = 20, ROWS = 16, TINTS = ['#007aff', '#ff9500', '#34c759', '#5856d6', '#ff2d55', '#30b0c7', '#af52de', '#a2845e'];
    const cellsOf = (name) => T.toNumber(T.mul(T.UPPER_FRACTIONS.find((x) => x.name === name).value, T.frac(320)));
    /** SVG grid; segs = [{cells, color}] filled one after another from the top-left. */
    function grid(segs, { cell = 14, label = 'பின்னக் கட்டம்' } = {}) {
      const W = COLS * cell, H = ROWS * cell;
      let at = 0, rects = '', n = 0;
      for (const s of segs) {
        let a = at, b = at + s.cells; at = b;
        while (a < b) { // one rect per row-run
          const row = Math.floor(a / COLS), col = a % COLS, run = Math.min(b - a, COLS - col);
          rects += `<rect style="--d:${Math.min(n++ * 55, 1600)}ms" x="${col * cell}" y="${row * cell}" width="${run * cell}" height="${cell}" fill="${s.color}"/>`;
          a += run;
        }
      }
      const lines = [];
      for (let c = 1; c < COLS; c++) lines.push(`M${c * cell} 0V${H}`);
      for (let r = 1; r < ROWS; r++) lines.push(`M0 ${r * cell}H${W}`);
      return `<svg class="fgrid anim" viewBox="-1 -1 ${W + 2} ${H + 2}" width="${W + 2}" height="${H + 2}" role="img" aria-label="${esc(label)}">
        <rect x="0" y="0" width="${W}" height="${H}" rx="3" class="fg-bg"/>${rects}
        <path d="${lines.join('')}" class="fg-line"/>
        <path d="M0 ${H / 4}H${W}M0 ${H / 2}H${W}M0 ${3 * H / 4}H${W}" class="fg-quarter"/>
        <rect x="0" y="0" width="${W}" height="${H}" rx="3" class="fg-frame"/></svg>`;
    }
    /**
     * "பின்னங்கள் எப்படிப் பிறக்கின்றன": two ladders of cuts. Each row is drawn to the same scale (a full-width
     * bar is one whole); the coloured piece shrinks out of the piece above it, so the cut (÷2, ÷5) is seen.
     */
    /** One whole as 320 cells; the first cell is pulled out and opened up into 320 again. */
    function zoom() {
      const W = 320, c = 4, bar = (y, cls, d) => `<g class="fz-bar ${cls}" style="--d:${d}ms"><rect x="0" y="${y}" width="${W}" height="22" rx="4"/>${Array.from({ length: 15 }, (_, i) => `<line x1="${(i + 1) * 20}" x2="${(i + 1) * 20}" y1="${y}" y2="${y + 22}"/>`).join('')}</g>`;
      return `<figure class="fz anim"><svg viewBox="-3 0 ${W + 6} 156" role="img" aria-label="ஒன்று = 320 முந்திரி; ஒரு முந்திரி = 320 கீழ் முந்திரி">
        <text class="fz-t" x="0" y="13">ஒன்று = 320 முந்திரி</text>
        ${bar(20, 'a', 0)}
        <rect class="fz-cell a" x="0" y="17" width="${c}" height="28" rx="1" style="--d:900ms"/>
        <polygon class="fz-fun" points="0,46 ${c},46 ${W},84 0,84" style="--d:1300ms"/>
        <text class="fz-t" x="0" y="99" style="--d:1500ms">ஒரு முந்திரி = 320 கீழ் முந்திரி</text>
        ${bar(106, 'b', 1700)}
        <rect class="fz-cell b" x="0" y="103" width="${c}" height="28" rx="1" style="--d:2600ms"/>
        <text class="fz-t s" x="0" y="150" style="--d:2900ms">கீழ் முந்திரி = 1/1,02,400 (ஒன்றில்)</text>
      </svg><figcaption><button type="button" class="pa-replay" data-replay aria-label="மீண்டும் இயக்கு" title="மீண்டும் இயக்கு">↻</button> ஒரு கட்டத்தைப் பிரித்துப் பெரிதாக்கினால் மீண்டும் 320 கட்டம்.</figcaption></figure>`;
    }
    function splitLadders() {
      const byName = (n) => T.UPPER_FRACTIONS.find((f) => f.name === n);
      const ladders = [
        ['இரண்டாகப் பிளத்தல்', '#007aff', ['அரை', 'கால்', 'அரைக்கால்', 'வீசம்', 'அரை வீசம்', 'கால் வீசம்']],
        ['ஐந்தாகப் பிரித்து, பின் பிளத்தல்', '#ff9500', ['நான்கு மா', 'இருமா', 'மா', 'அரைமா', 'காணி', 'அரைக்காணி', 'முந்திரி']],
      ];
      return ladders.map(([title, color, names], li) => {
        let prev = 1;
        const rows = [`<li class="fs-row" style="--d:0ms"><span class="fs-lbl"><b>முழு</b><small>1</small></span><span class="fs-track"><i class="fs-piece" style="--w:100%;--from:1;background:${color}"></i></span><span class="fs-cut"></span></li>`];
        names.forEach((n, i) => {
          const f = byName(n), v = T.toNumber(f.value), cut = Math.round(prev / v);
          rows.push(`<li class="fs-row" style="--d:${(i + 1) * 380}ms"><span class="fs-lbl"><b><span class="sym">${f.symbol}</span> ${esc(n)}</b><small>${f.value.n}/${f.value.d}</small></span>
            <span class="fs-track"><i class="fs-piece" style="--w:${(v * 100).toFixed(4)}%;--from:${cut};background:${color}"></i></span><span class="fs-cut">÷${cut}</span></li>`);
          prev = v;
        });
        return `<figure class="pa-fig anim fs-fig"><figcaption><span>${esc(title)}</span><button type="button" class="pa-replay" data-replay aria-label="மீண்டும் இயக்கு" title="மீண்டும் இயக்கு">↻</button></figcaption><ol class="fs-list">${rows.join('')}</ol></figure>`;
      }).join('');
    }
    /** the answer built up as chips: part + part + … = total (cells of 320 under each) */
    function chipsOf(res, r) {
      const parts = res.parts.filter((p) => !p.lower);
      if (!parts.length && !(Number(res.whole) > 0)) return '';
      const items = [];
      if (Number(res.whole) > 0) items.push({ top: `${res.whole} முழு`, sub: `${Number(res.whole) * 320} கட்டம்` });
      parts.forEach((p) => items.push({ top: `${p.symbol} ${p.name}`, sub: `${cellsOf(p.name)} கட்டம்`, sym: true }));
      if (res.parts.some((p) => p.lower)) items.push({ top: 'கீழ் …', sub: '< 1 கட்டம்' });
      if (items.length < 2) return '';
      const st = 300;
      return `<div class="pr-chips anim fr-chips">${items.map((it, i) => `${i ? `<span class="pr-plus" style="--d:${i * st - 150}ms">+</span>` : ''}<span class="pr-chip" style="--d:${i * st}ms"><b>${esc(it.top)}</b><small>${esc(it.sub)}</small></span>`).join('')}
        <span class="pr-plus" style="--d:${items.length * st - 150}ms">=</span><span class="pr-chip total" style="--d:${items.length * st}ms"><b>${esc(T.fracToString(r))}</b><small>${esc(T.fractionWords(res, { approx: false }))}</small></span></div>`;
    }
    /** Grid + legend for a traditional decomposition (upper parts; lower parts zoom into one cell). */
    function picture(res) {
      const up = res.parts.filter((p) => !p.lower), low = res.parts.filter((p) => p.lower);
      const segs = up.map((p, i) => ({ name: p.name, sym: p.symbol, cells: cellsOf(p.name), color: TINTS[i % TINTS.length] }));
      const lowSegs = low.map((p, i) => ({ name: 'கீழ் ' + p.name, sym: p.symbol, cells: cellsOf(p.name), color: TINTS[(i + 3) % TINTS.length] }));
      const legend = (ss) => `<ul class="fg-legend">${ss.map((s) => `<li><i style="background:${s.color}"></i><span class="sym">${esc(s.sym)}</span> ${esc(s.name)} <small>= ${s.cells} கட்டம்</small></li>`).join('')}</ul>`;
      const wholes = Number(res.whole);
      return `<div class="fg-wrap">
        ${wholes > 0 ? `<div class="fg-wholes" aria-label="${wholes} முழு">${'<span class="fg-whole"></span>'.repeat(Math.min(wholes, 6))}${wholes > 6 ? `<small>… ${wholes} முழு</small>` : `<small>${wholes} முழு +</small>`}</div>` : ''}
        ${grid(segs, { label: 'ஒன்று = 320 முந்திரிக் கட்டங்கள்' })}
        ${segs.length ? legend(segs) : '<p class="muted">பின்னப் பகுதி இல்லை.</p>'}
        ${lowSegs.length ? `<div class="fg-zoom"><p class="muted">அடுத்த ஒரு கட்டத்தை (ஒரு முந்திரி) மீண்டும் 320 ஆகப் பிரித்தால் — கீழ்வாய்ப் பகுதி:</p>
          ${grid(lowSegs, { cell: 9, label: 'ஒரு முந்திரி = 320 கீழ் முந்திரி' })}${legend(lowSegs)}</div>` : ''}
      </div>`;
    }

    main.innerHTML = `
      <div class="page-head">
        <h1>பின்னங்கள்</h1>
        <p>ஒன்றை 320 பங்காக்கினால் ஒரு பங்கு <b>முந்திரி</b>. முந்திரியை மீண்டும் 320 பங்காக்கினால் <b>கீழ் முந்திரி</b>.
        முந்திரிக்கு மேற்பட்டவை <b>மேல்வாய்</b> இலக்கம், கீழ்ப்பட்டவை <b>கீழ்வாய்</b> இலக்கம்.</p>
        ${en('One unit divided into 320 parts gives a munthiri (1/320). Fractions above it are "upper" (mēlvāy), those below are "lower" (kīḻvāy).')}
        ${zoom()}
        ${App.hasSymbolFont ? '' : '<p class="note">உங்கள் கருவியில் தமிழ்ப் பின்னக் குறியீடுகளுக்கான எழுத்துரு (Noto Sans Tamil Supplement) இல்லை; குறியீடுகள் கட்டங்களாகத் தெரியலாம்.</p>'}
      </div>

      <div class="card">
        <h2>பின்ன மாற்றி</h2>
        <div class="field">
          <label for="fIn">பின்னம் அல்லது தசம எண் (3/4, 2 1/4, 0.3, 7/16 …)</label>
          <input id="fIn" autocomplete="off" value="0.3">
        </div>
        <div class="chips" id="fEx">${['3/4', '1/8', '3/16', '0.3', '0.9', '2 3/80', '1/3', '1/640'].map((x) => `<button class="chip" type="button">${x}</button>`).join('')}</div>
        <div class="out" id="fOut"></div>
      </div>

      <div class="card">
        <h2>பின்னங்கள் எப்படிப் பிறக்கின்றன</h2>
        <p>பழைய பின்னங்கள் எல்லாம் ஒரு முழுமையை <b>இரண்டாகப் பிளப்பதிலிருந்தும்</b>, <b>ஐந்தாகப் பிரிப்பதிலிருந்தும்</b> வருகின்றன.
        ஒவ்வொரு வரியும் ஒரே அளவுகோலில் — முழு நீளக் கம்பி ஒரு முழு; வண்ணத் துண்டு மேலே உள்ள துண்டிலிருந்து வெட்டப்படுகிறது.</p>
        ${en('All the old fractions come from halving a whole, or from cutting it into five and then halving. Every row is to the same scale: a full bar is one whole.')}
        <div class="fs-wrap">${splitLadders()}</div>
        <p class="pr-cap">முந்திரி (1/320) ஒரு முழுமையில் 320-இல் ஒரு பங்கு — கம்பியில் ஒரு மெல்லிய கோடாகத் தெரிகிறது.</p>
      </div>

      <div class="card">
        <h2>பின்னம் சேர்த்துப் பார்</h2>
        <p class="muted">பெயர்களைத் தொட்டுக் கூட்டுக; மொத்தம் கீழே தெரியும்.</p>
        <div class="chips" id="builder">${T.UPPER_FRACTIONS.map((f) => `<button class="chip" type="button" data-name="${esc(f.name)}"><span class="sym">${f.symbol}</span> ${esc(f.name)}</button>`).join('')}</div>
        <div id="bBar" class="fb"></div>
        <div class="out" id="bOut"></div>
        <div class="btn-row"><button class="btn ghost small" type="button" id="bClear">அழி</button></div>
      </div>

      <div class="card">
        <h2>மேல்வாய்ப் பின்னங்கள்</h2>
        <div class="table-wrap"><table class="anim rows-in">
          <thead><tr><th>குறி</th><th>பெயர்</th><th class="num">பின்னம்</th><th class="num">தசமம்</th><th class="num">முந்திரி</th></tr></thead>
          <tbody>${T.UPPER_FRACTIONS.map((f, i) => `<tr style="--d:${i * 60}ms">
            <td class="sym">${f.symbol}</td><td>${esc(f.name)}<span class="en"> — ${esc(f.en)}</span></td>
            <td class="num">${f.value.n}/${f.value.d}</td><td class="num">${(T.toNumber(f.value)).toString()}</td>
            <td class="num">${T.toNumber(T.mul(f.value, T.frac(320)))}</td></tr>`).join('')}</tbody>
        </table></div>
      </div>

      <div class="card">
        <h2>320 கட்டங்களில் பின்னங்கள்</h2>
        <p>ஒன்றை 320 சிறு கட்டங்களாகப் பிரித்தால் ஒவ்வொரு கட்டமும் ஒரு <b>முந்திரி</b>. ஒவ்வொரு பின்னமும் எத்தனை கட்டங்களை நிரப்புகிறது என்று பாருங்கள்;
        கட்டங்கள் மேலிருந்து வரிசை வரிசையாக நிரம்புகின்றன; குறுக்கே உள்ள மூன்று தடித்த கோடுகள் கால், அரை, முக்கால் எல்லைகள் (ஒவ்வொரு 4 வரிசையும் = 80 கட்டம் = கால்).</p>
        ${en('One whole = 320 cells; each cell is a munthiri (1/320). Cells fill row by row from the top; the three thicker horizontal lines mark quarter, half and three-quarters (every 4 rows = 80 cells).')}
        <div class="fg-gallery anim">${T.UPPER_FRACTIONS.map((f, i) => {
          const c = cellsOf(f.name);
          return `<figure class="fg-item" style="--d:${i * 90}ms">${grid([{ cells: c, color: TINTS[i % TINTS.length] }], { cell: 7, label: f.name })}
            <figcaption><span class="sym">${f.symbol}</span> <b>${esc(f.name)}</b><small>${f.value.n}/${f.value.d} · ${c} கட்டம்</small></figcaption></figure>`;
        }).join('')}</div>
      </div>

      ${systems.length ? `
      <div class="card">
        <h2>கீழ்வாய்ப் பின்னங்கள்</h2>
        <p>முந்திரியிலும் சிறிய அளவுகளுக்கு நூல் <b>மூன்று வேறுபட்ட முறைகளைத்</b> தருகிறது; அவை ஒன்றோடொன்று பொருந்தவில்லை.
        செயலியின் பின்ன மாற்றி, நூலின் எடுத்துக்காட்டைப் பின்பற்றி "கீழ் அரை, கீழ் மா …" என்ற முறையையே பயன்படுத்துகிறது.</p>
        ${en('Below the munthiri the book gives three mutually inconsistent systems; the converter above uses the "kīḻ" (lower) ladder, as in the book\'s own example.')}
        ${systems.map((s, i) => `<details ${i === 0 ? 'open' : ''}><summary>${esc(App.taName(s.nameTa))}</summary>
          <div class="steps-card anim"><ol class="steps" style="margin-top:8px">${s.units.slice(1).map((x, j) => `<li style="--d:${j * 160}ms">${esc(fmtPer(x.perPrevious))} ${esc(App.taName(s.units[j].nameTa))} = 1 ${esc(App.taName(x.nameTa))}</li>`).join('')}</ol></div>
          ${[].concat(s.verses || s.verse || []).map(App.verseBlock).join('')}
          <p class="note">${esc(App.pages(s.sourcePages))}</p>
        </details>`).join('')}
        ${popular.length ? `<details><summary>இன்று பரவலாகச் சொல்லப்படும் பட்டியல் (நூலில் இல்லை)</summary>
          <div class="table-wrap"><table class="anim rows-in"><tbody>${popular.map((f, i) => `<tr style="--d:${Math.min(i * 60, 1200)}ms"><td>${esc(App.taName(f.nameTa))}</td><td class="num">1/${esc(BigInt(Math.round(f.denominator)).toLocaleString('en-IN'))}</td></tr>`).join('')}</tbody></table></div>
          <p class="note">அணு, நுண்மணல், தேர்த்துகள், வெள்ளம் போன்ற சொற்களை இந்த நூல் நீட்டல் அளவைகளுக்கோ பேரெண்களுக்கோ பயன்படுத்துகிறது; பின்னங்களுக்கு அல்ல.</p>
        </details>` : ''}
      </div>` : ''}
    `;

    const input = $('#fIn'), out = $('#fOut');
    function show(r, target) {
      const res = T.toTraditionalFraction(r);
      const words = T.fractionWords(res, { approx: false });
      const k320 = T.mul(T.sub(r, T.frac(res.whole)), T.frac(320));
      target.innerHTML = `
        <div class="out-item"><span class="label">பழைய பெயர்</span><span class="value">${esc(words)}${res.exact ? '' : ' <small>(ஏறக்குறைய)</small>'}</span></div>
        <div class="out-item"><span class="label">குறியீடு</span><span class="value big sym">${esc(T.fractionSymbols(res))}</span></div>
        <div class="out-item"><span class="label">மதிப்பு</span><span class="value">${esc(T.fracToString(r))} = ${T.toNumber(r).toFixed(6).replace(/0+$/, '').replace(/\.$/, '')}</span></div>
        <div class="out-item"><span class="label">பின்னப் பகுதி — முந்திரிகளில்</span><span class="value">${T.toNumber(k320).toFixed(3).replace(/\.?0+$/, '')} / 320</span></div>
        ${chipsOf(res, r)}
        ${picture(res)}
        ${res.exact ? '' : `<p class="note">கீழ் முந்திரியிலும் (1/102400) சிறிய மீதம் ${T.toNumber(res.remainder).toExponential(2)} விடப்பட்டது.</p>`}`;
    }
    let firstOut = true, prevOut = [];
    function update() {
      if (!input.value.trim()) { out.innerHTML = ''; return; }
      try {
        const r = T.parseFraction(input.value);
        if (r.n < 0n) throw new Error('எதிர்மறை எண் வேண்டாம்');
        out.classList.toggle('anim', firstOut);
        out.classList.toggle('out-in', firstOut);
        show(r, out);
        const items = [...out.querySelectorAll(':scope > .out-item')];
        items.forEach((it, i) => {
          it.style.setProperty('--d', i * 140 + 'ms');
          if (!firstOut && prevOut[i] !== undefined && prevOut[i] !== it.querySelector('.value').textContent) it.classList.add('bump');
        });
        prevOut = items.map((it) => it.querySelector('.value').textContent);
        firstOut = false;
      } catch (e) { out.innerHTML = `<p class="error">${esc(e.message)}</p>`; }
    }
    input.addEventListener('input', update);
    $$('#fEx .chip').forEach((c) => c.addEventListener('click', () => { input.value = c.textContent; update(); }));
    update();

    // builder
    const picked = [];
    const bOut = $('#bOut');
    /** Stacked bar to the same scale as the ladders: each picked fraction is a coloured piece; marks at every whole. */
    function fillBar() {
      const vals = picked.map((name) => T.toNumber(T.UPPER_FRACTIONS.find((f) => f.name === name).value));
      const sum = vals.reduce((a, b) => a + b, 0), len = Math.max(1, Math.ceil(sum - 1e-9));
      const marks = Array.from({ length: len - 1 }, (_, i) => `<i class="fb-mark" style="left:${((i + 1) / len * 100).toFixed(3)}%"></i>`).join('');
      $('#bBar').innerHTML = `<div class="fb-track">${vals.map((v, i) => `<span class="fb-seg${i === vals.length - 1 ? ' new' : ''}" style="width:${(v / len * 100).toFixed(3)}%;background:${TINTS[i % TINTS.length]}" title="${esc(picked[i])}"></span>`).join('')}${marks}</div>
        <div class="fb-scale"><span>0</span>${Array.from({ length: len }, (_, i) => `<span style="left:${((i + 1) / len * 100).toFixed(3)}%">${i + 1}</span>`).join('')}</div>`;
    }
    function renderBuilder() {
      fillBar();
      if (!picked.length) { bOut.innerHTML = '<p class="muted">ஒன்றும் தேர்ந்தெடுக்கவில்லை.</p>'; return; }
      const sum = picked.reduce((acc, name) => T.add(acc, T.UPPER_FRACTIONS.find((f) => f.name === name).value), T.frac(0));
      bOut.innerHTML = `<div class="out-item"><span class="label">தேர்ந்தவை</span><span class="value">${esc(picked.join(' + '))}</span></div>`;
      const box = document.createElement('div');
      box.className = 'out';
      bOut.appendChild(box);
      show(sum, box);
    }
    $$('#builder .chip').forEach((c) => c.addEventListener('click', () => { picked.push(c.dataset.name); renderBuilder(); }));
    $('#bClear').addEventListener('click', () => { picked.length = 0; renderBuilder(); });
    renderBuilder();
  },
});

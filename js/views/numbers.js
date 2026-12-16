App.view('numbers', {
  title: 'தமிழ் எண்கள்',
  render(main) {
    const T = window.Tamil, { esc, en, $ } = App;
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
     * Well-known magnitudes are slotted between the rungs for scale (rounded, widely quoted estimates).
     */
    function ladder(sys) {
      const rows = (sys && sys.entries || []).map((e) => ({ e, n: +((/^10\^(\d+)$/.exec(String(e.value || '')) || [])[1]) })).filter((x) => x.n);
      if (rows.length < 2) return '';
      const marks = [
        [9.9, 'உலக மக்கள் தொகை ≈ 800 கோடி (8 × 10⁹)', 'world population'],
        [18, 'உலகின் கடற்கரை மணல் துகள்கள் ≈ 10¹⁸ (தோராய மதிப்பீடு)', 'grains of sand on Earth (rough estimate)'],
        [22, 'காணக்கூடிய பேரண்டத்தின் விண்மீன்கள் ≈ 10²² – 10²⁴', 'stars in the observable universe'],
        [80, 'காணக்கூடிய பேரண்டத்தின் அணுக்கள் ≈ 10⁸⁰', 'atoms in the observable universe'],
        [100, 'கூகோல் (googol) = 10¹⁰⁰', 'googol'],
      ];
      const max = rows[rows.length - 1].n / 7;
      const items = [];
      let mi = 0;
      for (const r of rows) {
        while (mi < marks.length && marks[mi][0] < r.n) {
          const [x, ta, enName] = marks[mi++];
          items.push(`<li class="lad-mark"><span class="lad-mark-bar" style="--r:${Math.max(0, x / 7 - 1).toFixed(1)};--w:${(x / 7 / max * 100).toFixed(2)}%"></span><span>${esc(ta)}<span class="en"> — ${esc(enName)}</span></span></li>`);
        }
        const k = r.n / 7;
        items.push(`<li class="lad-row" style="--r:${k - 1}">
          <span class="lad-name">${esc(App.taName(r.e.nameTa))}</span>
          <span class="lad-bar" role="img" aria-label="${k} கோடி மடங்கு" style="--k:${k};--max:${max}">${Array.from({ length: k }, (_, j) => `<i style="--j:${j}"></i>`).join('')}</span>
          <span class="lad-val">10<sup>${r.n}</sup><small>1-க்குப் பின் ${r.n} சுழியங்கள்</small></span>
        </li>`);
      }
      return `<div class="card ladder">
        <h2>பேரெண் ஏணி</h2>
        <p>ஒவ்வொரு கட்டமும் ஒரு <b>கோடி</b> (10<sup>7</sup>) மடங்கு. கோடிக்கு ஒரு கட்டம், மகாகோடிக்கு இரண்டு … அனந்தத்துக்கு முப்பது:
        ஒவ்வொரு பெயரும் முந்தைய பெயரின் கோடி மடங்கு. இடையில் உள்ள கோடுகள் ஒப்பீட்டுக்கான அளவுகள்.</p>
        ${App.en('Each block is one crore (10⁷): every name is ten million times the one before. Dashed lines show familiar magnitudes for comparison.')}
        <div class="lad-legend"><span><i></i> = 1 கோடி = 10<sup>7</sup> = 1,00,00,000</span></div>
        <ol class="lad anim">${items.join('')}</ol>
        <p class="note">ஒப்பீட்டு அளவுகள் அறிவியலில் பரவலாகச் சொல்லப்படும் தோராய மதிப்பீடுகள். அனந்தம் (10<sup>210</sup>) பேரண்டத்தின் எல்லா அணுக்களையும் விட 10<sup>130</sup> மடங்கு பெரியது.</p>
      </div>`;
    }
    const pow = (v) => esc(String(v)).replace(/10\^(\d+)/g, '10<sup>$1</sup>');

    main.innerHTML = `
      <div class="page-head">
        <h1>தமிழ் எண்கள்</h1>
        <p>பழைய சுவடிகளில் எண்கள் இடமதிப்பு (place value) இல்லாமல், சொல்வது போலவே எழுதப்பட்டன. ௧ முதல் ௯ வரை
        ஒன்பது இலக்கங்களும் ௰ (பத்து), ௱ (நூறு), ௲ (ஆயிரம்) என்ற மூன்று குறிகளும் உண்டு; சுழியம் இல்லை.
        ஒரு குறிக்கு முன் வரும் எண் அதைப் பெருக்கும், பின் வரும் எண் கூட்டப்படும்: ௨௲௨௱௨௰௫ = 2225.</p>
        ${en('Old manuscripts wrote numbers as they are spoken, with no place value and no zero: a digit before ௰ (10), ௱ (100) or ௲ (1000) multiplies it, a digit after it is added.')}
      </div>

      <div class="card">
        <h2>எண் மாற்றி</h2>
        <div class="field">
          <label for="numIn">எண்ணை உள்ளிடுக (1998, ௧௯௯௮ அல்லது ௲௯௱௯௰௮)</label>
          <input id="numIn" autocomplete="off" value="1998">
        </div>
        <div class="field">
          <label class="switch"><span>இலட்சத்துக்குப் பதில் பழந்தமிழ்ச் சொல் "நூறாயிரம்"</span><input type="checkbox" id="oldLakh"></label>
        </div>
        <div class="out" id="numOut"></div>
        <p class="note">நூறாயிரம் (இலட்சம்) ௱௲ என எழுதப்படும்: ௰௧௱௲ = 11 × 100 × 1000. கோடிக்கும் மேற்பட்டவற்றுக்குக் குறி இல்லை;
        சுவடிகளில் அவை சொல்லாகவே எழுதப்பட்டன.</p>
      </div>

      ${examples.length ? `<div class="card"><h2>நூலில் உள்ள எடுத்துக்காட்டுகள்</h2>
        <div class="table-wrap"><table><tbody>${examples.map((e) => `<tr><td class="glyph">${esc(e.tamil)}</td><td class="num">${Number(e.value).toLocaleString('en-IN')}</td><td class="muted">${esc(e.page ? 'நூல் ' + e.page.replace('pr', 'பக்.') : '')}</td></tr>`).join('')}</tbody></table></div>
      </div>` : ''}

      <div class="card">
        <h2>எண் குறிகள்</h2>
        <div class="table-wrap"><table>
          <thead><tr><th>குறி</th><th class="num">மதிப்பு</th><th>பெயர்</th><th>குறிப்பு</th></tr></thead>
          <tbody>${digits.map((g) => `<tr><td class="glyph">${esc(g.glyph)}</td><td class="num">${esc(g.value)}</td><td>${esc(App.taName(g.nameTa || ''))}</td><td class="muted">${esc(dnote(g))}${dnote(g) ? '' : `<span class="en">${esc(g.note || '')}</span>`}</td></tr>`).join('')}
          ${signs.map((g) => `<tr><td class="glyph">${esc(g.glyph)}</td><td class="num">—</td><td>${esc(g.nameTa)}</td><td class="muted">${esc(dnote(g))}${dnote(g) ? '' : `<span class="en">${esc(g.note || g.meaning || '')}</span>`}</td></tr>`).join('')}</tbody>
        </table></div>
        ${measureSigns.length ? `<h3 style="margin-top:14px">அளவைக் குறிகள்</h3>${uta.measureSignsTa ? `<p class="muted">${esc(uta.measureSignsTa)}</p>` : ''}
          <div class="chips">${measureSigns.map((m) => `<span class="chip"><span class="sym">${esc(m.glyph)}</span> ${esc(m.unitTa)}</span>`).join('')}</div>` : ''}
      </div>

      ${ladder(big[0])}
      ${big.length ? `
      <div class="card">
        <h2>பேரெண்கள்</h2>
        <p>நூலின் முறைப்படி கோடிக்கு மேல் ஒவ்வொரு பெயரும் முந்தையதன் கோடி (10<sup>7</sup>) மடங்கு. இவை இன்று பரவலாகச் சொல்லப்படும் பட்டியல்களிலிருந்து வேறுபடுகின்றன.</p>
        ${uta.largeNoteTa ? `<p class="note">${esc(uta.largeNoteTa)}</p>` : ''}
        ${big.map((sys, i) => `
          <${i ? 'details' : 'div'}>${i ? `<summary>${esc(App.taName(sys.nameTa))} — மற்றொரு வரிசை</summary>` : `<h3>${esc(App.taName(sys.nameTa))}</h3>`}
          <div class="table-wrap"><table>
            ${(sys.entries || []).some((e) => shortScale(e.value)) ? '<thead><tr><th>பெயர்</th><th class="num">மதிப்பு</th><th class="wide-only">ஆங்கிலப் பெயர் (short scale)</th></tr></thead>' : ''}
            <tbody>${(sys.entries || []).map((e) => `<tr><td>${esc(App.taName(e.nameTa))}${shortScale(e.value) ? `<small class="narrow-only muted" lang="en">${esc(shortScale(e.value))}</small>` : ''}</td><td class="num">${pow(e.value || '')}</td>${shortScale(e.value) ? `<td class="muted wide-only" lang="en">${esc(shortScale(e.value))}</td>` : ''}</tr>`).join('')}</tbody>
          </table></div>
          <p class="note">${esc(App.pages(sys.sourcePages))}${i === 0 ? ' · ஆங்கிலப் பெயர்கள் "short scale" முறைப்படி: n-ஆவது "-illion" = 10<sup>3n+3</sup>. விஜின்டில்லியனுக்கு (10<sup>63</sup>) மேற்பட்ட பெயர்களின் எழுத்துக்கூட்டல் பட்டியலுக்குப் பட்டியல் சற்று மாறுபடும்.' : ''}</p>
          </${i ? 'details' : 'div'}>`).join('')}
      </div>` : ''}
    `;

    const input = $('#numIn'), out = $('#numOut'), oldLakh = $('#oldLakh');
    function update() {
      const raw = input.value.trim();
      if (!raw) { out.innerHTML = ''; return; }
      let n;
      try {
        n = T.parseTraditional(raw.replace(/,/g, ''));
      } catch (e) {
        out.innerHTML = `<p class="error">${esc(e.message)} — 0-9 அல்லது ௧-௯ ௰ ௱ ௲ மட்டும்.</p>`;
        return;
      }
      if (n > BigInt(Number.MAX_SAFE_INTEGER)) { out.innerHTML = '<p class="error">எண் மிகப் பெரியது.</p>'; return; }
      const num = Number(n);
      out.innerHTML = `
        <div class="out-item"><span class="label">இன்றைய எண்</span><span class="value">${num.toLocaleString('en-IN')}</span></div>
        <div class="out-item"><span class="label">பழைய முறை (௰ ௱ ௲ குறிகளுடன்)</span><span class="value big">${esc(T.toTraditional(n))}</span></div>
        <div class="out-item"><span class="label">தமிழ் இலக்கம் — இன்றைய இடமதிப்பு முறை</span><span class="value big">${T.toTamilDigits(n.toString())}</span></div>
        <div class="out-item"><span class="label">எழுத்தில்</span><span class="value">${esc(T.toWords(num, { oldLakh: oldLakh.checked }))}</span></div>`;
    }
    input.addEventListener('input', update);
    oldLakh.addEventListener('change', update);
    update();
  },
});

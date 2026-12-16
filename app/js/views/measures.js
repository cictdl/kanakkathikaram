App.view('measures', {
  title: 'அளவைகள்',
  render(main, params) {
    const T = window.Tamil, { esc, en, $, taName, pages, verseBlock, per } = App;
    const all = (App.data.units && App.data.units.measures) || [];
    if (!all.length) {
      main.innerHTML = '<div class="page-head"><h1>அளவைகள்</h1><p class="muted">அளவைத் தரவு இன்னும் சேர்க்கப்படவில்லை.</p></div>';
      return;
    }
    const isChain = (s) => Array.isArray(s.units) && s.units.length > 1 && s.units.slice(1).every((x) => Number(x.perPrevious) > 0);
    const sel = all.find((s) => s.systemId === params[0]) || all[0];
    const ta = ((App.data.unitsTa || {}).measures || {})[sel.systemId] || {};
    const list = (arr) => (arr && arr.length ? `<ul class="steps">${arr.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>` : '');

    main.innerHTML = `
      <div class="page-head">
        <h1>அளவைகள்</h1>
        <p>கணக்கதிகாரம் கூறும் பழைய அளவை முறைகள். ஒவ்வோர் அளவும் அதற்கு முந்தைய சிறிய அளவின் இத்தனை மடங்கு என்ற சங்கிலியாக அமைந்துள்ளது.</p>
        ${en('Traditional unit systems from the text: each unit is a fixed multiple of the smaller one before it.')}
      </div>
      <div class="chips filter">${all.map((s) => `<a class="chip ${s === sel ? 'on' : ''}" href="#/measures/${encodeURIComponent(s.systemId)}">${esc(taName(s.nameTa))}</a>`).join('')}</div>
      <div id="sys"></div>`;

    const box = $('#sys');
    const modern = modernLookup(sel);
    let html = `<div class="card"><h2>${esc(taName(sel.nameTa))}</h2>${en(sel.nameEn)}`;

    if (isChain(sel)) {
      const units = sel.units;
      const fac = [T.frac(1)];
      for (let i = 1; i < units.length; i++) fac.push(T.mul(fac[i - 1], T.parseFraction(String(units[i].perPreviousExact || units[i].perPrevious))));
      html += `
        <div class="row">
          <div class="field"><label for="mv">அளவு</label><input id="mv" value="1" autocomplete="off"></div>
          <div class="field"><label for="mf">இந்த அலகில்</label><select id="mf">${units.map((x, i) => `<option value="${i}" ${i === units.length - 1 ? 'selected' : ''}>${esc(taName(x.nameTa))}</option>`).join('')}</select></div>
        </div>
        <div class="table-wrap" id="mOut" style="margin-top:12px"></div>`;
      box.innerHTML = html + modernNote(sel) + '</div>' + measureGraphic(units, fac) + chainCard(sel) + extras(sel);
      const mv = $('#mv'), mf = $('#mf'), out = $('#mOut');
      const update = () => {
        let v;
        try { v = T.parseFraction(mv.value); if (v.n < 0n) throw new Error('எதிர்மறை வேண்டாம்'); } catch (e) { out.innerHTML = `<p class="error">${esc(e.message)}</p>`; return; }
        const from = +mf.value;
        const base = T.mul(v, fac[from]);
        const hasModern = units.some((x) => modern(x.nameTa));
        out.innerHTML = `<table><thead><tr><th>அலகு</th><th class="num">எத்தனை</th>${hasModern ? '<th>இன்றைய அளவு (1 அலகு)</th>' : ''}</tr></thead><tbody>${
          units.map((x, i) => {
            const val = T.div(base, fac[i]);
            const num = T.toNumber(val);
            const trad = !Number.isInteger(num) && num < 1e9 ? ` <small>(${esc(T.fractionWords(T.toTraditionalFraction(val)))})</small>` : '';
            const shown = Number.isInteger(num) ? App.fmt(num) : (num < 1e-4 ? num.toExponential(3) : App.fmt(num, 6));
            return `<tr ${i === from ? 'style="font-weight:700"' : ''}><td>${esc(taName(x.nameTa))} ${x.unicodeSign ? `<span class="sym">${esc(x.unicodeSign)}</span>` : ''}</td>
              <td class="num">${shown}${trad}</td>${hasModern ? `<td class="muted">${esc(modern(x.nameTa) || '')}</td>` : ''}</tr>`;
          }).join('')}</tbody></table>`;
      };
      mv.addEventListener('input', update);
      mf.addEventListener('change', update);
      update();
      return;
    }

    // list-type systems
    if (Array.isArray(sel.relations)) {
      html += `<ul class="steps">${sel.relations.map((r) => `<li>${esc(taName(r.stmt))}</li>`).join('')}</ul>`;
    }
    if (Array.isArray(sel.entries)) {
      html += `<div class="table-wrap"><table><tbody>${sel.entries.map((e) => `<tr><td><b>${esc(taName(e.nameTa))}</b></td><td>${esc(e.commodity ? e.commodity + ' — ' + taName(e.amount) : taName(e.equals))}</td></tr>`).join('')}</tbody></table></div>`;
    }
    box.innerHTML = html + `<p class="note">${esc(pages(sel.sourcePages))}</p>` + '</div>' +
      (ta.notesTa ? `<div class="card"><h3>குறிப்புகள்</h3>${list(ta.notesTa)}</div>` : [].concat(sel.notes || []).map((n) => en(n)).join(''));

    // ---------------------------------------------------------------- helpers
    function modernLookup(s) {
      const me = s.modernEquivalent;
      const vals = ta.valuesTa || (me && me.values && typeof me.values === 'object' ? me.values : null);
      return (name) => {
        if (!vals) return '';
        const n = taName(name);
        const key = Object.keys(vals).find((k) => taName(k) === n || k.startsWith(n + ' '));
        return key ? vals[key] : '';
      };
    }
    function modernNote(s) {
      const me = s.modernEquivalent;
      if (!me) return '';
      const src = me.fromBook === true ? 'நூலின் பதிப்பாசிரியர் தந்த ஏறக்குறைய மதிப்பு' : me.fromBook === 'derived' ? 'நூலின் தரவிலிருந்து கணக்கிட்டது' : 'பரவலாக அறியப்பட்ட ஏறக்குறைய மதிப்பு; நூலில் இல்லை';
      const approx = me.approx ? `${me.unit ? '1 ' + esc(taName(me.unit)) + ' ' : ''}${esc(me.approx)}` : '';
      if (ta.modernTa) return `<p class="note"><b>இன்றைய அளவு:</b> ${esc(ta.modernTa)}</p>`;
      return `<p class="note">இன்றைய அளவு: ${approx || 'மேலே அட்டவணையில்'} — ${src}.</p>${en(me.note)}`;
    }
    /**
     * Two graphics for a unit chain: the chain itself (unit —×N→ unit) and a size ladder on a magnitude
     * (log) scale, where each bar's length shows how many of the smallest unit the unit holds.
     */
    function measureGraphic(units, fac) {
      const TINTS = ['#007aff', '#34c759', '#ff9500', '#5856d6', '#ff2d55', '#30b0c7', '#af52de', '#a2845e'];
      const big = (r) => { // exact count of base units, readable
        if (r.d === 1n) {
          const s = r.n.toString();
          return s.length > 12 ? `${s[0]}.${s.slice(1, 3)} × 10<sup>${s.length - 1}</sup>` : esc(Number(r.n).toLocaleString('en-IN'));
        }
        return App.fmt(T.toNumber(r), 3);
      };
      const logs = fac.map((r) => Math.log10(T.toNumber(r)));
      const top = Math.max(...logs) || 1;
      const base = taName(units[0].nameTa);
      const flow = units.map((u, i) => `${i ? `<span class="mg-arrow" aria-hidden="true" style="--d:${i * 2 * 140 - 140}ms"><small>× ${esc(per(u.perPrevious))}</small>›</span>` : ''}
        <span class="mg-node" style="--d:${i * 2 * 140}ms;--tint:${TINTS[i % TINTS.length]}">${esc(taName(u.nameTa))}</span>`).join('');
      const bars = units.map((u, i) => {
        const m = modern(u.nameTa);
        return `<li><span class="mg-name">${esc(taName(u.nameTa))}</span>
          <span class="mg-track"><span class="mg-bar" style="--d:${i * 110}ms;--w:${Math.max(1.5, logs[i] / top * 100).toFixed(2)}%;--tint:${TINTS[i % TINTS.length]}"></span></span>
          <span class="mg-val">${i ? `= ${big(fac[i])} ${esc(base)}` : 'அடிப்படை அலகு'}${m ? ` <small>· ≈ ${esc(m)}</small>` : ''}</span></li>`;
      }).join('');
      return `<div class="card mgraphic">
        <h2>அளவைச் சங்கிலி — படமாக</h2>
        <div class="mg-flow anim">${flow}</div>
        <h3 style="margin-top:18px">எவ்வளவு பெரியது?</h3>
        <p class="muted">ஒவ்வொரு அலகிலும் எத்தனை ${esc(base)} அடங்கும் என்பதைக் கோட்டின் நீளம் காட்டுகிறது. அளவுகள் மிகப் பெரிதாக வேறுபடுவதால், கோடு <b>மடங்கு அளவுகோலில்</b> (log scale) உள்ளது: ஒவ்வொரு சம நீளமும் ஒரே எண்ணிக்கை மடங்கு.</p>
        ${App.en('Bar length shows how many of the smallest unit each unit holds, on a logarithmic scale: equal lengths mean equal multiples.')}
        <ol class="mg-bars anim">${bars}</ol>
      </div>`;
    }

    function chainCard(s) {
      const verses = [].concat(s.verses || []);
      return `<div class="card"><h3>அளவைச் சங்கிலி</h3>
        <ol class="steps">${s.units.slice(1).map((x, i) => `<li>${esc(per(x.perPrevious))} ${esc(taName(s.units[i].nameTa))} = 1 ${esc(taName(x.nameTa))}${x.aliases ? ` <small class="muted">(${esc(x.aliases.map(taName).join(', '))})</small>` : ''}</li>`).join('')}</ol>
        ${verses.length ? `<h3 style="margin-top:12px">செய்யுள்</h3>${verses.map(verseBlock).join('')}` : ''}
        <p class="note">${esc(pages(s.sourcePages))}</p>
        ${ta.rodTa ? `<p style="margin-top:10px">${esc(ta.rodTa)}</p>` : (typeof s.rod === 'string' ? en(s.rod) : '')}
      </div>
      ${ta.variantsTa || ta.notesTa ? `<div class="card"><h3>வேறுபட்ட பாடங்களும் குறிப்புகளும்</h3>${list([...(ta.variantsTa || []), ...(ta.notesTa || [])])}</div>`
        : (Array.isArray(s.variants) && s.variants.length ? `<div class="card en"><b>Variant readings</b><ul>${s.variants.map((v) => `<li>${esc(v.note || '')}</li>`).join('')}</ul></div>` : '')}`;
    }
    function extras(s) {
      let x = '';
      if (Array.isArray(s.otherUnits) && s.otherUnits.length) {
        x += `<div class="card"><h3>பிற அளவுகள்</h3><div class="table-wrap"><table><tbody>${s.otherUnits.map((o) => `<tr><td>${esc(taName(o.nameTa))} ${o.unicodeSign ? `<span class="sym">${esc(o.unicodeSign)}</span>` : ''}</td><td>= ${esc(taName(o.equals))}</td></tr>`).join('')}</tbody></table></div></div>`;
      }
      if (s.grainCountsPerNaazhi) {
        const g = Object.entries(s.grainCountsPerNaazhi).filter(([k, v]) => k !== 'pages' && typeof v === 'number');
        x += `<div class="card"><h3>ஒரு நாழியில் எத்தனை மணிகள்</h3><div class="table-wrap"><table><tbody>${g.map(([k, v]) => `<tr><td>${esc(k)}</td><td class="num">${App.fmt(v)}</td></tr>`).join('')}</tbody></table></div><p class="note">${esc(pages(s.grainCountsPerNaazhi.pages))}</p></div>`;
      }
      if (s.weightOfOneNaazhi && s.weightOfOneNaazhi.values) {
        const w = Object.entries(s.weightOfOneNaazhi.values);
        x += `<div class="card"><h3>ஒரு நாழிப் பொருளின் எடை (பலம்)</h3><div class="table-wrap"><table><tbody>${w.map(([k, v]) => `<tr><td>${esc(k)}</td><td class="num">${esc(taName(String(v)))}</td></tr>`).join('')}</tbody></table></div><p class="note">${esc(pages(s.weightOfOneNaazhi.pages))}</p></div>`;
      }
      if (s.microChain && Array.isArray(s.microChain.units)) {
        const u = s.microChain.units;
        x += `<div class="card"><details><summary>செவிட்டுக்குக் கீழான நுண்ணளவுகள்</summary><ol class="steps" style="margin-top:8px">${u.slice(1).map((y, i) => `<li>${esc(per(y.perPrevious))} ${esc(taName(u[i].nameTa))} = 1 ${esc(taName(y.nameTa))}</li>`).join('')}</ol></details></div>`;
      }
      if (Array.isArray(s.smallUnitSystems) && s.smallUnitSystems.length) {
        x += `<div class="card"><h3>நாழிகைக்குக் கீழான சிற்றளவுகள்</h3><p class="muted">நூலில் ஒன்றோடொன்று வேறுபடும் ${s.smallUnitSystems.length} முறைகள் உள்ளன.</p>${s.smallUnitSystems.map((sys, k) => `
          <details ${k === 0 ? 'open' : ''}><summary>முறை ${k + 1}${sys.ms ? ' — ' + esc(taName(sys.ms)) : ''}</summary>
            <ol class="steps" style="margin-top:8px">${sys.units.slice(1).map((y, i) => `<li>${esc(per(y.perPrevious))} ${esc(taName(sys.units[i].nameTa))} = 1 ${esc(taName(y.nameTa))}</li>`).join('')}</ol>
            ${verseBlock(sys.verse)}<p class="note">${esc(pages(sys.pages))}</p>
          </details>`).join('')}</div>`;
      }
      if (s.yugas && s.yugas.values) {
        x += `<div class="card"><h3>யுகங்கள் (ஆண்டுகள்)</h3><div class="table-wrap"><table><tbody>${Object.entries(s.yugas.values).map(([k, v]) => `<tr><td>${esc(k)}</td><td class="num">${App.fmt(v)}</td></tr>`).join('')}
          ${s.yugas.chaturyuga ? `<tr><td><b>சதுர்யுகம்</b></td><td class="num"><b>${App.fmt(s.yugas.chaturyuga)}</b></td></tr>` : ''}</tbody></table></div><p class="note">${esc(pages(s.yugas.pages))}</p></div>`;
      }
      return x;
    }
  },
});

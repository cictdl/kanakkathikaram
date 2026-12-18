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
      <div class="chips filter">${all.map((s) => `<a class="chip ${s === sel ? 'on' : ''}" href="#/measures/${encodeURIComponent(s.systemId)}">${window.Palette ? Palette.dot(Palette.system(s.systemId)) : ''}${esc(taName(s.nameTa))}</a>`).join('')}</div>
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
        <div id="mMix"></div>
        <div class="table-wrap" id="mOut" style="margin-top:12px"></div>`;
      box.innerHTML = html + modernNote(sel) + '</div>' + measureGraphic(units, fac) + special(sel.systemId, units) + nestCard(units) + chainCard(sel) + extras(sel);
      const mv = $('#mv'), mf = $('#mf'), out = $('#mOut'), mix = $('#mMix');
      let first = true, mixTimer = 0;
      const pick = (k) => {
        box.querySelectorAll('#nestPick .chip').forEach((c) => c.classList.toggle('on', +c.dataset.k === k));
        $('#nest').innerHTML = nestFig(units, k);
      };
      box.querySelector('#nestPick').addEventListener('click', (e) => { const c = e.target.closest('.chip'); if (c) pick(+c.dataset.k); });
      pick(0);
      const bp = box.querySelector('#balPick');
      if (bp) {
        const pickBal = (k) => { bp.querySelectorAll('.chip').forEach((c) => c.classList.toggle('on', +c.dataset.k === k)); $('#bal').innerHTML = balance(units, k); };
        bp.addEventListener('click', (e) => { const c = e.target.closest('.chip'); if (c) pickBal(+c.dataset.k); });
        pickBal(+bp.querySelector('.chip').dataset.k);
      }
      const update = () => {
        let v;
        try { v = T.parseFraction(mv.value); if (v.n < 0n) throw new Error('எதிர்மறை வேண்டாம்'); } catch (e) { out.innerHTML = `<p class="error">${esc(e.message)}</p>`; mix.innerHTML = ''; return; }
        const from = +mf.value;
        const base = T.mul(v, fac[from]);
        const hasModern = units.some((x) => modern(x.nameTa));
        clearTimeout(mixTimer);
        mixTimer = setTimeout(() => { mix.innerHTML = mixChips(units, fac, base, v, from); }, first ? 0 : 350);
        out.innerHTML = `<table class="${first ? 'anim rows-in' : ''}"><thead><tr><th>அலகு</th><th class="num">எத்தனை</th>${hasModern ? '<th>இன்றைய அளவு (1 அலகு)</th>' : ''}</tr></thead><tbody>${
          units.map((x, i) => {
            const val = T.div(base, fac[i]);
            const num = T.toNumber(val);
            const trad = !Number.isInteger(num) && num < 1e9 ? ` <small>(${esc(T.fractionWords(T.toTraditionalFraction(val)))})</small>` : '';
            const shown = Number.isInteger(num) ? App.fmt(num) : (num < 1e-4 ? num.toExponential(3) : App.fmt(num, 6));
            return `<tr style="--d:${i * 70}ms${i === from ? ';font-weight:700' : ''}"><td>${esc(taName(x.nameTa))} ${x.unicodeSign ? `<span class="sym">${esc(x.unicodeSign)}</span>` : ''}</td>
              <td class="num">${shown}${trad}</td>${hasModern ? `<td class="muted">${esc(modern(x.nameTa) || '')}</td>` : ''}</tr>`;
          }).join('')}</tbody></table>`;
        first = false;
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
      html += `<div class="table-wrap"><table class="anim rows-in"><tbody>${sel.entries.map((e, i) => `<tr style="--d:${Math.min(i * 60, 1500)}ms"><td><b>${esc(taName(e.nameTa))}</b></td><td>${esc(e.commodity ? e.commodity + ' — ' + taName(e.amount) : taName(e.equals))}</td></tr>`).join('')}</tbody></table></div>`;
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

/* ---------------------------------------------------------------- everyday pictures, one per system */
    function special(id, units) {
      const nm = (u) => esc(taName(u.nameTa));
      const ix = (name) => units.findIndex((u) => taName(u.nameTa) === name);
      const prod = (a, b) => { let k = 1; for (let i = a + 1; i <= b; i++) k *= Number(units[i].perPrevious); return k; };
      const card = (h, sub, body) => `<div class="card"><h2>${h}</h2><p class="muted" style="margin-top:0">${sub}</p>${body}</div>`;
      const replay = '<button type="button" class="pa-replay" data-replay aria-label="மீண்டும் இயக்கு" title="மீண்டும் இயக்கு">↻</button>';
      if (id === 'weight_gold' || id === 'weight_commercial') {
        const links = units.slice(1).map((u, k) => [k, Number(u.perPrevious)]).filter(([, n]) => n >= 2 && n <= 20);
        if (!links.length) return '';
        return card('தராசில் பார்', 'ஒரு பக்கம் பெரிய அலகு ஒன்று; மறு பக்கம் சிறிய அலகுகள் ஒவ்வொன்றாக விழ, தராசு சமநிலைக்கு வருகிறது.',
          `<div class="chips" id="balPick">${links.map(([k, n]) => `<button type="button" class="chip" data-k="${k}">1 ${nm(units[k + 1])} = ${n} ${nm(units[k])}</button>`).join('')}</div><div id="bal"></div>`);
      }
      if (id === 'capacity') {
        const top = ix('நாழி');
        if (top < 3) return '';
        // graduations: each smaller measure down to செவிடு, as a fraction of one நாழி
        const marks = [];
        for (let i = top - 1; i >= 1 && marks.length < 4; i--) marks.push([units[i], prod(i, top)]);
        const H = 200, y0 = 20, lv = (f) => y0 + H - H * f;
        const lines = [];
        marks.forEach(([u, per], m) => {
          for (let j = 1; j < per && per <= 8; j++) {
            if (marks.some(([, p2], m2) => m2 < m && (j / per) * p2 === Math.round((j / per) * p2))) continue;
            lines.push(`<line class="vs-mk m${m}" x1="60" x2="${60 + 14 + (marks.length - m) * 6}" y1="${lv(j / per)}" y2="${lv(j / per)}" style="--d:${Math.round(300 + 2200 * j / per)}ms"/>`);
          }
        });
        const labels = marks.filter(([, per]) => per <= 8).map(([u, per], m) => `<text class="vs-lb" x="190" y="${lv(1 / per) + 4}" style="--d:${Math.round(300 + 2200 / per)}ms">1 ${nm(u)}</text><line class="vs-ld" x1="${60 + 14 + (marks.length - m) * 6 + 4}" x2="186" y1="${lv(1 / per)}" y2="${lv(1 / per)}" style="--d:${Math.round(300 + 2200 / per)}ms"/>`).join('');
        const eq = [`1 ${nm(units[top])}`, ...marks.map(([u, per]) => `${per} ${nm(u)}`)].join(' = ');
        return card('அளவைப் படியில் பார்', 'ஒரு நாழிப் படியை நிரப்பும்போது, சிறிய அளவுகளின் கோடுகளை நீர்மட்டம் ஒவ்வொன்றாகத் தாண்டுகிறது.',
          `<figure class="vs anim"><svg viewBox="0 0 330 250" role="img" aria-label="${eq}">
            <defs><clipPath id="vsClip"><path d="M60 20 L60 210 Q60 222 72 222 L168 222 Q180 222 180 210 L180 20 Z"/></clipPath></defs>
            <g clip-path="url(#vsClip)"><rect class="vs-water" x="60" y="20" width="120" height="202"/></g>
            <path class="vs-pot" d="M52 16 L60 20 L60 210 Q60 222 72 222 L168 222 Q180 222 180 210 L180 20 L188 16"/>
            ${lines.join('')}${labels}
            <text class="vs-lb top" x="190" y="${y0 + 4}" style="--d:2500ms">1 ${nm(units[top])} (நிறைந்தது)</text>
          </svg><figcaption>${replay} <b>${eq}</b></figcaption></figure>`);
      }
      if (id === 'length') {
        const a = ix('விரல்'), b = ix('சாண்'), c = ix('முழம்');
        if (a < 0 || b < 0 || c < 0) return '';
        const nv = prod(a, c), ns = prod(b, c), W = 300, x0 = 12, k = W / nv;
        const ticks = Array.from({ length: nv + 1 }, (_, i) => `<line class="rl-t${i % (nv / ns) === 0 ? ' big' : ''}" x1="${x0 + i * k}" x2="${x0 + i * k}" y1="40" y2="${i % (nv / ns) === 0 ? 66 : 54}" style="--d:${i * 50}ms"/>`).join('');
        const braces = Array.from({ length: ns }, (_, i) => { const xa = x0 + i * (W / ns) + 2, xb = x0 + (i + 1) * (W / ns) - 2, xm = (xa + xb) / 2; return `<g class="rl-br" style="--d:${nv * 50 + 200 + i * 350}ms"><path d="M${xa} 74 Q${xa} 82 ${xa + 8} 82 L${xm - 6} 82 Q${xm} 82 ${xm} 90 Q${xm} 82 ${xm + 6} 82 L${xb - 8} 82 Q${xb} 82 ${xb} 74"/><text x="${xm}" y="106">1 ${nm(units[b])} = ${nv / ns} ${nm(units[a])}</text></g>`; }).join('');
        return card('அளவுகோலில் பார்', `ஒரு ${nm(units[c])} நீளக் கோலில் ${nv} ${nm(units[a])} குறிகள்; ${ns} ${nm(units[b])} சேர்ந்தால் ஒரு ${nm(units[c])}.`,
          `<figure class="rl anim"><svg viewBox="0 0 324 116" role="img" aria-label="1 ${nm(units[c])} = ${ns} ${nm(units[b])} = ${nv} ${nm(units[a])}">
            <rect class="rl-bar" x="${x0}" y="22" width="${W}" height="18" rx="3"/><text class="rl-cap" x="${x0 + W / 2}" y="16">1 ${nm(units[c])}</text>${ticks}${braces}
          </svg><figcaption>${replay} <b>1 ${nm(units[c])} = ${ns} ${nm(units[b])} = ${nv} ${nm(units[a])}</b></figcaption></figure>`);
      }
      if (id === 'time') {
        const a = ix('நாழிகை'), b = ix('சாமம்'), c = ix('பொழுது'), d = ix('நாள்');
        if ([a, b, c, d].some((x) => x < 0)) return '';
        const nN = prod(a, d), nS = prod(b, d), nP = prod(c, d);
        if (nN !== Math.round(nN) || nN > 120) return '';
        const R = 92, cx = 120, cy = 120, P = (r, t) => [cx + r * Math.sin(t * 2 * Math.PI), cy - r * Math.cos(t * 2 * Math.PI)];
        const ticks = Array.from({ length: nN }, (_, i) => { const [x1, y1] = P(R, i / nN), [x2, y2] = P(R - (i % 5 === 0 ? 10 : 5), i / nN); return `<line class="dl-t" x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" style="--d:${i * 30}ms"/>`; }).join('');
        const TS = ['#007aff', '#5ac8fa'];
        const arc = (r0, r1, t0, t1) => { const [a1, b1] = P(r1, t0), [a2, b2] = P(r1, t1), [a3, b3] = P(r0, t1), [a4, b4] = P(r0, t0); const lg = t1 - t0 > .5 ? 1 : 0; return `M${a1.toFixed(1)} ${b1.toFixed(1)} A${r1} ${r1} 0 ${lg} 1 ${a2.toFixed(1)} ${b2.toFixed(1)} L${a3.toFixed(1)} ${b3.toFixed(1)} A${r0} ${r0} 0 ${lg} 0 ${a4.toFixed(1)} ${b4.toFixed(1)} Z`; };
        const sams = Array.from({ length: nS }, (_, i) => { const [tx, ty] = P(66, (i + .5) / nS); return `<g class="dl-s" style="--d:${nN * 30 + 150 + i * 160}ms"><path d="${arc(56, 78, i / nS, (i + 1) / nS)}" fill="${TS[i % 2]}"/><text x="${tx.toFixed(1)}" y="${(ty + 4).toFixed(1)}">${i + 1}</text></g>`; }).join('');
        const pozh = Array.from({ length: nP }, (_, i) => `<path class="dl-p" d="${arc(36, 52, i / nP, (i + 1) / nP)}" fill="${['#ff9500', '#af52de'][i % 2]}" style="--d:${nN * 30 + 150 + nS * 160 + 200 + i * 300}ms"/>`).join('');
        const t1 = nN * 30 + 150 + nS * 160 + 200 + nP * 300;
        return card('ஒரு நாள் — சுழல் கடிகாரமாக', `ஒரு ${nm(units[d])} முழுவதும் ஒரு சுற்று: வெளி வட்டத்தில் ${nN} ${nm(units[a])}, நடுவில் ${nS} ${nm(units[b])}, உள்ளே ${nP} ${nm(units[c])}.`,
          `<figure class="dl anim"><svg viewBox="0 0 240 240" role="img" aria-label="1 நாள் = ${nP} பொழுது = ${nS} சாமம் = ${nN} நாழிகை">
            <circle class="dl-face" cx="${cx}" cy="${cy}" r="${R + 6}"/>${ticks}${sams}${pozh}
            <text class="dl-c" x="${cx}" y="${cy + 5}" style="--d:${t1}ms">1 ${nm(units[d])}</text>
          </svg><figcaption>${replay} <span><b>1 ${nm(units[d])} = ${nP} ${nm(units[c])} = ${nS} ${nm(units[b])} = ${nN} ${nm(units[a])}</b><br><span class="dl-key"><i style="background:#007aff"></i>${nm(units[b])} <i style="background:#ff9500"></i><i style="background:#af52de"></i>${nm(units[c])} <i class="tk"></i>${nm(units[a])}</span></span></figcaption></figure>`);
      }
      if (id === 'land') {
        const a = ix('குழி'), b = ix('மா'), c = ix('வேலி');
        if (a < 0 || b < 0 || c < 0) return '';
        const nm2 = prod(b, c), nk = prod(a, b);
        if (nm2 > 40 || nk > 144) return '';
        const cols = nm2 % 5 === 0 ? 5 : 4, side = Math.round(Math.sqrt(nk));
        const plots = Array.from({ length: nm2 }, (_, i) => `<i class="${i === 0 ? 'one' : ''}" style="--d:${i * 70}ms"></i>`).join('');
        const kuzhi = Array.from({ length: nk }, (_, i) => `<i style="--d:${nm2 * 70 + 500 + i * 12}ms"></i>`).join('');
        return card('வயலில் பார்', `ஒரு ${nm(units[c])} நிலம் ${nm2} ${nm(units[b])} பாத்திகள்; அவற்றுள் ஒரு ${nm(units[b])} மீண்டும் ${nk} ${nm(units[a])}.`,
          `<figure class="fl anim"><div class="fl-row">
            <div><div class="fl-field" style="--c:${cols}">${plots}</div><small>1 ${nm(units[c])} = ${nm2} ${nm(units[b])}</small></div>
            <span class="fl-arrow" style="--d:${nm2 * 70 + 300}ms">→</span>
            <div><div class="fl-kz" style="--c:${side * side === nk ? side : 10}">${kuzhi}</div><small>1 ${nm(units[b])} = ${nk} ${nm(units[a])}</small></div>
          </div><figcaption>${replay} <b>1 ${nm(units[c])} = ${nm2} ${nm(units[b])} = ${nm2 * nk} ${nm(units[a])}</b></figcaption></figure>`);
      }
      return '';
    }
    /** Balance: one of the bigger unit on the left; the smaller ones drop on the right until the beam levels. */
    function balance(units, k) {
      const big = units[k + 1], small = units[k], n = Number(big.perPrevious);
      const step = Math.min(260, 2400 / n), tEnd = Math.round(n * step + 250);
      const per = n <= 10 ? 5 : 7, s = n <= 10 ? 16 : 12;
      const blocks = Array.from({ length: n }, (_, i) => { const r = Math.floor(i / per), c = i % per, w = Math.min(n - r * per, per); return `<rect class="bl-sm" x="${260 - (w * (s + 2)) / 2 + c * (s + 2)}" y="${146 - (r + 1) * (s + 2)}" width="${s}" height="${s}" rx="2" style="--d:${Math.round(i * step)}ms"/>`; }).join('');
      return `<figure class="bl anim" style="--t:${tEnd}ms"><svg viewBox="0 0 340 214" role="img" aria-label="1 ${esc(taName(big.nameTa))} = ${n} ${esc(taName(small.nameTa))}">
        <path class="bl-post" d="M170 46 V196 M130 198 H210"/><circle class="bl-pin" cx="170" cy="44" r="5"/>
        <g class="bl-beam"><path d="M80 46 H260"/></g>
        <g class="bl-left"><path class="bl-str" d="M80 46 L58 146 M80 46 L102 146"/><path class="bl-pan" d="M46 146 H114 Q110 160 80 160 Q50 160 46 146 Z"/>
          <rect class="bl-big" x="58" y="104" width="44" height="42" rx="4"/><text class="bl-tx" x="80" y="130">1</text><text class="bl-nm" x="80" y="178">${esc(taName(big.nameTa))}</text></g>
        <g class="bl-right"><path class="bl-str" d="M260 46 L238 146 M260 46 L282 146"/><path class="bl-pan" d="M226 146 H294 Q290 160 260 160 Q230 160 226 146 Z"/>
          ${blocks}<text class="bl-nm" x="260" y="178">${n} ${esc(taName(small.nameTa))}</text></g>
      </svg><figcaption><button type="button" class="pa-replay" data-replay aria-label="மீண்டும் இயக்கு" title="மீண்டும் இயக்கு">↻</button> <b>1 ${esc(taName(big.nameTa))} = ${n} ${esc(taName(small.nameTa))}</b></figcaption></figure>`;
    }
    /** Card: pick a link of the chain and watch the bigger unit fill up with the smaller ones. */
    function nestCard(units) {
      return `<div class="card"><h2>ஒன்றுக்குள் எத்தனை?</h2>
        <p class="muted">ஓர் இணைப்பைத் தொட்டால், பெரிய அலகு ஒன்று சிறிய அலகுகளால் நிரம்புவதைப் பார்க்கலாம்.</p>
        ${App.en('Tap a link to watch one bigger unit fill up with the smaller units it holds.')}
        <div class="chips" id="nestPick">${units.slice(1).map((u, k) => `<button type="button" class="chip" data-k="${k}">1 ${esc(taName(u.nameTa))} = ${esc(per(u.perPrevious))} ${esc(taName(units[k].nameTa))}</button>`).join('')}</div>
        <div id="nest"></div></div>`;
    }
    function nestFig(units, k) {
      const TINTS = ['#007aff', '#34c759', '#ff9500', '#5856d6', '#ff2d55', '#30b0c7', '#af52de', '#a2845e'];
      const big = units[k + 1], small = units[k], n = Number(big.perPrevious);
      const whole = Math.floor(n), part = n - whole;
      const size = n <= 12 ? 34 : n <= 40 ? 24 : n <= 120 ? 15 : 9;
      const step = Math.min(70, 1500 / n);
      const cells = Array.from({ length: whole }, (_, i) => `<i style="--d:${Math.round(i * step)}ms"></i>`).join('') +
        (part ? `<i class="part" style="--d:${Math.round(whole * step)}ms;--p:${(part * 100).toFixed(1)}%"></i>` : '');
      const end = Math.round((whole + 1) * step) + 300;
      return `<figure class="nf anim" style="--c:${size}px;--tb:${TINTS[(k + 1) % TINTS.length]};--ts:${TINTS[k % TINTS.length]}">
        <div class="nf-box"><span class="nf-tag">1 ${esc(taName(big.nameTa))}</span><div class="nf-cells" role="img" aria-label="${esc(per(n))} ${esc(taName(small.nameTa))}">${cells}</div></div>
        <figcaption style="--d:${end}ms"><span class="nf-key"></span> ஒவ்வொரு கட்டமும் 1 ${esc(taName(small.nameTa))} · <b>${esc(per(n))} ${esc(taName(small.nameTa))} = 1 ${esc(taName(big.nameTa))}</b></figcaption>
      </figure>`;
    }
    /** The entered amount split into whole units, largest first (e.g. 2 கலம் + 1 தூணி + 3 குறுணி). */
    function mixChips(units, fac, base, v, from) {
      let rem = base;
      const parts = [];
      for (let i = units.length - 1; i >= 0; i--) {
        const q = T.div(rem, fac[i]);
        const c = i ? q.n / q.d : null;
        if (i === 0) { if (rem.n !== 0n) parts.push({ i, txt: App.fmt(T.toNumber(q), 4) }); break; }
        if (c > 0n) { parts.push({ i, txt: Number(c).toLocaleString('en-IN') }); rem = T.sub(rem, T.mul(T.frac(c), fac[i])); }
      }
      if (parts.length < 2) return '';
      const st = 260;
      return `<p class="muted" style="margin:12px 0 0">முழு அலகுகளாகப் பிரித்தால்:</p>
        <div class="pr-chips anim fr-chips">${parts.map((p, j) => `${j ? `<span class="pr-plus" style="--d:${j * st - 130}ms">+</span>` : ''}<span class="pr-chip" style="--d:${j * st}ms"><b>${p.txt}</b><small>${esc(taName(units[p.i].nameTa))}</small></span>`).join('')}
        <span class="pr-plus" style="--d:${parts.length * st - 130}ms">=</span><span class="pr-chip total" style="--d:${parts.length * st}ms"><b>${esc(T.fracToString(v))}</b><small>${esc(taName(units[from].nameTa))}</small></span></div>`;
    }
    /** Growing bars for a small table of numbers, to one (linear) scale. */
    function barList(rows, unit, tint) {
      const max = Math.max(...rows.map((r) => r[1]));
      return `<ol class="mg-bars anim">${rows.map(([k, v, shown], i) => `<li><span class="mg-name">${esc(k)}</span>
        <span class="mg-track"><span class="mg-bar" style="--d:${i * 110}ms;--w:${Math.max(1.5, v / max * 100).toFixed(2)}%;--tint:${Array.isArray(tint) ? tint[i % tint.length] : tint}"></span></span>
        <span class="mg-val">${shown || App.fmt(v)} ${esc(unit)}</span></li>`).join('')}</ol>`;
    }
    function mixedNum(s) { // "11¼ (variant 6)" → 11.25
      const m = String(s).match(/^(\d+(?:\.\d+)?)\s*([¼½¾])?/);
      return m ? Number(m[1]) + ({ '¼': 0.25, '½': 0.5, '¾': 0.75 }[m[2]] || 0) : NaN;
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
        x += `<div class="card"><h3>பிற அளவுகள்</h3><div class="table-wrap"><table class="anim rows-in"><tbody>${s.otherUnits.map((o, i) => `<tr style="--d:${i * 70}ms"><td>${esc(taName(o.nameTa))} ${o.unicodeSign ? `<span class="sym">${esc(o.unicodeSign)}</span>` : ''}</td><td>= ${esc(taName(o.equals))}</td></tr>`).join('')}</tbody></table></div></div>`;
      }
      if (s.grainCountsPerNaazhi) {
        const g = Object.entries(s.grainCountsPerNaazhi).filter(([k, v]) => k !== 'pages' && typeof v === 'number');
        x += `<div class="card"><h3>ஒரு நாழியில் எத்தனை மணிகள்</h3>
          <p class="muted">சிறிய விதை என்றால் ஒரு நாழியில் அதிக மணிகள் — கோட்டின் நீளம் மணிகளின் எண்ணிக்கை.</p>
          ${barList(g.sort((a, b) => b[1] - a[1]), 'மணி', '#a2845e')}<p class="note">${esc(pages(s.grainCountsPerNaazhi.pages))}</p></div>`;
      }
      if (s.weightOfOneNaazhi && s.weightOfOneNaazhi.values) {
        const w = Object.entries(s.weightOfOneNaazhi.values).map(([k, v]) => [k, mixedNum(v), esc(taName(String(v)))]).filter((r) => r[1] > 0);
        x += `<div class="card"><h3>ஒரு நாழிப் பொருளின் எடை (பலம்)</h3>
          <p class="muted">ஒரே நாழியில் அளந்தாலும் பொருளுக்குப் பொருள் எடை வேறுபடும்.</p>
          ${barList(w, 'பலம்', '#5856d6')}<p class="note">${esc(pages(s.weightOfOneNaazhi.pages))}</p></div>`;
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
        const yv = Object.entries(s.yugas.values), ysum = yv.reduce((a, [, v]) => a + v, 0);
        const YT = ['#007aff', '#34c759', '#ff9500', '#ff2d55'];
        x += `<div class="card"><h3>யுகங்கள் (ஆண்டுகள்)</h3>
          <p class="muted">நான்கு யுகங்களும் 4 : 3 : 2 : 1 என்ற விகிதத்தில் உள்ளன; நான்கும் சேர்ந்தது ஒரு சதுர்யுகம்.</p>
          ${barList(yv, 'ஆண்டு', YT)}
          ${ysum === s.yugas.chaturyuga ? `<div class="yg-stack anim" role="img" aria-label="சதுர்யுகம் ${App.fmt(ysum)}">${yv.map(([k, v], i) => `<span style="--w:${(v / ysum * 100).toFixed(2)}%;--tint:${YT[i % 4]};--d:${600 + i * 450}ms" title="${esc(k)}"></span>`).join('')}</div>
          <p class="yg-cap">ஒரு சதுர்யுகம் = <b>${App.fmt(ysum)}</b> ஆண்டுகள்</p>` : ''}
          <div class="table-wrap"><table><tbody>${Object.entries(s.yugas.values).map(([k, v]) => `<tr><td>${esc(k)}</td><td class="num">${App.fmt(v)}</td></tr>`).join('')}
          ${s.yugas.chaturyuga ? `<tr><td><b>சதுர்யுகம்</b></td><td class="num"><b>${App.fmt(s.yugas.chaturyuga)}</b></td></tr>` : ''}</tbody></table></div><p class="note">${esc(pages(s.yugas.pages))}</p></div>`;
      }
      return x;
    }
  },
});

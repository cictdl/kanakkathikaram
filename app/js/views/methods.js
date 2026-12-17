(function () {
  const sectionNames = { 'நிலம்': 'நிலம்', 'பொது': 'பொது', 'பொன்': 'பொன்', 'நெல்': 'நெல்', 'அரிசி': 'அரிசி', 'கால்': 'கால்', 'நீர்': 'நீர்', 'கல்': 'கல்' };

  function allMethods() {
    const d = App.data;
    const land = ((d.land && d.land.methods) || []).map((m) => ({ ...m, section: 'நிலம்' }));
    return [...(d.methods || []), ...land];
  }

  /**
   * Labelled diagram for a land method. Each figure has numbered label positions; FIGURES maps a method id
   * to [figure, input keys in position order]. North is up: வடகை top, தென்கை bottom, கீழ்கை (east) right, மேல்கை (west) left.
   */
  const FIGURES = {
    rectangle_naarchathuram: ['rectangle', ['b', 'a']],
    square_perunkuzhi: ['square', ['s']],
    quadrilateral_average_sides: ['quadrilateral', ['c', 'b', 'a', 'd']],
    small_rod_chirukuzhi: ['quadrilateral', ['c', 'b', 'a', 'd']],
    trapezium_one_end_narrow: ['trapezium', ['a', 'c', 'b', 'd']],
    rhombus_diagonals: ['rhombus', ['d1', 'd2']],
    triangle_muchathiram: ['triangle', ['c', 'b', 'a']],
    arrow_field_ambu: ['arrow', ['head', 'len']],
    circle_area_vattam: ['circle', ['C', 'd']],
    circle_circumference_from_diameter: ['circle', ['C', 'd']],
    circle_diameter_from_circumference: ['circle', ['C', 'd']],
    polygon_quarter_perimeter: ['polygon', ['P']],
    bow_field_segment: ['segment', ['c', 'h']],
    drum_field_thudi_maththalam: ['drum', ['L', 'w1', 'w2', 'w3']],
    // curved_band_irai has no figure on purpose: the book gives only two curve lengths and the exact shape
    // meant by "இறை" is uncertain, so any drawing would assert more than the text does.
  };

  /** Shorter of "label" and its parenthetical, e.g. "உச்சிக்குச் செல்லும் ஒரு கை (தென்கை)" → "தென்கை". */
  function shortLabel(label) {
    const m = /^(.*?)\s*\(([^)]*)\)\s*$/.exec(label || '');
    if (!m) return label || '';
    return m[2].length < m[1].length ? m[2] : m[1];
  }

  function figure(m) {
    const spec = FIGURES[m.id];
    if (!spec) return '';
    const [kind, keys] = spec;
    const byKey = Object.fromEntries((m.inputs || []).map((i) => [i.key, App.esc(shortLabel(i.labelTa))]));
    const s = 'class="ol" pathLength="1" fill="none" stroke="currentColor" stroke-width="2.5"';
    const dash = 'class="dl" stroke="currentColor" stroke-width="1.5" stroke-dasharray="5 4"';
    const t = (x, y, pos, a = 'middle') => (byKey[keys[pos]] ? `<text class="lb" style="--d:${1100 + pos * 160}ms" x="${x}" y="${y}" text-anchor="${a}" font-size="13" fill="currentColor">${byKey[keys[pos]]}</text>` : '');
    const wrap = (body, h = 175) => `<svg viewBox="-20 0 360 ${h}" width="340" height="${h}" role="img" aria-label="நில வடிவம்" style="color:var(--accent)">${body}</svg>`;
    switch (kind) {
      case 'square':
        return wrap(`<rect x="100" y="30" width="120" height="120" ${s}/>${t(160, 22, 0)}`);
      case 'rectangle':
        return wrap(`<rect x="60" y="35" width="200" height="110" ${s}/>${t(160, 27, 0)}${t(268, 95, 1, 'start')}`);
      case 'quadrilateral':
        return wrap(`<polygon points="70,40 250,28 280,140 40,150" ${s}/>${t(160, 24, 0)}${t(272, 85, 1, 'start')}${t(160, 168, 2)}${t(50, 95, 3, 'end')}`);
      case 'trapezium':
        return wrap(`<polygon points="115,35 205,35 270,145 50,145" ${s}/>${t(160, 165, 0)}${t(160, 27, 1)}${t(245, 85, 2, 'start')}${t(75, 85, 3, 'end')}`);
      case 'rhombus':
        return wrap(`<polygon points="160,25 280,90 160,155 40,90" ${s}/><line x1="40" y1="90" x2="280" y2="90" ${dash}/><line x1="160" y1="25" x2="160" y2="155" ${dash}/>${t(225, 84, 0)}${t(166, 130, 1, 'start')}`);
      case 'triangle':
        return wrap(`<polygon points="160,20 270,150 50,150" ${s}/>${t(160, 168, 0)}${t(222, 80, 1, 'start')}${t(98, 80, 2, 'end')}`);
      case 'arrow':
        return wrap(`<polygon points="60,30 60,150 280,90" ${s}/><line x1="60" y1="90" x2="280" y2="90" ${dash}/>${t(52, 95, 0, 'end')}${t(170, 84, 1)}`);
      case 'circle':
        return wrap(`<circle cx="160" cy="92" r="62" ${s}/><line x1="98" y1="92" x2="222" y2="92" ${dash}/>${t(160, 20, 0)}${t(160, 86, 1)}`);
      case 'polygon':
        return wrap(`<polygon points="160,25 222,58 222,124 160,157 98,124 98,58" ${s}/>${t(160, 172, 0)}`, 180);
      case 'segment':
        return wrap(`<path d="M50 140 Q160 20 270 140 Z" ${s}/><line x1="160" y1="140" x2="160" y2="80" ${dash}/>${t(160, 160, 0)}${t(166, 115, 1, 'start')}`);
      case 'drum':
        return wrap(`<path d="M50 40 Q160 75 270 40 L270 140 Q160 105 50 140 Z" ${s}/><line x1="160" y1="58" x2="160" y2="122" ${dash}/>${t(160, 162, 0)}${t(42, 95, 1, 'end')}${t(166, 95, 2, 'start')}${t(278, 95, 3, 'start')}`);
      case 'band':
        return wrap(`<path d="M40 25 Q160 125 280 25 L280 60 Q160 160 40 60 Z" ${s}/>${t(160, 66, 0)}${t(160, 130, 1)}${t(34, 47, 2, 'end')}${t(286, 47, 3, 'start')}`, 150);
      default:
        return '';
    }
  }

  /** Compile a data-file formula (trusted, reviewed content shipped with the app). */
  function compile(m) {
    const keys = (m.inputs || []).map((i) => i.key);
    // eslint-disable-next-line no-new-func
    return new Function(...keys, `"use strict"; return (${m.formula});`);
  }

  App.view('methods', {
    title: 'கணக்கு முறைகள்',
    render(main, params) {
      const { esc, en } = App;
      const list = allMethods();
      const sections = [...new Set(list.map((m) => m.section || 'பொது'))];
      const active = params[0] && sections.includes(params[0]) ? params[0] : null;
      const shown = active ? list.filter((m) => (m.section || 'பொது') === active) : list;
      main.innerHTML = `
        <div class="page-head">
          <h1>கணக்கு முறைகள்</h1>
          <p>நிலம் அளத்தல், பொன்னின் மாற்று, நெல் குவியல், கல்லின் எடை போன்றவற்றுக்கு நூல் தரும் விதிகள் — ஒவ்வொன்றையும் உங்கள் எண்களைக் கொண்டு கணக்கிட்டுப் பார்க்கலாம்.</p>
          ${en('Rules from the text for measuring land, gold purity, grain heaps, stone and more — each as a calculator.')}
        </div>
        ${list.length ? `
        <div class="chips filter">
          <a class="chip ${active ? '' : 'on'}" href="#/methods">எல்லாம் (${list.length})</a>
          ${sections.map((s) => `<a class="chip ${s === active ? 'on' : ''}" href="#/methods/${encodeURIComponent(s)}">${esc(sectionNames[s] || s)} (${list.filter((m) => (m.section || 'பொது') === s).length})</a>`).join('')}
        </div>
        <div class="field"><input type="search" id="listSearch" placeholder="தேடுக … (எ.கா. பொன், வட்டம், நெல்)" aria-label="கணக்கு முறைகளில் தேடுக" autocomplete="off"></div>
        <div class="list anim list-in">${shown.map((m, i) => `
          <a class="list-item" style="--d:${Math.min(i * 35, 900)}ms" href="#/method/${encodeURIComponent(m.id)}">
            <span><span class="t">${esc(m.titleTa)}</span><br><span class="s">${esc(m.section || '')}${m.source && m.source.printedPage ? ' · பக். ' + esc(m.source.printedPage) : ''}</span><span class="en">${esc(m.titleEn || '')}</span></span>
            <span aria-hidden="true">›</span>
          </a>`).join('')}</div><p class="muted" id="noMatch" hidden>பொருந்தும் கணக்கு முறை இல்லை.</p>` : '<p class="muted">கணக்கு முறைகள் இன்னும் சேர்க்கப்படவில்லை.</p>'}`;
      App.listSearch(main, shown.map((m) => [m.titleTa, m.titleEn, m.section, m.meaningTa].join(' ')));
    },
  });

  App.view('method', {
    title: 'கணக்கு முறை',
    render(main, params) {
      const { esc, en, $, $$ } = App;
      const m = allMethods().find((x) => x.id === params[0]);
      if (!m) { main.innerHTML = '<p>இந்தக் கணக்கு முறை கிடைக்கவில்லை. <a href="#/methods">பட்டியலுக்குத் திரும்பு</a></p>'; return; }
      let fn = null, modernFn = null;
      try { fn = compile(m); } catch (e) { console.error(e); }
      try { if (m.modernFormula) modernFn = compile({ ...m, formula: m.modernFormula }); } catch (e) { console.error(e); }
      const inputs = m.inputs || [];
      const outputs = m.outputs && m.outputs.length ? m.outputs : [{ key: 'result', labelTa: 'விடை' }];
      // an output may carry its own formula (e.g. the deduction next to the net area)
      const outputFns = {};
      for (const o of outputs) {
        if (o.formula) try { outputFns[o.key] = compile({ ...m, formula: o.formula }); } catch (e) { console.error(e); }
      }
      const ex = m.workedExample && m.workedExample.inputs ? m.workedExample.inputs : {};

      main.innerHTML = `
        <a class="back" href="#/methods">‹ கணக்கு முறைகள்</a>
        <div class="page-head">
          <h1>${esc(m.titleTa)}</h1>
          ${en(m.titleEn, 'p')}
          ${m.source && m.source.printedPage ? `<span class="badge">${esc(m.section || '')} · நூல் பக். ${esc(m.source.printedPage)}</span>` : ''}
          ${m.review ? '<span class="badge ok" title="இரண்டாம் சரிபார்ப்பாளர் சூத்திரத்தை நூலின் எடுத்துக்காட்டுகளில் மீண்டும் கணக்கிட்டு, பக்கப் படத்துடன் ஒப்பிட்டார்">இருமுறை சரிபார்த்தது ✓</span>' : ''}
        </div>

        ${m.verse ? `<div class="card"><h3>செய்யுள்</h3><div class="verse">${esc(m.verse)}</div>
          ${m.verseConfidence && m.verseConfidence !== 'high' ? '<p class="verse-meta">சுவடி / அச்சுப் படியிலிருந்து எடுத்தது; சில சொற்கள் உறுதியற்றவை.</p>' : ''}
          ${m.meaningTa ? `<p>${esc(m.meaningTa)}</p>` : ''}${en(m.meaningEn)}</div>`
          : (m.meaningTa ? `<div class="card"><p>${esc(m.meaningTa)}</p>${en(m.meaningEn)}</div>` : '')}

        <div class="card">
          <h2>கணக்கிடுக</h2>
          ${figure(m) ? `<div class="svg-wrap mfig anim">${figure(m)}<button type="button" class="pa-replay mfig-replay" data-replay aria-label="மீண்டும் இயக்கு" title="மீண்டும் இயக்கு">↻</button></div>` : ''}
          <div class="row">${inputs.map((i) => `
            <div class="field"><label for="in-${esc(i.key)}">${esc(i.labelTa)}${i.unitTa ? ` (${esc(i.unitTa)})` : ''}</label>
            <input id="in-${esc(i.key)}" data-key="${esc(i.key)}" inputmode="decimal" autocomplete="off" value="${esc(ex[i.key] ?? i.default ?? '')}"></div>`).join('')}
          </div>
          <div class="out" id="mOut"></div>
        </div>
        <div class="card" id="mArtCard" hidden><h3>படமாக</h3><p class="muted" style="margin-top:0">மேலே எண்களை மாற்றினால் படமும் மாறும்.</p><div id="mArt"></div></div>

        ${(m.stepsTa && m.stepsTa.length) ? `<div class="card anim steps-card"><h3 class="steps-head">செய்முறை (எடுத்துக்காட்டு)<button type="button" class="pa-replay" data-replay aria-label="மீண்டும் இயக்கு" title="மீண்டும் இயக்கு">↻</button></h3><ol class="steps">${m.stepsTa.map((s, i) => `<li style="--d:${i * 320}ms">${esc(s)}</li>`).join('')}</ol></div>` : ''}
        ${m.modernNoteTa ? `<div class="card"><h3>இன்றைய கணிதப் பார்வை</h3><p>${esc(m.modernNoteTa)}</p></div>` : ''}`;

      const out = $('#mOut');
      const artCard = $('#mArtCard'), art = $('#mArt');
      let drawn = false, artTimer = 0, firstOut = true, prevVals = {};
      /** Picture of the rule for the current numbers: animated the first time, redrawn quietly while typing. */
      function draw(vals, obj) {
        clearTimeout(artTimer);
        artTimer = setTimeout(() => {
          const html = window.MethodArt ? MethodArt.render(m, vals, obj, !drawn) : '';
          artCard.hidden = !html;
          if (html) { art.innerHTML = html; drawn = true; }
        }, drawn ? 250 : 0);
      }
      function update() {
        const vals = {};
        for (const el of $$('input[data-key]', main)) {
          const v = el.value.trim();
          let n;
          try { n = v === '' ? NaN : window.Tamil.toNumber(window.Tamil.parseFraction(v)); } catch { n = NaN; }
          if (!isFinite(n)) { out.innerHTML = `<p class="error">"${esc(el.previousElementSibling.textContent)}" — எண்ணை உள்ளிடுக.</p>`; artCard.hidden = true; return; }
          vals[el.dataset.key] = n;
        }
        if (!fn) { out.innerHTML = '<p class="error">இந்த முறைக்கான சூத்திரம் இல்லை.</p>'; return; }
        let r;
        try { r = fn(...inputs.map((i) => vals[i.key])); } catch (e) { out.innerHTML = `<p class="error">${esc(e.message)}</p>`; return; }
        const obj = (r && typeof r === 'object') ? r : { [outputs[0].key]: r };
        const args = inputs.map((i) => vals[i.key]);
        for (const [k, f] of Object.entries(outputFns)) { try { obj[k] = f(...args); } catch { /* leave empty */ } }
        // e.g. every "time" left at 0: the rule has no answer for these inputs
        if (outputs.some((o) => typeof obj[o.key] === 'number' && !isFinite(obj[o.key]))) {
          out.innerHTML = '<p class="error">இந்த உள்ளீடுகளுக்கு விடை இல்லை — சுழியம் அல்லாத மதிப்புகளை உள்ளிடுக.</p>';
          return;
        }
        let html = outputs.map((o, k) => `<div class="out-item${!firstOut && prevVals[o.key] !== String(obj[o.key]) ? ' bump' : ''}" style="--d:${k * 160}ms"><span class="label">${esc(o.labelTa)}${o.unitTa ? ` (${esc(o.unitTa)})` : ''}</span><span class="value">${App.withTraditional(obj[o.key])}</span></div>`).join('');
        if (modernFn) {
          try {
            const mr = modernFn(...args);
            const tr = obj[outputs[0].key];
            const diff = mr ? ((tr - mr) / mr) * 100 : 0;
            if (isFinite(mr) && isFinite(diff)) html += `<div class="out-item" style="--d:${outputs.length * 160}ms"><span class="label">இன்றைய துல்லியச் சூத்திரப்படி</span><span class="value">${App.fmt(mr)} <small>(வேறுபாடு ${App.fmt(diff, 2)}%)</small></span>${compare(tr, mr)}</div>`;
          } catch { /* ignore */ }
        }
        out.classList.toggle('anim', firstOut);
        out.classList.toggle('out-in', firstOut);
        out.innerHTML = html;
        firstOut = false;
        prevVals = Object.fromEntries(outputs.map((o) => [o.key, String(obj[o.key])]));
        draw(vals, obj);
      }
      /** Two bars: the book's rule against today's exact formula, to one scale. */
      function compare(tr, mr) {
        if (!(tr > 0 && mr > 0)) return '';
        const max = Math.max(tr, mr);
        const row = (lbl, v, tint, d) => `<li><span>${lbl}</span><span class="mg-track"><span class="mg-bar" style="--w:${(v / max * 100).toFixed(2)}%;--tint:${tint};--d:${d}ms"></span></span><b>${App.fmt(v, 3)}</b></li>`;
        return `<ol class="mc-bars">${row('நூல் விதி', tr, '#ff9500', 300)}${row('இன்றைய சூத்திரம்', mr, '#007aff', 500)}</ol>`;
      }
      $$('input[data-key]', main).forEach((el) => el.addEventListener('input', update));
      update();
    },
  });
})();

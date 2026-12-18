App.view('practice', {
  title: 'பயிற்சி',
  render(main) {
    const T = window.Tamil, { esc, en, $, $$, store } = App;
    const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
    const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
    const shuffle = (arr) => arr.map((x) => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
    const F = T.UPPER_FRACTIONS, PA = window.PracticeArt;
    // what an option stands for, for the comparison after a wrong pick: { v: number, t: how to write it }
    const fracMean = (x, t) => ({ v: T.toNumber(x), t });
    const named = (name) => { const f = F.find((x) => x.name === name); return fracMean(f.value, `${name} = ${f.value.n}/${f.value.d}`); };
    const whole = (n) => ({ v: n, t: `${n.toLocaleString('en-IN')} = ${T.toTraditional(n)}` });

    /** Build 4 unique options around a correct one using a distractor generator. */
    function options(correct, make) {
      const set = new Set([correct]);
      let guard = 0;
      while (set.size < 4 && guard++ < 200) { const d = make(); if (d !== '' && d != null) set.add(d); }
      return shuffle([...set]);
    }
    const nearby = (n) => () => {
      const k = pick([1, 2, 10, 100, 9, 90]) * pick([-1, 1]);
      return n + k > 0 ? n + k : n + Math.abs(k) + 1;
    };

    /* ---------- pictures shown after answering (explain, never give away) ---------- */
    /** place-value parts of n, largest first, skipping zeros: 2560 → [2000, 500, 60] */
    const placeParts = (n, places = [1000, 100, 10, 1]) => {
      const out = []; let r = n;
      for (const p of places) { const d = Math.floor(r / p) * p; if (d) out.push(d); r -= d; }
      return out;
    };
    /** chips joined by "+", each with a top line and a value; staggered by --d */
    const chips = (items, total, totalTop) => `<div class="pr-chips anim">${items.map((it, i) => `${i ? `<span class="pr-plus" style="--d:${i * 260 - 130}ms">+</span>` : ''}<span class="pr-chip" style="--d:${i * 260}ms"><b class="${it.glyph ? 'glyph' : ''}">${esc(it.top)}</b><small>${esc(it.sub)}</small></span>`).join('')}
      <span class="pr-plus" style="--d:${items.length * 260 - 130}ms">=</span><span class="pr-chip total" style="--d:${items.length * 260}ms"><b class="${totalTop.glyph ? 'glyph' : ''}">${esc(totalTop.top)}</b><small>${esc(total)}</small></span></div>`;
    const numeralPic = (n) => chips(placeParts(n).map((p) => ({ top: T.toTraditional(p), sub: p.toLocaleString('en-IN'), glyph: true })), n.toLocaleString('en-IN'), { top: T.toTraditional(n), glyph: true })
      + '<p class="pr-cap">ஒவ்வொரு குறியும் தனக்கு முன் உள்ள இலக்கத்தைப் பெருக்குகிறது: ௨௲ = 2 × 1000.</p>';
    const wordsPic = (n) => chips(placeParts(n, [1000, 100, 1]).map((p) => ({ top: T.toWords(p), sub: p.toLocaleString('en-IN') })), n.toLocaleString('en-IN'), { top: T.toWords(n) });
    const COLS = 20, ROWS = 16, TINT = ['#007aff', '#ff9500', '#34c759'];
    /** one or more 320-cell boards; segs = [{cells, color}] filled in order from the top-left */
    function boards(segs) {
      const cell = 11, W = COLS * cell, H = ROWS * cell, total = segs.reduce((a, x) => a + x.cells, 0);
      const nb = Math.max(1, Math.ceil(total / 320));
      let html = '', k = 0;
      const runs = []; let pos = 0;
      for (const sg of segs) { runs.push([pos, pos + sg.cells, sg.color]); pos += sg.cells; }
      for (let b = 0; b < nb; b++) {
        let rects = '';
        for (const [a0, b0, color] of runs) {
          let a = Math.max(a0, b * 320), e = Math.min(b0, (b + 1) * 320);
          while (a < e) {
            const local = a - b * 320, row = Math.floor(local / COLS), col = local % COLS, run = Math.min(e - a, COLS - col);
            rects += `<rect style="--d:${Math.min(k++ * 45, 1800)}ms" x="${col * cell}" y="${row * cell}" width="${run * cell}" height="${cell}" fill="${color}"/>`;
            a += run;
          }
        }
        const lines = [];
        for (let c = 1; c < COLS; c++) lines.push(`M${c * cell} 0V${H}`);
        for (let r = 1; r < ROWS; r++) lines.push(`M0 ${r * cell}H${W}`);
        html += `<svg class="fgrid anim" viewBox="-1 -1 ${W + 2} ${H + 2}" width="${W + 2}" height="${H + 2}" role="img" aria-label="320 கட்டங்கள்"><rect x="0" y="0" width="${W}" height="${H}" rx="3" class="fg-bg"/>${rects}<path d="${lines.join('')}" class="fg-line"/><rect x="0" y="0" width="${W}" height="${H}" rx="3" class="fg-frame"/></svg>`;
      }
      return `<div class="pr-boards">${html}</div>`;
    }
    const cellsOf = (v) => Number(T.mul(v, T.frac(320)).n / T.mul(v, T.frac(320)).d);
    const fracPic = (f) => boards([{ cells: cellsOf(f.value), color: TINT[0] }])
      + `<p class="pr-cap">${esc(f.name)} = ${cellsOf(f.value)} / 320 கட்டம் = ${f.value.n}/${f.value.d}</p>`;
    const addPic = (a, b) => boards([{ cells: cellsOf(a.value), color: TINT[0] }, { cells: cellsOf(b.value), color: TINT[1] }])
      + `<p class="pr-cap"><i class="pr-dot" style="background:${TINT[0]}"></i>${esc(a.name)} (${cellsOf(a.value)}) + <i class="pr-dot" style="background:${TINT[1]}"></i>${esc(b.name)} (${cellsOf(b.value)}) = ${cellsOf(a.value) + cellsOf(b.value)} கட்டம்; 320 கட்டம் = 1 முழு.</p>`;
    const unitPic = (s, i, j) => {
      if (!window.PuzzleArt) return '';
      const { flow, St } = PuzzleArt.kit;
      const steps = [];
      for (let x = i; x > j; x--) { const per = Number(s.units[x].perPrevious); steps.push(St('× ' + App.per(per), App.taName(s.units[x - 1].nameTa), (v) => v * per)); }
      const g = flow(App.taName(s.nameTa), 1, steps, { startCap: App.taName(s.units[i].nameTa), endCap: App.taName(s.units[j].nameTa) });
      g.title = 'படிப்படியாக இறங்குதல்';
      return PuzzleArt.renderList([g]);
    };

    const kinds = {
      readNumeral() {
        const n = rnd(11, 9999);
        return { q: PA.glyphs(T.toTraditional(n)), mean: (o) => whole(Number(o)), prompt: 'இந்தப் பழைய முறை எண் எது?', answer: String(n), opts: options(String(n), () => String(nearby(n)())), pic: () => numeralPic(n) };
      },
      writeNumeral() {
        const n = rnd(11, 9999);
        const c = T.toTraditional(n);
        return { q: n.toLocaleString('en-IN'), qpic: PA.places(n), mean: (o) => whole(Number(T.parseTraditional(o))), prompt: 'பழைய முறையில் எப்படி எழுதுவது?', answer: c, opts: options(c, () => T.toTraditional(nearby(n)())), glyph: true, pic: () => numeralPic(n) };
      },
      words() {
        const n = pick([rnd(11, 99), rnd(100, 999), rnd(1000, 99999)]);
        return { q: PA.words(T.toWords(n)), mean: (o) => ({ v: Number(o), t: `${Number(o).toLocaleString('en-IN')} = ${T.toWords(Number(o))}` }), prompt: 'இந்தச் சொல் குறிக்கும் எண் எது?', answer: String(n), opts: options(String(n), () => String(nearby(n)())), pic: () => wordsPic(n) };
      },
      nameToValue() {
        const f = pick(F);
        const a = `${f.value.n}/${f.value.d}`;
        return { q: esc(f.name), qpic: PA.ask(f.name), mean: (o) => named(F.find((x) => `${x.value.n}/${x.value.d}` === o).name), prompt: 'இந்தப் பின்னத்தின் மதிப்பு என்ன?', answer: a, opts: options(a, () => { const g = pick(F); return `${g.value.n}/${g.value.d}`; }), pic: () => fracPic(f) };
      },
      valueToName() {
        const f = pick(F);
        return { q: `${f.value.n}/${f.value.d}`, qpic: PA.part(Number(f.value.n), Number(f.value.d)), mean: named, prompt: 'இதன் தமிழ்ப் பெயர் என்ன?', answer: f.name, opts: options(f.name, () => pick(F).name), pic: () => fracPic(f) };
      },
      addFractions() {
        const a = pick(F), b = pick(F.filter((x) => x !== a));
        const seen = new Map();
        const sumWords = (x) => { const w = T.fractionWords(T.toTraditionalFraction(x), { approx: false }); seen.set(w, fracMean(x, `${w} = ${T.fracToString(x)}`)); return w; };
        const ans = sumWords(T.add(a.value, b.value));
        return { q: `${esc(a.name)} + ${esc(b.name)}`, qpic: PA.join({ name: a.name, v: T.toNumber(a.value) }, { name: b.name, v: T.toNumber(b.value) }), mean: (o) => seen.get(o), prompt: 'கூட்டினால் வருவது?', answer: ans, opts: options(ans, () => sumWords(T.add(pick(F).value, pick(F).value))), pic: () => addPic(a, b) };
      },
      // picture questions: the picture is the question
      seeFraction() {
        const f = pick(F), c = cellsOf(f.value);
        return { q: '', qpic: `<div class="pq pq-grid">${PA.grid(c)}<small>ஒரு வரிசை = 20 கட்டம்; மொத்தம் 320</small></div>`, prompt: 'நிறைந்த பகுதி எந்தப் பின்னம்?', answer: f.name, opts: options(f.name, () => pick(F).name), mean: named,
          pic: () => `${PA.part(Number(f.value.n), Number(f.value.d))}<p class="pr-cap">${c} கட்டம் ÷ 320 = ${f.value.n}/${f.value.d} = ${esc(f.name)}</p>` };
      },
      seeBlocks() {
        const n = pick([rnd(11, 99), rnd(101, 999), rnd(1001, 2999)]), c = T.toTraditional(n);
        return { q: '', qpic: PA.blocks(n), prompt: 'இந்தக் கட்டைகளின் எண்ணைப் பழைய முறையில் எழுதினால்?', answer: c, opts: options(c, () => T.toTraditional(nearby(n)())), glyph: true, mean: (o) => whole(Number(T.parseTraditional(o))), pic: () => numeralPic(n) };
      },
    };
    const systems = ((App.data.units && App.data.units.measures) || []).filter((s) => s.units && s.units.length > 2 && s.units.every((u, i) => i === 0 || Number.isFinite(Number(u.perPrevious))));
    if (systems.length) {
      kinds.units = () => {
        const s = pick(systems);
        const i = rnd(1, s.units.length - 1), j = rnd(Math.max(0, i - 2), i - 1);
        let k = 1;
        for (let x = j + 1; x <= i; x++) k *= Number(s.units[x].perPrevious);
        const name = (x) => esc(App.taName(x.nameTa));
        const seen = new Map(), per = (x) => { const s1 = App.per(x); seen.set(s1, { v: x, t: `${s1} ${App.taName(s.units[j].nameTa)}` }); return s1; };
        const ans = per(k);
        const wrong = () => per(Math.max(2, Math.round(k) + pick([-1, 1]) * pick([1, 2, 4, k > 10 ? Math.round(k / 2) : 3])));
        return { q: `1 ${name(s.units[i])} = ? ${name(s.units[j])}`, qpic: PA.nest(App.taName(s.units[i].nameTa), App.taName(s.units[j].nameTa)), mean: (o) => seen.get(o), prompt: esc(App.taName(s.nameTa)), answer: ans, opts: options(ans, wrong), pic: () => unitPic(s, i, j) };
      };
    }
    const labels = { readNumeral: 'எண் படித்தல்', writeNumeral: 'எண் எழுதுதல்', words: 'எண் சொற்கள்', nameToValue: 'பின்னப் பெயர் → மதிப்பு', valueToName: 'மதிப்பு → பெயர்', addFractions: 'பின்னக் கூட்டல்', units: 'அளவை மாற்றம்', seeFraction: 'படம் → பின்னம்', seeBlocks: 'கட்டைகள் → எண்' };

    let enabled = store.get('practiceKinds', Object.keys(kinds)).filter((k) => kinds[k]);
    // quiz types added since the choice was saved start switched on
    const known = store.get('practiceKnown', ['readNumeral', 'writeNumeral', 'words', 'nameToValue', 'valueToName', 'addFractions', 'units']);
    enabled = enabled.concat(Object.keys(kinds).filter((k) => !known.includes(k) && !enabled.includes(k)));
    store.set('practiceKnown', Object.keys(kinds));
    if (!enabled.length) enabled = Object.keys(kinds);
    const stats = { right: 0, total: 0, streak: 0, best: store.get('bestStreak', 0), recent: [] };

    main.innerHTML = `
      <div class="page-head">
        <h1>பயிற்சி</h1>
        <p>தமிழ் எண்கள், பின்னங்கள், அளவைகள் — விரைவு வினாக்கள்.</p>
        ${en('Quick quizzes on numerals, fractions and units.')}
      </div>
      <div class="chips filter" id="kinds">${Object.keys(kinds).map((k) => `<button class="chip ${enabled.includes(k) ? 'on' : ''}" type="button" data-k="${k}">${labels[k]}</button>`).join('')}</div>
      <div class="card pr-card">
        <div class="score" id="score"></div>
        <div id="qBox"></div>
      </div>`;

    let shown = { pct: 0, right: 0, total: 0, streak: 0, best: stats.best };
    /** Score line: the ring sweeps from the old share to the new one; numbers that changed bump. */
    function renderScore() {
      const pct = stats.total ? stats.right / stats.total : 0, C = 2 * Math.PI * 22;
      const bump = (k) => (shown[k] !== stats[k] ? ' class="pr-bump"' : '');
      $('#score').innerHTML = `<svg class="pr-ring" viewBox="0 0 56 56" role="img" aria-label="சரி ${Math.round(pct * 100)}%"><circle cx="28" cy="28" r="22" class="bg"/><circle cx="28" cy="28" r="22" class="fg" style="stroke-dasharray:${C.toFixed(1)};stroke-dashoffset:${(C * (1 - shown.pct)).toFixed(1)}"/><text x="28" y="32" text-anchor="middle">${stats.total ? Math.round(pct * 100) + '%' : '–'}</text></svg>
        <span>சரி: <b${bump('right')}>${stats.right}</b> / ${stats.total}</span><span>தொடர்: <b${bump('streak')}>${stats.streak}</b>${stats.streak >= 3 ? ' <span class="pr-flame" aria-hidden="true">' + (window.Icons ? Icons.svg('🔥') : '') + '</span>' : ''}</span><span>சிறந்த தொடர்: <b${bump('best')}>${stats.best}</b></span>
        <span class="pr-recent" aria-label="கடைசி விடைகள்">${stats.recent.map((ok, i) => `<i class="${ok ? 'ok' : 'no'}${i === stats.recent.length - 1 ? ' new' : ''}"></i>`).join('')}</span>`;
      const fg = $('#score .fg');
      requestAnimationFrame(() => requestAnimationFrame(() => { fg.style.strokeDashoffset = (C * (1 - pct)).toFixed(1); }));
      shown = { pct, right: stats.right, total: stats.total, streak: stats.streak, best: stats.best };
    }
    function ask() {
      const k = pick(enabled);
      const q = kinds[k]();
      const box = $('#qBox');
      box.classList.remove('pr-enter'); void box.offsetWidth; box.classList.add('pr-enter');
      box.innerHTML = `<p class="muted" style="margin:0">${labels[k]} · ${q.prompt}</p>
        ${q.q ? `<p class="q-text">${q.q}</p>` : ''}${q.qpic ? `<div class="pr-qpic">${q.qpic}</div>` : ''}
        <div class="options">${q.opts.map((o, i) => `<button style="--d:${120 + i * 70}ms" class="opt ${q.glyph ? 'glyph' : ''}" type="button" data-v="${esc(o)}">${esc(o)}</button>`).join('')}</div>
        <div id="qArt" class="pr-art" hidden></div>
        <div class="btn-row"><button class="btn" type="button" id="nextQ" hidden>அடுத்தது ›</button></div>`;
      $$('.opt', box).forEach((b) => b.addEventListener('click', () => {
        const ok = b.dataset.v === q.answer;
        stats.total++;
        if (ok) { stats.right++; stats.streak++; if (stats.streak > stats.best) { stats.best = stats.streak; store.set('bestStreak', stats.best); } } else stats.streak = 0;
        box.classList.remove('pr-enter');
        $$('.opt', box).forEach((x) => { x.disabled = true; if (x.dataset.v === q.answer) x.classList.add('right', 'pr-yes'); });
        if (!ok) b.classList.add('wrong', 'shake');
        stats.recent = [...stats.recent, ok].slice(-12);
        const pic = q.pic ? q.pic() : '';
        let vs = '';
        if (!ok && q.mean) {
          const you = q.mean(b.dataset.v), right = q.mean(q.answer);
          if (you && right) vs = PA.versus(you, right, Number.isInteger(you.v) && Number.isInteger(right.v) ? Math.abs(you.v - right.v).toLocaleString('en-IN') : '');
        }
        if (pic || vs) { const pa = $('#qArt'); pa.innerHTML = `${vs}${pic ? `<p class="pr-why">ஏன் இந்த விடை?</p>${pic}` : ''}`; pa.hidden = false; }
        renderScore();
        if (ok && stats.streak % 5 === 0) milestone(stats.streak);
        const nb = $('#nextQ'); nb.hidden = false; nb.focus();
      }));
      $('#nextQ').addEventListener('click', ask);
    }
    /** Every 5 right in a row: confetti over the score and a short banner. */
    function milestone(n) {
      const sc = $('#score');
      const t = document.createElement('div');
      t.className = 'pr-toast';
      t.innerHTML = `${window.Icons ? Icons.svg('🔥') : ''} ${Number(n)} தொடர்ச்சியாகச் சரி!`;
      sc.parentElement.appendChild(t);
      App.confetti(t);
      setTimeout(() => t.remove(), 2200);
    }
    $$('#kinds .chip').forEach((c) => c.addEventListener('click', () => {
      const k = c.dataset.k;
      if (enabled.includes(k)) { if (enabled.length > 1) enabled = enabled.filter((x) => x !== k); } else enabled.push(k);
      $$('#kinds .chip').forEach((x) => x.classList.toggle('on', enabled.includes(x.dataset.k)));
      store.set('practiceKinds', enabled);
      ask();
    }));
    renderScore();
    ask();
  },
});

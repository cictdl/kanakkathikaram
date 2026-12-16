App.view('practice', {
  title: 'பயிற்சி',
  render(main) {
    const T = window.Tamil, { esc, en, $, $$, store } = App;
    const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
    const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
    const shuffle = (arr) => arr.map((x) => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
    const F = T.UPPER_FRACTIONS;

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

    const kinds = {
      readNumeral() {
        const n = rnd(11, 9999);
        return { q: `<span class="glyph">${T.toTraditional(n)}</span>`, prompt: 'இந்தப் பழைய முறை எண் எது?', answer: String(n), opts: options(String(n), () => String(nearby(n)())) };
      },
      writeNumeral() {
        const n = rnd(11, 9999);
        const c = T.toTraditional(n);
        return { q: n.toLocaleString('en-IN'), prompt: 'பழைய முறையில் எப்படி எழுதுவது?', answer: c, opts: options(c, () => T.toTraditional(nearby(n)())), glyph: true };
      },
      words() {
        const n = pick([rnd(11, 99), rnd(100, 999), rnd(1000, 99999)]);
        return { q: esc(T.toWords(n)), prompt: 'இந்தச் சொல் குறிக்கும் எண் எது?', answer: String(n), opts: options(String(n), () => String(nearby(n)())) };
      },
      nameToValue() {
        const f = pick(F);
        const a = `${f.value.n}/${f.value.d}`;
        return { q: esc(f.name), prompt: 'இந்தப் பின்னத்தின் மதிப்பு என்ன?', answer: a, opts: options(a, () => { const g = pick(F); return `${g.value.n}/${g.value.d}`; }) };
      },
      valueToName() {
        const f = pick(F);
        return { q: `${f.value.n}/${f.value.d}`, prompt: 'இதன் தமிழ்ப் பெயர் என்ன?', answer: f.name, opts: options(f.name, () => pick(F).name) };
      },
      addFractions() {
        const a = pick(F), b = pick(F.filter((x) => x !== a));
        const sumWords = (x) => T.fractionWords(T.toTraditionalFraction(x), { approx: false });
        const ans = sumWords(T.add(a.value, b.value));
        return { q: `${esc(a.name)} + ${esc(b.name)}`, prompt: 'கூட்டினால் வருவது?', answer: ans, opts: options(ans, () => sumWords(T.add(pick(F).value, pick(F).value))) };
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
        const ans = App.per(k);
        const wrong = () => App.per(Math.max(2, Math.round(k) + pick([-1, 1]) * pick([1, 2, 4, k > 10 ? Math.round(k / 2) : 3])));
        return { q: `1 ${name(s.units[i])} = ? ${name(s.units[j])}`, prompt: esc(App.taName(s.nameTa)), answer: ans, opts: options(ans, wrong) };
      };
    }
    const labels = { readNumeral: 'எண் படித்தல்', writeNumeral: 'எண் எழுதுதல்', words: 'எண் சொற்கள்', nameToValue: 'பின்னப் பெயர் → மதிப்பு', valueToName: 'மதிப்பு → பெயர்', addFractions: 'பின்னக் கூட்டல்', units: 'அளவை மாற்றம்' };

    let enabled = store.get('practiceKinds', Object.keys(kinds)).filter((k) => kinds[k]);
    if (!enabled.length) enabled = Object.keys(kinds);
    const stats = { right: 0, total: 0, streak: 0, best: store.get('bestStreak', 0) };

    main.innerHTML = `
      <div class="page-head">
        <h1>பயிற்சி</h1>
        <p>தமிழ் எண்கள், பின்னங்கள், அளவைகள் — விரைவு வினாக்கள்.</p>
        ${en('Quick quizzes on numerals, fractions and units.')}
      </div>
      <div class="chips filter" id="kinds">${Object.keys(kinds).map((k) => `<button class="chip ${enabled.includes(k) ? 'on' : ''}" type="button" data-k="${k}">${labels[k]}</button>`).join('')}</div>
      <div class="card">
        <div class="score" id="score"></div>
        <div id="qBox"></div>
      </div>`;

    function renderScore() {
      $('#score').innerHTML = `<span>சரி: <b>${stats.right}</b> / ${stats.total}</span><span>தொடர்: <b>${stats.streak}</b></span><span>சிறந்த தொடர்: <b>${stats.best}</b></span>`;
    }
    function ask() {
      const k = pick(enabled);
      const q = kinds[k]();
      const box = $('#qBox');
      box.innerHTML = `<p class="muted" style="margin:0">${labels[k]} · ${q.prompt}</p>
        <p class="q-text">${q.q}</p>
        <div class="options">${q.opts.map((o) => `<button class="opt ${q.glyph ? 'glyph' : ''}" type="button" data-v="${esc(o)}">${esc(o)}</button>`).join('')}</div>
        <div class="btn-row"><button class="btn" type="button" id="nextQ" hidden>அடுத்தது ›</button></div>`;
      $$('.opt', box).forEach((b) => b.addEventListener('click', () => {
        const ok = b.dataset.v === q.answer;
        stats.total++;
        if (ok) { stats.right++; stats.streak++; if (stats.streak > stats.best) { stats.best = stats.streak; store.set('bestStreak', stats.best); } } else stats.streak = 0;
        $$('.opt', box).forEach((x) => { x.disabled = true; if (x.dataset.v === q.answer) x.classList.add('right'); });
        if (!ok) b.classList.add('wrong');
        renderScore();
        const nb = $('#nextQ'); nb.hidden = false; nb.focus();
      }));
      $('#nextQ').addEventListener('click', ask);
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

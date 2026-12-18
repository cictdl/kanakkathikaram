/* app.js — tiny hash router + shared helpers. Views register with App.view(). */
(function () {
  'use strict';
  const views = {};
  const T = window.Tamil;

  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const $ = (sel, el = document) => el.querySelector(sel);
  const $$ = (sel, el = document) => Array.from(el.querySelectorAll(sel));

  /** English helper text, shown only when the EN toggle is on. */
  const en = (text, tag = 'p') => (text ? `<${tag} class="en">${esc(text)}</${tag}>` : '');

  const store = {
    get(key, fallback) {
      try { const v = localStorage.getItem('kk:' + key); return v == null ? fallback : JSON.parse(v); } catch { return fallback; }
    },
    set(key, value) { try { localStorage.setItem('kk:' + key, JSON.stringify(value)); } catch { /* private mode */ } },
  };

  /** Format a JS number nicely (up to 4 decimals, Indian grouping). */
  function fmt(x, digits = 4) {
    if (typeof x === 'bigint') return x.toLocaleString('en-IN'); // exact whole numbers of any size
    if (typeof x !== 'number' || !isFinite(x)) return String(x);
    // Beyond 2^53 every double is an integer; BigInt prints its exact value (e.g. 2^64 = 18446744073709551616).
    if (Math.abs(x) > Number.MAX_SAFE_INTEGER) return BigInt(x).toLocaleString('en-IN');
    const r = Math.round(x * 10 ** digits) / 10 ** digits;
    return r.toLocaleString('en-IN', { maximumFractionDigits: digits });
  }

  /** A number shown with its traditional-fraction reading, e.g. "2.75 (2 முக்கால்)". */
  function withTraditional(x) {
    if (typeof x === 'bigint') return fmt(x);
    if (typeof x !== 'number' || !isFinite(x) || x < 0) return fmt(x);
    if (Number.isInteger(x)) return fmt(x);
    try {
      const r = T.parseFraction(String(Math.round(x * 1e6) / 1e6));
      const words = T.fractionWords(T.toTraditionalFraction(r));
      return `${fmt(x)} <small>(${esc(words)})</small>`;
    } catch { return fmt(x); }
  }

  /** Display form of a Tamil name: drops editorial parentheticals written in English, e.g. "நெல் (… in the gloss)". */
  const taName = (s) => {
    const raw = String(s ?? '');
    const map = (window.KD_DATA && window.KD_DATA.unitsTa && window.KD_DATA.unitsTa.textMap) || {};
    if (map[raw]) return map[raw];
    return raw.replace(/\s*\([^)]*[A-Za-z][^)]*\)/g, '').replace(/\bverses?\b/g, 'செய்யுள்').replace(/\bMS\b/g, 'சுவடி')
      .replace(/\s*\[sic\]/g, ' (நூலில் உள்ளபடி)').trim();
  };

  /** "நூல் பக். 122, 123" from {printed:[…]} / a number / an array. */
  function pages(p) {
    if (p == null) return '';
    const list = typeof p === 'object' && !Array.isArray(p) ? p.printed : p;
    const arr = [].concat(list || []).filter((x) => x !== '' && x != null);
    return arr.length ? 'நூல் பக். ' + arr.join(', ') : '';
  }

  /** Where an item is taken from: a page of the 1998 edition, or a page of the 1868 printing (the second witness). */
  function srcLabel(s, short) {
    if (!s) return '';
    if (s.edition === '1868') return '1868 பதிப்பு' + (s.page ? ' பக். ' + s.page : '');
    return s.printedPage ? (short ? '' : 'நூல் ') + 'பக். ' + s.printedPage : '';
  }
  /** The 1868 printing's reading of something the app has from the 1998 edition: {page, verse?, noteTa, noteEn}. */
  function reading1868(v) {
    if (!v) return '';
    return `<div class="ed2"><h4><span class="badge ext">1868 அச்சுப் பதிப்பு</span><span>பக். ${esc(v.page)}</span></h4>
      ${v.verse ? `<div class="verse">${String(v.verse).split('\n').map((l) => `<span class="vl">${esc(l)}</span>`).join('')}</div>` : ''}${v.noteTa ? `<p>${esc(v.noteTa)}</p>` : ''}${en(v.noteEn)}</div>`;
  }

  /** A verse block from {text, confidence, verse, ms} or a plain string. */
  function verseBlock(v) {
    if (!v) return '';
    const text = typeof v === 'string' ? v : v.text;
    if (!text) return '';
    const meta = typeof v === 'object'
      ? [v.verse ? 'செய்யுள் ' + v.verse : '', taName(v.ms || ''), v.confidence && v.confidence !== 'high' ? 'சில சொற்கள் உறுதியற்றவை' : ''].filter(Boolean).join(' · ')
      : '';
    return `<div class="verse">${esc(text)}</div>${meta ? `<p class="verse-meta">${esc(meta)}</p>` : ''}`;
  }

  /** A unit-chain count: 10.5 → "10½", 0.25 → "¼". */
  function per(p) {
    const n = Number(p);
    if (!isFinite(n)) return String(p ?? '');
    const w = Math.floor(n), f = n - w;
    const g = { 0.25: '¼', 0.5: '½', 0.75: '¾' }[f];
    if (!f) return n.toLocaleString('en-IN');
    return g ? (w ? w : '') + g : String(n);
  }

  /** Wire a #listSearch box to the .list-item rows in `root`; texts[i] is the searchable text of row i. */
  function listSearch(root, texts) {
    const box = $('#listSearch', root);
    if (!box) return;
    const rows = $$('.list-item', root), none = $('#noMatch', root);
    const hay = texts.map((t) => String(t).toLowerCase());
    box.addEventListener('input', () => {
      const words = box.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
      let shown = 0;
      rows.forEach((row, i) => {
        const ok = words.every((w) => hay[i].includes(w));
        row.hidden = !ok;
        if (ok) shown++;
      });
      if (none) none.hidden = shown > 0;
    });
  }

  /** Difficulty dots. */
  const stars = (n) => '●'.repeat(n || 1) + '○'.repeat(3 - (n || 1));

  function view(name, def) { views[name] = def; }

  function route() {
    const hash = location.hash.replace(/^#\/?/, '');
    const [name, ...params] = hash.split('/').map(decodeURIComponent);
    const key = name || 'home';
    const def = views[key] || views.home;
    const main = $('#main');
    $$('.tabs a').forEach((a) => a.classList.toggle('active', a.dataset.route === (views[key] ? key : 'home') ||
      (key === 'puzzle' && a.dataset.route === 'puzzles') || (key === 'method' && a.dataset.route === 'methods')));
    document.title = (def.title ? def.title + ' · ' : '') + 'கணக்கதிகாரம்';
    main.innerHTML = '';
    try {
      def.render(main, params);
    } catch (err) {
      console.error(err);
      main.innerHTML = `<div class="card"><p class="error">பிழை: ${esc(err.message)}</p></div>`;
    }
    const active = $('.tabs a.active');
    if (active) active.scrollIntoView({ block: 'nearest', inline: 'center' });
    window.scrollTo(0, 0);
  }

  /** Detect whether a font for the Tamil Supplement fraction signs is available. */
  function detectSymbolFont() {
    try {
      const c = document.createElement('canvas').getContext('2d');
      c.font = '32px ' + getComputedStyle(document.documentElement).getPropertyValue('--font-sym');
      const tofu = c.measureText('\u{10FFFD}').width; // private-use, never has a glyph
      const w1 = c.measureText('\u{11FD0}').width, w2 = c.measureText('\u{11FC0}').width;
      return !(w1 === tofu && w2 === tofu);
    } catch { return true; }
  }

  /**
   * Motion: any element with class "anim" gets "play" the first time it scrolls into view (or its
   * <details> opens), which starts the CSS animations staggered by each piece's --d delay.
   * Elements added later (converters re-render) are picked up by a MutationObserver. A [data-replay]
   * button inside replays it. With "reduce motion" on, nothing animates and everything shows at once.
   */
  /** Numbers marked data-count="N" inside a playing block run up from 0 to N. */
  function countUp(el) {
    el.querySelectorAll('[data-count]').forEach((n) => {
      const to = Number(n.dataset.count), t0 = performance.now(), dur = Math.min(1400, 500 + to * 15);
      const step = (t) => {
        const k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3);
        n.textContent = Math.round(to * e).toLocaleString('en-IN');
        if (k < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    });
  }
  function startMotion(root) {
    const reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce || !('IntersectionObserver' in window)) { document.documentElement.classList.add('no-motion'); return; }
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) {
        // 15% in view, or (for blocks taller than the screen) a third of the screen covered
        const vh = (e.rootBounds && e.rootBounds.height) || innerHeight;
        if (e.isIntersecting && (e.intersectionRatio >= 0.15 || e.intersectionRect.height >= vh / 3)) { e.target.classList.add('play'); countUp(e.target); io.unobserve(e.target); }
      }
    }, { threshold: Array.from({ length: 16 }, (_, i) => i / 100) });
    const scan = (n) => {
      if (n.nodeType !== 1) return;
      if (n.classList.contains('anim')) io.observe(n);
      n.querySelectorAll('.anim').forEach((el) => io.observe(el));
    };
    new MutationObserver((ms) => ms.forEach((m) => m.addedNodes.forEach(scan))).observe(root, { childList: true, subtree: true });
    scan(root);
    root.addEventListener('click', (e) => {
      const b = e.target.closest('[data-replay]');
      if (!b) return;
      const el = b.closest('.anim');
      if (!el) return;
      el.classList.remove('play'); void el.offsetWidth; el.classList.add('play'); countUp(el);
    });
  }

  function start() {
    startMotion($('#main'));
    const btn = $('#langToggle');
    const setEn = (on) => { document.body.classList.toggle('show-en', on); btn.setAttribute('aria-pressed', on); store.set('en', on); };
    setEn(store.get('en', false));
    btn.addEventListener('click', () => setEn(!document.body.classList.contains('show-en')));
    App.hasSymbolFont = detectSymbolFont();
    // "Install" button: shown only when the browser offers installation (Chrome/Edge on Android and desktop).
    const installBtn = $('#installBtn');
    let installEvent = null;
    window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); installEvent = e; installBtn.hidden = false; });
    window.addEventListener('appinstalled', () => { installBtn.hidden = true; installEvent = null; });
    installBtn.addEventListener('click', async () => {
      if (!installEvent) return;
      installEvent.prompt();
      await installEvent.userChoice.catch(() => {});
      installEvent = null;
      installBtn.hidden = true;
    });
    window.addEventListener('hashchange', route);
    route();
    if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
      navigator.serviceWorker.register('sw.js').catch(() => {});
    }
  }

  /** A burst of confetti over el; removed when done. */
  function confetti(el) {
    if (document.documentElement.classList.contains('no-motion')) return;
    const COLS = ['#007aff', '#34c759', '#ff9500', '#ff2d55', '#5856d6', '#30b0c7', '#ffcc00'];
    const box = document.createElement('div');
    box.className = 'confetti';
    box.setAttribute('aria-hidden', 'true');
    box.innerHTML = Array.from({ length: 28 }, (_, i) => {
      const a = (i / 28) * Math.PI * 2 + Math.random() * .4, r = 70 + Math.random() * 90;
      return `<i style="--x:${(Math.cos(a) * r).toFixed(0)}px;--y:${(Math.sin(a) * r - 40).toFixed(0)}px;--r:${Math.round(Math.random() * 720 - 360)}deg;--d:${Math.round(Math.random() * 120)}ms;background:${COLS[i % COLS.length]}"></i>`;
    }).join('');
    el.appendChild(box);
    setTimeout(() => box.remove(), 1700);
  }

  window.App = { view, start, esc, en, $, $$, store, fmt, withTraditional, stars, taName, pages, srcLabel, reading1868, verseBlock, per, listSearch, confetti, data: window.KD_DATA || {}, hasSymbolFont: true };
})();

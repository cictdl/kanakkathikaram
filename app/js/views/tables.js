App.view('tables', {
  title: 'வாய்ப்பாடு',
  render(main) {
    const T = window.Tamil, { esc, en, $, $$ } = App;
    const presets = [
      ['முக்கால்', '3/4'], ['அரை', '1/2'], ['கால்', '1/4'], ['அரைக்கால்', '1/8'], ['வீசம்', '1/16'],
      ['நாலுமா', '1/5'], ['மா', '1/20'], ['காணி', '1/80'], ['முந்திரி', '1/320'],
    ];
    main.innerHTML = `
      <div class="page-head">
        <h1>வாய்ப்பாடு</h1>
        <p>பழைய திண்ணைப் பள்ளிகளில் முழு எண் வாய்ப்பாட்டுடன் பின்ன வாய்ப்பாடுகளையும் (கால் வாய்ப்பாடு, அரைக்கால் வாய்ப்பாடு …)
        மனப்பாடம் செய்தனர். ஒரு பின்னத்தையோ எண்ணையோ தேர்ந்தெடுத்து வாய்ப்பாட்டை உருவாக்குக.</p>
        ${en('Traditional schools memorised fraction tables (the quarter table, the eighth table…) alongside integer tables.')}
      </div>
      <div class="card">
        <div class="chips" id="pre">${presets.map(([n, v]) => `<button class="chip" type="button" data-v="${v}">${n}</button>`).join('')}
          <button class="chip" type="button" data-v="7">7</button><button class="chip" type="button" data-v="12">12</button><button class="chip" type="button" data-v="16">16</button></div>
        <div class="row" style="margin-top:12px">
          <div class="field"><label for="tv">பெருக்கும் மதிப்பு</label><input id="tv" value="1/4" autocomplete="off"></div>
          <div class="field"><label for="tn">வரை</label><input id="tn" type="number" min="1" max="100" value="16"></div>
        </div>
        <div class="btn-row tb-say-row"><button class="btn ghost" type="button" id="say">▶ ஓதிப் பார்</button><span class="muted tb-say-note">திண்ணைப் பள்ளியில் சொல்வது போல, வரி வரியாக.</span></div>
        <div class="table-wrap" id="tOut" style="margin-top:14px"></div>
      </div>
      <div class="card"><h3>படமாக</h3>
        <p class="muted" style="margin-top:0">ஒவ்வொரு வரியும் பெருக்கும் மதிப்பின் துண்டுகளால் ஆன கம்பி; செங்குத்துக் கோடுகள் முழு எண்கள். <span class="tb-key"></span> முழு எண்ணில் முடியும் வரிகள்.</p>
        <div id="tArt"></div></div>`;

    const tv = $('#tv'), tn = $('#tn'), out = $('#tOut'), art = $('#tArt');
    const VULGAR = { '1/2': '½', '1/4': '¼', '3/4': '¾', '1/8': '⅛', '3/8': '⅜', '5/8': '⅝', '7/8': '⅞', '1/5': '⅕', '2/5': '⅖', '3/5': '⅗', '4/5': '⅘', '1/3': '⅓', '2/3': '⅔' };
    /** "3 ¾" style mixed number from an exact rational */
    const mixed = (p) => {
      const w = p.n / p.d, r = p.n % p.d;
      if (r === 0n) return w.toLocaleString('en-IN');
      const f = `${r}/${p.d}`;
      return (w ? w.toLocaleString('en-IN') + ' ' : '') + (VULGAR[f] || f);
    };
    let drawn = false, artTimer = 0, fresh = true, sayTimer = 0;
    /**
     * The table as bars: row i is i blocks of the multiplier laid end to end, on a ruler of whole numbers,
     * so you can see where the blocks add up to a whole (e.g. 4 quarters, 8 eighths, 20 maa).
     */
    function picture(m, N) {
      const mv = T.toNumber(m), max = mv * N;
      if (!(mv > 0) || !isFinite(max)) return '';
      // drawn at the box's real width so the labels stay readable on phones
      const W = Math.max(280, Math.min(720, (art.clientWidth || 600) - 30)), L = 40, R = W < 420 ? 64 : 90, rowH = N > 40 ? 9 : N > 20 ? 14 : 20, gapY = N > 40 ? 2 : 4, top = 22;
      const k = (W - L - R) / max, H = top + N * (rowH + gapY);
      const nice = [1, 2, 5].flatMap((b) => [1e-3, 1e-2, 0.1, 1, 10, 100, 1e3, 1e4, 1e5, 1e6, 1e7].map((e) => b * e)).sort((a, b) => a - b);
      const step = Math.max(1, nice.find((x) => max / x <= 12) || 1e8);
      let ruler = '';
      for (let x = 0; x <= max + 1e-9; x += step) {
        const X = L + x * k;
        ruler += `<line class="tb-tick" x1="${X.toFixed(1)}" x2="${X.toFixed(1)}" y1="${top - 4}" y2="${H}"/><text class="tb-ax" x="${X.toFixed(1)}" y="${top - 8}" text-anchor="middle">${x.toLocaleString('en-IN')}</text>`;
      }
      const blocks = mv * k >= 3 && N <= 60, dl = Math.min(90, 2200 / N);
      let rows = '';
      for (let i = 1; i <= N; i++) {
        const p = T.mul(m, T.frac(i)), whole = m.n % m.d !== 0n && p.n % p.d === 0n, y = top + (i - 1) * (rowH + gapY);
        const rx = Math.min(3, rowH / 4);
        let bar = '';
        if (blocks) for (let j = 0; j < i; j++) bar += `<rect class="${j % 2 ? 'b' : 'a'}" x="${(L + j * mv * k).toFixed(2)}" y="${y}" width="${Math.max(0.8, mv * k - (mv * k > 6 ? 1 : 0)).toFixed(2)}" height="${rowH}" rx="${rx}"/>`;
        else bar = `<rect class="a" x="${L}" y="${y}" width="${(i * mv * k).toFixed(2)}" height="${rowH}" rx="${rx}"/>`;
        const fs = rowH >= 14 ? '' : ' small';
        const val = N <= 40 || whole ? `<text class="tb-v${fs}" x="${(L + i * mv * k + 6).toFixed(1)}" y="${y + rowH * 0.78}">${esc(mixed(p))}</text>` : '';
        rows += `<g class="tb-row${whole ? ' whole' : ''}" style="--d:${Math.round((i - 1) * dl)}ms"><text class="tb-i${fs}" x="${L - 8}" y="${y + rowH * 0.78}" text-anchor="end">${i} ×</text><g class="tb-bar">${bar}</g>${val}</g>`;
      }
      const replay = drawn ? '' : '<button type="button" class="pa-replay" data-replay aria-label="மீண்டும் இயக்கு" title="மீண்டும் இயக்கு">↻</button>';
      return `<figure class="pa-fig tb-fig${drawn ? '' : ' anim'}"><figcaption><span>${esc(T.fractionWords(T.toTraditionalFraction(m), { approx: false }))} வாய்ப்பாடு — 1 முதல் ${N} வரை</span>${replay}</figcaption>
        <svg class="tb-svg" viewBox="0 0 ${W} ${H + 4}" role="img" aria-label="வாய்ப்பாட்டுப் படம்">${ruler}${rows}</svg></figure>`;
    }
    function update() {
      let m;
      try { m = T.parseFraction(tv.value); if (m.n < 0n) throw new Error('எதிர்மறை வேண்டாம்'); } catch (e) { out.innerHTML = `<p class="error">${esc(e.message)}</p>`; return; }
      const N = Math.max(1, Math.min(100, parseInt(tn.value, 10) || 10));
      const head = T.fractionWords(T.toTraditionalFraction(m), { approx: false });
      const rows = [];
      for (let i = 1; i <= N; i++) {
        const p = T.mul(m, T.frac(i));
        const res = T.toTraditionalFraction(p);
        const whole = m.n % m.d !== 0n && p.n % p.d === 0n;
        rows.push(`<tr class="${whole ? 'tb-whole' : ''}" style="--d:${Math.min((i - 1) * 50, 1500)}ms"><td class="num">${T.toTamilDigits(i)}</td><td class="num">${i}</td><td>×</td><td>${esc(head)}</td><td>=</td>
          <td><b>${esc(T.fractionWords(res))}</b></td><td class="sym">${esc(T.fractionSymbols(res))}</td><td class="num muted">${esc(T.fracToString(p))}</td></tr>`);
      }
      stopSay();
      out.innerHTML = `<table class="${fresh ? 'anim rows-in' : ''}"><tbody>${rows.join('')}</tbody></table>`;
      fresh = false;
      clearTimeout(artTimer);
      artTimer = setTimeout(() => { art.innerHTML = picture(m, N); drawn = true; }, drawn ? 200 : 0);
    }
    /** Recite: light up one line at a time in the table and the picture together. */
    function stopSay() {
      clearInterval(sayTimer); sayTimer = 0;
      $('#say').textContent = '▶ ஓதிப் பார்';
      $$('.now, .said', main).forEach((x) => x.classList.remove('now', 'said'));
    }
    function say() {
      if (sayTimer) { stopSay(); return; }
      const trs = $$('#tOut tbody tr'), gs = $$('#tArt .tb-row');
      if (!trs.length) return;
      let i = 0;
      $('#say').textContent = '■ நிறுத்து';
      const step = () => {
        if (i > 0) { trs[i - 1].classList.replace('now', 'said'); if (gs[i - 1]) gs[i - 1].classList.replace('now', 'said'); }
        if (i >= trs.length) { clearInterval(sayTimer); sayTimer = 0; $('#say').textContent = '▶ மீண்டும் ஓது'; return; }
        trs[i].classList.add('now'); if (gs[i]) gs[i].classList.add('now');
        trs[i].scrollIntoView({ block: 'nearest', behavior: document.documentElement.classList.contains('no-motion') ? 'auto' : 'smooth' });
        i++;
      };
      $$('.said', main).forEach((x) => x.classList.remove('said'));
      step();
      sayTimer = setInterval(step, 900);
    }
    $('#say').addEventListener('click', say);
    tv.addEventListener('input', update);
    tn.addEventListener('input', update);
    // a preset chip is a fresh table: animate it again
    $$('#pre .chip').forEach((c) => c.addEventListener('click', () => {
      tv.value = c.dataset.v; drawn = false; fresh = true;
      $$('#pre .chip').forEach((x) => x.classList.toggle('on', x === c));
      update();
    }));
    { const c = $$('#pre .chip').find((x) => x.dataset.v === tv.value); if (c) c.classList.add('on'); }
    update();
  },
});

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
        <div class="table-wrap" id="tOut" style="margin-top:14px"></div>
      </div>`;

    const tv = $('#tv'), tn = $('#tn'), out = $('#tOut');
    function update() {
      let m;
      try { m = T.parseFraction(tv.value); if (m.n < 0n) throw new Error('எதிர்மறை வேண்டாம்'); } catch (e) { out.innerHTML = `<p class="error">${esc(e.message)}</p>`; return; }
      const N = Math.max(1, Math.min(100, parseInt(tn.value, 10) || 10));
      const head = T.fractionWords(T.toTraditionalFraction(m), { approx: false });
      const rows = [];
      for (let i = 1; i <= N; i++) {
        const p = T.mul(m, T.frac(i));
        const res = T.toTraditionalFraction(p);
        rows.push(`<tr><td class="num">${T.toTamilDigits(i)}</td><td class="num">${i}</td><td>×</td><td>${esc(head)}</td><td>=</td>
          <td><b>${esc(T.fractionWords(res))}</b></td><td class="sym">${esc(T.fractionSymbols(res))}</td><td class="num muted">${esc(T.fracToString(p))}</td></tr>`);
      }
      out.innerHTML = `<table><tbody>${rows.join('')}</tbody></table>`;
    }
    tv.addEventListener('input', update);
    tn.addEventListener('input', update);
    $$('#pre .chip').forEach((c) => c.addEventListener('click', () => { tv.value = c.dataset.v; update(); }));
    update();
  },
});

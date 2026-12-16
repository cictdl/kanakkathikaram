// Method pictures: every calculator has one, and with the book's worked example it draws cleanly.
// Run with:  node --test app/tests
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const Art = require('../js/method-art.js');

const dir = path.join(__dirname, '..', 'data');
const read = (n) => JSON.parse(fs.readFileSync(path.join(dir, n), 'utf8'));
const methods = [...read('methods.json'), ...read('land.json').methods];
const compile = (m, formula) => new Function(...m.inputs.map((i) => i.key), `"use strict"; return (${formula});`);

test('every method has a picture', () => {
  assert.deepEqual(methods.filter((m) => !Art.ids.includes(m.id)).map((m) => m.id), []);
});

test('pictures draw from the worked examples', () => {
  for (const m of methods) {
    const ex = (m.workedExample && m.workedExample.inputs) || {};
    const v = Object.fromEntries(m.inputs.map((i) => [i.key, Number(ex[i.key] ?? i.default ?? 1)]));
    const r = compile(m, m.formula)(...m.inputs.map((i) => v[i.key]));
    const outs = m.outputs && m.outputs.length ? m.outputs : [{ key: 'result' }];
    const o = r && typeof r === 'object' ? { ...r } : { [outs[0].key]: r };
    for (const x of outs) if (x.formula) o[x.key] = compile(m, x.formula)(...m.inputs.map((i) => v[i.key]));
    const g = Art.graphics(m, v, o);
    assert.ok(g.length > 0, `${m.id}: no picture for the worked example ${JSON.stringify(v)}`);
    const html = Art.render(m, v, o, true);
    assert.ok(!/NaN|undefined|Infinity/.test(html), `${m.id}: bad render`);
    // a flow's last value must equal the calculator's main answer when it claims to compute it
    const main = o[outs[0].key];
    const f = g.find((x) => x.type === 'flow' && /குழி|விடை|சுளை|விதைகள்|பணம்|விலை|நெல்|அரிசி|விட்டம்|சுற்றளவு|வேலி|கோல்|பலகைகள்|எண்ணிக்கை|கலி|கூட்டுத்தொகை|நினைத்த எண்/.test(x.endCap));
    if (f && typeof main === 'number' && !['pumpkin-seeds', 'saka-kali-year', 'remainder-puzzle', 'small_rod_chirukuzhi', 'kuzhi_to_maa_veli'].includes(m.id)) {
      assert.ok(Math.abs(f.end - main) <= 1e-6 * Math.max(1, Math.abs(main)), `${m.id}: flow ends ${f.end}, calculator ${main}`);
    }
  }
});

// Every puzzle picture is computed by working the puzzle forward; it must agree with the stored answer.
// Run with:  node --test app/tests
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const Art = require('../js/puzzle-art.js');

const dir = path.join(__dirname, '..', 'data');
const puzzles = fs.readdirSync(dir).filter((f) => /^puzzles_.*\.json$/.test(f))
  .flatMap((f) => JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')));
const close = (a, b) => Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(b));

test('every puzzle has a picture', () => {
  const missing = puzzles.filter((p) => !Art.ids.includes(p.id)).map((p) => p.id);
  assert.deepEqual(missing, []);
  const stray = Art.ids.filter((id) => !puzzles.some((p) => p.id === id));
  assert.deepEqual(stray, []);
});

test('pictures agree with the stored answers', () => {
  for (const p of puzzles) {
    const b = Art.build(p.id);
    const fields = Object.fromEntries(p.answerFields.map((f) => [f.key, Number(f.value)]));
    for (const [k, v] of Object.entries(b.check || {})) {
      assert.ok(k in fields, `${p.id}: check key ${k} is not an answer field`);
      assert.ok(close(v, fields[k]), `${p.id}.${k}: picture ${v}, answer ${fields[k]}`);
    }
    assert.ok(Object.keys(b.check || {}).length > 0, `${p.id}: no checks`);
    for (const [what, ok] of b.ok || []) assert.ok(ok, `${p.id}: ${what}`);
    const html = Art.render(p.id);
    assert.ok(html.length > 100 && !/NaN|undefined|Infinity/.test(html), `${p.id}: bad render`);
  }
});

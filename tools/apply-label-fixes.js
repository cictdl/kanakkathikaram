// One-off: label / unit fixes the second checkers listed for manual attention (no answer or rule changes).
// Each change asserts the item and field exist; safe to re-run.
const fs = require('fs');
const path = require('path');

const dir = path.join(__dirname, '..', 'app', 'data');
const cache = {};
const file = (f) => (cache[f] = cache[f] || JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')));
const list = (f) => (f === 'land.json' ? file(f).methods : file(f));
const item = (f, id) => { const x = list(f).find((i) => i.id === id); if (!x) throw new Error(`${id} not in ${f}`); return x; };
const field = (arr, key, what) => { const x = (arr || []).find((i) => i.key === key); if (!x) throw new Error(`${what}: no field ${key}`); return x; };
let n = 0;
const set = (obj, prop, value) => { if (obj[prop] !== value) { obj[prop] = value; n++; } };

// ---- puzzles: answer-field labels ----
let p = item('puzzles_A.json', 'dogpig-1');
set(field(p.answerFields, 'days', p.id), 'labelTa', 'பிடிக்க ஆகும் நாட்கள்');
set(field(p.answerFields, 'distance', p.id), 'labelTa', 'ஒவ்வொன்றும் ஓடிய தூரம்');

p = item('puzzles_A.json', 'flowers-2');
set(p.answerFields[1], 'labelTa', 'ஒவ்வொரு கோயிலிலும் சாத்தியவை');

p = item('puzzles_A.json', 'market-1');
set(field(p.answerFields, 'middle', p.id), 'labelTa', 'நடு மகன் காலையில் விற்றவை');

p = item('puzzles_A.json', 'market-2');
set(field(p.answerFields, 'eldestLeft', p.id), 'labelTa', 'முதல் விற்பனைக்குப் பின் மூத்தவனிடம் மீதி மிளகு');
set(field(p.answerFields, 'youngestLeft', p.id), 'labelTa', 'முதல் விற்பனைக்குப் பின் கடைசி மகனிடம் மீதி மிளகு');

p = item('puzzles_D.json', 'four-brothers-gem-trade-1');
set(field(p.answerFields, 'each', p.id), 'labelTa', 'பரிமாற்றத்துக்குப் பின் ஒவ்வொருவரிடமும் உள்ள சரக்கின் மதிப்பு');

p = item('puzzles_B.json', 'dog-chases-boar-1');
set(field(p.answerFields, 'days', p.id), 'labelTa', 'பிடிக்க ஆகும் நாட்கள்');

p = item('puzzles_B.json', 'chameleon-palm-tree-1');
set(field(p.answerFields, 'days', p.id), 'labelTa', 'உச்சியை அடைய ஆகும் நாட்கள்');

// ---- calculators ----
let m = item('methods.json', 'saka-kali-year');
set(field(m.inputs, 'cycles', m.id), 'labelTa', 'சகம் 349-க்குப் பின் முடிந்த அறுபதாண்டுச் சுழற்சிகள் (நூலின் காலம்: 20; 1987-இல் தொடங்கிய சுழற்சிக்கு: 26)');
set(field(m.inputs, 'yearInCycle', m.id), 'labelTa', 'நடப்புச் சுழற்சியில் ஆண்டின் வரிசை எண் (பிரபவ = 1 … அட்சய = 60)');

m = item('methods.json', 'chessboard-paddy');
for (const k of ['kalam', 'marakkal', 'naazhi', 'uzhakku']) set(field(m.outputs, k, m.id), 'unitTa', '');
set(field(m.outputs, 'grains', m.id), 'labelTa', 'நெல் — நூலின் கணக்குப்படி (2^அறைகள்)');
// exact for any number of squares: whole-number arithmetic (BigInt) instead of floating point
set(m, 'formula', "({grains: 2n**BigInt(Math.max(0, Math.floor(squares))), kalam: 2n**BigInt(Math.max(0, Math.floor(squares))) / 1382400n, marakkal: Number((2n**BigInt(Math.max(0, Math.floor(squares))) % 1382400n) / 115200n), naazhi: Number((2n**BigInt(Math.max(0, Math.floor(squares))) % 115200n) / 14400n), uzhakku: Number((2n**BigInt(Math.max(0, Math.floor(squares))) % 14400n) / 3600n), looseGrains: Number(2n**BigInt(Math.max(0, Math.floor(squares))) % 3600n)})");

m = item('land.json', 'rhombus_diagonals');
const kon = (s) => String(s).replace(/கோணக் கோல்களையும்/g, 'கோணங்கோல்களையும்').replace(/கோணக்கோல்/g, 'கோணங்கோல்');
for (const k of ['titleTa', 'meaningTa', 'modernNoteTa']) if (m[k]) set(m, k, kon(m[k]));
for (const i of m.inputs) set(i, 'labelTa', kon(i.labelTa));
const steps = (m.stepsTa || []).map(kon);
const from = 'எடுத்துக்காட்டு: நூல் பக். 224, கணக்கு 53.';
if (steps[0] !== from) steps.unshift(from);
if (JSON.stringify(steps) !== JSON.stringify(m.stepsTa)) { m.stepsTa = steps; n++; }

m = item('land.json', 'small_rod_chirukuzhi');
set(field(m.inputs, 'mattu', m.id), 'labelTa', 'மட்டு (நூல் தரும் பெருக்கெண்; சிறுகுழிக்கு ¾)');

m = item('methods.json', 'gold-paddy-compound');
set(field(m.inputs, 'measure1', m.id), 'labelTa', 'முதல் நெல்லை அளந்த மரக்காலின் கொள்ளளவு (நாழிக்கால்)');
set(field(m.inputs, 'measure2', m.id), 'labelTa', 'இரண்டாம் நெல்லை அளக்கும் மரக்காலின் கொள்ளளவு (நாழிக்கால்)');

m = item('methods.json', 'measure-price');
set(field(m.inputs, 'kalam1', m.id), 'labelTa', 'முதல் நெல் அளவு');
set(field(m.inputs, 'kalam2', m.id), 'labelTa', 'இரண்டாம் நெல் அளவு');

m = item('methods.json', 'remeasure');
set(m.outputs[0], 'labelTa', 'புதிய காலால் (கால்களால்) அளந்தால் வரும் எண்ணிக்கை');

for (const [f, content] of Object.entries(cache)) fs.writeFileSync(path.join(dir, f), JSON.stringify(content, null, 1) + '\n');
console.log('label fixes applied:', n);

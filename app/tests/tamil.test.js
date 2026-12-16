// Run with:  node --test app/tests
const test = require('node:test');
const assert = require('node:assert/strict');
const T = require('../js/tamil.js');

test('Tamil digits round-trip', () => {
  assert.equal(T.toTamilDigits(1998), '௧௯௯௮');
  assert.equal(T.fromTamilDigits('௨௦௨௬'), '2026');
});

test('traditional numerals', () => {
  const cases = {
    1: '௧', 9: '௯', 10: '௰', 11: '௰௧', 20: '௨௰', 99: '௯௰௯', 100: '௱', 101: '௱௧',
    110: '௱௰', 365: '௩௱௬௰௫', 1000: '௲', 1998: '௲௯௱௯௰௮', 2560: '௨௲௫௱௬௰',
    10000: '௰௲', 25000: '௨௰௫௲', 100000: '௱௲', 1234567: '௰௨௱௲௩௰௪௲௫௱௬௰௭',
    // worked examples printed in the book (pp. 23–24, 38–39)
    2225: '௨௲௨௱௨௰௫', 1122225: '௰௧௱௲௨௰௨௲௨௱௨௰௫', 241: '௨௱௪௰௧', 2441: '௨௲௪௱௪௰௧',
    24441: '௨௰௪௲௪௱௪௰௧', 244441: '௨௱௲௪௰௪௲௪௱௪௰௧', 2515: '௨௲௫௱௰௫', 202: '௨௱௨',
    4294967296: '௪௱௨௰௯ கோடி ௪௰௯௱௲௬௰௭௲௨௱௯௰௬',
  };
  for (const [n, s] of Object.entries(cases)) {
    assert.equal(T.toTraditional(Number(n)), s, `toTraditional(${n})`);
    assert.equal(T.parseTraditional(s), BigInt(n), `parseTraditional(${s})`);
  }
  // the book also writes 2,44,441 as ௨௱௪௰௪௲… (244 × 1000): a sign multiplies the whole group before it
  assert.equal(T.parseTraditional('௨௱௪௰௪௲௪௱௪௰௧'), 244441n);
  for (let n = 1; n < 3000000; n += 997) assert.equal(T.parseTraditional(T.toTraditional(n)), BigInt(n));
  assert.throws(() => T.parseTraditional('௨௩௱'));
  assert.throws(() => T.parseTraditional('abc'));
});

test('number words', () => {
  const cases = {
    0: 'சுழியம்', 1: 'ஒன்று', 11: 'பதினொன்று', 19: 'பத்தொன்பது', 21: 'இருபத்தொன்று',
    23: 'இருபத்து மூன்று', 25: 'இருபத்தைந்து', 90: 'தொண்ணூறு', 98: 'தொண்ணூற்றெட்டு',
    100: 'நூறு', 108: 'நூற்றெட்டு', 110: 'நூற்றுப் பத்து', 120: 'நூற்று இருபது', 300: 'முந்நூறு',
    900: 'தொள்ளாயிரம்', 1000: 'ஆயிரம்', 1001: 'ஆயிரத்தொன்று', 2000: 'இரண்டாயிரம்',
    3000: 'மூவாயிரம்', 1998: 'ஆயிரத்துத் தொள்ளாயிரத்துத் தொண்ணூற்றெட்டு',
    2026: 'இரண்டாயிரத்து இருபத்தாறு', 11000: 'பதினோராயிரம்', 20000: 'இருபதாயிரம்',
    21000: 'இருபத்தோராயிரம்', 25000: 'இருபத்தையாயிரம்', 100000: 'ஒரு இலட்சம்',
    250000: 'இரண்டு இலட்சத்து ஐம்பதாயிரம்', 10000000: 'ஒரு கோடி',
    12000000: 'ஒரு கோடியே இருபது இலட்சம்',
  };
  for (const [n, s] of Object.entries(cases)) assert.equal(T.toWords(Number(n)), s, `toWords(${n})`);
  assert.equal(T.toWords(100000, { oldLakh: true }), 'ஒரு நூறாயிரம்');
});

test('fraction parsing', () => {
  assert.deepEqual(T.parseFraction('3/4'), T.frac(3, 4));
  assert.deepEqual(T.parseFraction('2 1/4'), T.frac(9, 4));
  assert.deepEqual(T.parseFraction('0.3'), T.frac(3, 10));
  assert.deepEqual(T.parseFraction('௧/௪'), T.frac(1, 4));
  assert.throws(() => T.parseFraction('abc'));
});

test('short-scale names for the book\'s large numbers (each ×10^7)', () => {
  const expected = [
    'ten million', 'one hundred trillion', 'one sextillion', 'ten octillion', 'one hundred decillion',
    'one tredecillion', 'ten quindecillion', 'one hundred septendecillion', 'one vigintillion',
    'ten duovigintillion', 'one hundred quattuorvigintillion', 'one septenvigintillion', 'ten novemvigintillion',
    'one hundred untrigintillion', 'one quattuortrigintillion', 'ten sextrigintillion',
    'one hundred octotrigintillion', 'one unquadragintillion', 'ten trequadragintillion',
    'one hundred quinquadragintillion', 'one octoquadragintillion', 'ten quinquagintillion',
    'one hundred duoquinquagintillion', 'one quinquinquagintillion', 'ten septenquinquagintillion',
    'one hundred novemquinquagintillion', 'one duosexagintillion', 'ten quattuorsexagintillion',
    'one hundred sexsexagintillion', 'one novemsexagintillion',
  ];
  expected.forEach((name, i) => assert.equal(T.shortScaleName(7 * (i + 1)), name, `10^${7 * (i + 1)}`));
  assert.equal(T.shortScaleName(0), 'one');
  assert.equal(T.shortScaleName(2), 'one hundred');
  assert.equal(T.shortScaleName(3), 'one thousand');
  assert.equal(T.shortScaleName(5), 'one hundred thousand');
  assert.equal(T.shortScaleName(6), 'one million');
  assert.equal(T.shortScaleName(100), 'ten duotrigintillion'); // a googol
  assert.equal(T.shortScaleName(303), 'one centillion');
  assert.equal(T.shortScaleName(306), '');
});

test('traditional fraction names', () => {
  const w = (s) => T.fractionWords(T.toTraditionalFraction(T.parseFraction(s)));
  assert.equal(w('1/2'), '0 அரை'.replace('0 ', ''));
  assert.equal(w('3/4'), 'முக்கால்');
  assert.equal(w('1/8'), 'அரைக்கால்');
  assert.equal(w('3/16'), 'மூன்று வீசம்');
  assert.equal(w('0.3'), 'கால் மா');
  assert.equal(w('0.9'), 'முக்கால் மும்மா');
  assert.equal(w('1/80'), 'காணி');
  assert.equal(w('1/320'), 'முந்திரி');
  assert.equal(w('3/320'), 'அரைக்காணி முந்திரி');
  assert.equal(w('2 3/4'), '2 முக்கால்');
  assert.equal(w('1/640'), 'கீழ் அரை');
  assert.equal(w('1/5'), 'நான்கு மா');
  assert.equal(w('1/64'), 'கால் வீசம்');
  assert.equal(w('3/64'), 'முக்கால் வீசம்');
  assert.equal(w('5/64'), 'வீசம் கால் வீசம்');
  // the two examples the book itself gives (printed p. 41)
  assert.equal(w('7/8'), 'முக்கால் அரைக்கால்');
  assert.equal(w('24/25'), 'முக்கால் நான்கு மா அரைக்காணி முந்திரி கீழ் நான்கு மா');
  assert.equal(w('0'), '0');
  const third = T.toTraditionalFraction(T.frac(1, 3));
  assert.equal(third.exact, false);
  assert.equal(T.fractionWords(third), // 1/3 × 320 = 106.67 → 106 = 80+16+8+2 ; leftover 2/3 முந்திரி × 320 = 213.3 → 213 = 160+48+4+1
    'கால் மா அரைமா அரைக்காணி கீழ் அரை கீழ் மும்மா கீழ் காணி கீழ் முந்திரி (ஏறக்குறைய)');
  // every k/320 decomposes exactly and sums back
  for (let k = 0; k < 320; k++) {
    const r = T.toTraditionalFraction(T.frac(k, 320));
    assert.equal(r.exact, true);
    const sum = r.parts.reduce((acc, p) => {
      const u = T.UPPER_FRACTIONS.find((x) => x.name === p.name).value;
      return T.add(acc, p.lower ? T.mul(u, T.frac(1, 320)) : u);
    }, T.frac(0));
    assert.deepEqual(sum, T.frac(k, 320), `k=${k}`);
  }
});

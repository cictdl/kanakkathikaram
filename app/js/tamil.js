/*
 * tamil.js — core Tamil number utilities for the Kanakkathikaram app.
 * Works in the browser (window.Tamil) and in Node (module.exports) so it can be tested.
 *
 *  - Tamil digits  (positional, ௧௯௯௮)
 *  - Traditional numerals (non-positional, ௲௯௱௯௰௮)
 *  - Number → Tamil words (Indian grouping: ஆயிரம், இலட்சம், கோடி)
 *  - Exact rationals (BigInt) and traditional fraction names (முந்திரி … முக்கால்)
 */
(function (root, factory) {
  const api = factory();
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Tamil = api;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  // ---------------------------------------------------------------- digits
  const DIGITS = ['௦', '௧', '௨', '௩', '௪', '௫', '௬', '௭', '௮', '௯'];
  const TEN = '௰', HUNDRED = '௱', THOUSAND = '௲';

  /** 1998 → "௧௯௯௮" (modern positional use of Tamil digits). */
  function toTamilDigits(value) {
    return String(value).replace(/[0-9]/g, (d) => DIGITS[+d]);
  }

  /** "௧௯௯௮" → "1998" (leaves other characters untouched). */
  function fromTamilDigits(text) {
    return String(text).replace(/[௦-௯]/g, (c) => String(DIGITS.indexOf(c)));
  }

  /** Traditional form for 1..999 (a leading 1 is not written before ௰ or ௱). */
  function traditionalBelowThousand(n) {
    let out = '';
    const h = Math.floor(n / 100), t = Math.floor((n % 100) / 10), u = n % 10;
    if (h) out += (h > 1 ? DIGITS[h] : '') + HUNDRED;
    if (t) out += (t > 1 ? DIGITS[t] : '') + TEN;
    if (u) out += DIGITS[u];
    return out;
  }

  /** Traditional form of a multiplier 1..99 placed before ௲ or ௱௲ ("1" is not written). */
  const multiplier = (k) => (k > 1 ? traditionalBelowThousand(k) : '');

  /**
   * Traditional (non-positional) Tamil numeral, following the book (printed p. 24):
   * Indian grouping, where a lakh (நூறாயிரம்) is written ௱௲ and each sign multiplies the group before it.
   *   1998 → ௲௯௱௯௰௮      25000 → ௨௰௫௲      100000 → ௱௲
   *   1122225 → ௰௧௱௲௨௰௨௲௨௱௨௰௫   (11 lakh, 22 thousand, 225)
   * There is no sign for கோடி or above; like the manuscripts, crores are written as a word.
   */
  function toTraditional(value) {
    let n = typeof value === 'bigint' ? value : BigInt(Math.trunc(Number(value)));
    if (n < 0n) return '-' + toTraditional(-n);
    if (n === 0n) return DIGITS[0];
    if (n >= 10000000n) {
      const crore = n / 10000000n, rest = n % 10000000n;
      return toTraditional(crore) + ' கோடி' + (rest ? ' ' + toTraditional(rest) : '');
    }
    const num = Number(n);
    const lakh = Math.floor(num / 100000), th = Math.floor(num / 1000) % 100, rest = num % 1000;
    let out = '';
    if (lakh) out += multiplier(lakh) + HUNDRED + THOUSAND;
    if (th) out += multiplier(th) + THOUSAND;
    if (rest) out += traditionalBelowThousand(rest);
    return out;
  }

  const SIGN_VALUE = { '௰': 10, '௱': 100, '௲': 1000 };

  /**
   * Parse a traditional numeral (or positional Tamil/ASCII digits) back to a BigInt.
   * Rule from the book: a sign multiplies the whole group written since the last sign at least as large,
   * so ௨௰௪௲ = (20+4)×1000 and ௰௧௱௲ = 11×100×1000. "கோடி" may separate a crore part.
   */
  function parseTraditional(text) {
    const s = String(text).replace(/\s+/g, '');
    if (!s) throw new Error('empty');
    const k = s.lastIndexOf('கோடி');
    if (k >= 0) {
      const left = s.slice(0, k), right = s.slice(k + 4);
      return (left ? parseTraditional(left) : 1n) * 10000000n + (right ? parseTraditional(right) : 0n);
    }
    if (/^[0-9௦-௯]+$/.test(s)) return BigInt(fromTamilDigits(s));
    if (!/^[௧-௯௰௱௲]+$/.test(s)) throw new Error('அனுமதிக்கப்படாத எழுத்து');
    if (/[௧-௯]{2}/.test(s)) throw new Error('இரண்டு இலக்கங்கள் அடுத்தடுத்து வரக்கூடாது (பழைய முறையில்)');
    const stack = []; // {val, mag}
    for (const ch of s) {
      const mag = SIGN_VALUE[ch];
      if (!mag) { stack.push({ val: BigInt(DIGITS.indexOf(ch)), mag: 0 }); continue; }
      let group = 0n, any = false;
      while (stack.length && stack[stack.length - 1].mag < mag) { group += stack.pop().val; any = true; }
      stack.push({ val: (any ? group : 1n) * BigInt(mag), mag });
    }
    return stack.reduce((a, x) => a + x.val, 0n);
  }

  // ------------------------------------------------------------ number words
  const UNITS = ['', 'ஒன்று', 'இரண்டு', 'மூன்று', 'நான்கு', 'ஐந்து', 'ஆறு', 'ஏழு', 'எட்டு', 'ஒன்பது'];
  const TEENS = ['பத்து', 'பதினொன்று', 'பன்னிரண்டு', 'பதின்மூன்று', 'பதினான்கு', 'பதினைந்து',
    'பதினாறு', 'பதினேழு', 'பதினெட்டு', 'பத்தொன்பது'];
  const TENS = ['', '', 'இருபது', 'முப்பது', 'நாற்பது', 'ஐம்பது', 'அறுபது', 'எழுபது', 'எண்பது', 'தொண்ணூறு'];
  const TENS_C = ['', '', 'இருபத்து', 'முப்பத்து', 'நாற்பத்து', 'ஐம்பத்து', 'அறுபத்து', 'எழுபத்து', 'எண்பத்து', 'தொண்ணூற்று'];
  const HUNDREDS = ['', 'நூறு', 'இருநூறு', 'முந்நூறு', 'நானூறு', 'ஐந்நூறு', 'அறுநூறு', 'எழுநூறு', 'எண்ணூறு', 'தொள்ளாயிரம்'];
  const HUNDREDS_C = ['', 'நூற்று', 'இருநூற்று', 'முந்நூற்று', 'நானூற்று', 'ஐந்நூற்று', 'அறுநூற்று', 'எழுநூற்று', 'எண்ணூற்று', 'தொள்ளாயிரத்து'];
  // n × 1000 for n = 1..9 (attributive forms)
  const UNIT_THOUSANDS = ['', 'ஓராயிரம்', 'இரண்டாயிரம்', 'மூவாயிரம்', 'நாலாயிரம்', 'ஐயாயிரம்',
    'ஆறாயிரம்', 'ஏழாயிரம்', 'எட்டாயிரம்', 'ஒன்பதாயிரம்'];
  const TEEN_THOUSANDS = ['பத்தாயிரம்', 'பதினோராயிரம்', 'பன்னிரண்டாயிரம்', 'பதின்மூவாயிரம்', 'பதினாலாயிரம்',
    'பதினைந்தாயிரம்', 'பதினாறாயிரம்', 'பதினேழாயிரம்', 'பதினெட்டாயிரம்', 'பத்தொன்பதாயிரம்'];

  const VOWEL_SIGN = { 'அ': '', 'ஆ': 'ா', 'இ': 'ி', 'ஈ': 'ீ', 'உ': 'ு', 'ஊ': 'ூ', 'எ': 'ெ', 'ஏ': 'ே', 'ஐ': 'ை', 'ஒ': 'ொ', 'ஓ': 'ோ', 'ஔ': 'ௌ' };
  const HARD = 'கசதப';

  /**
   * Join a combining form ending in "-u" (இருபத்து, நூற்று, ஆயிரத்து …) with the next word.
   *  - vowel-initial next word merges:  இருபத்து + ஒன்று → இருபத்தொன்று
   *  - hard-consonant next word doubles: நூற்று + பத்து → நூற்றுப் பத்து
   *  - otherwise a plain space:          இருபத்து + மூன்று → இருபத்து மூன்று
   */
  function join(comb, next, mergeVowel = true) {
    const first = next[0];
    if (mergeVowel && first in VOWEL_SIGN && comb.endsWith('ு')) {
      return comb.slice(0, -1) + VOWEL_SIGN[first] + next.slice(1);
    }
    if (HARD.includes(first)) return comb + first + '் ' + next;
    return comb + ' ' + next;
  }

  /** Words for 1..99. */
  function below100(n) {
    if (n < 10) return UNITS[n];
    if (n < 20) return TEENS[n - 10];
    const t = Math.floor(n / 10), u = n % 10;
    return u ? join(TENS_C[t], UNITS[u]) : TENS[t];
  }

  /** Words for 1..999. */
  function below1000(n) {
    const h = Math.floor(n / 100), r = n % 100;
    if (!h) return below100(r);
    if (!r) return HUNDREDS[h];
    return join(HUNDREDS_C[h], below100(r), r < 10);
  }

  /** n thousand, n in 1..99 (attributive "-ஆயிரம்" forms). */
  function thousandsWord(n) {
    if (n === 1) return 'ஆயிரம்';
    if (n < 10) return UNIT_THOUSANDS[n];
    if (n < 20) return TEEN_THOUSANDS[n - 10];
    const t = Math.floor(n / 10), u = n % 10;
    if (!u) return TENS[t].slice(0, -1) + 'ாயிரம்'; // இருபது → இருபதாயிரம்
    return join(TENS_C[t], UNIT_THOUSANDS[u]);
  }

  /** "…ம்" → "…த்து" (ஆயிரம் → ஆயிரத்து, இலட்சம் → இலட்சத்து). */
  function combining(word) {
    return word.endsWith('ம்') ? word.slice(0, -2) + 'த்து' : word;
  }

  /** Words for 1..99,999. */
  function below100000(n) {
    const th = Math.floor(n / 1000), r = n % 1000;
    if (!th) return below1000(r);
    const tw = thousandsWord(th);
    if (!r) return tw;
    return join(combining(tw), below1000(r), r < 10);
  }

  /**
   * Number → Tamil words (Indian grouping). Supports integers up to Number.MAX_SAFE_INTEGER.
   * options.oldLakh: use "நூறாயிரம்" (the older Tamil word) instead of "இலட்சம்".
   */
  function toWords(value, options = {}) {
    let n = Math.trunc(Number(value));
    if (!Number.isSafeInteger(n)) throw new Error('எண் மிகப் பெரியது');
    if (n === 0) return 'சுழியம்';
    if (n < 0) return 'கழித்தல் ' + toWords(-n, options);
    const lakhWord = options.oldLakh ? 'நூறாயிரம்' : 'இலட்சம்';

    const parts = [];
    const crore = Math.floor(n / 1e7);
    n %= 1e7;
    const lakh = Math.floor(n / 1e5);
    const rest = n % 1e5;
    if (crore) {
      const cw = (crore === 1 ? 'ஒரு' : toWords(crore, options)) + ' கோடி';
      parts.push(lakh || rest ? cw + 'யே' : cw);
    }
    if (lakh) {
      const lw = (lakh === 1 ? 'ஒரு' : below100(lakh)) + ' ' + lakhWord;
      parts.push(rest ? combining(lw) : lw);
    }
    if (rest) parts.push(below100000(rest));
    return parts.join(' ');
  }

  // ------------------------------------------------- English short-scale names
  const ILLIONS = ['thousand', 'million', 'billion', 'trillion', 'quadrillion', 'quintillion', 'sextillion',
    'septillion', 'octillion', 'nonillion', 'decillion', 'undecillion', 'duodecillion', 'tredecillion',
    'quattuordecillion', 'quindecillion', 'sexdecillion', 'septendecillion', 'octodecillion', 'novemdecillion'];
  const ILLION_UNITS = ['', 'un', 'duo', 'tre', 'quattuor', 'quin', 'sex', 'septen', 'octo', 'novem'];
  const ILLION_TENS = ['', '', 'vigint', 'trigint', 'quadragint', 'quinquagint', 'sexagint', 'septuagint', 'octogint', 'nonagint'];

  /**
   * English short-scale name of 10^exponent: 7 → "ten million", 210 → "one novemsexagintillion".
   * The n-th "-illion" is 10^(3n+3). Names up to vigintillion are dictionary words; above that the plain
   * Latin prefixes are used (other lists spell a few differently, e.g. "novensexagintillion").
   * Returns '' beyond 10^305 (past centillion).
   */
  function shortScaleName(exponent) {
    const e = Number(exponent);
    if (!Number.isInteger(e) || e < 0) return '';
    const lead = ['one', 'ten', 'one hundred'][e % 3];
    if (e < 3) return lead;
    const n = Math.floor(e / 3) - 1; // 0 = thousand, 1 = million …
    let word;
    if (n < ILLIONS.length) word = ILLIONS[n];
    else if (n < 100) word = ILLION_UNITS[n % 10] + ILLION_TENS[Math.floor(n / 10)] + 'illion';
    else if (n === 100) word = 'centillion';
    else return '';
    return lead + ' ' + word;
  }

  // --------------------------------------------------------------- rationals
  function gcd(a, b) {
    a = a < 0n ? -a : a; b = b < 0n ? -b : b;
    while (b) [a, b] = [b, a % b];
    return a;
  }
  function frac(n, d = 1n) {
    n = BigInt(n); d = BigInt(d);
    if (d === 0n) throw new Error('வகுத்தி சுழியம்');
    if (d < 0n) { n = -n; d = -d; }
    const g = gcd(n, d) || 1n;
    return { n: n / g, d: d / g };
  }
  const add = (a, b) => frac(a.n * b.d + b.n * a.d, a.d * b.d);
  const sub = (a, b) => frac(a.n * b.d - b.n * a.d, a.d * b.d);
  const mul = (a, b) => frac(a.n * b.n, a.d * b.d);
  const div = (a, b) => frac(a.n * b.d, a.d * b.n);
  const cmp = (a, b) => { const x = a.n * b.d - b.n * a.d; return x < 0n ? -1 : x > 0n ? 1 : 0; };
  const toNumber = (a) => Number(a.n) / Number(a.d);
  const floorDiv = (a, b) => { const q = a / b; return (a % b !== 0n && (a < 0n) !== (b < 0n)) ? q - 1n : q; };

  /**
   * Parse "3/4", "2 1/4", "1.25", "௧/௪", "0.3" into an exact rational.
   */
  function parseFraction(text) {
    let s = fromTamilDigits(String(text)).trim().replace(/,/g, '');
    if (!s) throw new Error('மதிப்பை உள்ளிடவும்');
    let m;
    if ((m = /^(-)?(\d+)\s+(\d+)\s*\/\s*(\d+)$/.exec(s))) {
      const r = add(frac(m[2]), frac(m[3], m[4]));
      return m[1] ? frac(-r.n, r.d) : r;
    }
    if ((m = /^(-?\d+)\s*\/\s*(\d+)$/.exec(s))) return frac(m[1], m[2]);
    if ((m = /^(-)?(\d*)(?:\.(\d+))?$/.exec(s)) && (m[2] || m[3])) {
      const whole = m[2] || '0', dec = m[3] || '';
      const r = frac(BigInt(whole + dec), 10n ** BigInt(dec.length));
      return m[1] ? frac(-r.n, r.d) : r;
    }
    throw new Error('புரியவில்லை: "' + text + '" — 3/4, 2 1/4, 0.3 போல எழுதவும்');
  }

  // ---------------------------------------------- traditional fraction names
  // Values in முந்திரி (1/320) units. Symbols from Unicode "Tamil Supplement" (U+11FC0…).
  const F = {
    'முக்கால்': { v: 240, sym: '\u{11FD3}', en: 'three quarters' },
    'அரை': { v: 160, sym: '\u{11FD1}', en: 'half' },
    'கால்': { v: 80, sym: '\u{11FD0}', en: 'quarter' },
    'மூன்று வீசம்': { v: 60, sym: '\u{11FCE}', en: 'three sixteenths' },
    'அரைக்கால்': { v: 40, sym: '\u{11FCC}', en: 'one eighth' },
    'வீசம்': { v: 20, sym: '\u{11FC9}', en: 'one sixteenth' },
    'முக்கால் வீசம்': { v: 15, sym: '\u{11FC7}', en: 'three sixty-fourths' },
    'அரை வீசம்': { v: 10, sym: '\u{11FC5}', en: 'one thirty-second' },
    'கால் வீசம்': { v: 5, sym: '\u{11FC3}', en: 'one sixty-fourth' },
    'நான்கு மா': { v: 64, sym: '\u{11FCF}', en: 'one fifth' },
    'மும்மா': { v: 48, sym: '\u{11FCD}', en: 'three twentieths' },
    'இருமா': { v: 32, sym: '\u{11FCB}', en: 'one tenth' },
    'மா': { v: 16, sym: '\u{11FC8}', en: 'one twentieth' },
    'முக்காணி': { v: 12, sym: '\u{11FC6}', en: 'three eightieths' },
    'அரைமா': { v: 8, sym: '\u{11FC4}', en: 'one fortieth' },
    'காணி': { v: 4, sym: '\u{11FC2}', en: 'one eightieth' },
    'அரைக்காணி': { v: 2, sym: '\u{11FC1}', en: 'one hundred-sixtieth' },
    'முந்திரி': { v: 1, sym: '\u{11FC0}', en: 'one three-hundred-twentieth' },
  };
  const KIZH = '\u{11FD4}';

  /** Reference list of the மேல்வாய் (upper) fractions, largest first. */
  const UPPER_FRACTIONS = Object.entries(F)
    .map(([name, o]) => ({ name, en: o.en, symbol: o.sym, value: frac(o.v, 320) }))
    .sort((a, b) => cmp(b.value, a.value));

  /** Decompose k ∈ [0,320) முந்திரி units using the மா–காணி–முந்திரி ladder. */
  function ladder(k) {
    const parts = [];
    const q = Math.floor(k / 80); k %= 80;
    if (q) parts.push(['', 'கால்', 'அரை', 'முக்கால்'][q]);
    const m = Math.floor(k / 16); k %= 16;
    if (m) parts.push(['', 'மா', 'இருமா', 'மும்மா', 'நான்கு மா'][m]);
    const c = Math.floor(k / 4); k %= 4;
    if (c) parts.push(['', 'காணி', 'அரைமா', 'முக்காணி'][c]);
    if (k === 1) parts.push('முந்திரி');
    if (k === 2) parts.push('அரைக்காணி');
    if (k === 3) parts.push('அரைக்காணி', 'முந்திரி');
    return parts;
  }

  /** Decompose k sixty-fourths (0..63) with the கால் – வீசம் – கால் வீசம் ladder. */
  function sixtyFourthsLadder(s) {
    const parts = [];
    const q = Math.floor(s / 16); s %= 16;
    if (q) parts.push(['', 'கால்', 'அரை', 'முக்கால்'][q]);
    const v = Math.floor(s / 4); s %= 4;
    if (v) parts.push(['', 'வீசம்', 'அரைக்கால்', 'மூன்று வீசம்'][v]);
    if (s) parts.push(['', 'கால் வீசம்', 'அரை வீசம்', 'முக்கால் வீசம்'][s]);
    return parts;
  }

  /**
   * Express a non-negative rational in traditional Tamil fraction words.
   * Returns { whole, parts:[{name, symbol, lower}], remainder (rational, < 1/102400), exact }.
   *  - multiples of 1/64 use கால் / அரைக்கால் / வீசம் / கால் வீசம் (e.g. 3/16 → மூன்று வீசம், 7/8 → முக்கால் அரைக்கால்)
   *  - everything else uses the 1/320 ladder (கால், மா, காணி, முந்திரி)
   *  - anything below one முந்திரி goes to the கீழ்வாய் (lower) ladder: கீழ் அரை, கீழ் மா …
   * The book's own example (printed p. 41): 24/25 = முக்கால் நான்கு மா அரைக்காணி முந்திரி கீழ் நான்கு மா.
   */
  function toTraditionalFraction(r) {
    if (r.n < 0n) throw new Error('எதிர்மறை எண் வேண்டாம்');
    const whole = floorDiv(r.n, r.d);
    let f = sub(r, frac(whole));
    const parts = [];
    const push = (name, lower) => parts.push({ name, symbol: (lower ? KIZH : '') + F[name].sym, lower });

    const s64 = mul(f, frac(64));
    if (s64.d === 1n) {
      sixtyFourthsLadder(Number(s64.n)).forEach((n) => push(n, false));
      return { whole, parts, remainder: frac(0), exact: true };
    }
    const u = mul(f, frac(320));
    const k = floorDiv(u.n, u.d);
    ladder(Number(k)).forEach((n) => push(n, false));
    f = sub(u, frac(k)); // fraction of one முந்திரி
    if (f.n !== 0n) {
      const u2 = mul(f, frac(320));
      const k2 = floorDiv(u2.n, u2.d);
      ladder(Number(k2)).forEach((n) => push(n, true));
      f = mul(sub(u2, frac(k2)), frac(1, 320 * 320)); // back to absolute value
    }
    return { whole, parts, remainder: f, exact: f.n === 0n };
  }

  /** Render the result of toTraditionalFraction as words, e.g. "2 முக்கால் மா" */
  function fractionWords(res, { approx = true } = {}) {
    const words = res.parts.map((p) => (p.lower ? 'கீழ் ' : '') + p.name);
    const out = [];
    if (res.whole > 0n || !words.length) out.push(res.whole.toString());
    out.push(...words);
    let s = out.join(' ');
    if (!res.exact && approx) s += ' (ஏறக்குறைய)';
    return s;
  }

  /** Symbols string, e.g. "௨ 𑿓𑿈" */
  function fractionSymbols(res) {
    const w = res.whole > 0n || !res.parts.length ? toTamilDigits(res.whole.toString()) : '';
    return (w + (w && res.parts.length ? ' ' : '') + res.parts.map((p) => p.symbol).join('')).trim();
  }

  /** Format a rational as "a/b" or "w a/b". */
  function fracToString(r) {
    if (r.d === 1n) return r.n.toString();
    const w = floorDiv(r.n, r.d);
    const rem = r.n - w * r.d;
    return w ? `${w} ${rem}/${r.d}` : `${r.n}/${r.d}`;
  }

  return {
    DIGITS, toTamilDigits, fromTamilDigits, toTraditional, parseTraditional,
    toWords, join, shortScaleName,
    frac, add, sub, mul, div, cmp, toNumber, parseFraction, fracToString,
    UPPER_FRACTIONS, KIZH, toTraditionalFraction, fractionWords, fractionSymbols,
  };
});

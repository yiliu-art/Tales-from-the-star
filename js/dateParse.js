/*
 * Birth-date parsing for scene 2, shared by the voice and the typed box.
 *
 *   parseBirthDate(text) -> { month, day, year|null } or null
 *
 * Takes what speech recognition hears ("march 5th 1998", "the fifth of march",
 * "twenty first of june nineteen ninety", "may twenty first") and what people
 * type ("5 March 1998", "mar 5", "05/03/1998", "1998-03-05", "5.3.98").
 *
 * All-number dates are read day first (5/3 is 5 March), as in Italy and most of
 * Europe, unless that cannot be a date and the other way round can (3/25 is
 * 25 March). The year is optional; only month and day decide the sign.
 */
(function () {
  'use strict';

  const MONTHS = ['january', 'february', 'march', 'april', 'may', 'june',
                  'july', 'august', 'september', 'october', 'november', 'december'];
  // Short forms people type. 'may' is already whole; 'mar' must not catch 'march' twice.
  const MONTH_SHORT = { jan: 1, feb: 2, mar: 3, apr: 4, jun: 6, jul: 7, aug: 8,
                        sep: 9, sept: 9, oct: 10, nov: 11, dec: 12 };

  const UNITS = { zero: 0, oh: 0, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6,
    seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12, thirteen: 13,
    fourteen: 14, fifteen: 15, sixteen: 16, seventeen: 17, eighteen: 18, nineteen: 19,
    first: 1, second: 2, third: 3, fourth: 4, fifth: 5, sixth: 6, seventh: 7,
    eighth: 8, ninth: 9, tenth: 10, eleventh: 11, twelfth: 12, thirteenth: 13,
    fourteenth: 14, fifteenth: 15, sixteenth: 16, seventeenth: 17, eighteenth: 18,
    nineteenth: 19 };
  const TENS = { twenty: 20, thirty: 30, forty: 40, fifty: 50, sixty: 60, seventy: 70,
    eighty: 80, ninety: 90, twentieth: 20, thirtieth: 30 };

  const DAYS_IN = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];

  function valid(month, day) {
    return month >= 1 && month <= 12 && day >= 1 && day <= DAYS_IN[month - 1];
  }

  function fullYear(y) {
    if (y == null) return null;
    if (y >= 1900 && y <= 2099) return y;
    if (y >= 0 && y <= 99) {
      const now = new Date().getFullYear() % 100;
      return y <= now ? 2000 + y : 1900 + y;
    }
    return null;
  }

  /** Spoken number words to numerals: "twenty first" -> 21, "nineteen ninety eight" -> 1998. */
  function wordsToNumbers(tokens) {
    // First pass: each word to a number where it is one.
    const vals = tokens.map((w) => {
      if (/^\d+(st|nd|rd|th)?$/.test(w)) return { n: parseInt(w, 10), digits: w.replace(/\D/g, '').length };
      if (w in UNITS) return { n: UNITS[w], word: true };
      if (w in TENS) return { n: TENS[w], word: true, tens: true };
      if (w === 'hundred') return { hundred: true };
      if (w === 'thousand') return { thousand: true };
      return null;
    });
    const out = [];
    for (let i = 0; i < tokens.length; i++) {
      const v = vals[i];
      if (!v) { out.push(tokens[i]); continue; }
      // Numerals stay as typed, so "01" keeps its two digits and reads as a year.
      if (v.digits) { out.push(tokens[i].replace(/\D/g, '')); continue; }
      // "two thousand (and) five" / "two thousand twenty"
      if (v.word && vals[i + 1] && vals[i + 1].thousand) {
        let n = v.n * 1000; let j = i + 2;
        if (tokens[j] === 'and') j++;
        if (vals[j] && vals[j].tens && vals[j + 1] && vals[j + 1].word && !vals[j + 1].tens && vals[j + 1].n < 10) { n += vals[j].n + vals[j + 1].n; j += 2; }
        else if (vals[j] && vals[j].word) { n += vals[j].n; j++; }
        out.push(String(n)); i = j - 1; continue;
      }
      // "twenty first", "thirty one"
      let n = v.n; let j = i + 1;
      if (v.tens && vals[j] && vals[j].word && !vals[j].tens && vals[j].n > 0 && vals[j].n < 10) { n += vals[j].n; j++; }
      // "nineteen ninety eight", "nineteen oh five": a 10-20 lead then 0-99 makes a year
      if (v.word && !v.tens && n >= 10 && n <= 20 && vals[j] && vals[j].word) {
        let rest = vals[j].n; let k = j + 1;
        if (vals[j].tens && vals[k] && vals[k].word && !vals[k].tens && vals[k].n < 10) { rest += vals[k].n; k++; }
        else if (vals[j].n === 0 && vals[k] && vals[k].word && vals[k].n < 10) { rest = vals[k].n; k++; }
        if (rest <= 99 && (vals[j].tens || vals[j].n === 0 || rest >= 10)) { out.push(String(n * 100 + rest)); i = k - 1; continue; }
      }
      out.push(String(n)); i = j - 1;
    }
    return out;
  }

  function parseBirthDate(input) {
    if (!input) return null;
    let t = String(input).toLowerCase().trim();

    // All-number forms first, before words are touched.
    let m = t.match(/\b(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})\b/);            // 1998-03-05
    if (m) {
      const [y, mo, d] = [+m[1], +m[2], +m[3]];
      if (valid(mo, d)) return { month: mo, day: d, year: fullYear(y) };
    }
    m = t.match(/\b(\d{1,2})[-/.](\d{1,2})(?:[-/.](\d{2}|\d{4}))?\b/);       // 05/03/1998, 5.3, 3/25/98
    if (m) {
      const a = +m[1], b = +m[2], y = m[3] != null ? fullYear(+m[3]) : null;
      if (valid(b, a)) return { month: b, day: a, year: y };               // day first
      if (valid(a, b)) return { month: a, day: b, year: y };               // or month first when it must be
    }

    // Words: tidy, split, turn spoken numbers into numerals.
    t = t.replace(/[,]/g, ' ').replace(/(\d)(st|nd|rd|th)\b/g, '$1').replace(/-/g, ' ');
    const tokens = wordsToNumbers(t.split(/\s+/).filter(Boolean));

    // Month by name or short form.
    let month = null; let monthAt = -1;
    tokens.forEach((w, i) => {
      if (month) return;
      const clean = w.replace(/\.$/, '');
      const full = MONTHS.indexOf(clean);
      if (full !== -1) { month = full + 1; monthAt = i; return; }
      if (clean in MONTH_SHORT) { month = MONTH_SHORT[clean]; monthAt = i; }
    });

    const nums = tokens.map((w, i) => ({ n: /^\d+$/.test(w) ? +w : null, i, len: w.length }))
                       .filter((x) => x.n != null);
    if (!month) {
      // Two bare numbers ("5 3 1998" typed with spaces): day then month.
      const small = nums.filter((x) => x.len <= 2);
      if (small.length >= 2) {
        const a = small[0].n, b = small[1].n;
        const year = nums.find((x) => x.len === 4 || (x.i > small[1].i && x.len === 2));
        const y = year ? fullYear(year.n) : null;
        if (valid(b, a)) return { month: b, day: a, year: y };
        if (valid(a, b)) return { month: a, day: b, year: y };
      }
      return null;
    }

    // The year is a four-digit number, or a two-digit one after the day.
    const yearTok = nums.find((x) => x.len === 4 && fullYear(x.n));
    // The day: a 1-2 digit number, preferring the one nearest the month name.
    const dayCands = nums.filter((x) => x.len <= 2 && x.n >= 1 && x.n <= 31)
                         .sort((p, q) => Math.abs(p.i - monthAt) - Math.abs(q.i - monthAt));
    const dayTok = dayCands[0];
    if (!dayTok || !valid(month, dayTok.n)) return null;
    let year = yearTok ? yearTok.n : null;
    if (year == null) {
      const two = nums.find((x) => x !== dayTok && x.len === 2 && x.i > Math.max(dayTok.i, monthAt));
      if (two) year = fullYear(two.n);
    }
    return { month, day: dayTok.n, year };
  }

  const api = { parseBirthDate };
  if (typeof window !== 'undefined') window.DateParse = api;
  if (typeof module !== 'undefined') module.exports = api;
})();

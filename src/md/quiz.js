/**
 * Checkpoint blocks. In a lesson:
 *
 *   ```quiz
 *   title: Checkpoint 1
 *   points: 2                     (default points per question; 1 if omitted)
 *
 *   1. What is $2x$ when $x = 5$?
 *      - [ ] 7
 *      - [x] 10
 *      - [ ] 25
 *      > Multiply: $2 \cdot 5 = 10$.        (explanation shown after checking)
 *
 *   2. [3 pts] Solve $3x = 12$.
 *      = 4                                  (typed answer; alternatives with |)
 *      ~ 0.01                               (tolerance for numbers; optional)
 *      > Divide both sides by 3.
 *
 *   3. Which are prime? (pick every one)
 *      - [x] 2
 *      - [x] 3
 *      - [ ] 4
 *   ```
 *
 * One [x] → single choice. Several → pick all that apply. A `=` line → typed.
 * Numbers are compared as numbers ("1,200" = "1200" = "$1200"). Expressions
 * like `3x - 12` are compared as math, in any order and spacing, as long as
 * the student's answer is simplified (see "algebra answers" below). Anything
 * else as trimmed, case-insensitive text.
 */

export function parseQuiz(text, index = 0) {
  const lines = String(text || '').replace(/\r/g, '').split('\n');
  const quiz = { id: `quiz-${index + 1}`, title: '', points: 1, questions: [] };
  let q = null;
  const flush = () => { if (q) { finishQuestion(q, quiz.points); quiz.questions.push(q); q = null; } };

  for (const raw of lines) {
    const line = raw.replace(/\t/g, '    ');
    const t = line.trim();
    if (!q) {
      const meta = /^(title|points|shuffle):\s*(.*)$/i.exec(t);
      if (meta) { const k = meta[1].toLowerCase(); quiz[k] = k === 'points' ? Number(meta[2]) || 1 : meta[2]; continue; }
    }
    const qm = /^(\d+)[.)]\s+(.*)$/.exec(t);
    if (qm) { flush(); q = { n: quiz.questions.length + 1, prompt: [qm[2]], choices: [], answers: null, tol: null, explain: [], points: null }; continue; }
    if (!q) continue;
    let m;
    if ((m = /^-\s*\[( |x|X)\]\s*(.*)$/.exec(t))) { q.choices.push({ text: m[2], correct: m[1].toLowerCase() === 'x' }); continue; }
    if ((m = /^=\s*(.*)$/.exec(t))) { q.answers = m[1].split('|').map((s) => s.trim()).filter(Boolean); continue; }
    if ((m = /^~\s*(.*)$/.exec(t))) { q.tol = Number(m[1]); continue; }
    if ((m = /^>\s?(.*)$/.exec(t))) { q.explain.push(m[1]); continue; }
    if (t === '') { if (q.choices.length === 0 && q.answers === null && q.explain.length === 0) q.prompt.push(''); continue; }
    if (q.explain.length) q.explain.push(t);
    else if (q.choices.length === 0 && q.answers === null) q.prompt.push(t);
  }
  flush();
  if (!quiz.title) quiz.title = `Checkpoint ${index + 1}`;
  quiz.possible = quiz.questions.reduce((n, x) => n + x.points, 0);
  return quiz;
}

function finishQuestion(q, defaultPoints) {
  let prompt = q.prompt.join('\n').trim();
  const pm = /^\[(\d+(?:\.\d+)?)\s*pts?\]\s*/i.exec(prompt);
  if (pm) { q.points = Number(pm[1]); prompt = prompt.slice(pm[0].length); }
  if (q.points == null) q.points = defaultPoints;
  q.prompt = prompt;
  q.explain = q.explain.join('\n').trim();
  const nCorrect = q.choices.filter((c) => c.correct).length;
  q.type = q.choices.length ? (nCorrect > 1 ? 'multi' : 'choice') : 'input';
  q.id = `q${q.n}`;
}

/* ── grading ──────────────────────────────────────────────────────── */
const normText = (s) => String(s || '').trim().toLowerCase().replace(/\s+/g, ' ');
const toNumber = (s) => {
  const t = String(s || '').trim().replace(/[$,\s]/g, '').replace(/%$/, '');
  if (t === '' || !/^[-+]?(\d+\.?\d*|\.\d+)(e[-+]?\d+)?$/i.test(t)) {
    const frac = /^([-+]?\d+)\s*\/\s*(\d+)$/.exec(String(s || '').trim());
    if (frac && Number(frac[2]) !== 0) return Number(frac[1]) / Number(frac[2]);
    return NaN;
  }
  return Number(t);
};

/* ── algebra answers ──────────────────────────────────────────────────
   A typed answer like `3x + 12` or `x^2 - 5x` is compared as math, not as
   text: `3x+12`, `12 + 3x`, `3·x + 12` and `+12+3x` all match. Only a
   SIMPLIFIED answer counts — no parentheses (`3(x + 4)` is the question,
   not the answer) and no like terms left uncombined (`3x + 4 + 8`).
   Works for any letters (`2a + 2b`), powers (`x^2`, `x²`), and fraction or
   decimal coefficients (`x/2`, `1/2x`, `0.5x`). Kicks in only when the
   expected answer has a letter AND a digit or an operator in it, so word
   answers ("no solution") still compare as text. */
const ALGEBRA_EXPECTED = /[a-z]/i;
const ALGEBRA_SHAPE = /[0-9+\-−–^²³\/]/;
function cleanAlgebra(s) {
  return String(s || '').replace(/\$/g, '').replace(/\\cdot|\\times/g, '').replace(/[−–]/g, '-').replace(/[·×*]/g, '')
    .replace(/²/g, '^2').replace(/³/g, '^3').replace(/\\?\{|\\?\}/g, '').replace(/\s+/g, '').toLowerCase();
}
const NUM = '(?:\\d+\\.?\\d*|\\.\\d+)';
const TERM = new RegExp(`^([+-]?)(${NUM}(?:\\/${NUM})?)?((?:[a-z](?:\\^\\d+)?)*)(?:\\/(${NUM}))?$`);
const numOf = (s) => { if (!s) return 1; const [a, b] = s.split('/'); return b === undefined ? Number(a) : Number(a) / Number(b); };
/** "3x - 12" → { terms: Map(key → coefficient), dup } — or null if it isn't a plain sum of terms. */
export function parsePoly(s) {
  const t = cleanAlgebra(s);
  if (!t || /[^0-9a-z.^\/+-]/.test(t) || /[+-]{2}|[+-]$/.test(t)) return null;
  const chunks = t.match(/[+-]?[^+-]+/g);
  if (!chunks || chunks.join('') !== t) return null;
  const terms = new Map();
  let dup = false;
  for (const c of chunks) {
    const m = TERM.exec(c);
    if (!m || (!m[2] && !m[3])) return null;
    let coef = numOf(m[2]) / (m[4] ? Number(m[4]) : 1);
    if (!Number.isFinite(coef)) return null;
    if (m[1] === '-') coef = -coef;
    const pw = {};
    for (const v of (m[3] || '').match(/[a-z](?:\^\d+)?/g) || []) pw[v[0]] = (pw[v[0]] || 0) + (v.length > 1 ? Number(v.slice(2)) : 1);
    const key = Object.keys(pw).sort().map((v) => (pw[v] ? `${v}^${pw[v]}` : '')).join('');
    if (terms.has(key)) dup = true;
    terms.set(key, (terms.get(key) || 0) + coef);
  }
  return { terms, dup };
}
function sameAlgebra(expected, given) {
  const a = parsePoly(expected), b = parsePoly(given);
  if (!a || !b || b.dup) return false;
  const keys = new Set([...a.terms.keys(), ...b.terms.keys()]);
  for (const k of keys) if (Math.abs((a.terms.get(k) || 0) - (b.terms.get(k) || 0)) > 1e-9) return false;
  return true;
}
const isAlgebra = (a) => ALGEBRA_EXPECTED.test(cleanAlgebra(a)) && ALGEBRA_SHAPE.test(cleanAlgebra(a)) && parsePoly(a) !== null;

/** Is this response right? `given` is a choice index, an array of indexes, or a string. */
export function grade(q, given) {
  if (q.type === 'choice') return q.choices[given]?.correct === true;
  if (q.type === 'multi') {
    const set = new Set(given || []);
    return q.choices.every((c, i) => c.correct === set.has(i));
  }
  const g = String(given || '');
  return q.answers.some((a) => {
    const an = toNumber(a), gn = toNumber(g);
    if (!Number.isNaN(an) && !Number.isNaN(gn)) return Math.abs(an - gn) <= (q.tol ?? Math.max(1e-9, Math.abs(an) * 1e-6));
    if (isAlgebra(a)) return sameAlgebra(a, g);
    return normText(a) === normText(g);
  });
}

/** What to show as "the answer" once a question is closed. */
export function answerText(q) {
  if (q.type === 'input') return q.answers[0];
  return q.choices.filter((c) => c.correct).map((c) => c.text).join(' · ');
}

// Teaches the app from the practice lines in training/: npm run train
//
// 1. Which question a client is asking (src/kinds.js, for the answer cards). Reads questions.tsv ("kind<TAB>line"),
//    everyday.tsv ("type<TAB>line": talk no card should pop up for), real.tsv (either sort, as phones really heard them,
//    "none" for everyday talk) and titles.tsv (how plans title their cards). Those last two count for more. Writes
//    src/kinds-data.js, then scores it on held-out.tsv, lines it never learns from.
// 2. Which thing to find out is being talked about (src/asks.js, for the "Still to confirm" boxes). Reads asks.tsv
//    ("topic<TAB>ask|tell|box<TAB>line") and writes src/asks-data.js. Its score is on lines left out in turn.
//
// The maths is a ridge regression (one score per kind, less the score for everyday talk), solved in a few seconds.
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const arg = (name, or) => { const i = process.argv.indexOf('--' + name); return i < 0 ? or : process.argv[i + 1]; };
const dir = path.resolve(ROOT, arg('from', 'training')), only = arg('only', '');
const STAY = +arg('stay', 3);      // how hard to hold the weights down: higher = calmer, less sure of itself
const SEEN = +arg('seen', 3);      // a word has to turn up in this many lines to count (a pair of words, one more)
const REAL = +arg('real', 3);      // how many made-up lines a real line or a title is worth
const BOX = +arg('box', 2);        // …or a box's own wording ("Friday closing time")
const KEEP = +arg('keep', 25000), WHOLE = +arg('whole', 2);   // how many weights to ship, and how strong a feature's best one must be to keep the feature
const text = f => fs.readFileSync(f, 'utf8').replace(/\r/g, ''), read = f => text(f).split('\n').filter(l => l.includes('\t')).map(l => l.split('\t'));
const from = (...files) => files.map(f => path.join(dir, f)), subjects = path.join(ROOT, 'src/subjects.js');
const hash = files => createHash('sha256').update([...files, subjects].map(text).join('\0')).digest('hex').slice(0, 12);
const { features, pack, hearer } = await import(pathToFileURL(path.join(ROOT, 'src/kinds.js')));

/* Learn from lines ([kind or 'none', text, how many lines it's worth]) and write the weights to file. */
function learn({ lines, feats, keep, file, made, about }) {
  const kinds = [...new Set(lines.map(l => l[0]))].filter(k => k !== 'none').sort(), K = kinds.length + 1;
  const seen = new Map(); for (const [, t] of lines) for (const n of feats(t, () => 1).keys()) seen.set(n, (seen.get(n) || 0) + 1);
  const isWord = n => !/^[@*]/.test(n), rare = n => !isWord(n) ? 1 : seen.get(n) >= SEEN + (n.includes(' ') ? 1 : 0) ? Math.round(10 * Math.log((lines.length + 1) / seen.get(n))) / 10 : 0;
  // Solve for the weights using only the given features. X is sparse: [feature, value] per line.
  function solve(use) {
    const ids = new Map(), X = lines.map(([, t]) => { const at = [], by = []; for (const [n, v] of feats(t, n => use && isWord(n) && !use.has(n) ? 0 : rare(n))) { if (use && !use.has(n)) continue; if (!ids.has(n)) ids.set(n, ids.size); at.push(ids.get(n)); by.push(v); } return [at, by]; });
    const N = lines.length, F = ids.size, y = lines.map(l => l[0] === 'none' ? K - 1 : kinds.indexOf(l[0]));
    const down = V => { const U = new Float64Array(F * K); X.forEach(([at, by], i) => { for (let j = 0; j < at.length; j++) for (let k = 0; k < K; k++) U[at[j] * K + k] += by[j] * V[i * K + k]; }); return U; };
    const times = V => { const U = down(V), R = new Float64Array(N * K); X.forEach(([at, by], i) => { for (let k = 0; k < K; k++) { let s = STAY / lines[i][2] * V[i * K + k]; for (let j = 0; j < at.length; j++) s += by[j] * U[at[j] * K + k]; R[i * K + k] = s; } }); return R; };
    const dot = (A, B) => { const s = new Float64Array(K); for (let i = 0; i < N * K; i++) s[i % K] += A[i] * B[i]; return s; };
    const A = new Float64Array(N * K), R = new Float64Array(N * K); y.forEach((k, i) => { R[i * K + k] = 1; });
    let P = R.slice(), rr = dot(R, R);
    for (let step = 0; step < 200 && Math.max(...rr) > 1e-5; step++) {   // conjugate gradients, one per kind, side by side
      const Q = times(P), pq = dot(P, Q), a = rr.map((r, k) => r / (pq[k] || 1));
      for (let i = 0; i < N * K; i++) { A[i] += a[i % K] * P[i]; R[i] -= a[i % K] * Q[i]; }
      const now = dot(R, R); for (let i = 0; i < N * K; i++) P[i] = R[i] + now[i % K] / (rr[i % K] || 1) * P[i]; rr = now;
    }
    const W = down(A); return [...ids].map(([n, i]) => [n, Array.from({ length: K }, (_, k) => W[i * K + k])]);
  }
  // Keep the weights that matter, then solve again with just those features so they make up for the ones that went.
  const strength = w => Math.max(...w.map(Math.abs));
  const ranked = r => r.flatMap(x => x[1].map(Math.abs)).sort((a, b) => b - a), nth = (l, n) => l[Math.min(Math.floor(n), l.length - 1)];
  let rows = solve(), least = nth(ranked(rows), keep);
  rows = solve(new Set(rows.filter(r => strength(r[1]) >= least * WHOLE).map(r => r[0]))); least = nth(ranked(rows), keep);
  const step = nth(ranked(rows), keep * .001) / 26;
  rows = rows.map(([n, w]) => [n, rare(n), w.map(x => Math.abs(x) < least ? 0 : Math.max(-26, Math.min(26, Math.round(x / step))) || 0)]).filter(r => r[2].some(Boolean)).sort((a, b) => a[0] < b[0] ? -1 : 1);
  const data = { KINDS: kinds, STEP: +step.toPrecision(4), TABLE: pack(rows) };
  if (file) {
    fs.writeFileSync(file, `// Made by scripts/train-kinds.mjs from training/ and subjects.js. Don't edit it by hand: change those, then "npm run train".\n// ${about}\n` +
      `// One row per feature: its name, how rare it is, then a letter for the kind and a letter for the weight (z most for, Z most against).\n` +
      `export const MADE_FROM = '${made}';\nexport const KINDS = ${JSON.stringify(kinds)};\nexport const STEP = ${data.STEP};\nexport const TABLE = \`${data.TABLE}\`;\n`);
    console.log(`${path.basename(file)}: ${lines.length} practice lines, ${kinds.length} kinds → ${rows.length} features, ${rows.reduce((s, r) => s + r[2].filter(Boolean).length, 0)} weights, ${(fs.statSync(file).size / 1024).toFixed(0)} KB`);
  }
  return data;
}

/* 1. Questions and worries, for the answer cards */
if (!only || only === 'kinds') {
  const out = path.resolve(ROOT, arg('to', 'src/kinds-data.js')), files = from('questions.tsv', 'everyday.tsv', 'real.tsv', 'titles.tsv'), [questions, everyday, real, titles] = files;
  const lines = [...read(questions).map(l => [...l, 1]), ...read(everyday).map(([, t]) => ['none', t, 1]), ...[...read(real), ...read(titles)].map(l => [...l, REAL])];
  const data = learn({ lines, feats: features, keep: KEEP, file: out, made: hash(files), about: 'Which common question or worry a line is: see kinds.js.' });
  score(hearer(data), data.KINDS);
}

/* 2. Things to find out, for the "Still to confirm" boxes */
if (!only || only === 'asks') {
  const out = path.resolve(ROOT, arg('to-asks', 'src/asks-data.js')), files = from('asks.tsv', 'questions.tsv', 'everyday.tsv'), [asks, questions, everyday] = files;
  if (!fs.existsSync(out)) fs.writeFileSync(out, "export const MADE_FROM = '', KINDS = [], STEP = 1, TABLE = '';\n");
  const { asksFeatures } = await import(pathToFileURL(path.join(ROOT, 'src/asks.js')));
  const said = read(asks), topics = said.map(([k, sort, t]) => [k, t, sort === 'box' ? BOX : 1]), keep = +arg('keep-asks', 24000);
  // What's none of them: a client's questions about you (bar the ones that sound the same: "how long does it take"), and
  // everyday talk, bar the lines that sound like someone answering one of these.
  const ALIKE = new Set(['price', 'time', 'start', 'paying', 'reviews', 'password', 'contract', 'number', 'tech', 'already']);
  const others = read(questions).filter(([k]) => !ALIKE.has(k)).map(([, t]) => ['none', t, .5]);
  const rough = hearer(learn({ lines: [...topics, ...others], feats: asksFeatures, keep }), asksFeatures);
  const sorts = { chat: 9, 'seller-says': .5, 'yes-no': 9, 'says-no': 9 };
  const talk = read(everyday).filter(([sort, t]) => Math.max(...rough(t)) < (sorts[sort] || .25)).map(([, t]) => ['none', t, 1]), lines = [...topics, ...others, ...talk];
  if (process.argv.includes('--folds')) {   // every line left out once, a fifth at a time
    const heard = []; for (let f = 0; f < 5; f++) {
      const { KINDS, ...table } = learn({ lines: lines.filter((l, i) => i % 5 !== f), feats: asksFeatures, keep }), hear = hearer({ KINDS, ...table }, asksFeatures);
      lines.forEach((l, i) => { if (i % 5 !== f) return; const q = hear(l[1]), top = Math.max(...q); heard.push({ sort: l[0] === 'none' ? 'none' : said[i][1], right: KINDS[q.indexOf(top)] === l[0], top }); });
    }
    for (const sort of ['ask', 'tell', 'box', 'none']) {
      const h = heard.filter(x => x.sort === sort), pct = f => Math.round(100 * h.filter(f).length / h.length) + '%';
      console.log(`  ${sort} (${h.length}): best is right ${pct(x => x.right)}; ` + [.2, .3, .4, .5].map(b => `over ${b} ${pct(x => x.top >= b && x.right)} right ${pct(x => x.top >= b && !x.right)} wrong`).join('; '));
    }
  }
  learn({ lines, feats: asksFeatures, keep, file: out, made: hash(files), about: 'Which thing to find out a line is about: see asks.js.' });
}

function score(hearKinds, kinds) {
  const test = arg('score', path.join(dir, 'held-out.tsv'));
  if (!fs.existsSync(test)) return;   // with a plan of 8 cards, one of them right: how often does the right one win, at each rate of false alarms?
  let seed = 5; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const plans = k => Array.from({ length: 8 }, () => { const p = kinds.map((_, i) => i).sort(() => rnd() - .5).slice(0, 8); if (k >= 0 && !p.includes(k)) p[0] = k; return p; });
  const heard = read(test).map(([k, t]) => { const q = hearKinds(t), want = kinds.indexOf(k); return plans(want).map(p => { const best = p.reduce((a, b) => q[b] > q[a] ? b : a); return { want, best, q: q[best], first: want >= 0 && q.indexOf(Math.max(...q)) === want }; }); }).flat();
  const none = heard.filter(h => h.want < 0).map(h => h.q).sort((a, b) => b - a), asked = heard.filter(h => h.want >= 0);
  const pct = f => Math.round(100 * asked.filter(f).length / asked.length);
  console.log(`held-out lines: best of all ${kinds.length} kinds ${pct(h => h.first)}% right`);
  for (const rate of [.005, .01, .02, .06]) { const bar = none[Math.floor(rate * none.length)]; console.log(`  bar ${bar.toFixed(2)}: ${rate * 100}% of everyday lines pop a card, right card ${pct(h => h.q > bar && h.best === h.want)}%, wrong card ${pct(h => h.q > bar && h.best !== h.want)}%`); }
}

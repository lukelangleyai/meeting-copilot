// Which common question or worry is this line ("what's this gonna sting us" → price)? Phrase lists only catch the
// wordings somebody thought of, so this one is learned: a few thousand practice lines (training/), the word lists in
// subjects.js, and a weight for each word, pair of words and subject, worked out by scripts/train-kinds.mjs. Hearing a
// line is adding up its weights: under a tenth of a millisecond, on the phone, nothing sent anywhere. Pure.
import { SUBJECTS, STANCES } from './subjects.js?v=28';
import * as learned from './kinds-data.js?v=28';
export const KINDS = learned.KINDS;

const SPELL = [[/[’‘]/g, "'"], [/\bwon'?t\b/g, 'will not'], [/\bcan'?t\b|\bcannot\b/g, 'can not'], [/\bain'?t\b/g, 'is not'], [/n't\b/g, ' not'],
  [/\b(do|did|does|is|was|have|has|had|would|could|should|are|were)nt\b/g, '$1 not'], [/\bdunno\b/g, 'do not know'], [/\bgonna\b|\bgunna\b/g, 'going to'],
  [/\bwanna\b/g, 'want to'], [/\bgotta\b/g, 'got to'], [/\bgimme\b/g, 'give me'], [/\blemme\b/g, 'let me'], [/\blet'?s\b/g, 'let us'],
  [/\b(what|who|where|how|when|that|there|here|it|he|she)'s\b/g, '$1 is'], [/\b(what|that|who|there)s\b/g, '$1 is'], [/'re\b/g, ' are'], [/'ve\b/g, ' have'],
  [/'ll\b/g, ' will'], [/'m\b/g, ' am'], [/'d\b/g, ' would'], [/\bim\b/g, 'i am'], [/\bive\b/g, 'i have'], [/\byoure\b/g, 'you are'], [/\btheyre\b/g, 'they are'], [/\bya\b/g, 'you'],
  [/\$?\d[\d,.:]*%?/g, ' # '], [/[^a-z#' ]+/g, ' '], [/'/g, ''], [/\s+/g, ' ']];
const spell = t => SPELL.reduce((s, [a, b]) => s.replace(a, b), ' ' + String(t).toLowerCase() + ' ').trim();
// Endings don't matter: "charges", "charged" and "charging" are one word.
export function root(w) {
  if (w.length < 4 || w === 'this') return w;
  let s = w.replace(/ies$/, 'y').replace(/sses$/, 'ss').replace(/([^s])s$/, '$1');
  if (s.length > 5) s = s.replace(/(?:ing|ed)$/, '').replace(/(.)\1$/, (m, c) => 'lsz'.includes(c) ? m : c);
  return s.length > 4 ? s.replace(/e$/, '').replace(/ly$/, '') : s;
}
const wordsOf = t => spell(t).split(' ').filter(Boolean).map(root);
const SMALL = new Set(wordsOf('um uh er ah oh yeah yep nah look well like just actually really mate so and but then the a an of to in on at for is are am was be been that this there it'));

// Turns a line into features, using word lists. Which lists a phrase is in is worked out the first time it's needed, not
// while the app is opening.
export function reader(subjects, stances, tidy = t => t) {
  const lists = [...Object.keys(subjects), ...Object.keys(stances)], isStance = new Set(Object.keys(stances));
  let phrases = null, longest = 1;
  function readLists() {
    phrases = new Map();
    for (const [name, all] of [...Object.entries(subjects), ...Object.entries(stances)]) for (const p of all.split(',')) {
      const w = wordsOf(tidy(p)), key = w.join(' '); if (!w.length) continue;
      longest = Math.max(longest, w.length); if (!phrases.has(key)) phrases.set(key, new Set()); phrases.get(key).add(name);
    }
  }
  // A line as its features: words, pairs of words, subjects, how it's said, and each subject said that way.
  // rarity(name) → how much a word or pair counts for; 0 for one the training never saw often enough.
  return function features(text, rarity) {
    if (!phrases) readLists();
    const w = wordsOf(tidy(text)), out = new Map(), said = new Map();
    // the longest phrase wins: "how much time" isn't also "how much"
    for (let i = 0, end = 0; i < w.length; i++) for (let n = Math.min(longest, w.length - i); n > 0; n--) {
      const hit = i + n > end && phrases.get(w.slice(i, i + n).join(' ')); if (!hit) continue;
      for (const x of hit) said.set(x, (said.get(x) || 0) + (n > 1 ? 1.5 : 1));
      end = i + n; break;
    }
    const add = (names, weight) => {   // each group of features adds up to the same length, however long the line is
      const v = names.map(n => [n, rarity(n)]).filter(x => x[1]), size = Math.sqrt(v.reduce((s, x) => s + x[1] ** 2, 0));
      for (const [n, r] of v) out.set(n, weight * r / size);
    };
    add([...new Set(w.filter(x => !SMALL.has(x)))], .9);
    add([...new Set(w.slice(1).map((x, i) => SMALL.has(w[i]) && SMALL.has(x) ? '' : w[i] + ' ' + x).filter(Boolean))], .9);
    const how = [...lists.filter(x => isStance.has(x) && said.has(x)), 'length' + Math.min(4, Math.floor(w.length / 5))], h = 1 / Math.sqrt(how.length);
    const about = lists.filter(x => !isStance.has(x) && said.has(x)), size = Math.sqrt(about.reduce((s, x) => s + said.get(x) ** 2, 0));
    for (const x of how) out.set('*' + x, .55 * h);
    for (const s of about) { const v = said.get(s) / size; out.set('@' + s, v); for (const x of how) out.set('@' + s + '*' + x, v * h); }
    out.set('*', .22);
    return out;
  };
}
export const features = reader(SUBJECTS, STANCES);

const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
export const pack = rows => rows.map(([name, rare, w]) => [name, Math.round(rare * 10), w.map((x, k) => x ? LETTERS[k] + LETTERS[x > 0 ? 25 + x : -x - 1] : '').join('')].join('\t')).join('\n');
// How much a line sounds like each kind, in the order of KINDS: about 1 for a sure thing, 0 or less for everyday talk.
// (Each row also has a weight for everyday talk, after the last kind: a kind's score is what it has over that.)
export function hearer({ KINDS, STEP, TABLE }, feats = features) {
  let table = null;   // unpacked on first use too
  const unpack = () => new Map(TABLE.split('\n').map(row => {
    const [name, rare, w] = row.split('\t'), at = [], by = [];
    for (let i = 0; i < w.length; i += 2) { const x = LETTERS.indexOf(w[i + 1]); at.push(LETTERS.indexOf(w[i])); by.push((x > 25 ? x - 25 : -x - 1) * STEP); }
    return [name, { rare: rare / 10, at, by }];
  }));
  return text => {
    table ||= unpack();
    const out = new Array(KINDS.length + 1).fill(0);
    for (const [name, v] of feats(text, n => table.get(n)?.rare || 0)) { const r = table.get(name); if (r) for (let i = 0; i < r.at.length; i++) out[r.at[i]] += v * r.by[i]; }
    const talk = out.pop(); return out.map(x => x - talk);
  };
}
export const hearKinds = hearer(learned);

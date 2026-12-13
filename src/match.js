/* Trigger phrase matching. No DOM, no state. */
import { arr } from './util.js?v=11';

// Loose on purpose: speech-to-text is rough and people word things differently. A trigger matches when all its
// meaningful words turn up close together, in any order. Plurals and endings (price/prices/pricing), contractions
// (what's/whats/what is), filler (is/the/would/um) and common swaps (cost/price, packages/tiers) don't matter.
export const SAY_AS = {   // whole words, before anything else
  whats: 'what is', thats: 'that is', hows: 'how is', wheres: 'where is', whos: 'who is', theres: 'there is', lets: 'let us',
  dont: 'do not', doesnt: 'does not', didnt: 'did not', isnt: 'is not', arent: 'are not', cant: 'can not', cannot: 'can not',
  wont: 'will not', wouldnt: 'would not', couldnt: 'could not', shouldnt: 'should not', youre: 'you are', theyre: 'they are',
  im: 'i am', ive: 'i have', youve: 'you have', gonna: 'going to', wanna: 'want to', gotta: 'got to', ya: 'you', u: 'you',
  this: 'it', that: 'it', these: 'it', those: 'it', them: 'it', they: 'it', we: 'i', us: 'me', our: 'my', ours: 'mine',
  site: 'website', web: 'website', insta: 'instagram', ig: 'instagram', gram: 'instagram', mail: 'email', ok: 'okay'
};
export const FILLER = new Set(('is are was were be been being am the a an do does did would will shall should can could may might must ' +
  'have has had um uh er erm ah oh so like just really actually well okay yeah yep hey then very kind sort basically literally going to').split(' '));
export const SAME = {   // word stems that mean the same thing here
  cost: 'pric', fee: 'pric', invest: 'pric', investment: 'pric', afford: 'pric', dollar: 'pric', spend: 'pric', pricey: 'pric',
  packag: 'tier', option: 'tier', level: 'tier', bundl: 'tier', inclusion: 'includ', involv: 'includ', entail: 'includ',
  written: 'writ', listen: 'record', consider: 'think', mull: 'think'
};
export function stem(w) {
  if (/\d/.test(w)) return w;
  if (w.length > 3 && w.endsWith('s') && !w.endsWith('ss')) w = w.slice(0, -1);
  if (w.length > 5 && w.endsWith('ing')) w = w.slice(0, -3); else if (w.length > 4 && w.endsWith('ed')) w = w.slice(0, -2);
  if (w.length > 4 && w.endsWith('e')) w = w.slice(0, -1);   // price→pric, but note/here/one stay whole
  return SAME[w] || w;
}
export function words(s) {   // text → list of comparable word stems, filler kept out
  return String(s).toLowerCase().replace(/[’‘]/g, "'")
    .replace(/(\d)[.](\d)/g, '$1:$2').replace(/(\d)\s?(am|pm)\b/g, '$1')
    .replace(/\bcan't\b/g, 'can not').replace(/\bwon't\b/g, 'will not').replace(/n't\b/g, ' not').replace(/'re\b/g, ' are').replace(/'ll\b/g, ' will').replace(/'ve\b/g, ' have')
    .replace(/'m\b/g, ' am').replace(/'d\b/g, ' would').replace(/'s\b/g, ' is').replace(/'/g, '')
    .replace(/[^a-z0-9: ]+/g, ' ').split(' ').filter(Boolean)
    .flatMap(w => (SAY_AS[w] || w).split(' ')).filter(w => !FILLER.has(w)).map(stem);
}
// How well one trigger fits the text: 0 = no match, otherwise the number of its words found together (more = more specific).
export function fit(textWords, trigger) {
  const need = [...new Set(words(trigger))]; if (!need.length) return 0;
  const span = need.length * 2 + 2;
  for (let i = 0; i < textWords.length; i++) {
    if (!need.includes(textWords[i])) continue;
    const win = new Set(textWords.slice(i, i + span));
    if (need.every(w => win.has(w))) return need.length + Math.min(String(trigger).length, 60) / 1000;
  }
  return 0;
}
export const best = (text, triggers) => { const t = words(text); return Math.max(0, ...arr(triggers).map(w => w ? fit(t, w) : 0)); };
export const hits = (text, triggers) => best(text, triggers) > 0;

/* ===================== answer cards: which ones fit ===================== */
// A card's own title counts as a trigger too ("What are the tiers?"), so a new card works before any triggers are added.
// Watch-out titles don't: they're notes to Luke, not things the client says.
export const cardTriggers = o => o.watch ? arr(o.triggers) : [...arr(o.triggers), String(o.title || '').replace(/^watch-?out:?/i, '')];
// Every card that fits the text, best first. A watch-out wins a tie: "put prices on the website" beats a loose "price" match.
export function rankObjections(plan, text) {
  return arr(plan.objections).map(o => { const f = best(text, cardTriggers(o)); return { o, score: f && f + (o.watch ? .3 : 0) }; })
    .filter(x => x.score > 0).sort((a, b) => b.score - a.score);
}

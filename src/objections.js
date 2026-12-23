/* Which answer card is this line asking for? No DOM, no state.
   A plan's card usually lists only a few ways to say it ("Q: How much is it?  Also: what does it cost"). Real people
   say "what's the damage", "what's this going to set me back" or "money's a bit tight". So each card is matched to the
   common question it answers, by its title (or its own phrases), and then listens for that question however it's
   worded (kinds.js). The card's own phrases still count, and win when they fit better (match.js). */
import { arr } from './util.js?v=28';
import { KINDS, hearKinds } from './kinds.js?v=28';

// How much a line has to sound like a card's question. On lines the app never learned from, with a plan of eight cards:
export const SURE = .45;    // the card pops: the right one nearly half the time, on about 1 everyday line in 200
export const MAYBE = .2;    // its button lights up: the right one about two times in three, on about 1 everyday line in 20
const LINK = .3;            // a title that sounds like none of them ("Allergies") is left to its own phrases
const CLOSE = .1;           // it has to be what the line is about, or as good as: "what's it cost after the trial" isn't "How much?"
const FAR = .4;             // under this share of the line's best question, the line is plainly about something else

// Each line gets looked at a few times over (a card? a topic? an answer?), so remember the last few.
const lately = new Map();
const kindsOf = text => {
  let s = lately.get(text);
  if (!s) { s = hearKinds(text); lately.set(text, s); if (lately.size > 24) lately.delete(lately.keys().next().value); }
  return s;
};

// A plan rarely has a card for everything. When a kind has none, the card for the first of these the plan does have
// stands in: the answer to "I need to think about it" also suits "I'll have to ask my husband".
const STAND_IN = { partner: ['think'], think: ['partner'], after: ['price'], price: ['after'], paying: ['price', 'after'], effort: ['time'], time: ['effort', 'start'], start: ['time'] };

// card → the kinds of question it answers, as positions in KINDS. A title mostly says one thing; now and then two
// ("We already have a web guy"). One card per kind: the one whose title says it best, the first on a tie. Watch-outs
// get none: they're notes to Luke.
const linked = new WeakMap();
export function cardKinds(plan) {
  if (linked.has(plan)) return linked.get(plan);
  const cards = arr(plan.objections).filter(o => !o.watch), best = new Map(), out = new Map(cards.map(o => [o, []]));
  const says = text => { const s = hearKinds(text), top = Math.max(...s); return top < LINK ? [] : s.map((v, k) => [k, v]).filter(x => x[1] >= Math.max(LINK, top * .85)); };
  for (const o of cards) {
    let kinds = says(o.title);
    if (!kinds.length) {   // the title says nothing by itself ("The girls"): go by what most of its phrases say
      const said = arr(o.triggers).map(says).filter(x => x.length), votes = new Map();
      for (const x of said) for (const [k] of x) votes.set(k, (votes.get(k) || 0) + 1);
      kinds = [...votes].filter(([, n]) => n * 2 > arr(o.triggers).length).map(([k]) => [k, LINK]);
    }
    for (const [k, v] of kinds) if (!best.has(k) || v > best.get(k).v) best.set(k, { o, v });
  }
  for (const [k, { o }] of best) out.get(o).push(k);
  for (const [kind, others] of Object.entries(STAND_IN)) {
    const k = KINDS.indexOf(kind), near = others.map(x => best.get(KINDS.indexOf(x))).find(Boolean);
    if (!best.has(k) && near) out.get(near.o).push(k);
  }
  linked.set(plan, out); return out;
}
// How much this line sounds like each card's question: card → 0 to about 1.5. 0 when it's more like another question,
// -1 when it surely is another one ("how much time will it take" isn't "How much?").
export function soundsLike(plan, text) {
  const s = kindsOf(text), top = Math.max(...s), out = new Map();
  for (const [o, kinds] of cardKinds(plan)) {
    const v = Math.max(...kinds.map(k => s[k]));   // -Infinity for a card that answers none of them
    out.set(o, !kinds.length || v < 0 && top < SURE ? 0 : v >= top - CLOSE ? Math.max(0, v) : top >= SURE && v < top * FAR ? -1 : 0);
  }
  return out;
}

// Second thoughts said out loud: worth a line in the notes even when the plan has no card for them. Not a plain question.
const HESITATES = ['price', 'think', 'partner', 'burned', 'busy', 'need', 'contract', 'control'].map(k => KINDS.indexOf(k)), DOUBT = .42, BUSY = KINDS.indexOf('busy');
const PAUSE = /\blet me think\b(?! about| on | it over)/i;   // working out the answer, not putting you off
const FINE = /(?:\bnot|\bnever|n['’]?t)\b[^,.]{0,14}\b(?:worried|fussed|bothered|burnt|burned|an? (?:issue|problem|worry))\b/i;   // "we're not worried about the price"
const SAID = /\b(?:more than (?:i|we) (?:was |were )?(?:expect\w*|thought|budget\w*|hoped)(?! more)|stretch to (?:that|it)|(?:can|could|let|i'll|i'd|to) (?:i |me |us |we )?(?:just )?(?:sit|sleep) on it(?! it)|(?:that|it|that'd|it'd) adds? up|out of (?:our|my) (?:budget|price|range)|(?:bit|too|pretty) (?:steep|pricey|rich|dear|exy) for (?:us|me)|(?:talk|chat) it over|run it (?:past|by))\b/i;
const HOW_ARE_YOU = /\b(?:how(?:'s|s| is| are| have| has)?\b.*\b(?:week|month|day|going|you|been|things|business|life|christmas)|been busy|keeping busy|busy (?:week|day|time))\b/i;   // "flat out": how they are, not a no
export function hesitates(text, prev = '', asks = false) {
  if (reassures(text) || PAUSE.test(text) || FINE.test(text)) return false;
  if (SAID.test(text) && !/\byou can\b/i.test(text)) return true;
  const s = kindsOf(text), top = Math.max(...s); if (s[BUSY] === top && HOW_ARE_YOU.test(prev)) return false;
  return !asks && top >= DOUBT && HESITATES.some(k => s[k] === top) && !/^\W*(?:how|what|is|are|do|does|can|will)\b/i.test(text);
}

// Spoken lines → one spelling: lower case, contractions spelled out, no punctuation.
const plainText = t => String(t || '').toLowerCase().replace(/[’‘]/g, "'").replace(/\bcan'?t\b/g, 'can not').replace(/\bwon'?t\b/g, 'will not')
  .replace(/n't\b/g, ' not').replace(/\b(do|does|did|is|are|was|were|have|has|would|could|should)nt\b/g, '$1 not').replace(/'s\b/g, ' is').replace(/'re\b/g, ' are').replace(/'ve\b/g, ' have').replace(/'ll\b/g, ' will').replace(/'d\b/g, ' would').replace(/'m\b/g, ' am').replace(/'/g, '');
export const plainLine = t => plainText(t).replace(/\bcannot\b/g, 'can not').replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim();
const NEGS = /\b(no|not|never|without|nothing|nobody)\b/;
const ASKS = /^(?:(?:so|and|but|ok|okay|well|um|hang on|sorry|wait|anyway|right|yeah|because) )*(?:what|how|why|when|who|where|will|would|do(?! not)|does(?! not)|did(?! not)|is|are|can|could|should|am)\b|\bwhat if\b|\b(?:will|would|do|does|can|is|are) you$|\b(?:right|eh)$/;
// …unless she's setting terms: "as long as you don't…", "…without asking me".
const WORRY = /\b(?:as long as|so long as|(?:asking|telling|checking with|ask|tell|warning) (?:me|us))\b/;
const toYou = line => /\b(you|your)\b/.test(line) && !/\b(my|our)\b/.test(line);
// "Don't email me", "no need to send it", "you don't have to write it down": the opposite of asking for it.
const SPARE = /^(?:(?:no|nah|please|oh|and|but|yeah|look|just) )*(?:do not|no need to|you do not (?:need|have) to) (?:email|text|call|ring|send|write|record|worry|bother|stress)\b/;
// Luke reassuring her (a statement with a "no" in it, said to her), or either of them waving something off. Pops no
// card, whatever words it shares with one.
export const reassures = text => { const line = plainLine(text); return SPARE.test(line) || (NEGS.test(line) && !ASKS.test(line) && toYou(line) && !WORRY.test(line)); };

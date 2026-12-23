/* Trigger phrase matching. No DOM, no state. */
import { arr } from './util.js?v=28';
import { plainLine, cardKinds, soundsLike, reassures, SURE, MAYBE } from './objections.js?v=28';

// Loose on purpose: speech-to-text is rough and people word things differently. A trigger matches when all its
// meaningful words turn up close together, in any order. Plurals and endings (price/prices/pricing), contractions
// (what's/whats/what is), filler (is/the/would/um) and common swaps (cost/price, packages/tiers) don't matter.
export const SAY_AS = {   // whole words, before anything else
  whats: 'what is', thats: 'that is', hows: 'how is', wheres: 'where is', whos: 'who is', theres: 'there is', lets: 'let us',
  dont: 'do not', doesnt: 'does not', didnt: 'did not', isnt: 'is not', arent: 'are not', cant: 'can not', cannot: 'can not',
  wont: 'will not', wouldnt: 'would not', couldnt: 'could not', shouldnt: 'should not', youre: 'you are', theyre: 'they are',
  im: 'i am', ive: 'i have', ill: 'i will', youve: 'you have', gonna: 'going to', wanna: 'want to', gotta: 'got to', ya: 'you', u: 'you',
  this: 'it', that: 'it', these: 'it', those: 'it', them: 'it', they: 'it', we: 'i', us: 'me', our: 'my', ours: 'mine',
  site: 'website', web: 'website', insta: 'instagram', ig: 'instagram', gram: 'instagram', mail: 'email', ok: 'okay'
};
export const FILLER = new Set(('is are was were be been being am the a an do does did would will shall should can could may might must ' +
  'have has had um uh er erm ah oh so like just really actually well okay yeah yep hey then very kind sort basically literally going to').split(' '));
export const SAME = {   // word stems that mean the same thing here
  cost: 'pric', fee: 'pric', invest: 'pric', investment: 'pric', afford: 'pric', dollar: 'pric', spend: 'pric', pricey: 'pric',
  packag: 'tier', option: 'tier', level: 'tier', bundl: 'tier', inclusion: 'includ', involv: 'includ', entail: 'includ',
  written: 'writ', listen: 'record', consider: 'think', mull: 'think',
  charg: 'pric', pay: 'pric', paid: 'pric', expensiv: 'pric', cheap: 'pric', budget: 'pric', rate: 'pric', damag: 'pric',
  tap: 'record', film: 'record', great: 'good', ponder: 'think', discuss: 'talk', partner: 'him', husband: 'him', wife: 'her'
};
export function stem(w, swaps = true) {
  if (/\d/.test(w)) return w;
  if (w.length > 3 && w.endsWith('s') && !w.endsWith('ss')) w = w.slice(0, -1);
  if (w.length > 5 && w.endsWith('ing')) w = w.slice(0, -3); else if (w.length > 4 && w.endsWith('ed')) w = w.slice(0, -2);
  if (w.length > 4 && w.endsWith('e')) w = w.slice(0, -1);   // price→pric, but note/here/one stay whole
  // "packeges" still means tier. Only for longer words: "change" is one letter from "charge" but means something else.
  if (!swaps) return w;
  return SAME[w] || (w.length >= 6 && SAME[Object.keys(SAME).find(k => k.length >= 6 && near(k, w))]) || w;
}
// Text → every word in order. Filler is kept but flagged ({ w, f: true }), so the self-talk guards below can still read "I will …".
function takeApart(s, swaps) {
  return s.toLowerCase().replace(/[’‘]/g, "'")
    .replace(/(\d)[.](\d)/g, '$1:$2').replace(/(\d)\s?(am|pm)\b/g, '$1')
    .replace(/\bcan't\b/g, 'can not').replace(/\bwon't\b/g, 'will not').replace(/n't\b/g, ' not').replace(/'re\b/g, ' are').replace(/'ll\b/g, ' will').replace(/'ve\b/g, ' have')
    .replace(/'m\b/g, ' am').replace(/'d\b/g, ' would').replace(/'s\b/g, ' is').replace(/'/g, '')
    .replace(/(?<!\d):|:(?!\d)/g, ' ')   // keep 6:30, not "weekdays:"
    .replace(/[^a-z0-9: ]+/g, ' ').split(' ').filter(Boolean)
    .flatMap(w => (SAY_AS[w] || w).split(' ')).map(w => FILLER.has(w) ? { w, f: true } : { w: stem(w, swaps) });
}
// The plan's phrases get compared with every line heard, so what's been taken apart is kept. Two maps: when the newer
// one fills up the older is dropped, and anything still in use has moved across by then.
const KEEP = 800;
let newer = new Map(), older = new Map();
export function tokens(s, swaps = true) {
  const key = (swaps ? '+' : '-') + s;
  let t = newer.get(key); if (t) return t;
  t = older.get(key) || takeApart(String(s), swaps);
  if (newer.size >= KEEP) { older = newer; newer = new Map(); }
  newer.set(key, t); return t;
}
// Text → list of comparable word stems, filler kept out.
export const words = s => tokens(s).filter(t => !t.f).map(t => t.w);
// Same, without the swaps (cost→price…): for "is Luke reading his own line?", where "too expensive" and "it pays
// for itself" mustn't look alike.
export const plainWords = s => tokens(s, false).filter(t => !t.f).map(t => t.w);

/* ===================== self-talk guards ===================== */
// There are no speaker labels, so two guards keep Luke's own words from popping the client's cards (objection cards only):
//  • negated: "I don't need it in writing", "no need to email me", "it's not a bad time"
//  • Luke offering to do it: "I'll send it through", "I can email it", "happy to put it in writing", "I'm taking notes".
//    Only for triggers with a doing-it-for-you word (send, email, text, writing, notes…), so the client's own
//    "I'll have a think" or "I'll run it past him" still fire.
export const NEG = new Set(['not', 'no', 'never', 'without']);
const NEG_NEED = new Set(['need', 'want', 'mind', 'bother', 'worry', 'point']);
export const SERVICE = new Set(['send', 'email', 'text', 'writ', 'record', 'tak', 'take', 'note', 'call', 'show', 'giv', 'give', 'forward']);
const OFFER_SKIP = new Set(['it', 'you', 'put', 'get', 'pop', 'shoot', 'flick', 'drop', 'quickly', 'also']);   // "I'll just put it …"
const WANT = new Set(['like', 'love', 'want', 'need', 'prefer', 'rather']);
const MODAL = new Set(['will', 'can', 'could', 'would', 'shall', 'am', 'going', 'to']);
// Is the match starting at content[k] negated? content holds the indexes of the non-filler tokens.
export function negated(toks, content, k) {
  const back = j => k - j >= 0 ? toks[content[k - j]].w : '';
  if (NEG.has(back(1))) return true;                                                          // "not busy", "don't email me"
  for (let j = 1; j <= 3; j++) if (NEG_NEED.has(back(j)) && NEG.has(back(j + 1))) return true;   // "don't need it in writing"
  return false;
}
// Is the word at toks[i] Luke offering to do it? "I will send", "let me email", "happy to put it in writing".
export function offered(toks, i) {
  if (i === undefined || i < 0) return false;
  let modal = false;
  for (let j = i - 1; j >= 0 && j >= i - 6; j--) {
    const w = toks[j].w;
    if (WANT.has(w)) return false;                                              // "I'd like it in writing" is asking
    if (MODAL.has(w)) { modal = true; continue; }
    if (OFFER_SKIP.has(w) || SERVICE.has(w) || toks[j].f) continue;           // "I'll send it in writing"
    if (w === 'i') return modal && !(j > 0 && /^(?:do|would)$/.test(toks[j - 1].w));   // "I will send" yes, "can I get" and "do I have to give" no
    if (w === 'me') return j > 0 && toks[j - 1].w === 'let';                    // "let me email it"
    return w === 'happy' || w === 'glad';                                       // "happy to send it through"
  }
  return false;
}

// Misheard words still count: in a noisy room speech-to-text gets a letter or two wrong ("insurance" → "insurence",
// "website" → "websites"). Two word stems are near enough when they're equal, or both are 5+ letters and one letter
// apart (a letter added, dropped or changed). Short words and numbers have to be exact: "no"/"not", "10"/"100".
export function near(a, b) {
  if (a === b) return true;
  if (a.length < 5 || b.length < 5 || /\d/.test(a + b) || Math.abs(a.length - b.length) > 1) return false;
  let i = 0, j = 0, miss = 0;
  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) { i++; j++; continue; }
    if (++miss > 1) return false;
    if (a.length > b.length) i++; else if (b.length > a.length) j++; else { i++; j++; }
  }
  return miss + (a.length - i) + (b.length - j) <= 1;
}
// May this match go ahead with one word missed? Only when the trigger has 3+ words, none of them "not" (one misheard
// word mustn't flip "not a good time" into "not a bad time"), the words that were heard include two real ones
// (4+ letters: "in" and "it" alone prove nothing), and the missed word isn't sitting just before (that start was
// already tried, and turned down, e.g. as negated).
function partialOk(need, missed, toks, content, k, span) {
  if (need.length < 3 || missed.length > 1 || need.some(w => NEG.has(w))) return false;
  if (need.filter(w => w !== missed[0] && w.length >= 4).length < 2) return false;
  return !content.slice(Math.max(0, k - span), k).some(i => near(toks[i].w, missed[0]));
}
// A short trigger that leans on its small words ("have a think", "what would you do") is said as a phrase: once the
// small words are dropped, "think" alone would fire on "I think the reviews are good". So when a trigger has 1–2 real
// words plus small ones, its words have to come in order, close together (at most 2 words between), and at least one
// of its small words has to be there too. Speech may still drop the others. Longer triggers are loose as before.
function phraseOk(toks, raw, need) {
  if (need.length > 2 || raw.length === need.length) return true;
  const same = (t, x) => t.f ? x.w === t.w : near(x.w, t.w), fill = raw.filter(t => t.f);
  for (let s = 0; s < toks.length; s++) {
    for (let r = 0; r < raw.length; r++) {
      if (!same(raw[r], toks[s]) || raw.slice(0, r).some(t => !t.f)) continue;   // start here; only small words skipped before
      let i = s + 1, ok = true, small = raw[r].f ? 1 : 0;
      for (const t of raw.slice(r + 1)) {
        let found = -1;
        for (let j = i; j < toks.length && j <= i + 2; j++) if (same(t, toks[j])) { found = j; break; }
        if (found < 0) { if (t.f) continue; ok = false; break; }
        small += t.f ? 1 : 0; i = found + 1;
      }
      if (ok && small >= Math.max(1, fill.length - 1)) return true;   // speech may drop one small word, not more
    }
  }
  return false;
}
// How well one trigger fits the text: 0 = no match, otherwise the number of its words found together (more = more specific).
// A trigger of 3+ words still fits with one word missed (noise swallowed it), but scores lower than a full match;
// the missed word can't be "not", which would flip the meaning. 1–2 word triggers need every word.
// text is tokens(…) (or plain word stems from words(…)). guard = true for objection cards (not watch-outs, which should
// fire whoever says them): a match that's negated, or is Luke offering to do it, doesn't count.
export function fit(text, trigger, guard = false) {
  const need = [...new Set(words(trigger))]; if (!need.length) return 0;
  const toks = text.map(t => typeof t === 'string' ? { w: t } : t);
  if (!phraseOk(toks, tokens(trigger), need)) return 0;
  const content = toks.map((t, i) => t.f ? -1 : i).filter(i => i >= 0);
  const span = need.length * 2 + 2;
  const checkNeg = guard && !need.some(w => NEG.has(w)), checkOffer = guard && need.some(w => SERVICE.has(w));
  const has = (win, w) => win.some(i => near(toks[i].w, w));
  for (let k = 0; k < content.length; k++) {
    if (!need.some(w => near(toks[content[k]].w, w))) continue;
    const win = content.slice(k, k + span);
    const missed = need.filter(w => !has(win, w));
    if (missed.length && !partialOk(need, missed, toks, content, k, span)) continue;
    const doing = win.find(i => SERVICE.has(toks[i].w) && need.includes(toks[i].w));   // "let me email it" matches from "me"
    if ((checkNeg && negated(toks, content, k)) || (checkOffer && (offered(toks, content[k]) || offered(toks, doing)))) continue;
    return need.length - missed.length * 1.5 + Math.min(String(trigger).length, 60) / 1000;
  }
  return 0;
}
// Luke offering: "I'll send it through tonight", "let me email it".
export const offers = text => tokens(text).some((t, i, all) => SERVICE.has(t.w) && offered(all, i));
export const best = (text, triggers, guard = false) => { const t = tokens(text); return Math.max(0, ...arr(triggers).map(w => w ? fit(t, w, guard) : 0)); };
export const hits = (text, triggers) => best(text, triggers) > 0;

/* ===================== answer cards: which ones fit ===================== */
// A card's own title counts as a trigger too ("What are the tiers?"), so a new card works before any triggers are added.
// Watch-out titles don't: they're notes to Luke, not things the client says.
export const cardTriggers = o => o.watch ? arr(o.triggers) : [...arr(o.triggers), String(o.title || '').replace(/^watch-?out:?/i, '')];
// A title made only of everyday words ("How long?") would fire on "how long have you been here", so when it's one of the
// common questions it's left to that (objections.js).
const plainTitle = o => plainWords(o.title).every(w => isEveryday(w) || w.length < 4);
const bare = s => { const w = String(s).toLowerCase().replace(/[^a-z0-9' ]+/g, ' ').split(' ').filter(Boolean); while (w.length > 1 && QLEAD.has(w[0])) w.shift(); return w.join(' '); };
const firing = (o, kinds, text) => arr(kinds).length && plainTitle(o) && bare(text) !== bare(o.title) ? arr(o.triggers) : cardTriggers(o);
const wordForWord = (text, phrases) => { const said = ' ' + plainLine(text) + ' '; return arr(phrases).some(p => said.includes(' ' + plainLine(p) + ' ')); };
const QSTART = new Set('is are am do does did can could would will what whats which where wheres when how hows who whos whose why should shall any'.split(' '));
const QLEAD = new Set('so and ok okay um uh ah oh hmm mm ha well just but hey now wait sorry yeah right then cool great alright awesome'.split(' '));
// Everyday words say nothing about which card: only rarer words ("login", "password", "contract", "refund") count here.
const PLAINQ = new Set(('about thing stuff would could should really actual there their where which whose while always maybe again ' +
  'other every still think thought later water coffee money people place right great little after before first never ' +
  'night today tomorrow morning weekend week month year years time times start started work working house home phone ' +
  'number world school point small large big happy sorry thank thanks quick quite sure maybe yeah alright ' +
  'something anything everything nothing someone anyone everyone sign signs store shop street close closed open going ' +
  'doing being having making taking looking seeing coming saying getting trying telling asking wanting needing ' +
  'talk talking speak speaking check checking under over between around through again back front behind along ' +
  'long much many free give need take look make good time want know come said like well last next best same done part kind ' +
  'sort mean help keep find feel tell show call move live real easy hard okay also only even more most some such very away ' +
  'year days hour hours line page name card fine nice cool love hate stay left full half each both whole lots busy ' +
  'what when your with that this does will have from them then than send google').split(' ').map(stem));
// "What I'd do is…", "when we opened": starts like a question, but the verb comes after "I" or "we", so it's telling, not asking.
// So is "what, no, we're open Saturdays".
const TELLS = /^(?:what|when|where|how|which|who|why) (?:(?:(?:i|we|he|she|they|it)(?:'d|'ll|'m|'re|'ve|'s)?|you(?:'d|'ll|'re|'ve)?) (?!going\b|reckon\b|think\b)|(?:no|nah|yeah|yes)\b)/;
const HEDGES = /^(?:should|could|would|will|can|might|does|did|is|was) (?:be|do|have|probably|always|never|sometimes|now|not)\b/;   // "should be", "will do", "could do Friday"
export function isQuestion(text) {
  const raw = String(text).trim().toLowerCase().replace(/[’‘]/g, "'");
  if (raw.endsWith('?')) return true;
  const said = raw.split(/[^a-z0-9']+/).filter(Boolean), at = said.findIndex(w => !QLEAD.has(w)), rest = said.slice(Math.max(at, 0)).join(' ');
  return (QSTART.has((said[at] || '').replace(/'\w+$/, '')) && !/^do (?:it|this|that|them)\b/.test(rest) && !TELLS.test(rest) && !HEDGES.test(rest)) || /\b(want|like) me to\b|\bhappy (for|if) (me|us)\b|\bshall i\b|\b(can|could|will|would|have|did|were) you\b|\b(can|could|shall|should) we\b|\bdo you\b|\bis (it|there|that)\b|\bare you\b|\b(does|did|is|was|has) (he|she)\b|\b(do|did|are|were) they\b|\bwhich (one )?(is|one's) (right|correct|it)\b/.test(raw);
}
// The words of small talk: they turn up whatever the subject is, so one of them never says what a line is about. Words a
// local business does talk about (hours, booking, price, reviews, address…) are left out on purpose.
const SMALL_TALK = ('and or but if of in on at by for with from up out off it i me my mine you your he she him her his i we us our they them their who ' +
  'what which when where why how not no yes yeah nah one two some any all as than then there here too also only own such get got getting go goes went gone ' +
  'come came coming put let see saw seen say said saying new old way day days now today tonight still again ever never always maybe about after before back over ' +
  'under down into onto around through between along away first last next other another each every both most more many much few less least best better good great ' +
  'bad big small little long short high low right wrong correct real sure full whole half same different thing things stuff bit lot lots kind sort ' +
  'take taken took give gave given make made making want need like love hate know knew think thought feel look looking looked find found keep kept show shown ' +
  'tell told ask asked asking talk talking speak call calls called help try tried use used using work works working start started starting stop stopped ' +
  'happen happens happened change changed leave left run running turn turned move moved open opened opening close closed closing play stay stand sit walk wait watch ' +
  'page pages week weeks weekend month months year years time times morning afternoon evening night moment minute minutes people person man woman guy mate family kid kids ' +
  'friend place home house room door car road street town shop store school world life job business company customer customers client clients water coffee money ' +
  'food dog cat weather rain name end side part point front school group team idea question problem fact story word line set send sent google website ' +
  'sorry pardon mean anything something everything nothing someone anyone everyone nobody somebody anybody').split(' ');
const everyday = new Set(SMALL_TALK.flatMap(w => [w, stem(w, false)]));
export const isEveryday = w => { w = String(w).toLowerCase(); return everyday.has(w) || everyday.has(stem(w, false)); };

// A phone often runs two people together: "is Instagram still your main page yes that's the one", "yeah closed Saturdays
// and do you take walk-ins". Split a heard line where a question starts and where its answer does → [{ text, asks }].
const AUX = new Set('is are was were do does did have has can could would will should'.split(' '));
const ASKED = new Set('you they he she we'.split(' ')), JOIN = new Set('and so but ok okay right cool great alright anyway now then perfect awesome easy'.split(' '));
const WH = new Set("what what's which who who's when when's where where's why how how's".split(' '));
const SAYS = new Set('yes yeah yep yup nah nope no'.split(' '));
const TAGGED = /\byou(?:r|'re|'ve|'d)?\b.*\b(?:yeah|yep|right|correct|hey)\W*$/i;   // "you're at 7A, yeah?"
const REQUEST = new RegExp("\\b(tell me|let me know|remind me|just (?:need|want|confirm|check)(?:ing)?|(?<!'ll )(?:need|want|wanted) to (?:know|ask|check|confirm)|i need your|what about|how about)\\b", 'i');
export function turns(text) {
  const out = [];
  for (const piece of String(text).split(/(?<=[.?!])\s+/)) {
    const raw = piece.split(/\s+/).filter(Boolean), w = raw.map(x => x.toLowerCase().replace(/[’‘]/g, "'").replace(/[^a-z0-9']/g, ''));
    let from = 0, asking = false; const cuts = [];
    for (let i = 1; i < w.length; i++) {
      const n = w[i + 1], p = w[i - 1];
      if (asking || (cuts.length === 0 && isQuestion(raw.slice(0, i).join(' ')))) {   // in a question: does the answer start here?
        const yes = SAYS.has(w[i]) && i - from >= 3 && p !== 'or' && !(w[i] === 'no' && n && !/^(we|we're|it|it's|i|i'm|not|that's|they|they're|nah|he|she|just|sorry|only|the|never|nobody)$/.test(n));
        if (yes) { cuts.push([i, false]); from = i; asking = false; continue; }
      }
      const starts = (AUX.has(w[i]) && ASKED.has(n) && !WH.has(p) && !/^(if|that|than|as|what|before|because|cause|like)$/.test(p)) ||
        (JOIN.has(p) && ((AUX.has(w[i]) && /^(you|they|he|she|we|it|that|this|there|your|the|their|any)$/.test(n || '')) || (WH.has(w[i]) && (/'s$/.test(w[i]) || AUX.has(n) || /^(many|much|often|long|one|time|day)$/.test(n || '')))));
      if (!starts) continue;
      let at = i; while (at - 1 > from && JOIN.has(w[at - 1])) at--;   // "…and so do you": the joining words go with the question
      if (at - from >= 2) { cuts.push([at, true]); from = at; asking = true; }
    }
    let prev = 0;
    for (const [at] of cuts) { out.push(raw.slice(prev, at).join(' ')); prev = at; }
    out.push(raw.slice(prev).join(' '));
  }
  return out.filter(Boolean).map(t => ({ text: t, asks: isQuestion(t) || REQUEST.test(t) || TAGGED.test(t) }));
}
// Questions worded in a way no trigger expects ("could you do up a new website for me" for "Can you build me a new
// website?"). If the line asks something and has a word only one card uses (in its title or triggers, 4+ letters), that
// card fits, scoring below any trigger match. Not an everyday word, and not one the topics or boxes use too: those are
// what the whole meeting is about ("online bookings"), so Luke says them himself. A card for one of the common
// questions has a better way of telling (objections.js), so it needs two such words. Statements don't use this.
const cardWords = o => new Set(cardTriggers(o).flatMap(plainWords).filter(w => w.length >= 4 && !/\d/.test(w) && !PLAINQ.has(w) && !isEveryday(w)));
const MINE = /\b(?:i|me|my|mine|we|us|our)\b/i, YOURS = /\byou(?:r|rs)?\b/i;
const ownWords = new WeakMap();
function cardOwn(plan) {
  if (ownWords.has(plan)) return ownWords.get(plan);
  const cards = arr(plan.objections).filter(o => !o.watch), bags = cards.map(cardWords);
  const topics = new Set([...arr(plan.checklist).flatMap(c => [c.label, ...arr(c.keywords)]), ...arr(plan.toConfirm)].flatMap(plainWords));
  const own = new Map(cards.map((o, i) => [o, [...bags[i]].filter(w => !topics.has(w) && bags.every((b, j) => j === i || !b.has(w)))]));
  ownWords.set(plan, own); return own;
}
export function looseFits(plan, text) {
  const out = new Map(), asked = turns(text).filter(t => t.asks).map(t => t.text); if (!asked.length) return out;
  const kinds = cardKinds(plan);
  for (const line of asked) {
    const heard = plainWords(line), yours = YOURS.test(line) && !MINE.test(line);
    for (const [o, own] of cardOwn(plan)) {
      if (yours && MINE.test(o.title) && !YOURS.test(o.title)) continue;   // "what system do you use?" is Luke; the card is about "our system"
      const hit = own.filter(w => heard.some(h => near(h, w))).length;
      if (hit >= (arr(kinds.get(o)).length ? 2 : 1)) out.set(o, Math.max(out.get(o) || 0, .5 + Math.min(hit, 2) * .2));
    }
  }
  return out;
}
// Every card that fits the text, best first. It fits when its own phrases turn up, or when the line sounds like the
// question it answers (objections.js); both together count for more. Objection cards ignore Luke's own offers and
// negatives (see the guards). A watch-out wins a tie: "put prices on the website" beats a loose "price" match.
// partial = still being said: "so how much…" may turn out to be about time, so it waits for a few words and a surer match.
function rank(plan, text, partial) {
  const loose = looseFits(plan, text), kinds = cardKinds(plan), like = offers(text) ? new Map() : soundsLike(plan, text), luke = reassures(text);
  const sure = !partial ? SURE : text.trim().split(/\s+/).length < 5 ? Infinity : SURE + .3, most = Math.max(0, ...like.values());
  return arr(plan.objections).filter(o => o.watch || !luke).map(o => {
    const v = o.watch ? most : like.get(o) || 0, phrases = firing(o, kinds.get(o), text), said = v < 0 && !wordForWord(text, phrases) ? 0 : best(text, phrases, !o.watch);
    return { o, score: said ? said + v / 2 + (o.watch ? .3 : 0) : v >= sure && !o.watch ? 2 * v : loose.get(o) || 0 };
  }).filter(x => x.score > 0);
}
// Cards this line might be asking for, best first: not sure enough to pop one, enough to light up its button.
export function suspects(plan, text) {
  if (reassures(text) || offers(text)) return [];
  return [...soundsLike(plan, text)].filter(x => x[1] >= MAYBE).sort((a, b) => b[1] - a[1]).map(x => x[0]);
}
// prev: the line before, when this one may carry on from it ("what would that" / "cost me"). It only adds a card that
// neither line raises by itself: the line before has had its turn.
export function rankObjections(plan, text, partial = false, prev = '') {
  const found = rank(plan, text, partial);
  if (prev) {
    const had = rank(plan, prev, false);
    for (const x of rank(plan, prev + ' ' + text, partial)) if (x.score >= 1 && ![...had, ...found].some(y => y.o === x.o)) found.push(x);
  }
  return found.sort((a, b) => b.score - a.score);
}

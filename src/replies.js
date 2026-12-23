/* The "Still to confirm" boxes: what each question wants, and what counts as an answer to it. A or B, a yes or no, a
   number, a time, a name, an email. Words in, words out: answers.js does the listening. An empty box beats a wrong one. */
import { arr } from './util.js?v=28';
import { splitQuestion } from './plan.js?v=28';
import { near, plainWords, isEveryday, isQuestion } from './match.js?v=28';
import { NUM_WORD, expand } from './script.js?v=28';
import { TOPICS, aboutTopics } from './asks.js?v=28';

/* ===================== which option a reply names ===================== */
// "The one near the highway", "no one", "one of the girls": not the number.
const ONE_THING = /\b(the|that|this|which|no|any|every|each|another|other|right|main|same|new|old|good|last|first|next|second|third) one\b|\bone (?=(?:of|near|thing|day|sec|second|moment|that|who|with)\b)/gi;
const numerals = s => String(s).replace(ONE_THING, (m, lead) => lead || '').replace(/\b[a-z]+\b/gi, w => NUM_WORD[w.toLowerCase()] || w);   // "twelve a" → "12 a"
const joinHouse = s => numerals(s).toLowerCase().replace(/\b(\d{1,4}) ([a-d])\b/g, '$1$2');               // → "12a"
// Sound-alike for names speech gets wrong ("karawa" for "Kurrawa"): same first letter, same consonants in order.
const skeleton = w => w.replace(/c/g, 'k').replace(/[aeiouy]/g, '').replace(/(.)\1+/g, '$1');
const sameWord = (h, w) => near(h, w) || (w.length >= 5 && h.length >= 4 && h[0] === w[0] && skeleton(h) === skeleton(w));
export const optWords = s => plainWords(joinHouse(s)).flatMap(w => w.split(':')).map(expand);   // 6:30 = "6 30"
// How well a line names each option: the best { o, got, all } (words of it heard; all of them?), or null on a tie.
// Numbers must match exactly ("31" isn't "31a"), words loosely (a misheard "Exampel" still counts as "Example").
export function bestOption(options, text) {
  const heard = optWords(text);
  const scored = options.map(o => {
    const want = optWords(o), others = options.filter(x => x !== o).flatMap(optWords);
    const got = want.filter(w => /\d/.test(w) ? heard.includes(w) : heard.some(h => sameWord(h, w))).length;
    // nums: the numbers that set it apart were heard. "The 556 one" is enough when the other number ends in 555.
    return { o, got, all: got === want.length, nums: want.filter(w => /\d/.test(w) && !others.includes(w)).every(w => heard.includes(w)) };
  }).filter(x => x.got).sort((a, b) => b.got - a.got || b.all - a.all);
  if (!scored.length || (scored[1] && scored[1].got === scored[0].got && scored[1].all === scored[0].all)) return null;
  return scored[0];
}
export const matchOption = (options, text) => (bestOption(options, text) || {}).o || '';

/* ===================== what each question wants ===================== */
export const words = text => plainWords(joinHouse(String(text).replace(/(\d)\s*(?=am|pm)/gi, '$1 '))).map(expand);
// One spelling for words that only differ in their ending: "monthly" and "month", "replies" and "reply".
const base = w => { for (const end of ['ying', 'ies', 'ied', 'ing', 'ly', 'y', 'i', 's', 'e']) if (w.length - end.length >= 4 && w.endsWith(end)) return w.slice(0, -end.length); return w; };
export const same = (a, b) => near(a, b) || base(a) === base(b);
// Words that hold a sentence together: sharing them says nothing. ("Name" or "business" says a little; see isEveryday.)
const GLUE = new Set(('and or but if of in on at by for with from up out off to it i me my mine you your he she him her who what which when where why how not no yes ' +
  'some any all as than then there here too also only own such get got do does is are was were be been the a an have has had will would can could should still ever ' +
  'never always right wrong correct real sure now new old first last next good best bad much many more most few less put let go gone com come use used need want like ' +
  'know think thing stuff kind sort okay').split(' ').flatMap(w => plainWords(w)));
function kindOf(text, options) {
  if (options.length) return options.every(o => /^(yes|no)$/i.test(o)) ? 'yesno' : 'choice';
  const t = text.toLowerCase();
  if (/\b(?:free|included|extra|allowed|set up|sorted|working|available)\s*\?\s*$/.test(t) && !/^(?:who|what|when|where|which|how)\b/.test(t)) return 'yesno';   // "Pool test free?"
  if (/^(who|whose)\b|\bwho (else|needs|has|holds|does|is)\b|\bnames?\b/.test(t)) return 'who';
  if (/\be-?mail\b/.test(t)) return 'email';
  if (/\b(mobile|phone|contact number|number to (call|ring|text))\b/.test(t) && !/\b(system|company|provider|calls)\b/.test(t)) return 'phone';
  if (/\b(how (many|much|often|long|big|far)|budget|price|cost|figure|amount|percentage|number of|turnover)\b/.test(t)) return 'number';
  if (/\b(hours?|(?<!(?:full|part|first|real|long)[- ])times?|when|what day|which day|date|deadline)\b/.test(t)) return 'when';
  return 'open';
}
// A box can be too short to say what sort of answer it's after ("no shows"), but its topic does.
const TOPIC_KIND = { closing: 'when', hours: 'when', days: 'when', holidays: 'when', busy: 'when', lease: 'when', startdate: 'when', nextvisit: 'when', stock: 'when',
  staff: 'number', enquiries: 'number', missed: 'number', noshows: 'number', customers: 'number', adspend: 'number', price: 'number', rate: 'number', jobvalue: 'number',
  jobs: 'number', capacity: 'number', vehicles: 'number', years: 'number', replytime: 'number', leadtime: 'number', duration: 'number', cancelfee: 'number', deposit: 'number',
  decider: 'who', manager: 'who', books: 'who', webperson: 'who', socialperson: 'who', phoneperson: 'who', phone: 'phone', email: 'email' };
// "Do reminders go out by text or post now?" is a choice too, though it's worded too loosely to offer as buttons.
const eitherOr = text => (text.match(/(\S+)\s+or\s+(?:(?:the|an?|by|on|in|at|just)\s+)?([^\s?]+)/i) || []).slice(1);
const cache = new WeakMap();   // plan → its questions, worked out once
export function questions(plan) {
  if (!cache.has(plan)) cache.set(plan, arr(plan.toConfirm).map(understand));
  return cache.get(plan);
}
function understand(raw, i) {
  const { text, options } = splitQuestion(raw), ab = options.length ? options.filter(o => !/^(yes|no)$/i.test(o)) : eitherOr(text);
  // a box is always about something, so what's left over for "none of the topics" is shared out. The options can drown out
  // the subject ("Closing time: 4 or 5?"), so it's heard without them too, and the surer of the two counts
  const alone = text.replace(/\s*(?::|\(|\s[–—-]\s).*\sor\s.*$/i, ''), odds = [text, alone || text].map(aboutTopics).sort((a, b) => Math.max(...b) - Math.max(...a))[0], sure = odds.reduce((a, x) => a + x, 0), about = sure > .3 ? odds.map(x => x / sure) : odds;
  const most = Math.max(...about), topic = most > .4 ? TOPICS[about.indexOf(most)] : '';
  const kind = kindOf(text, options.length ? options : ab), inOptions = new Set(ab.flatMap(words));
  const all = [...new Set([...words(text), ...ab.flatMap(words)])].filter(w => !GLUE.has(w));
  const rare = all.filter(w => !isEveryday(w) && !/^\d{1,2}$/.test(w));                    // the words that say it's this question, not just talk ("licence", "reminders"; not "number", "right", "only")
  const handle = words((text.match(/@\S+/g) || []).join(' '));
  return { i, text, ab, about, topic, all, rare, handle, kind: kind === 'open' && topic ? TOPIC_KIND[topic] || kind : kind,
    own: all.filter(w => !inOptions.has(w)), subject: rare.filter(w => !handle.includes(w) && !inOptions.has(w)) };
}
export const heardWords = text => { const w = words(text); return [...w, ...w.slice(1).map((x, k) => w[k] + x)]; };   // "call outs" is "callouts"
export const count = (list, heard) => list.filter(w => heard.some(h => same(h, w))).length;
export const topical = text => words(text).filter(w => !isEveryday(w) && !GLUE.has(w) && !/^\d{1,2}$/.test(w)).length;   // words that are about something

/* ===================== kinds of reply ===================== */
export const DUNNO = /\b(no idea|not sure|unsure|(?:don't|couldn't|wouldn't|can't) (?:really )?(?:know|tell you|remember|say)|dunno|good question|hard to say|(?:have|need) to (?:check|ask|look|open|find|dig)|i'll (?:have to |need to )?(?:check|look|find out|dig|send|flick|get (?:it|that|them) to|let you know)|could(?:n't| not) tell|it depends|depends on|let me (?:see|check|think|look)|hang on|hold on|one sec)\b/i;
const BANTER = /^\W*(?:(?:please )?(?:don't|do not) (?:laugh|judge|ask|start)|promise (?:not to|you won't) laugh|you'll laugh|funny you (?:ask|say)|good question|fair question|oh god|ha(?:ha)*)\W*$/i;
const FINE = /\b(?:no|not a) (?:worries|stress|dramas?|problems?|rush|trouble|hurry|thanks)\b/gi;   // "no worries" isn't a no
const YES = "yes|yeah|yep|yup|yea|correct|right|exactly|definitely|absolutely|sure|of course|spot on|that's it|(?:we|i|they) (?:do|are|am|have|can)(?=\\W*$|[,.]|\\s(?:actually|indeed|now|already|still|but)\\b)|(?:he|she|it) (?:does|is|has)(?=\\W*$|[,.]|\\s(?:now|but)\\b)|already|please|go ahead|go for it|sounds good|great|perfect|happy to|will do|i (?:think|reckon|believe|hope) so|should be|supposed to be|as far as i know";
const NOT = "no|nope|nah|never|not|don't|doesn't|didn't|isn't|aren't|haven't|hasn't|won't|can't|stopped|used to";
const LEAD = "^\\W*(?:(?:oh|um|uh|ah|well|so|and|but|ha|look|ok|okay|sorry)\\W+)*";
export const ANY_YES_NO = new RegExp(`\\b(?:${YES}|${NOT})\\b`, 'i');
const YES_NO_FIRST = new RegExp(`${LEAD}(?:yes|yeah|yep|yup|yea|no|nope|nah|correct|that's (?:right|it|correct|the one)|exactly|definitely|absolutely|sure|of course|not (?:yet|any ?more|really|at the moment)|(?:we|i|they) (?:do|don't)|it (?:is|isn't)|it's not)\\b`, 'i');
const JUST_YES = new RegExp(`${LEAD}(?:yes|yeah|yep|yup|yea|correct|that's (?:right|it|correct|the one)|right|exactly|spot on|sure)\\b(?!\\W+(?:no|nah|but)\\b)`, 'i');
export const NUMBER = /\d|\b(?:two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|fifteen|twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety|dozen|couple|hundred|thousand|grand|half|none|zero|(?:just|only|about|maybe) one|every (?:day|week|month)|daily|weekly|monthly)\b/i;
const SOME = /^\W*(?:(?:um|oh|just|only|about|maybe|probably|like)\W+)*one\b(?!\W+(?:of|sec|moment|thing|day|minute))|\b(?:not many|not much|hardly any|heaps|loads|tons|plenty|a (?:few|handful|lot))\b/i;   // only as the reply itself
const TIME = /\b\d{1,2}(?::\d\d)?\s?(?:am|pm|a\.m|p\.m|o'clock|till?|to|until|-|–)|\b(?:midday|noon|weekdays?|every day|by appointment|(?:mon|tues|wednes|thurs|fri|satur|sun)days?)\b/i;
const WHEN = new RegExp("\\b(?:today|tonight|tomorrow|fortnight|weekend|any ?time|straight away|asap|now|(?:next|this|end of(?: the)?|start of(?: the)?|every|each) (?:week|month|year|quarter|term|season|day)|first thing|mornings?|arvos?|afternoons?|evenings?|\\d+(?:st|nd|rd|th)|january|february|march|april|june|july|august|september|october|november|december|christmas|easter|the (?:(?:twenty|thirty)[- ](?:first|second|third)|\\w+(?:th|ieth)|(?:first|second|third) of))\\b", 'i');
const EMAIL = /[\w.+-]+@[\w-]+(?:\.[\w-]+)+|\b([\w.]+) at [\w-]+(?:(?: dot |\.)[a-z]{2,})+\b/i;
const emailIn = t => { const m = String(t).match(EMAIL); return m && !(m[1] && isEveryday(m[1])) ? m[0] : ''; };   // "look at example.com" isn't one
const phoneIn = t => (String(t).match(/\+?\d[\d ]{4,}\d/g) || []).find(x => x.replace(/\D/g, '').length >= 6) || (String(t).match(/\bends? (?:in|with) \w*\d+/i) || [''])[0];
// Open or closed, in the words people use: "we shut Saturdays", "we don't do Sundays any more", "nine till two".
export const SHUT = /\b(?:closed|shut|not open|(?:don't|doesn't|won't|not) (?:\w+ ){0,2}(?:open|do|trade|work)|(?:stopped|no longer) (?:open|do|trad|work)\w*|never open)\b/i;
export const OPEN = /\b(?:open|(?:we|they|i) (?:\w+ )?(?:do|trade|work)|close at|\d (?:till?|to|until) \d)\b/i;
const says = (re, text) => re.test(numerals(text));
const AT = /\b(?:till?|until|at|by|before|after|around|about|from)\s+(?:about\s+|around\s+)?(?:half\s+(?:past\s+)?|quarter\s+(?:past|to)\s+)?\d{1,2}\b(?!\s*(?:%|per|k\b|bucks|dollars|people|days|weeks|months|years|minutes|mins|hours))/i;   // "till six on a Friday"
const CLOCK = new Set(['closing', 'hours']), noDays = t => t.replace(/\b(?:mon|tues|wednes|thurs|fri|satur|sun)days?\b|\b(?:weekdays?|weekends?)\b/gi, ' ');   // these want a time: a day won't do
const OPENS = /^open\b/i, SHUTS = /^(?:closed?|shut)\b/i;
const openShut = q => q.ab.length === 2 && q.ab.some(o => OPENS.test(o)) && q.ab.some(o => SHUTS.test(o));
function sense(q, text) {
  // the part that names the day, if that says it: "that Sunday thing, we don't do Sundays any more"
  const part = String(text).split(/\bbut\b|,/i), about = part.length > 1 ? part.filter(p => count(q.rare, heardWords(p))) : [];
  for (const p of about.length ? about : [text]) {
    const t = numerals(p), shut = SHUT.test(t), open = OPEN.test(t.replace(SHUT, ' ')); if (shut !== open) return q.ab.find(o => OPENS.test(o) === open);
  }
  return '';
}
// The option a reply names, or ''. A number in the option has to be heard: "8" alone isn't "8 to 1".
export function named(q, text) {
  if (openShut(q)) return sense(q, text);
  const b = bestOption(q.ab, q.ab.some(o => /\b50 ?%/.test(o)) ? String(text).replace(/\bhalf\b/gi, '50%') : text); return b && b.nums ? b.o : '';
}
const PERSON = /\b(?:myself|nobody|no ?one|none of us|everyone|everybody|whoever|all of us|(?:my|our|the) (?:wife|husband|partner|son|daughter|brother|sister|mum|dad|boss|manager|owner|receptionist|girls?|boys?|apprentice|nephew|niece|cousin|accountant|bookkeeper|team|staff|office))\b|(?:^\W*(?:(?:um|oh|yeah|just|only|probably|mostly|mainly|usually)\W+)*|\b(?:that's|that'd be|it's|it'd be|just|only|mostly|mainly|and|or) )me\b|\b(?:he|she|they|i|we) (?:do|does|did|has|have|handles?|looks? after|runs?)(?=\W*$|[,.]|\s+(?:it|that|them|most|all)\b)/i;
export const NOT_NAMES = new Set(('probably mostly usually sometimes depends actually sorry love yeah hang monday tuesday wednesday thursday friday saturday sunday january february march april may june july ' +
  'august september october november december christmas easter google facebook instagram tiktok australia').split(' '));
function aPerson(q, text) {
  if (PERSON.test(text)) return true;
  // the phone doesn't always give a name its capital: "sandra does all that"
  const doer = String(text).match(/^\W*(?:(?:um|oh|yeah|so|nah|no|well|and|but|it's|that's)\W+)*(\w{3,}) (?:does|handles|sorts|runs|manages|looks after|takes care|picks up|answers|did|set|built)\b/i);
  if (doer && !isEveryday(doer[1].toLowerCase()) && !NOT_NAMES.has(doer[1].toLowerCase()) && !q.text.toLowerCase().includes(doer[1].toLowerCase())) return true;
  const asked = q.text.toLowerCase();
  return [...String(text).matchAll(/([.?!]\s+|^\W*)?\b(\p{Lu}[\p{Ll}]+)('s|’s)?(?=\W+(\w+)|\W*$)/gu)].some(([, start, w, own, next]) => {
    const l = w.toLowerCase(); if (isEveryday(l) || NOT_NAMES.has(l) || asked.includes(l)) return false;
    return start === undefined || !!own || !next || /^(?:does|is|has|did|handles|looks|runs|takes|mostly|usually|and|or|at|from)$/i.test(next);   // a capital that starts a sentence proves little by itself
  }) || /\b(?:that's|it's|that'd be|it'd be) (?:mostly|usually|always|mainly|probably) (?!the\b|a\b|an\b)\w+/i.test(text);
}
export const literal = (kind, text) => kind === 'phone' ? phoneIn(text) : kind === 'email' ? emailIn(text) : '';
// What a question itself puts forward: "you're closed Sundays, right?", "is it still 0400 000 123?" Then a plain "yeah" means that.
const optionsIn = (q, text) => { const heard = optWords(text); return q.ab.filter(o => optWords(o).some(w => heard.includes(w) && !optWords(q.ab.filter(x => x !== o).join(' ')).includes(w))).length; };
const oneOption = (q, text) => optionsIn(q, text) > 1 ? '' : named(q, text);
const untag = s => String(s).replace(/[\s,]*\b(?:is that (?:right|correct)|that's right|right|correct|yeah|yep)?[\s?]*$/i, '');
export const putForward = (q, text) => q.kind === 'choice' ? oneOption(q, text) : q.kind === 'when' ? (says(TIME, text) && /\d/.test(numerals(text)) ? untag(text) : '') :
  literal(q.kind, text) || (q.kind === 'number' && (String(text).match(/\$?\d[\d,.]*/) || [''])[0]) || '';

// "Google says you're closed", "anyone looking you up thinks you're shut": what others say, not an answer.
export const REPORTED = /\b(?:says?|said|saying|shows?|showing|lists?|listed|thinks?|reckons?|got you|has you|according|(?:google|website|site|listing|profile|page|sign)(?:'s)? (?:has|got|is))\b/i;
const hearsay = t => REPORTED.test(t.replace(/^(.+?)\bbut\b.*$/i, '$1')) && !/\b(?:we|i|we're|i'm)\b/i.test(t);   // "usually one but the sign says two" is an answer
// Does this reply answer the question? Returns the words to keep, or ''. first: nothing much was said since the question.
export function reply(q, text, { first = false, said = '' } = {}) {
  const t = String(text).replace(/^\W*(?:what|oh|um|uh|ah|well|hey|ha)\b[,\s]+(?=(?:no|nah|nope|yes|yeah|yep)\b)/i, '').trim(), yes = first && said && JUST_YES.test(t) ? said : '';
  if (q.kind === 'choice') return (named(q, t) && !(openShut(q) && hearsay(t))) || (first && /\b(?:first|second|third|last|latter|former) one\b|\b(?:both|neither|either)\b/i.test(t)) ? t : yes;
  if (q.kind === 'email') return emailIn(t) ? t : yes;
  if (q.kind === 'phone') return phoneIn(t) ? t : yes;
  if (q.kind === 'number') return NUMBER.test(t) || (first && SOME.test(t) && !DUNNO.test(t)) ? t : yes;
  if (q.kind === 'when') { const c = CLOCK.has(q.topic) ? noDays(t) : t; return !hearsay(t) && (says(TIME, c) || SHUT.test(c) || says(OPEN, c) || (first && (/\d/.test(numerals(c)) || WHEN.test(c) || SOME.test(c)))) ? t : yes; }
  if (DUNNO.test(t) || BANTER.test(t)) return '';
  if (q.kind === 'who') return aPerson(q, t) ? t : yes;
  const c = t.replace(FINE, ' '), about = count(q.rare, heardWords(t));
  if (q.kind === 'yesno') return ((first || about) && ANY_YES_NO.test(c)) || (/\b(?:open|closed?|shut)\b/i.test(q.text) && (SHUT.test(c) || says(OPEN, c))) ? t : '';
  if (/^\W*(?:yes|yeah|yep|yup|ok|okay|sure|righto)\W+(?:(?:and|so|then)\W+)?(?:i|we)(?:'ll| will)\b/i.test(t)) return '';   // "yep and I'll ask mum": a promise, not an answer
  const real = topical(c);                                                         // an open question: something with content in it
  return (first && (real || /\d/.test(c) || YES_NO_FIRST.test(c)) && !/^\W*(?:like|you know|because|cause|if|when)\b/i.test(c)) || (about && real > 1) ? t : '';
}
// Would this reply do for this question, said right after it?
export const fitAnswer = (question, text) => reply(questions({ toConfirm: [question] })[0], text, { first: true });

const MONEY = new Set(['price', 'rate', 'deposit', 'jobvalue', 'adspend', 'cancelfee']);   // topics about money
const AMOUNT = /\$\s?\d|\d\s?%|\b(?:dollars?|bucks|grand|per ?cent)\b/i;
const FREE = /\b(?:free|complimentary|no charge|(?:don't|do not|doesn't|never) charge)\b/i;
// "four chairs", "no joining fee": the number comes right before what the box counts. Not "two of those chairs".
const counts = (q, text) => words(text).some((w, k, line) => q.rare.some(r => same(w, r)) && line.slice(Math.max(0, k - 2), k).some(x => /^(?:\d+|no|zero)$/.test(x)));
// Said without being asked: the line has to name the subject and give a clear answer, about how things are now
// ("let's switch the reminders to text" is a plan, not an answer).
const PLANS = /\b(?:let's|(?:i|we|you|he|she|they)'ll|will|could|should|would|if|going to|gonna|switch|swap|move to|(?:from|in) (?:january|february|march|april|may|june|july|august|september|october|november|december)|next (?:week|month|year))\b/i;
const SETTLES = /\b(?:still|any ?more|never|no longer|stopped|switched o\w+|turned o\w+|broken|don't|doesn't|isn't|aren't|haven't|hasn't|not)\b/i;   // says whether, not just that
export function states(q, text) {
  if (q.kind === 'phone' || q.kind === 'email') return literal(q.kind, text) ? text : '';
  if (REPORTED.test(text) || PLANS.test(text)) return '';
  const heard = heardWords(text), about = count(q.rare, heard), all = count(q.all, heard);
  if (q.kind === 'choice') {   // the subject and an option, or an option nobody says by accident ("12a", "31 … Avenue")
    const o = named(q, text), b = o && bestOption(q.ab, text);
    const clear = o && (openShut(q) || b.all || b.got > 1);
    return clear && (count(q.subject, heard) || (q.topic === 'contactway' && /\b(?:text|call|ring|e-?mail|message) me\b/i.test(text)) || /\d[a-z]/i.test(o) || (/\d/.test(o) && b.got > 1 && /[a-z]{3}/i.test(o))) ? text : '';
  }
  if (q.kind === 'yesno' && /\bfree\b/i.test(q.text) && FREE.test(text) && count(q.all.filter(w => w !== 'free'), heard)) return text;
  if (!about) return '';
  const whole = about === q.rare.length;                                          // every word that sets the box apart
  if (q.kind === 'yesno') return (/\b(?:right|correct|wrong)\b/i.test(text) && /\b(?:right|correct)\b/i.test(q.text)) || (all > 1 && (all === q.all.length || SETTLES.test(text))) ? text : '';
  if (q.kind === 'number') return (all > 1 && NUMBER.test(text)) || counts(q, text) || (MONEY.has(q.topic) && AMOUNT.test(text)) ? text : '';
  if (q.kind === 'when') return SHUT.test(text) || /\bopen\b/i.test(text) || /\d\s?(?:am|pm|till?|to|until)\b/i.test(numerals(text)) ? text : '';
  if (q.kind === 'who') return (all > 1 || whole) && aPerson(q, text) ? text : '';
  return '';
}
export const CUT = /(?:\b(?:and|but|because|cause|so|or)|'(?:s|re|m|ve))\W*$/i;   // for a choice: "7A" and "Gold Coast only" are whole answers
export const TRAILS = /(?:\b(?:till|until|at|about|around|to|for|from|the|(?<!\d\s)(?<!\b(?:one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve)\s)a|an|my|our|by|roughly|only|just|and|but|because|cause|so|or|with)|\b(?:it|that|there|he|she|we|they|i)'(?:s|re|m|ve))\W*$/i;   // "Fridays we go till…"
// The line is about the box's subject, by what it says rather than which words it shares, and holds the sort of thing the
// box is after. For sums of money that isn't enough: talk about your own prices would do.
const DOES = /\b(?:we|i) (?:(?:only|always|still|just|usually|never|don't|do) )?(?:do|take|have|offer|run|sell|use|send|accept|charge|open|close|go|work|get)\b/i;   // "we take emergencies till nine"
const HOLDS = { yesno: (t, q) => DOES.test(t) && count(q.rare, heardWords(t)) > 0, number: t => NUMBER.test(t), when: (t, q) => says(TIME, CLOCK.has(q.topic) ? noDays(t) : t) || (CLOCK.has(q.topic) && says(AT, t)) || SHUT.test(t) || /\bopen\b/i.test(t), who: (t, q) => aPerson(q, t) };
const BEFORE = /\b(?:yesterday|last (?:week|month|year|time)|used to|back then|years ago|since|there were|there was)\b/i;   // how it was, not how it is
export const holds = (q, text) => HOLDS[q.kind] && !(q.kind === 'number' && MONEY.has(q.topic) && !count(q.rare, heardWords(text))) &&
  !TRAILS.test(text) && !BEFORE.test(text) && !REPORTED.test(text) && !PLANS.test(text.replace(/\bif (?:you|we|i) count\b/i, '')) && !DUNNO.test(text) && HOLDS[q.kind](text, q);

/* A question and its answer in one breath: "what's a full groom set you back these days ninety five". Where does the
   answer start? At a word answers start with, not one the question leads into ("at five", "for two dogs"). */
const STARTS = /^(?:\$?\d|one (?:\w+ty|\w+teen|ten|hundred|thousand)\b|(?:about|around|roughly|maybe|probably|usually|mostly|normally|just|only|it's|it'd|that's|they're|there's|we're|we've|we|i|i'm|i've|she|he|they|my|our|yes|yeah|yep|yup|no|nah|nope|half|quarter|midday|noon|none|nobody|every|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fifteen|twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety|a (?:couple|few|dozen|hundred|grand))\b)/i;
const LEADS_ON = /^(?:at|by|for|the|a|an|in|to|from|of|or|and|about|with|is|are|was|were|you|your|do|does|did|any|this|that|each|per|every|next|last|these|those|my|our|around|like|than|after|before|between|over|under|up|if|when|say|on|it|be|roughly|only|just|as|(?:mon|tues|wednes|thurs|fri|satur|sun)day)$/i;
const NUMBERED = /^(?:\$?\d.*|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|fifteen|twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety|half|quarter)$/i;
export function within(q, text) {
  const w = String(text).split(/\s+/);
  for (let i = 3; i < w.length; i++) {
    const p = w[i - 1].replace(/[^\w$']/g, ''), rest = w.slice(i).join(' ');
    const clause = /^(?:we|i|it|she|he|they|there)(?:'ve|'re|'s|'m|\s+(?:use|do|have|got|just|go|get|run|had|only|usually|mostly))\b/i.test(rest) && !/^(?:when|if|that|what|how|because|as|than|do|does|did|are|is|were|was|have|has|can|could|would|should|will|who|where|why|and|or|so|like|think|know|reckon|guess)$/i.test(p);   // "…the invoices on | we've got a spreadsheet"
    if (!STARTS.test(rest) || (LEADS_ON.test(p) && !clause) || NUMBERED.test(p)) continue;
    if (/\?\s*$/.test(rest) || (/\bor\b/i.test(rest) && optionsIn(q, rest) > 1)) continue;   // still asking: "do you cover | just the Gold Coast or up to Brisbane?"
    const asked = w.slice(0, i).join(' ');
    if (!isQuestion(asked) && !/^(?:how|what|who|when|which|where)/i.test(asked)) continue;
    if (q.ab.some(o => optWords(o).includes(optWords(p)[0])) && !named(q, rest.replace(/^\W*only\b/i, ''))) continue;   // "…or delivery | only"

    if (reply(q, rest, { first: true }) && (q.kind !== 'yesno' || YES_NO_FIRST.test(rest)) && (q.kind !== 'open' || clause || YES_NO_FIRST.test(rest))) return rest;
  }
  return '';
}
export const clocksIn = t => numerals(t).match(/\d{1,2}(?::\d\d)?/g) || [], clocks = t => clocksIn(t).join();
export const differs = (q, was, now) => q.kind === 'choice' ? named(q, was) !== named(q, now) || (openShut(q) && !!clocks(was) && !!clocks(now) && clocks(was) !== clocks(now)) || (!bestOption(q.ab, was) && !!bestOption(q.ab, now)) :
  literal(q.kind, was) || literal(q.kind, now) ? literal(q.kind, was).replace(/\s/g, '') !== literal(q.kind, now).replace(/\s/g, '') : was !== now;

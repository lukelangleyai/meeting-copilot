/* The "Still to confirm" boxes: notice when a question comes up, and catch its reply. No DOM, no state of its own.
   Speech has no speaker labels, and people wander. So a box takes a line only if it comes straight after that box's own
   question (or names its subject), and only if it's the kind of answer the question wants: A or B, a yes or no, a number,
   a name, an email. An empty box beats a wrong one. */
import { arr } from './util.js?v=28';
import { splitQuestion } from './plan.js?v=28';
import { hits, near, plainWords, isEveryday, turns } from './match.js?v=28';
import { NUM_WORD, promptItem, readsPrompt, scripted, expand } from './script.js?v=28';

/* ===================== which option a reply names ===================== */
const numerals = s => String(s).replace(/\b[a-z]+\b/gi, w => NUM_WORD[w.toLowerCase()] || w);              // "twelve a" → "12 a"
const joinHouse = s => numerals(s).toLowerCase().replace(/\b(\d{1,4}) ([a-d])\b/g, '$1$2');               // → "12a"
// Sound-alike for names speech gets wrong ("karawa" for "Kurrawa"): same first letter, same consonants in order.
const skeleton = w => w.replace(/c/g, 'k').replace(/[aeiouy]/g, '').replace(/(.)\1+/g, '$1');
const sameWord = (h, w) => near(h, w) || (w.length >= 5 && h.length >= 4 && h[0] === w[0] && skeleton(h) === skeleton(w));
const optWords = s => plainWords(joinHouse(s)).flatMap(w => w.split(':')).map(expand);   // 6:30 = "6 30"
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
const words = text => plainWords(joinHouse(String(text).replace(/(\d)\s*(?=am|pm)/gi, '$1 '))).map(expand);
// One spelling for words that only differ in their ending: "monthly" and "month", "replies" and "reply".
const base = w => { for (const end of ['ying', 'ies', 'ied', 'ing', 'ly', 'y', 'i', 's', 'e']) if (w.length - end.length >= 4 && w.endsWith(end)) return w.slice(0, -end.length); return w; };
const same = (a, b) => near(a, b) || base(a) === base(b);
// Words that hold a sentence together: sharing them says nothing. ("Name" or "business" says a little; see isEveryday.)
const GLUE = new Set(('and or but if of in on at by for with from up out off to it i me my mine you your he she him her who what which when where why how not no yes ' +
  'some any all as than then there here too also only own such get got do does is are was were be been the a an have has had will would can could should still ever ' +
  'never always right wrong correct real sure now new old first last next good best bad much many more most few less put let go gone com come use used need want like ' +
  'know think thing stuff kind sort okay').split(' ').flatMap(w => plainWords(w)));
function kindOf(text, options) {
  if (options.length) return options.every(o => /^(yes|no)$/i.test(o)) ? 'yesno' : 'choice';
  const t = text.toLowerCase();
  if (/^(who|whose)\b|\bwho (else|needs|has|holds|does|is)\b|\bnames?\b/.test(t)) return 'who';
  if (/\be-?mail\b/.test(t)) return 'email';
  if (/\b(mobile|phone|contact number|number to (call|ring|text))\b/.test(t) && !/\b(system|company|provider|calls)\b/.test(t)) return 'phone';
  if (/\b(how (many|much|often|long|big|far)|budget|price|cost|figure|amount|percentage|number of|turnover)\b/.test(t)) return 'number';
  if (/\b(hours?|(?<!(?:full|part|first|real|long)[- ])times?|when|what day|which day|date|deadline)\b/.test(t)) return 'when';
  return 'open';
}
// "Do reminders go out by text or post now?" is a choice too, though it's worded too loosely to offer as buttons.
const eitherOr = text => (text.match(/(\S+)\s+or\s+(?:(?:the|an?|by|on|in|at|just)\s+)?([^\s?]+)/i) || []).slice(1);
const cache = new WeakMap();   // plan → its questions, worked out once
export function questions(plan) {
  if (!cache.has(plan)) cache.set(plan, arr(plan.toConfirm).map((raw, i) => {
    const { text, options } = splitQuestion(raw), ab = options.length ? options.filter(o => !/^(yes|no)$/i.test(o)) : eitherOr(text);
    const all = [...new Set([...words(text), ...ab.flatMap(words)])].filter(w => !GLUE.has(w)), named = new Set(ab.flatMap(words));
    // rare: the words that say it's this question, not just talk ("licence", "reminders"; not "number", "right", "only")
    const rare = all.filter(w => !isEveryday(w) && !/^\d{1,2}$/.test(w)), handle = words((text.match(/@\S+/g) || []).join(' '));
    return { i, text, ab, kind: kindOf(text, options.length ? options : ab), all, rare, handle, own: all.filter(w => !named.has(w)), subject: rare.filter(w => !handle.includes(w) && !named.has(w)) };
  }));
  return cache.get(plan);
}
const heardWords = text => { const w = words(text); return [...w, ...w.slice(1).map((x, k) => w[k] + x)]; };   // "call outs" is "callouts"
const count = (list, heard) => list.filter(w => heard.some(h => same(h, w))).length;
const topical = text => words(text).filter(w => !isEveryday(w) && !GLUE.has(w) && !/^\d{1,2}$/.test(w)).length;   // words that are about something

/* ===================== kinds of reply ===================== */
const DUNNO = /\b(no idea|not sure|unsure|(?:don't|couldn't|wouldn't|can't) (?:really )?(?:know|tell you|remember|say)|dunno|good question|hard to say|(?:have|need) to (?:check|ask|look)|it depends|depends on|let me (?:see|check|think|look)|hang on|hold on|one sec)\b/i;
const FINE = /\b(?:no|not a) (?:worries|stress|dramas?|problems?|rush|trouble|hurry|thanks)\b/gi;   // "no worries" isn't a no
const YES = "yes|yeah|yep|yup|yea|correct|right|exactly|definitely|absolutely|sure|of course|spot on|that's it|(?:we|i|they) (?:do|are|am|have|can)(?=\\W*$|[,.]|\\s(?:actually|indeed|now|already|still|but)\\b)|(?:he|she|it) (?:does|is|has)(?=\\W*$|[,.]|\\s(?:now|but)\\b)|already|please|go ahead|go for it|sounds good|great|perfect|happy to|will do|i (?:think|reckon|believe|hope) so|should be|supposed to be|as far as i know";
const NOT = "no|nope|nah|never|not|don't|doesn't|didn't|isn't|aren't|haven't|hasn't|won't|can't|stopped|used to";
const LEAD = "^\\W*(?:(?:oh|um|uh|ah|well|so|and|but|ha|look|ok|okay|sorry)\\W+)*";
const ANY_YES_NO = new RegExp(`\\b(?:${YES}|${NOT})\\b`, 'i');
const YES_NO_FIRST = new RegExp(`${LEAD}(?:yes|yeah|yep|yup|yea|no|nope|nah|correct|that's (?:right|it|correct|the one)|exactly|definitely|absolutely|sure|of course|not (?:yet|any ?more|really|at the moment)|(?:we|i|they) (?:do|don't)|it (?:is|isn't)|it's not)\\b`, 'i');
const JUST_YES = new RegExp(`${LEAD}(?:yes|yeah|yep|yup|yea|correct|that's (?:right|it|correct|the one)|right|exactly|spot on|sure)\\b(?!\\W+(?:no|nah|but)\\b)`, 'i');
const NUMBER = /\d|\b(?:two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|fifteen|twenty|thirty|forty|fifty|dozen|couple|hundred|thousand|grand|half|none|zero|(?:just|only|about|maybe) one|every (?:day|week|month)|daily|weekly|monthly)\b/i;
const SOME = /^\W*(?:(?:um|oh|just|only|about|maybe|probably|like)\W+)*one\b(?!\W+(?:of|sec|moment|thing|day|minute))|\b(?:not many|not much|hardly any|heaps|loads|tons|plenty|a (?:few|handful|lot))\b/i;   // only as the reply itself
const TIME = /\b\d{1,2}(?::\d\d)?\s?(?:am|pm|a\.m|p\.m|o'clock|till?|to|until|-|–)|\b(?:midday|noon|weekdays?|every day|by appointment|(?:mon|tues|wednes|thurs|fri|satur|sun)days?)\b/i;
const WHEN = new RegExp("\\b(?:today|tonight|tomorrow|fortnight|weekend|any ?time|straight away|asap|now|(?:next|this|end of the|start of the) (?:week|month|year|quarter)|first thing|mornings?|arvos?|afternoons?|evenings?|\\d+(?:st|nd|rd|th)|january|february|march|april|june|july|august|september|october|november|december|christmas|easter)\\b", 'i');
const EMAIL = /[\w.+-]+@[\w-]+(?:\.[\w-]+)+|\b([\w.]+) at [\w-]+(?:(?: dot |\.)[a-z]{2,})+\b/i;
const emailIn = t => { const m = String(t).match(EMAIL); return m && !(m[1] && isEveryday(m[1])) ? m[0] : ''; };   // "look at example.com" isn't one
const phoneIn = t => (String(t).match(/\+?\d[\d ]{4,}\d/g) || []).find(x => x.replace(/\D/g, '').length >= 6) || (String(t).match(/\bends? (?:in|with) \w*\d+/i) || [''])[0];
// Open or closed, in the words people use: "we shut Saturdays", "we don't do Sundays any more", "nine till two".
const SHUT = /\b(?:closed|shut|not open|(?:don't|doesn't|won't|not) (?:\w+ ){0,2}(?:open|do|trade|work)|(?:stopped|no longer) (?:open|do|trad|work)\w*|never open)\b/i;
const OPEN = /\b(?:open|(?:we|they|i) (?:\w+ )?(?:do|trade|work)|close at|\d (?:till?|to|until) \d)\b/i;
const says = (re, text) => re.test(numerals(text));
const OPENS = /^open\b/i, SHUTS = /^(?:closed?|shut)\b/i;
const openShut = q => q.ab.length === 2 && q.ab.some(o => OPENS.test(o)) && q.ab.some(o => SHUTS.test(o));
function sense(q, text) {
  const part = String(text).split(/\bbut\b|,/i), about = part.length > 1 && part.find(p => count(q.rare, heardWords(p))), t = numerals(about || text);
  const shut = SHUT.test(t), open = OPEN.test(t.replace(SHUT, ' '));
  return shut === open ? '' : q.ab.find(o => OPENS.test(o) === open);
}
// The option a reply names, or ''. A number in the option has to be heard: "8" alone isn't "8 to 1".
function named(q, text) {
  if (openShut(q)) return sense(q, text);
  const b = bestOption(q.ab, text); return b && b.nums ? b.o : '';
}
const PERSON = /\b(?:myself|nobody|no ?one|none of us|everyone|everybody|whoever|all of us|(?:my|our|the) (?:wife|husband|partner|son|daughter|brother|sister|mum|dad|boss|manager|owner|receptionist|girls?|boys?|apprentice|nephew|niece|cousin|accountant|bookkeeper|team|staff|office))\b|(?:^\W*(?:(?:um|oh|yeah|just|only|probably|mostly|mainly|usually)\W+)*|\b(?:that's|that'd be|it's|it'd be|just|only|mostly|mainly|and|or) )me\b|\b(?:he|she|they|i|we) (?:do|does|did|has|have|handles?|looks? after|runs?)(?=\W*$|[,.]|\s+(?:it|that|them|most|all)\b)/i;
export const NOT_NAMES = new Set(('probably mostly usually sometimes depends actually sorry love yeah hang monday tuesday wednesday thursday friday saturday sunday january february march april may june july ' +
  'august september october november december christmas easter google facebook instagram tiktok australia').split(' '));
function aPerson(q, text) {
  if (PERSON.test(text)) return true;
  const asked = q.text.toLowerCase();
  return [...String(text).matchAll(/([.?!]\s+|^\W*)?\b(\p{Lu}[\p{Ll}]+)('s|’s)?(?=\W+(\w+)|\W*$)/gu)].some(([, start, w, own, next]) => {
    const l = w.toLowerCase(); if (isEveryday(l) || NOT_NAMES.has(l) || asked.includes(l)) return false;
    return start === undefined || !!own || !next || /^(?:does|is|has|did|handles|looks|runs|takes|mostly|usually|and|or)$/i.test(next);   // a capital that starts a sentence proves little by itself
  }) || /\b(?:that's|it's|that'd be|it'd be) (?:mostly|usually|always|mainly|probably) (?!the\b|a\b|an\b)\w+/i.test(text);
}
const literal = (kind, text) => kind === 'phone' ? phoneIn(text) : kind === 'email' ? emailIn(text) : '';
// What a question itself puts forward: "you're closed Sundays, right?", "is it still 0400 000 123?" Then a plain "yeah" means that.
const oneOption = (q, text) => { const heard = optWords(text), all = q.ab.filter(o => optWords(o).some(w => heard.includes(w) && !optWords(q.ab.filter(x => x !== o).join(' ')).includes(w))); return all.length > 1 ? '' : named(q, text); };
const untag = s => String(s).replace(/[\s,]*\b(?:is that (?:right|correct)|that's right|right|correct|yeah|yep)?[\s?]*$/i, '');
const putForward = (q, text) => q.kind === 'choice' ? oneOption(q, text) : q.kind === 'when' ? (says(TIME, text) && /\d/.test(numerals(text)) ? untag(text) : '') :
  literal(q.kind, text) || (q.kind === 'number' && (String(text).match(/\$?\d[\d,.]*/) || [''])[0]) || '';

// "Google says you're closed", "anyone looking you up thinks you're shut": what others say, not an answer.
const REPORTED = /\b(?:says?|said|saying|shows?|showing|lists?|listed|thinks?|reckons?|got you|has you|according|(?:google|website|site|listing|profile|page|sign)(?:'s)? (?:has|got|is))\b/i;
const hearsay = t => REPORTED.test(t) && !/\b(?:we|i|we're|i'm)\b/i.test(t);
// Does this reply answer the question? Returns the words to keep, or ''. first: nothing much was said since the question.
function reply(q, text, { first = false, said = '' } = {}) {
  const t = String(text).replace(/^\W*(?:what|oh|um|uh|ah|well|hey|ha)\b[,\s]+(?=(?:no|nah|nope|yes|yeah|yep)\b)/i, '').trim(), yes = first && said && JUST_YES.test(t) ? said : '';
  if (q.kind === 'choice') return (named(q, t) && !(openShut(q) && hearsay(t))) || (first && /\b(?:first|second|third|last|latter|former) one\b|\b(?:both|neither|either)\b/i.test(t)) ? t : yes;
  if (q.kind === 'email') return emailIn(t) ? t : yes;
  if (q.kind === 'phone') return phoneIn(t) ? t : yes;
  if (q.kind === 'number') return NUMBER.test(t) || (first && SOME.test(t) && !DUNNO.test(t)) ? t : yes;
  if (q.kind === 'when') return !hearsay(t) && (says(TIME, t) || SHUT.test(t) || says(OPEN, t) || (first && (/\d/.test(t) || WHEN.test(t)))) ? t : yes;
  if (DUNNO.test(t)) return '';
  if (q.kind === 'who') return aPerson(q, t) ? t : yes;
  const c = t.replace(FINE, ' '), about = count(q.rare, heardWords(t));
  if (q.kind === 'yesno') return ((first || about) && ANY_YES_NO.test(c)) || (/\b(?:open|closed?|shut)\b/i.test(q.text) && (SHUT.test(c) || says(OPEN, c))) ? t : '';
  const real = topical(c);                                                         // an open question: something with content in it
  return (first && (real || /\d/.test(c) || YES_NO_FIRST.test(c)) && !/^\W*(?:like|you know|because|cause|if|when)\b/i.test(c)) || (about && real > 1) ? t : '';
}
// Would this reply do for this question, said right after it?
export const fitAnswer = (question, text) => reply(questions({ toConfirm: [question] })[0], text, { first: true });

// Said without being asked: the line has to name the subject and give a clear answer, about how things are now
// ("let's switch the reminders to text" is a plan, not an answer).
const PLANS = /\b(?:let's|(?:i|we|you|he|she|they)'ll|will|could|should|would|if|going to|gonna|switch|swap|move to|(?:from|in) (?:january|february|march|april|may|june|july|august|september|october|november|december)|next (?:week|month|year))\b/i;
const SETTLES = /\b(?:still|any ?more|never|no longer|stopped|switched o\w+|turned o\w+|broken|don't|doesn't|isn't|aren't|haven't|hasn't|not)\b/i;   // says whether, not just that
function states(q, text) {
  if (q.kind === 'phone' || q.kind === 'email') return literal(q.kind, text) ? text : '';
  if (REPORTED.test(text) || PLANS.test(text)) return '';
  const heard = heardWords(text), about = count(q.rare, heard), all = count(q.all, heard);
  if (q.kind === 'choice') {   // the subject and an option, or an option nobody says by accident ("12a", "31 … Avenue")
    const o = named(q, text), b = o && bestOption(q.ab, text);
    const clear = o && (openShut(q) || b.all || b.got > 1);
    return clear && (count(q.subject, heard) || /\d[a-z]/i.test(o) || (/\d/.test(o) && b.got > 1 && /[a-z]{3}/i.test(o))) ? text : '';
  }
  if (!about) return '';
  if (q.kind === 'yesno') return (/\b(?:right|correct|wrong)\b/i.test(text) && /\b(?:right|correct)\b/i.test(q.text)) || (all > 1 && (all === q.all.length || SETTLES.test(text))) ? text : '';
  if (q.kind === 'number') return all > 1 && NUMBER.test(text) ? text : '';
  if (q.kind === 'when') return SHUT.test(text) || /\bopen\b/i.test(text) || /\d\s?(?:am|pm|till?|to|until)\b/i.test(numerals(text)) ? text : '';
  if (q.kind === 'who') return all > 1 && aPerson(q, text) ? text : '';
  return '';
}
const differs = (q, was, now) => q.kind === 'choice' ? named(q, was) !== named(q, now) || (!bestOption(q.ab, was) && !!bestOption(q.ab, now)) :
  literal(q.kind, was) || literal(q.kind, now) ? literal(q.kind, was).replace(/\s/g, '') !== literal(q.kind, now).replace(/\s/g, '') : was !== now;

/* ===================== listening ===================== */
// Which "still to confirm" questions belong to a topic: the topic that shares the most words with the question.
function ownerOf(plan, i) {
  let own = null, most = 0;
  for (const c of arr(plan.checklist)) { const n = c.keywords.filter(k => hits(plan.toConfirm[i], [k])).length; if (n > most) { own = c; most = n; } }
  return own;
}
export const confirmIndexes = (plan, item) => arr(plan.toConfirm).map((q, i) => i).filter(i => ownerOf(plan, i) === item);

const tidy = s => { const cut = s.trim().replace(/^(?:(?:um+|uh+|oh|ah|well|so|look|hang on|what)\b[,.\s]*)+(?=\S)/i, ''); return (/^[A-Z]/.test(s.trim()) ? cut[0].toUpperCase() + cut.slice(1) : cut).slice(0, 200); };   // "Um, it came with…" → "It came with…"
const LISTEN = 3;   // how many lines after the question can still be its reply
const CORRECTS = /\b(?:actually|no|nah|sorry|wait|scrap|instead|not that|i mean|make that)\b/i;
const FOLLOWS = /\b(?:right|correct|which|sure)\b/i;   // "is that right", "which one is it": asks about the line before
const asksFor = t => /\bhow (?:many|much|often|long|far|big)\b/i.test(t) ? 'number' : /^(?:\W*(?:so|and|okay|ok|well|then|but)\b)*\W*(?:who|whose|who's)\b/i.test(t) ? 'who' :
  /\b(?:when|what (?:time|day)|which day)\b/i.test(t) ? 'when' : '';
// Is this bit of talk asking question q? A yes/no question needs more than one of its words: "is the booking thing hard to
// use?" isn't "Is online booking switched on?" Once a box has a heard answer, it takes more to ask it again (again = true).
function raises(q, part, prompt, plan, again) {
  const heard = heardWords(part.text), rare = count(q.rare, heard), all = count(q.all, heard);
  if (prompt) { const mine = confirmIndexes(plan, prompt); return mine.includes(q.i) && (rare > 0 || mine.length === 1); }   // you're reading its topic's prompt
  const said = words(part.text), bare = said.length > 0 && said.length < 4 && rare > 0 && said.every(w => isEveryday(w) || q.all.some(x => same(w, x)));   // "and Saturdays"
  if (bare && !literal(q.kind, part.text) && !(q.ab.length && named(q, part.text)) && ![NUMBER, SHUT, OPEN, ANY_YES_NO].some(re => re.test(part.text))) return true;
  if (!part.asks) return false;
  const wants = asksFor(part.text);
  if (wants && wants !== 'when' && wants !== q.kind && !(wants === 'number' && q.kind === 'when') && all < 3) return false;   // "who does your website?" isn't "Is the website on Wix?"
  if ((wants === q.kind && all && all === q.all.length) || (q.kind === 'who' && /\byour name\b/i.test(part.text) && /\bname\b/i.test(q.text))) return true;   // "when could we start on this"
  if (q.kind === 'yesno') return all > 1 || count(q.handle, heard) > 0 || (q.subject.length > 0 && count(q.subject, heard) === q.subject.length);
  if (q.kind === 'choice' && again) {   // its subject, or two of its options: "keep the post going?" isn't "text or post?"
    const line = optWords(part.text);
    return count(q.subject, heard) > 0 || count(q.own, heard) > 1 || q.ab.filter(o => optWords(o).some(w => line.includes(w))).length > 1;
  }
  return rare > 0 || all > 1;
}
/* The newest line, heard: fill any box it answers. Updates M.answers and M.prefill (heard, so you check it), M.wait
   (questions asked, waiting for a reply) and M.got (which line filled a box, so a quick correction can replace it).
   busy(i): you're typing in box i. A box you typed or tapped is never touched. Returns [{ i, value }]. */
export function hearAnswers(M, plan, busy = () => false) {
  const at = M.chunks.length - 1, qs = questions(plan), out = []; if (at < 0 || !qs.length) return out;
  const free = q => !busy(q.i) && (!M.answers[q.i] || M.prefill[q.i]);
  const fill = (q, value) => {
    M.answers[q.i] = tidy(value); M.prefill[q.i] = true; M.got[q.i] = { at }; delete M.wait[q.i]; now.add(q.i);
    const had = out.find(f => f.i === q.i); if (had) had.value = M.answers[q.i]; else out.push({ i: q.i, value: M.answers[q.i] });
  };
  let prev = at ? M.chunks[at - 1].text : ''; const now = new Set();   // boxes filled by an earlier bit of this same line
  // a number said with a breath in it comes as two lines: "0400 000" / "123"
  const split = qs.find(q => q.kind === 'phone' && free(q) && M.got[q.i] && M.got[q.i].at === at - 1 && /\d\W*$/.test(M.answers[q.i]) && /^\W*\d{2,}/.test(M.chunks[at].text) && (M.answers[q.i].match(/\d/g) || []).length < 10);
  if (split) { fill(split, M.answers[split.i] + ' ' + M.chunks[at].text); return out; }
  for (const part of turns(M.chunks[at].text)) {
    const prompt = promptItem(plan, part.text), up = qs.filter(q => free(q) && raises(q, part, prompt, plan, !!M.answers[q.i]));
    if (up.length) {                                                                 // asked: listen for these, and stop waiting for older ones
      M.wait = Object.fromEntries(up.map(q => [q.i, { from: at, said: putForward(q, part.text) || (M.wait[q.i] || {}).said || '' }]));
      prev = part.text; continue;
    }
    if (part.asks || prompt || scripted(plan, part.text)) {
      const short = part.asks && plainWords(part.text).length < 6 && FOLLOWS.test(part.text), waits = Object.values(M.wait);
      if (prompt || (part.asks && topical(part.text))) M.wait = {};                  // on to something else: a "yes" now would answer that
      else if (short && waits.length) for (const w of waits) { w.from = at; w.passed = false; }
      else if (short) {                                                              // "…the address Google has is 12" / "is that right?"
        const heard = heardWords(prev), q = qs.filter(x => free(x) && !M.answers[x.i] && raises(x, { text: prev, asks: true }, null, plan)).sort((a, b) => count(b.all, heard) - count(a.all, heard))[0];
        if (q) M.wait[q.i] = { from: at, said: putForward(q, prev) };
      }
      prev = part.text; continue;
    }
    const heard = heardWords(part.text), had = out.length;
    const waiting = qs.filter(q => free(q) && !now.has(q.i) && (M.wait[q.i] || (M.got[q.i] && M.got[q.i].at === at))).sort((a, b) => count(b.rare, heard) - count(a.rare, heard));
    for (const q of waiting) {
      const w = M.wait[q.i] || {}, value = !readsPrompt(plan, part.text) && reply(q, part.text, { first: !w.passed, said: w.said });
      if (value) { fill(q, value); break; }                                          // one reply, one box
    }
    for (const q of qs) if (free(q) && !out.slice(had).some(f => f.i === q.i)) {     // not asked just now, but this answers it, or puts it right
      const old = M.answers[q.i], recent = M.got[q.i] && at - M.got[q.i].at <= LISTEN;
      const value = states(q, part.text) || (old && recent && q.kind !== 'yesno' && q.kind !== 'open' && CORRECTS.test(part.text) && reply(q, part.text)) || '';
      if (value && (!old || differs(q, old, value))) fill(q, value);
    }
    if (out.length === had && topical(part.text) > 1) for (const w of Object.values(M.wait)) w.passed = true;   // the talk went elsewhere: a bare "yes" no longer counts
    prev = part.text;
  }
  for (const i in M.wait) if (at - M.wait[i].from >= LISTEN) delete M.wait[i];
  return out;
}
// Ticked by hand ("Done, next", or a tap): the reply may have just been said, or come next. Looks from just after the
// topic's question, or at the last line only if it was never heard, so the previous topic's answer isn't grabbed.
export function answersFor(M, plan, item, busy = () => false) {
  const last = M.chunks.length - 1, out = [];
  for (const q of questions(plan).filter(x => confirmIndexes(plan, item).includes(x.i))) {
    if (M.answers[q.i] || busy(q.i)) continue;
    const w = M.wait[q.i], from = Math.max(w ? w.from + 1 : last, 0);
    const parts = M.chunks.slice(from).flatMap(c => turns(c.text)).filter(p => !p.asks && !readsPrompt(plan, p.text));
    const value = parts.map(p => reply(q, p.text, { first: !!w })).find(Boolean);
    if (value) { M.answers[q.i] = tidy(value); M.prefill[q.i] = true; M.got[q.i] = { at: last }; delete M.wait[q.i]; out.push({ i: q.i, value: M.answers[q.i] }); }
    else M.wait[q.i] = { from: last, said: (w || {}).said || '' };
  }
  return out;
}

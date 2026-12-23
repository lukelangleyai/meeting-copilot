/* The "Still to confirm" boxes, listening: notice when a box's question comes up, and catch its reply. No DOM, no state
   of its own. Speech has no speaker labels, and people wander. So a box takes a line only if it comes soon after that
   box's own question (or names its subject), and only if it's the kind of answer the question wants (see replies.js).
   An empty box beats a wrong one. */
import { arr } from './util.js?v=28';
import { hits, plainWords, isEveryday, turns } from './match.js?v=28';
import { promptItem, readsPrompt, scripted } from './script.js?v=28';
import { aboutTopics, sameTopic } from './asks.js?v=28';
import { questions, reply, states, holds, within, differs, putForward, named, literal, words, same, heardWords, count, topical, optWords,
  clocksIn, NUMBER, SHUT, OPEN, ANY_YES_NO, DUNNO, REPORTED, CUT, TRAILS } from './replies.js?v=28';

// Which boxes belong to a topic: each goes with the topic that shares the most words with it.
function ownerOf(plan, i) {
  let own = null, most = 0;
  for (const c of arr(plan.checklist)) { const n = c.keywords.filter(k => hits(plan.toConfirm[i], [k])).length; if (n > most) { own = c; most = n; } }
  return own;
}
export const confirmIndexes = (plan, item) => arr(plan.toConfirm).map((q, i) => i).filter(i => ownerOf(plan, i) === item);

/* ===================== is it being asked? ===================== */
const LISTEN = 3;    // how many lines after the question can still be its reply
// How alike a line and a box have to be, by subject (0 to 1), before the line counts as…
const ASKED = .03;   // asking the box's question, in other words
const AGAIN = .3;    // asking it again, once the box has an answer
const TOLD = .18;    // answering it, without being asked
const SAME = .3;     // a yes, though it says neither yes nor no ("we put the Afterpay on")
// Near enough to a question, if it's on the subject. Owners say "we", so "you" is mostly you asking.
const ASKISH = /\byou(?:r|rs|'?re|'?ve|'?ll|'?d)?\b|\b(?:would|could|can|do|does|did|is|are|will|have|has|if) (?:you|anyone|anybody|someone|somebody|people|they|it|there|we|i|he|she|your|the|that)\b|\b(?:how|what|whats|who|whos|when|where|which|whereabouts)\b|\?\s*$/i;
const ASIDE = /\b(?:you know|you see|if you count|thank you|see you|you wouldn't believe|you'd be surprised|mind you)\b/gi;
const OPEN_ENDED = /^(?:\W*(?:so|and|okay|ok|well|then|but|right|now)\b)*\W*(?:what happens|what do you do|how do(?:es)?|how did|who|where|why)\b/i;
const YOURS = /\b(?:you're|you are|you do|you have|you've|you get|you take|you charge|you run|you close|you open|your)\b/i;   // a guess put to them: "you do about ten a week yeah"
const FOLLOWS = /\b(?:right|correct|which|sure)\b/i;   // "is that right", "which one is it": asks about the line before
const JUDGES = /\b(?:hard|easy|easier|difficult|any good|good|bad|annoying|fiddly|slow|reliable|worth|happy with|like (?:it|using)|love|hate|expensive|cheap|better)\b/i;
const asksFor = t => /\bhow (?:many|much|often|long|far|big)\b/i.test(t) ? 'number' : /^(?:\W*(?:so|and|okay|ok|well|then|but)\b)*\W*(?:who|whose|who's)\b/i.test(t) ? 'who' :
  /\b(?:when|what (?:time|day)|which day)\b/i.test(t) ? 'when' : '';

// One bit of talk, and how alike it and each box are.
function listen(part, lead, plan, qs) {
  const { text, asks } = part, whole = lead && (asks || ASKISH.test(text)) ? lead + ' ' + text : text;   // "If I rang at six, | would anyone pick up?" is about both
  const about = aboutTopics(whole), peak = Math.max(...about), like = qs.map(q => sameTopic(q.about, about)), most = Math.max(...like);
  return { text, asks, whole, like, peak, heard: heardWords(text), prompt: promptItem(plan, text), askish: asks || ASKISH.test(text.replace(ASIDE, ' ')),
    // alike enough; and closer to this box than to the others, or to whatever else it might be about
    sounds: (q, bar) => like[q.i] >= bar && like[q.i] >= most * .6 && like[q.i] >= peak * .25 };
}
// Does this bit of talk use the box's own words to ask it? A yes/no box needs more than one: "is the booking thing hard
// to use?" isn't "Is online booking switched on?" Once a box has a heard answer, it takes more to ask it again.
const rareIn = (q, item) => count(q.rare, heardWords(item.say)) > 0;
function raises(q, text, { asks, prompt, again }, plan) {
  const heard = heardWords(text), rare = count(q.rare, heard), all = count(q.all, heard);
  if (prompt) {   // you're reading its topic's prompt, or another's that asks nearly the same: "Google says you knock off at three, is that right"
    const mine = confirmIndexes(plan, prompt); return mine.includes(q.i) ? rare > 0 || (mine.length === 1 && !(q.kind === 'yesno' && OPEN_ENDED.test(text))) : asks && rare > 0 && rare === q.rare.length && !rareIn(q, prompt);
  }
  const said = words(text), bare = said.length > 0 && said.length < 4 && rare > 0 && said.every(w => isEveryday(w) || q.all.some(x => same(w, x)));   // "and Saturdays"
  if (bare && !literal(q.kind, text) && !(q.ab.length && named(q, text)) && ![NUMBER, SHUT, OPEN, ANY_YES_NO].some(re => re.test(text))) return true;
  if (!asks) return false;
  const wants = asksFor(text);
  if (wants && wants !== 'when' && wants !== q.kind && !(wants === 'number' && q.kind === 'when') && all < 3) return false;   // "who does your website?" isn't "Is the website on Wix?"
  if (wants === q.kind && all && all === q.all.length) return true;                                                           // "when could we start on this"
  if (q.kind === 'who' && /\byour name\b/i.test(text) && /\bname\b/i.test(q.text)) return true;
  if (q.kind === 'yesno') return all > 1 || count(q.handle, heard) > 0 || (q.subject.length > 0 && count(q.subject, heard) === q.subject.length);
  if (q.kind === 'choice' && again) {   // its subject, or two of its options: "keep the post going?" isn't "text or post?"
    const line = optWords(text);
    return count(q.subject, heard) > 0 || count(q.own, heard) > 1 || q.ab.filter(o => optWords(o).some(w => line.includes(w))).length > 1;
  }
  return rare > 0 || all > 1;
}
// Asked in other words: it's on the box's subject. Not when it asks for another sort of thing ("who sends the quotes?"
// isn't "how many quotes?"), or how good it is.
function asksAbout(q, bit, M) {
  const had = M.answers[q.i], w = M.wait[q.i];
  if (bit.prompt || !bit.sounds(q, had ? AGAIN : ASKED)) return false;
  if (!bit.asks && (!bit.askish || (w && !w.told) || (!YOURS.test(bit.text) && (holds(q, bit.text) || states(q, bit.text))))) return false;   // more likely the reply
  if (q.kind === 'yesno' && OPEN_ENDED.test(bit.text)) return false;   // "what happens to your calls when…" isn't after a yes or no
  if ((had && /yesno|open/.test(q.kind)) || (q.kind === 'yesno' && JUDGES.test(bit.text))) return false;             // no telling a new answer from the old one
  const wants = bit.asks && asksFor(bit.text);
  return !wants || wants === q.kind || !/who|number|when|phone|email/.test(q.kind) || (wants !== 'who' && /number|when/.test(q.kind));
}
function isAsked(q, bit, M, plan) {
  const elsewhere = bit.peak > .35 && bit.like[q.i] < .02 && count(q.all, bit.heard) < q.all.length;   // it shares a word with the box, but it's about something else
  return (raises(q, bit.text, { asks: bit.asks, prompt: bit.prompt, again: !!M.answers[q.i] }, plan) && (bit.prompt || !elsewhere)) || asksAbout(q, bit, M);
}

/* ===================== is it an answer? ===================== */
const BUSY = /^\W*(?:sorry\W+)?(?:hang on|hold on|one sec|just a (?:sec|minute|tick))\b.*\b(?:customers?|clients?|someone|somebody|phone|door|kid|dog|delivery|truck|counter|call|mum|dad|boss|guy)\b/i;   // talking to someone else
const WAS = /^\W*(?:(?:it|we|they) )?(?:was|were|used to|had)\b/i, NOWADAYS = /\b(?:now|switched|changed|moved|went (?:to|over)|these days|since|but it's|but we)\b/i;   // "Was on Square. Switched to Lightspeed in August"
const PUTS_RIGHT = /^\W*(?:(?:oh|um|ah|yeah|no|well)\W+)*(?:wait|actually|sorry|hang on|scratch that|scrap that|my (?:mistake|bad)|i tell a lie|i mean|make (?:that|it))\b/i;   // about what was just said
const CORRECTS = /\b(?:tell a lie|my (?:mistake|bad)|make it|actually|no|nah|sorry|wait|scrap|instead|not that|i mean|make that|well|now|these days|lately|old|switched|changed|moved|pushed|went (?:up|to|over)|put it up|used to)\b/i;
const GLANCE = 140;   // as much as you can take in at a glance
// "what no we're open" isn't a question; and speech can drop an apostrophe ("dont", "couldnt")
const spoken = s => String(s).replace(/^\W*(?:what|oh|hey)\b[,\s]+(?=(?:no|nah|nope|yes|yeah|yep)\b)/i, '').replace(/\b(could|would|should|does|did|is|are|was|were|have|has|do|wo|ca)nt\b/gi, "$1n't");
// "Um, it came with…" → "It came with…"
const tidy = s => { const cut = s.trim().replace(/^(?:(?:um+|uh+|oh|ah|well|so|look|hang on|what)\b[,.\s]*)+(?=\S)/i, ''); return (/^[A-Z]/.test(s.trim()) ? cut[0].toUpperCase() + cut.slice(1) : cut).slice(0, 200); };

function fill({ M, at, out, now }, q, value) {
  // something else was heard here a while ago: kept, so the notes can show both
  const old = M.prefill[q.i] ? M.answers[q.i] : ''; if (old && old !== tidy(value) && !(M.got[q.i] && at - M.got[q.i].at <= LISTEN)) M.was[q.i] = old;
  if (old && !M.was[q.i] && clocksIn(old).length > clocksIn(value).length && old !== tidy(value)) M.was[q.i] = old;   // "my mistake, we close at two" says less than "nine till three" did
  delete M.then[q.i];
  M.answers[q.i] = tidy(value); M.prefill[q.i] = true; M.got[q.i] = { at }; delete M.wait[q.i]; now.add(q.i);
  const had = out.find(f => f.i === q.i); if (had) had.value = M.answers[q.i]; else out.push({ i: q.i, value: M.answers[q.i] });
}
// A phone number said with a breath in it comes as two lines: "0400 000" / "123".
function restOfNumber(ear) {
  const { M, qs, at, free } = ear, line = M.chunks[at].text; if (!/^\W*\d{2,}/.test(line)) return false;
  const q = qs.find(x => x.kind === 'phone' && free(x) && M.got[x.i] && M.got[x.i].at === at - 1 && /\d\W*$/.test(M.answers[x.i]) && M.answers[x.i].match(/\d/g).length < 10);
  if (q) fill(ear, q, M.answers[q.i] + ' ' + line);
  return !!q;
}
// These boxes were just asked. The answer may be in the same breath; if not, listen for it, and stop waiting for older ones.
function takeQuestion(ear, bit, asked) {
  const { M, at } = ear, inOne = asked.map(q => [q, within(q, bit.text)]).filter(x => x[1]).sort((a, b) => bit.like[b[0].i] - bit.like[a[0].i])[0];
  if (inOne) { fill(ear, ...inOne); M.wait = {}; return false; }
  M.wait = Object.fromEntries(asked.map(q => [q.i, { from: at, said: putForward(q, bit.text) || (M.wait[q.i] || {}).said || '' }]));
  return true;
}
// A question, but not one of the boxes'. Either the talk has moved on, or it's about the line before: "…the address Google
// has is 12" / "is that right?"
function otherQuestion({ M, plan, qs, at, free }, bit, prev, raised) {
  if (bit.prompt || (bit.asks && topical(bit.text) && !raised)) { M.wait = {}; return; }   // a "yes" now would answer that
  if (!bit.asks || plainWords(bit.text).length > 5 || !FOLLOWS.test(bit.text)) return;
  const waits = Object.values(M.wait); for (const w of waits) { w.from = at; w.passed = false; }
  if (waits.length) return;
  const heard = heardWords(prev), q = qs.filter(x => free(x) && !M.answers[x.i] && raises(x, prev, { asks: true }, plan)).sort((a, b) => count(b.all, heard) - count(a.all, heard))[0];
  if (q) M.wait[q.i] = { from: at, said: putForward(q, prev) };
}
// Something said. after: what follows it in the same line.
function takeAnswer(ear, bit, after) {
  const { M, qs, at, free, now, out } = ear, { text, heard } = bit, had = out.length;
  const waiting = qs.filter(q => free(q) && !now.has(q.i) && (M.wait[q.i] || (M.got[q.i] && M.got[q.i].at === at))).sort((a, b) => count(b.rare, heard) - count(a.rare, heard));
  for (const q of waiting) if (takeReply(ear, q, bit, after)) break;                     // one reply, one box
  for (const q of qs) if (free(q) && !out.slice(had).some(f => f.i === q.i)) {
    const old = M.answers[q.i], value = volunteered(ear, q, bit);
    if (value && (!old || differs(q, old, value))) fill(ear, q, withRest(value, after));
  }
  if (out.length > had) return;
  if (topical(text) > 1) for (const w of Object.values(M.wait)) if (w.from < at) w.passed = true;   // the talk went elsewhere: a bare "yes" no longer counts
  // talk about a box's subject with no answer in it yet ("Fridays we go till…"): the answer may be next
  for (const q of qs) if (free(q) && !M.answers[q.i] && !M.wait[q.i] && bit.sounds(q, TOLD)) M.wait[q.i] = { from: at, said: '', told: true, trail: TRAILS.test(text) ? text.trim() : '' };
}
// "We bulk bill, yes. Kids only though.": the reply, and what follows it in the same line, up to a glance's worth.
function withRest(value, after) {
  for (const p of after) { if (p.asks || value.length + p.text.length >= GLANCE) break; value = value.trim() + ' ' + p.text.trim(); }
  return value;
}
// A reply to a box that's waiting for one. True once it's dealt with.
function takeReply(ear, q, bit, after) {
  const { M, plan, at } = ear, { text } = bit, w = M.wait[q.i] || {}, first = !w.passed && (!w.told || !!w.trail);
  const start = w.trail && at - w.from <= 1 ? w.trail + ' ' : '';                       // how it began, in the line before
  const onIt = first && !w.told && q.kind === 'yesno' && bit.like[q.i] >= SAME && topical(text) > 1 && !DUNNO.test(text) && !REPORTED.test(text) && text;
  let value = !readsPrompt(plan, text) && !BUSY.test(text) && (reply(q, text, { first, said: w.said }) || onIt);
  if ((q.kind === 'choice' ? CUT : TRAILS).test(text) && /number|when|choice/.test(q.kind) && (value || topical(text))) {   // "yeah we go till…", "it was 20% and then…": the rest is coming
    M.wait[q.i] = { from: at, said: w.said || '', trail: q.kind === 'choice' ? '' : (start + text).trim() }; return true;
  }
  if (!value) return false;
  fill(ear, q, withRest(start + value, after)); return true;
}
// Not asked just now, but this answers it, or puts it right. Returns the words to keep, or ''.
function volunteered({ M, at }, q, bit) {
  const { text } = bit, old = M.answers[q.i], ago = old && M.got[q.i] ? at - M.got[q.i].at : Infinity;
  if (ago <= LISTEN && /^(?:open|choice|when|who)$/.test(q.kind) && WAS.test(old) && NOWADAYS.test(text) && !DUNNO.test(text) && topical(text)) return text;
  const only = !old && q.kind === 'choice' && !q.subject.length && bit.sounds(q, ASKED) && named(q, text);   // "Facebook or Insta?": the options are all there is to go on
  const told = states(q, text) || (!old && bit.sounds(q, q.kind === 'yesno' ? SAME : TOLD) && (q.kind !== 'yesno' || count(q.all, bit.heard) > 0) && holds(q, text) && text) || (only && text); if (told) return told;
  return (ago <= LISTEN && !/yesno|open/.test(q.kind) && CORRECTS.test(text) && !BUSY.test(text) && reply(q, text, { first: ago < 2 })) || '';
}

/* The newest line, heard: fill any box it answers. Updates M.answers and M.prefill (heard, so you check it), M.wait
   (questions asked, waiting for a reply), M.got (which line filled a box, so a quick correction can replace it) and M.was
   (what a box said before, if they told you something else later on).
   busy(i): you're typing in box i. A box you typed or tapped is never touched. Returns [{ i, value }]. */
export function hearAnswers(M, plan, busy = () => false) {
  const at = M.chunks.length - 1, qs = questions(plan); if (at < 0 || !qs.length) return [];
  const ear = { M, plan, qs, at, out: [], now: new Set(), free: q => !busy(q.i) && (!M.answers[q.i] || M.prefill[q.i]) };   // now: boxes this same line has filled
  for (const i in M.then) if (!M.prefill[i]) delete M.then[i];   // you've put it right yourself
  if (restOfNumber(ear)) return ear.out;
  const parts = turns(spoken(M.chunks[at].text));
  let prev = at ? M.chunks[at - 1].text : '', lead = '', raised = false;   // raised: earlier in this line ("when you take a learner out | how long have you got them for")
  parts.forEach((part, k) => {
    const bit = listen(part, lead, plan, qs), asked = qs.filter(q => ear.free(q) && isAsked(q, bit, M, plan));
    if (asked.length) raised = takeQuestion(ear, bit, asked) || raised;
    else if (bit.asks || bit.prompt || scripted(plan, bit.text)) otherQuestion(ear, bit, prev, raised);
    else takeAnswer(ear, bit, parts.slice(k + 1));
    lead = bit.asks ? '' : bit.whole; prev = bit.text;
  });
  for (const i in M.wait) if (at - M.wait[i].from >= LISTEN) delete M.wait[i];
  // "No wait, last bit is 157": it's about the answer just heard, but there's no telling how. Kept beside it to check.
  const line = M.chunks[at].text, last = qs.find(q => ear.free(q) && M.got[q.i] && M.got[q.i].at === at - 1 && !ear.now.has(q.i));
  if (last && PUTS_RIGHT.test(line) && NUMBER.test(line) && !parts.some(p => p.asks)) M.then[last.i] = line;
  return ear.out;
}
// Ticked by hand ("Done, next", or a tap): the reply may have just been said, or come next. Looks from just after the
// topic's question, or at the last line only if it was never heard, so the previous topic's answer isn't grabbed.
export function answersFor(M, plan, item, busy = () => false) {
  const ear = { M, at: M.chunks.length - 1, out: [], now: new Set() };
  for (const q of questions(plan).filter(x => confirmIndexes(plan, item).includes(x.i))) {
    if (M.answers[q.i] || busy(q.i)) continue;
    const w = M.wait[q.i], since = M.chunks.slice(Math.max(w ? w.from + 1 : ear.at, 0));
    const value = since.flatMap(c => turns(c.text)).filter(p => !p.asks && !readsPrompt(plan, p.text)).map(p => reply(q, p.text, { first: !!w })).find(Boolean);
    if (value) fill(ear, q, value); else M.wait[q.i] = { from: ear.at, said: (w || {}).said || '' };
  }
  return ear.out;
}

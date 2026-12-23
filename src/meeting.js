/* The meeting as it runs: state, the backup, what pops up and what ticks itself.
   Functions take the meeting state first, then the plan, and update the state; the page shows the result. No DOM. */
import { arr } from './util.js?v=28';
import { txt, pickedByApp } from './plan.js?v=28';
import { hits, rankObjections, suspects, tokens, plainWords, offers, isQuestion, isEveryday } from './match.js?v=28';
import { scripted, promptItem } from './script.js?v=28';
import { confirmIndexes, hearAnswers, answersFor } from './answers.js?v=28';
import { decides, promises, hasWhen } from './agreed.js?v=28';
import { hesitates } from './objections.js?v=28';

const newId = now => 'm' + now.toString(36) + Math.random().toString(36).slice(2, 8);
export function newMeeting(now = Date.now()) {
  return { id: newId(now), start: now, away: 0, chunks: [], marks: [], done: {}, manual: {}, heard: {}, objHits: [], shown: {}, logged: {}, consent: false, interim: '', answers: {}, prefill: {}, wait: {}, got: {}, was: {}, then: {} };
}
// Seconds of meeting so far. Time the app was closed (away) doesn't count.
export const elapsed = (M, now = Date.now()) => Math.max(0, Math.floor(((M.end || now) - M.start - (M.away || 0)) / 1000));
// Worth backing up? Only once something has been said, ticked, marked, typed, or an answer opened.
export const hasContent = M => !!(M.chunks.length || Object.keys(M.done).length || M.interim || M.objHits.length || (M.marks || []).some(k => k.kind === 'flag') || Object.values(M.answers).some(Boolean));
// Coming back to a meeting that was cut off (tab closed, phone restarted): the time in between wasn't the meeting.
export function resumeMeeting(M, seen, now = Date.now()) {
  M.end = 0;
  if (seen > M.start && now - seen > 5000) {
    M.marks.push({ kind: 'away', t: elapsed(M, seen), i: M.chunks.length, n: Math.round((now - seen) / 1000) });
    M.away = (M.away || 0) + (now - seen);
  }
  return M;
}
const MAX_CHUNKS = 10000;   // about a day of talking
// A stored backup ({ title, ended, seen, m }) → a clean one, or null if it's missing or mangled. Never trusts the stored shape.
export function parseDraft(d) {
  if (!d || typeof d !== 'object' || !d.m || typeof d.m.start !== 'number' || !Array.isArray(d.m.chunks)) return null;
  const m = Object.assign(newMeeting(), {
    start: d.m.start, end: d.ended && typeof d.m.end === 'number' ? d.m.end : 0, consent: true, interim: txt(d.m.interim, 2000),
    chunks: d.m.chunks.filter(c => c && typeof c.text === 'string').map(c => ({ t: +c.t || 0, text: c.text.slice(0, 2000), src: txt(c.src, 10) })).slice(-MAX_CHUNKS),   // the newest: the end of a meeting is where things get agreed
    away: Math.max(0, +d.m.away || 0),
    marks: arr(d.m.marks).filter(k => k && typeof k.kind === 'string').map(k => ({ kind: txt(k.kind, 10), t: +k.t || 0, i: +k.i || 0, ...(k.kind === 'away' ? { n: +k.n || 0 } : {}) }))
  });
  m.id = (typeof d.m.id === 'string' && d.m.id.slice(0, 40)) || 's' + d.m.start;   // an old backup has none: the same one every time it's read
  if (d.m.name) m.name = txt(d.m.name, 120);   // the notes were renamed before it carried on
  const cut = d.m.chunks.length - m.chunks.length; for (const k of m.marks) k.i = Math.max(0, k.i - cut);
  for (const k of ['done', 'manual', 'shown', 'logged']) if (d.m[k] && typeof d.m[k] === 'object') m[k] = d.m[k];
  if (!cut) {   // these point at lines by number: no use once lines were dropped
    for (const k in Object(d.m.heard)) if (+d.m.heard[k] >= 0) m.heard[k] = +d.m.heard[k];
    for (const k in Object(d.m.got)) if (d.m.got[k] && +d.m.got[k].at >= 0) m.got[k] = { at: +d.m.got[k].at };
    for (const k in Object(d.m.wait)) if (d.m.wait[k] && +d.m.wait[k].from >= 0) {
      const { from, said, passed, told, trail } = d.m.wait[k]; m.wait[k] = { from: +from, said: txt(said, 200), passed: !!passed, told: !!told, trail: txt(trail, 200) };
    }
  }
  if (d.m.answers && typeof d.m.answers === 'object') for (const k in d.m.answers) m.answers[k] = txt(d.m.answers[k], 200);
  if (d.m.prefill && typeof d.m.prefill === 'object') for (const k in d.m.prefill) if (d.m.prefill[k] === true) m.prefill[k] = true;
  for (const f of ['was', 'then']) for (const k in Object(d.m[f])) if (typeof d.m[f][k] === 'string') m[f][k] = txt(d.m[f][k], 200);
  m.objHits = arr(d.m.objHits).filter(o => o && typeof o.title === 'string');
  const last = m.chunks.length ? m.start + m.away + m.chunks[m.chunks.length - 1].t * 1000 : m.start;
  return { title: txt(d.title) || 'Meeting', ended: !!d.ended, seen: Math.max(+d.seen || 0, last), m };   // seen: when it was last running
}
// One tap, no typing: remember this moment. The notes quote what was being said (see buildNotes).
export function markMoment(M, now = Date.now()) {
  const last = M.marks[M.marks.length - 1], t = elapsed(M, now);
  if (last && last.kind === 'flag' && t - last.t < 3) return false;   // a double tap is one mark
  M.marks.push({ kind: 'flag', t, i: M.chunks.length }); return true;
}
// Stopped or started hearing (paused, no internet, a call): kept so the transcript can show the gap. "On" only counts
// after an "off".
export function markPause(M, on, now = Date.now()) {
  const last = M.marks.filter(k => k.kind === 'on' || k.kind === 'off').pop(), kind = on ? 'on' : 'off';
  if ((last ? last.kind : 'on') !== kind) M.marks.push({ kind, t: elapsed(M, now), i: M.chunks.length });
}
// "Still to confirm" questions with no answer yet, as indexes.
export const openQuestions = (M, plan) => arr(plan.toConfirm).map((q, i) => i).filter(i => !String(M.answers[i] || '').trim());
export const curItem = (M, plan) => plan.checklist.find(c => !M.done[c.id]);

/* ===================== speech results ===================== */
// What to do with a new final phrase, given the last line kept:
// 'skip' = exact repeat, 'replace' = the same phrase resent with more words (Android Chrome does this), 'add' = new line.
export function mergeFinal(last, lastFinal, text) {
  if (last && last.src === 'speech' && last.text.toLowerCase() === text.toLowerCase()) return 'skip';
  // more of the same phrase, not a new one that starts with the same letters: "No" then "Now, let me show you" is two lines
  const old = (lastFinal || '').toLowerCase();
  if (last && last.src === 'speech' && old && text.toLowerCase().startsWith(old) && !/^[\p{L}\p{N}]/u.test(text.slice(old.length))) return 'replace';
  return 'add';
}
// Chrome stops after silence: wait a bit longer before each restart while it keeps failing.
export const restartDelay = fails => [250, 1000, 3000][Math.min(Math.max(fails, 0), 2)];

/* ===================== answer cards ===================== */
export const CARD_COOLDOWN = 45000;   // ms before the same card can pop (or be logged) again
const CARRY = 8;   // seconds: speech cuts a sentence in two at a breath, not after a long pause
// Heard some text: log the top card for the notes (final text only) and return the card to show, or null.
// Updates M.logged / M.objHits / M.shown so a card doesn't pop again for 45 seconds.
// prev: the line before, when this one carries on from it.
export const checkObjections = (M, plan, text, final, now = Date.now(), prev = '') => pickCard(M, rankObjections(plan, text, !final, prev), final, now);
function pickCard(M, found, final, now) {
  if (!found.length) return null;
  const top = found[0].o;
  if (final && now - (M.logged[top.title] || 0) > CARD_COOLDOWN) { M.logged[top.title] = now; M.objHits.push({ title: top.title, t: elapsed(M, now) }); }
  for (const { o, score } of found) {   // show the best one that hasn't just been shown (never a loose fit as runner-up)
    if (o !== top && score < 1) break;
    if (now - (M.shown[o.title] || 0) > CARD_COOLDOWN) { M.shown[o.title] = now; return o; }
  }
  return null;
}
// Luke tapped an answer button (speech missed the question): show that card, and log it for the notes like a heard one.
export function tapCard(M, o, now = Date.now()) {
  M.shown[o.title] = now;
  if (now - (M.logged[o.title] || 0) > CARD_COOLDOWN) { M.logged[o.title] = now; M.objHits.push({ title: o.title, t: elapsed(M, now) }); }
  return o;
}
// Answer cards to offer as buttons: the ones with an answer to read, not watch-outs (notes to Luke, shown under Facts).
export const quickCards = plan => arr(plan.objections).filter(o => !o.watch && o.answer);
// Cards to hint at by lighting up their buttons: the line might be asking for them, but not surely enough to pop one,
// or it's sure and the card was up a moment ago. Two at most.
const hint = (plan, found, text) => { const can = quickCards(plan); return [...new Set([...found.map(x => x.o), ...suspects(plan, text)])].filter(o => can.includes(o)).slice(0, 2); };
// How long a card stays up: longer when it has bullet points to read.
export const cardTimeout = o => arr(o.points).length ? 60000 : 30000;

/* ===================== checklist and answer boxes ===================== */
// Any open item can tick: conversations wander, so a topic raised early still counts. Reading its prompt raises it.
// So do its words, when the line asks about it, has two of them, or sounds like an answer ("we're closed Saturdays"):
// a passing "find us on instagram" doesn't. Words somebody chose for the plan are trusted more: any one of them will do
// for the current item and the next. Words the app worked out from the label aren't, and an everyday one ("come", "week",
// "call") never counts by itself. "Agree next step" is raised by a day agreed, whatever the words. Hearing marks it
// "heard"; it ticks once one more sentence comes after, so reading your own prompt doesn't tick it before they answer.
// prev: the line before, for a phrase split over two. Returns the items ticked just now.
const NEXT_STEP = /\bnext steps?\b|\bwhat(?: happens|'s)? next\b|\bwhat to (?:start with|do first)\b|\bwhere to from here\b/i;
const SENDS = /\b(?:send|text|e-?mail|flick|forward|shoot|message) (?:you|it|that|this|them|through|over|a)\b/i;   // "I'll text you a summary tonight": good, but nothing's booked
const NEXT_DATE = /\bnext (?:visit|catch|meeting|time|chat|call)\b|\bwhen (?:we|to|do we|can we|should we) start\b|\b(?:agree|pick|set|book|lock)\b.*\b(?:date|day|time|start|visit|trial)\b|\bfollow.?up (?:date|visit|call|meeting)\b/i;
const MEET = /\b(?:start|shall we|should we|how about|what about|suits?|works?|(?:come|pop|drop) (?:back|in|by|past|over)|catch up|meet|see you|visit|(?:give you a|ring|call|buzz))\b/i;
const NAMED = new Set(['google', 'website']);   // everyday, but enough when only one topic is about it
export function checkChecklist(M, plan, text, prev = '') {
  const open = plan.checklist.filter(c => !M.done[c.id] && !M.manual[c.id]), both = prev + ' ' + text;
  const near2 = new Set(open.slice(0, 2)), ticked = [], read = promptItem(plan, both), asks = isQuestion(text), answers = looksLikeAnswer(plan, text, { keywords: [] });
  const heard = k => hits(text, [k]) || (hits(both, [k]) && !hits(prev, [k]));
  const alone = k => NAMED.has(k) && plan.checklist.filter(c => c.keywords.includes(k)).length === 1;
  const late = open.length <= Math.max(2, Math.ceil(plan.checklist.length / 2)), when = hasWhen(text), deal = decides(text), promise = promises(text);
  const settles = c => late && ((NEXT_STEP.test(c.label) && when && (deal || (promise && !SENDS.test(text)))) || (NEXT_DATE.test(c.label) && when && (deal || MEET.test(text))));
  const raised = c => {
    if (c === read || settles(c)) return true;
    const got = c.keywords.filter(heard); if (!got.length) return false;
    if (pickedByApp(plan, c)) { const real = got.filter(k => !isEveryday(k) || alone(k)).length; return got.length > 1 ? real > 0 || asks : real > 0 && (asks || (near2.has(c) && answers)); }
    return near2.has(c) || asks || got.length > 1 || answers;
  };
  for (const c of plan.checklist) if (M.heard[c.id] !== undefined && !M.done[c.id] && !M.manual[c.id] && M.chunks.length > M.heard[c.id]) {
    M.done[c.id] = 'auto'; ticked.push({ item: c }); delete M.heard[c.id];
  }
  for (const c of open) if (M.heard[c.id] === undefined && !M.done[c.id] && raised(c)) M.heard[c.id] = M.chunks.length;
  return ticked;
}
// Every "still to confirm" question of a topic now has its answer: it's covered, whatever words were used.
function tickAnswered(M, plan, filled) {
  const ticked = [];
  for (const c of filled.length ? plan.checklist : []) {
    const mine = confirmIndexes(plan, c); if (M.done[c.id] || M.manual[c.id] || !mine.some(i => filled.some(f => f.i === i))) continue;
    if (mine.every(i => String(M.answers[i] || '').trim())) { M.done[c.id] = 'auto'; delete M.heard[c.id]; ticked.push({ item: c }); }
  }
  return ticked;
}

/* ===================== does it sound like a reply? ===================== */
// Does a line look like the reply to a checklist question? Speech has no speaker labels, so be strict:
// not a question, not Luke offering something, not reading his script, not an objection,
// and it carries the topic's words, a number, or an answer word (yes, no, closed, Saturday…).
const QUESTION_START = new Set('is are am do does did can could would will what which where when how who whose why should shall'.split(' '));
const LEAD_IN = new Set('so and ok okay um uh ah well just quick one but hey now look anyway'.split(' '));
const ANSWER_WORD = new Set(('yes yeah yep yup yea no nope nah correct right exactly sure definitely absolutely great perfect fine happy keen closed open shut both neither either ' +
  'two three four five six seven eight nine ten eleven twelve thirty half quarter noon midday ' +
  'monday tuesday wednesday thursday friday saturday sunday morning afternoon evening').split(' '));
const STATE = new Set('yes yeah yep no nope nah closed clos open shut correct right both neither none'.split(' '));
export function looksLikeAnswer(plan, text, item) {
  const raw = String(text).trim().toLowerCase();
  const first = raw.split(/[^a-z0-9']+/).filter(Boolean).find(w => !LEAD_IN.has(w));   // "so which one is right" is a question
  if (!raw || raw.endsWith('?') || QUESTION_START.has(first) || isQuestion(text)) return false;
  // just the topic's own words ("and Saturdays") is Luke prompting, not a reply; a number ("12a") or a state
  // ("Saturday closed", even when "closed" is one of the topic's words) is a reply
  const words = plainWords(text).filter(w => !LEAD_IN.has(w));
  if (!words.some(w => /\d/.test(w) || STATE.has(w)) && words.every(w => arr(item.keywords).some(k => plainWords(k).includes(w)))) return false;
  if (offers(text)) return false;                                                // "I will send it through"
  if (scripted(plan, text)) return false;                                        // Luke reading his next prompt
  if (rankObjections(plan, text).length) return false;                           // "I'm flat out at the moment"
  return hits(text, item.keywords) || tokens(text).some(t => /\d/.test(t.w)) ||
    raw.split(/[^a-z0-9']+/).some(w => ANSWER_WORD.has(w) || ANSWER_WORD.has(w.replace(/s$/, '')));   // raw words: "twelve" stems to "twelv"
}
// Luke tapped an answer button for "still to confirm" question i. Fills the box (his own answer, not "heard"), and
// once every question of that topic is answered, ticks the topic so the meeting moves on. Returns the item ticked, or null.
export function pickAnswer(M, plan, i, value) {
  M.answers[i] = String(value).slice(0, 200); delete M.prefill[i];
  const item = arr(plan.checklist).find(c => confirmIndexes(plan, c).includes(i));
  if (!item || M.done[item.id] || confirmIndexes(plan, item).some(j => !String(M.answers[j] || '').trim())) return null;
  tickByHand(M, plan, item.id);
  return item;
}

// Ticked by hand ("Done, next" or a tap): the reply may already have been said, or may come next. Returns the boxes
// filled, [{ i, value }]. busy(i): you're typing in box i.
export function tickByHand(M, plan, id, busy) {
  M.done[id] = 'manual'; M.manual[id] = true; delete M.heard[id];
  return answersFor(M, plan, plan.checklist.find(c => c.id === id), busy);
}

/* ===================== one heard line ===================== */
// Keep the line, then check it with the line before (phrases split across results): tick the checklist,
// fill the answer boxes, and pick the card to show. Luke reading his own plan lines pops no card.
// Returns { ticked, filled: [{ i, value }], card, maybe: cards to hint at } for the page to show, or null for an empty line.
export function hearLine(M, plan, text, src = 'speech', now = Date.now(), busy) {
  text = String(text || '').trim(); if (!text) return null;
  const last = M.chunks[M.chunks.length - 1], prev = last ? last.text : '', t = elapsed(M, now);
  // does it carry on from the line before? Not after a full stop, a long pause, or a line of Luke's from the plan
  const carriesOn = prev && !/[.?!]$/.test(prev) && t - last.t <= CARRY && !scripted(plan, prev);
  M.chunks.push({ t, text, src });
  const ticked = checkChecklist(M, plan, text, prev);
  const filled = hearAnswers(M, plan, busy); ticked.push(...tickAnswered(M, plan, filled));
  const own = scripted(plan, text), known = M.objHits.length, found = own ? [] : rankObjections(plan, text, false, carriesOn ? prev : ''), card = pickCard(M, found, true, now);
  if (!own && !card && M.objHits.length === known && !decides(text) && hesitates(text, prev, isQuestion(text))) M.objHits.push({ title: `"${text}"`, t });   // no card for it, but the notes should say so
  return { ticked, filled, card, maybe: own || card ? [] : hint(plan, found, text) };
}

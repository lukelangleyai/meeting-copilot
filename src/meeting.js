/* The meeting as it runs: state, the backup, what pops up and what ticks itself.
   Functions take the meeting state first, then the plan, and update the state; the page shows the result. No DOM. */
import { arr } from './util.js?v=24';
import { txt, autoKeywords } from './plan.js?v=24';
import { hits, rankObjections, tokens, plainWords, offered, near, isQuestion, SERVICE } from './match.js?v=24';

export function newMeeting(now = Date.now()) {
  return { start: now, chunks: [], done: {}, manual: {}, heard: {}, objHits: [], shown: {}, logged: {}, consent: false, interim: '', saved: false, answers: {}, prefill: {}, awaiting: {}, qAwait: {} };
}
export const elapsed = (M, now = Date.now()) => Math.floor(((M.end || now) - M.start) / 1000);
// Worth backing up? Only once something has been said, ticked or typed.
export const hasContent = M => !!(M.chunks.length || Object.keys(M.done).length || M.interim || Object.values(M.answers).some(Boolean));
// A stored backup ({ title, ended, m }) → a clean one, or null if it's missing or mangled. Never trusts the stored shape.
export function parseDraft(d) {
  if (!d || typeof d !== 'object' || !d.m || typeof d.m.start !== 'number' || !Array.isArray(d.m.chunks)) return null;
  const m = Object.assign(newMeeting(), {
    start: d.m.start, end: d.ended && typeof d.m.end === 'number' ? d.m.end : 0, consent: true, interim: txt(d.m.interim, 2000),
    chunks: d.m.chunks.filter(c => c && typeof c.text === 'string').map(c => ({ t: +c.t || 0, text: c.text.slice(0, 2000), src: txt(c.src, 10) })).slice(0, 5000)
  });
  for (const k of ['done', 'manual', 'heard', 'shown', 'logged', 'awaiting', 'qAwait']) if (d.m[k] && typeof d.m[k] === 'object') m[k] = d.m[k];
  if (d.m.answers && typeof d.m.answers === 'object') for (const k in d.m.answers) m.answers[k] = txt(d.m.answers[k], 200);
  if (d.m.prefill && typeof d.m.prefill === 'object') for (const k in d.m.prefill) if (d.m.prefill[k] === true) m.prefill[k] = true;
  m.objHits = arr(d.m.objHits).filter(o => o && typeof o.title === 'string');
  return { title: txt(d.title) || 'Meeting', ended: !!d.ended, m };
}
export const curItem = (M, plan) => plan.checklist.find(c => !M.done[c.id]);

/* ===================== speech results ===================== */
// What to do with a new final phrase, given the last line kept:
// 'skip' = exact repeat, 'replace' = the same phrase resent with more words (Android Chrome does this), 'add' = new line.
export function mergeFinal(last, lastFinal, text) {
  if (last && last.src === 'speech' && last.text.toLowerCase() === text.toLowerCase()) return 'skip';
  if (last && last.src === 'speech' && lastFinal && text.toLowerCase().startsWith(lastFinal.toLowerCase())) return 'replace';
  return 'add';
}
// Chrome stops after silence: wait a bit longer before each restart while it keeps failing.
export const restartDelay = fails => [250, 1000, 3000][Math.min(Math.max(fails, 0), 2)];

/* ===================== answer cards ===================== */
export const CARD_COOLDOWN = 45000;   // ms before the same card can pop (or be logged) again
// Heard some text: log the top card for the notes (final text only) and return the card to show, or null.
// Updates M.logged / M.objHits / M.shown so a card doesn't pop again for 45 seconds.
export function checkObjections(M, plan, text, final, now = Date.now()) {
  const found = rankObjections(plan, text);
  if (!found.length) return null;
  const top = found[0].o;
  if (final && now - (M.logged[top.title] || 0) > CARD_COOLDOWN) { M.logged[top.title] = now; M.objHits.push({ title: top.title, t: elapsed(M, now) }); }
  for (const { o } of found) {   // show the best one that hasn't just been shown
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
// How long a card stays up: longer when it has bullet points to read.
export const cardTimeout = o => arr(o.points).length ? 60000 : 30000;

/* ===================== checklist and answer boxes ===================== */
// Any open item can tick: conversations wander, so a topic raised early still counts. The current item and the next
// tick on any of their words; one further ahead needs more, so a passing "find us on instagram" doesn't tick it: the
// line asks about it, has two of its words, or sounds like an answer ("we're closed Saturdays"). Hearing marks it "heard";
// it ticks once one more sentence comes after — so reading your own prompt doesn't tick it before they answer.
// A ticked item then waits for its reply (M.awaiting, see captureAnswers). Returns the items ticked just now.
export function checkChecklist(M, plan, text) {
  const open = plan.checklist.filter(c => !M.done[c.id] && !M.manual[c.id]);
  const near2 = new Set(open.slice(0, 2)), ticked = [];
  const strong = c => near2.has(c) || isQuestion(text) || c.keywords.filter(k => hits(text, [k])).length >= 2 || looksLikeAnswer(plan, text, { keywords: [] });
  for (const c of plan.checklist) if (M.heard[c.id] !== undefined && !M.done[c.id] && !M.manual[c.id] && M.chunks.length > M.heard[c.id]) {
    M.done[c.id] = 'auto'; M.awaiting[c.id] = M.heard[c.id]; ticked.push({ item: c }); delete M.heard[c.id]; }
  for (const c of open) if (M.heard[c.id] === undefined && !M.done[c.id] && hits(text, c.keywords) && strong(c)) M.heard[c.id] = M.chunks.length;
  return ticked;
}

/* ===================== Luke's own words ===================== */
export const WRAP_UP = 'Recap what you agreed, check the next step, thank them.';   // the prompt once everything's covered
// Luke's own lines from the plan: the disclosure, the "say next" prompts, the card answers, the wrap-up prompt.
const scriptLines = plan => [plan.disclosure, WRAP_UP, ...arr(plan.checklist).map(c => c.say), ...arr(plan.objections).filter(o => !o.watch).map(o => o.answer)];
// Is this line Luke reading (or half-reading) one of his own lines? Looser than scripted(): most of a script line's words
// turn up, whatever else was said around them. Used to keep his prompts out of the auto-picked decisions and actions:
// reading "Recap what you agreed…" isn't a decision.
export function echoes(plan, text) {
  const heard = plainWords(text); if (heard.length < 3) return false;
  return scriptLines(plan).some(line => {
    const need = [...new Set(plainWords(line || ''))]; if (need.length < 4) return false;
    return need.filter(w => heard.some(h => near(h, w))).length / need.length >= .6;
  });
}
// Is this Luke reading one of his own lines from the plan (the disclosure, a "say next" prompt, a card's answer)?
// Most of the line's words and most of what was heard have to overlap, so a client line sharing a word or two isn't caught.
export function scripted(plan, text) {
  const heard = new Set(plainWords(text)); if (heard.size < 3) return false;
  return scriptLines(plan).some(line => {
    const need = new Set(plainWords(line || '')); if (need.size < 3) return false;
    const both = [...need].filter(w => heard.has(w)).length;
    return both / need.size >= .6 && both / heard.size >= .6;
  });
}
// Does a line look like the reply to a checklist question? Speech has no speaker labels, so be strict:
// not a question, not Luke offering something, not reading his script, not an objection,
// and it carries the topic's words, a number, or an answer word (yes, no, closed, Saturday…).
const QUESTION_START = new Set('is are am do does did can could would will what which where when how who whose why should shall'.split(' '));
const LEAD_IN = new Set('so and ok okay um uh ah well just quick one but hey now look anyway'.split(' '));
const ANSWER_WORD = new Set(('yes yeah yep yup yea no nope nah correct right exactly sure definitely closed open shut both neither either ' +
  'two three four five six seven eight nine ten eleven twelve thirty half quarter noon midday ' +
  'monday tuesday wednesday thursday friday saturday sunday morning afternoon evening').split(' '));
export function looksLikeAnswer(plan, text, item) {
  const raw = String(text).trim().toLowerCase();
  const first = raw.split(/[^a-z0-9']+/).filter(Boolean).find(w => !LEAD_IN.has(w));   // "so which one is right" is a question
  if (!raw || raw.endsWith('?') || QUESTION_START.has(first) || isQuestion(text)) return false;
  const toks = tokens(text);
  if (toks.some((t, i) => SERVICE.has(t.w) && offered(toks, i))) return false;   // "I will send it through"
  if (scripted(plan, text)) return false;                                        // Luke reading his next prompt
  if (rankObjections(plan, text).length) return false;                           // "I'm flat out at the moment"
  return hits(text, item.keywords) || toks.some(t => /\d/.test(t.w)) ||
    raw.split(/[^a-z0-9']+/).some(w => ANSWER_WORD.has(w) || ANSWER_WORD.has(w.replace(/s$/, '')));   // raw words: "twelve" stems to "twelv"
}
// The reply comes in the next few lines after the question: the first of the next three that looks like an answer.
// Lines that don't (Luke's "I'll send it through", a question back, an objection) are skipped; if none of the three
// fits, the item stops waiting and the box is left for Luke to type. Returns [{ item, reply }] to drop into the boxes.
export function captureAnswers(M, plan) {
  const found = [];
  for (const id of Object.keys(M.awaiting)) {
    const from = M.awaiting[id], item = arr(plan.checklist).find(x => x.id === id);
    const reply = item && M.chunks.slice(from, from + 3).find(ch => looksLikeAnswer(plan, ch.text, item));
    if (reply) found.push({ item, reply });
    if (reply || !item || typeof from !== 'number' || M.chunks.length >= from + 3) delete M.awaiting[id];
  }
  return found;
}

// "Still to confirm" questions that belong to no topic (say, "Instagram @harbourcafe__ correct?") listen for their own
// words: once those come up, the reply in that line (unless it's the question) or the next two fills the box.
const qKeywords = q => autoKeywords(q);
export const loneQuestions = plan => { const owned = new Set(arr(plan.checklist).flatMap(c => confirmIndexes(plan, c))); return arr(plan.toConfirm).map((q, i) => i).filter(i => !owned.has(i)); };
// Returns [{ i, reply }]: boxes to fill. Updates M.qAwait. Never touches a box that has an answer already.
export function captureQuestions(M, plan, win) {
  M.qAwait = M.qAwait || {};
  const last = M.chunks.length - 1, found = [];
  for (const i of loneQuestions(plan)) {
    const kw = qKeywords(plan.toConfirm[i]);
    if (M.answers[i] || !kw.length) continue;
    if (M.qAwait[i] === undefined && hits(win, kw)) M.qAwait[i] = isQuestion(M.chunks[last].text) ? last + 1 : last;
    const from = M.qAwait[i]; if (from === undefined) continue;
    const reply = M.chunks.slice(from, from + 3).find(ch => looksLikeAnswer(plan, ch.text, { keywords: kw }));
    if (reply) found.push({ i, reply });
    if (reply || M.chunks.length >= from + 3) delete M.qAwait[i];
  }
  return found;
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

// Ticked by hand ("Done, next" or a tap): the reply may already have been said, or may come next. Look from just after
// the topic's question was heard (or, if it wasn't, the last line only, so the previous topic's answer isn't grabbed)
// up to three lines on, same as an item ticked by voice. Returns [{ item, reply }] like captureAnswers.
export function tickByHand(M, plan, id) {
  const from = M.heard[id] !== undefined ? M.heard[id] : Math.max(0, M.chunks.length - 1);
  M.done[id] = 'manual'; M.manual[id] = true; delete M.heard[id];
  M.awaiting[id] = from;
  return captureAnswers(M, plan);
}

/* ===================== one heard line ===================== */
// Keep the line, then check it together with the line before (phrases split across results): tick the checklist,
// catch replies for the answer boxes, and pick the card to show. Luke reading his own plan lines pops no card.
// Returns { ticked, replies, card } for the page to show, or null for an empty line.
export function hearLine(M, plan, text, src = 'speech', now = Date.now()) {
  text = String(text || '').trim(); if (!text) return null;
  const prev = M.chunks.length ? M.chunks[M.chunks.length - 1].text : '';
  M.chunks.push({ t: elapsed(M, now), text, src });
  const win = prev + ' ' + text;
  const ticked = checkChecklist(M, plan, win);
  const replies = captureAnswers(M, plan);
  const filled = captureQuestions(M, plan, win);
  const card = scripted(plan, text) ? null : checkObjections(M, plan, scripted(plan, prev) ? text : win, true, now);
  return { ticked, replies, card, filled };
}
// Which "still to confirm" questions belong to a checklist item: the first item whose keywords the question contains.
export const confirmIndexes = (plan, item) => arr(plan.toConfirm).map((q, i) => i).filter(i => plan.checklist.find(x => hits(plan.toConfirm[i], x.keywords)) === item);
// Drop the reply into the item's empty answer boxes, marked "heard" so Luke checks it. Never overwrites anything typed.
// busy(i) says Luke is typing in box i right now. Returns the boxes filled.
export function prefillAnswers(M, plan, item, reply, busy = () => false) {
  if (!reply) return [];
  return confirmIndexes(plan, item).filter(i => !M.answers[i] && !busy(i)).map(i => {
    M.answers[i] = reply.text.slice(0, 200); M.prefill[i] = true; return i;
  });
}

/* The meeting as it runs: state, the backup, what pops up and what ticks itself.
   Functions take the meeting state first, then the plan, and update the state; the page shows the result. No DOM. */
import { arr } from './util.js?v=11';
import { txt } from './plan.js?v=11';
import { hits, rankObjections } from './match.js?v=11';

export function newMeeting(now = Date.now()) {
  return { start: now, chunks: [], done: {}, manual: {}, heard: {}, objHits: [], shown: {}, logged: {}, consent: false, interim: '', saved: false, answers: {}, prefill: {} };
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
  for (const k of ['done', 'manual', 'heard', 'shown', 'logged']) if (d.m[k] && typeof d.m[k] === 'object') m[k] = d.m[k];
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
// How long a card stays up: longer when it has bullet points to read.
export const cardTimeout = o => arr(o.points).length ? 60000 : 30000;

/* ===================== checklist and answer boxes ===================== */
// Auto-tick only the current item (or the one after). Hearing its words marks it "heard";
// it ticks once one more sentence comes after — so reading your own prompt doesn't tick it before they answer.
// Returns the items ticked just now, each with the sentence after the question (the likely reply).
export function checkChecklist(M, plan, text) {
  const open = plan.checklist.filter(c => !M.done[c.id] && !M.manual[c.id]).slice(0, 2);
  const ticked = [];
  for (const c of plan.checklist) if (M.heard[c.id] !== undefined && !M.done[c.id] && !M.manual[c.id] && M.chunks.length > M.heard[c.id]) {
    M.done[c.id] = 'auto'; ticked.push({ item: c, reply: M.chunks[M.heard[c.id]] }); delete M.heard[c.id]; }
  for (const c of open) if (M.heard[c.id] === undefined && !M.done[c.id] && hits(text, c.keywords)) M.heard[c.id] = M.chunks.length;
  return ticked;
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

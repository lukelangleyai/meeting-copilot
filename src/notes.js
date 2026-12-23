/* After the meeting: notes text, follow-up draft, transcript, and the notes shown as cards. No DOM. */
import { arr, esc, mmss } from './util.js?v=28';
import { elapsed, echoes } from './meeting.js?v=28';
import { splitQuestion } from './plan.js?v=28';

export const DECIDE = /\b(agreed|sounds good|let's do|lets do|go with that|go ahead|happy with that|that works|that's right|thats right)\b/i;
export const ME = /\b(i'll|i will|i'm going to|im going to|we'll|we will)\b/i;
export const YOU = /\b(can you|could you|you'll|you will|if you can)\b/i;

// The meeting → { notes, follow, transcript } as plain text. Dates are en-AU in the phone's own time zone.
export function buildNotes(M, plan, now = Date.now()) {
  const when = new Date(M.start);
  const dateStr = when.toLocaleDateString('en-AU', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }) + ' · ' +
                  when.toLocaleTimeString('en-AU', { hour: 'numeric', minute: '2-digit' });
  const mins = Math.max(1, Math.round(elapsed(M, now) / 60));
  // Luke reading his own prompts ("Recap what you agreed…") isn't a decision or a promise: leave those lines out.
  const own = c => echoes(plan, c.text);
  const decisions = M.chunks.filter(c => DECIDE.test(c.text) && !own(c)).map(c => `- ${c.text} (${mmss(c.t)})`);
  // no speaker labels, so owners are a best guess for Luke to check
  // "I'll keep it quick" is small talk, not a promise
  const chat = c => /\b(i'll|i will|we'll) (keep it|be) (quick|short|brief)\b/i.test(c.text);
  const actions = M.chunks.filter(c => (ME.test(c.text) || YOU.test(c.text)) && !own(c) && !chat(c))
    .map(c => `- [${YOU.test(c.text) ? 'Them?' : 'Me?'}] ${c.text} (${mmss(c.t)})`);
  // a topic heard in the last line (it would have ticked on the next one) counts: the meeting's over
  const done = c => M.done[c.id] || (M.heard && M.heard[c.id] !== undefined ? 'auto' : '');
  const covered = plan.checklist.map(c => `${done(c) ? '✓' : '✗'} ${c.label}${done(c) === 'auto' ? ' (heard)' : ''}`);
  const objs = M.objHits.map(o => `- ${o.title} (${mmss(o.t)})`);
  const notes = [
    plan.title.toUpperCase(),
    `${dateStr} · ${mins} min`,
    `Disclosure given: ${M.consent ? 'yes' : 'no'} — "${plan.disclosure || ''}"`,
    '', 'MUST-COVER', ...covered,
    '', 'CONFIRMED IN THE ROOM', ...arr(plan.toConfirm).map((x, i) => `- ${splitQuestion(x).text}: ${(M.answers[i] || '').trim() ? M.answers[i].trim() + (M.prefill[i] ? ' (heard — check)' : '') : '(not captured — check)'}`),
    '', 'DECISIONS (auto-picked — check)', ...(decisions.length ? decisions : ['- (none picked up)']),
    '', 'ACTIONS / PROMISES (auto-picked — check owners)', ...(actions.length ? actions : ['- (none picked up)']),
    '', 'OBJECTIONS THAT CAME UP', ...(objs.length ? objs : ['- none'])
  ].join('\n');
  const strip = a => a.map(l => l.replace(/ \(\d+:\d\d\)$/, '').replace(/^- \[(Luke|Me|Them)\?\] /, '- ')).join('\n') || '- [add]';
  const follow = (plan.followUp || '').replaceAll('{decisions}', () => strip(decisions)).replaceAll('{actions}', () => strip(actions.filter(a => a.startsWith('- [Me?]'))));
  const transcript = M.chunks.map(c => `[${mmss(c.t)}] ${c.text}`).join('\n');
  return { notes, follow, transcript };
}
// What's still to fill in before a message can go: "[Your name]", "[add]". Each once, in order.
export const placeholders = text => [...new Set(String(text).match(/\[[a-z][^\]\n]{0,40}\]/gi) || [])];
// "✓ / ✗" lines in saved notes → how many must-cover items were covered.
export function coverage(notes) {
  const lines = String(notes || '').split('\n');
  return { ok: lines.filter(l => /^✓ /.test(l)).length, all: lines.filter(l => /^[✓✗] /.test(l)).length };
}
export const fullText = (notes, follow, transcript) => `${notes}\n\nFOLLOW-UP DRAFT\n${follow}\n\nTRANSCRIPT (auto, no speaker labels)\n${transcript}`;
// What "Send to Claude" sends (or copies, where there's no share sheet).
export const claudePrompt = (watchouts, text) =>
  `Below are my auto-notes and a raw transcript from an in-person meeting (no speaker labels; speech-to-text, so expect errors). ` +
  `Write, in Australian English, short and plain: 1) a 3-line summary, 2) decisions, 3) action items with owners (me or them), ` +
  `4) a short, friendly follow-up message from me. Don't invent anything that isn't in the notes or transcript.\n` +
  (arr(watchouts).length ? `Watch-outs: ${arr(watchouts).join(' ')}\n` : '') + `\n` + text;

/* ===================== notes view: text → cards ===================== */
// The text stays the record (it's what's saved and copied); cards are just a clearer view of it, so Luke's edits show up.
export const NOTE_ICONS = [[/^MUST/, 'i-check'], [/^CONFIRMED/, 'i-help'], [/^DECISION/, 'i-flag'], [/^ACTION/, 'i-list'], [/^OBJECTION/, 'i-shield']];
const isHead = l => /[A-Z]{3}/.test(l) && !/[a-z]/.test(l.replace(/\(.*\)/, ''));
// Notes text → { meta: 'date · mins · Disclosure given', cards: [{ head, name, hint, icon, count, lines }] }
export function parseNotes(text) {
  const blocks = String(text).split(/\n\s*\n/).map(b => b.split('\n').filter(l => l.trim())).filter(b => b.length);
  let meta = '';
  if (blocks.length && !blocks[0].slice(1).some(isHead) && blocks[0].length <= 4 && isHead(blocks[0][0])) {
    meta = blocks.shift().slice(1).map(l => l.replace(/^Disclosure given: yes.*$/, 'Disclosure given').replace(/^Disclosure given: no.*$/, 'No disclosure')).join(' · ');
  }
  const cards = blocks.map(b => {
    const head = isHead(b[0]) ? b.shift() : '';
    const m = head.match(/^(.*?)\s*(?:\((.*)\))?$/), name = m ? m[1] : '', hint = m && m[2] ? m[2] : '';
    const icon = (NOTE_ICONS.find(([re]) => re.test(head)) || [, 'i-info'])[1];
    const all = b.filter(l => /^[✓✗] /.test(l)).length, ok = b.filter(l => /^✓ /.test(l)).length;
    const got = /^CONFIRMED/.test(head) ? b.filter(l => !/\(not captured — check\)/.test(l)).length : -1;
    const count = all ? `${ok} of ${all}` : got >= 0 ? `${got} of ${b.length}` : '';
    return { head, name, hint, icon, count, lines: b };
  });
  return { meta, cards };
}
// One notes line → its list item HTML (escaped), with ticks, flags, owner tags and timestamps picked out.
export function noteLineHtml(l) {
  let cls = '', mk = 'dot', t = l;
  if (/^✓ /.test(t)) { mk = 'ok'; t = t.slice(2); } else if (/^✗ /.test(t)) { mk = 'no'; cls = 'miss'; t = t.slice(2); } else t = t.replace(/^[-•]\s*/, '');
  if (/^\(none picked up\)$|^none$/.test(t)) cls = 'none';
  const h = esc(t)
    .replace(/\(not captured — check\)/g, '<span class="flag">not captured — check</span>')
    .replace(/ \(heard\)$/, ' <span class="soft">· heard</span>')
    .replace(/ \(heard — check\)$/, ' <span class="soft">· heard, check</span>')
    .replace(/^\[(Luke|Me|Them)\?\] /, '<span class="tag">$1?</span> ')
    .replace(/ \((\d+:\d\d)\)$/, ' <span class="ts">$1</span>');
  return `<li class="${cls}"><span class="mk ${mk}"></span><span>${h}</span></li>`;
}
// A plan fact "Phone: 0400 000 000" → { label: 'Phone', value: '0400 000 000', icon: 'i-phone' }
export const FACT_ICONS = [[/^[^:]*(hour|open|closed)/i, 'i-clock'], [/^[^:]*(phone|mobile|call)/i, 'i-phone'], [/^[^:]*(insta|facebook|tiktok|social)/i, 'i-camera'],
  [/^[^:]*(address|street|location)/i, 'i-pin'], [/^[^:]*(email|website)/i, 'i-mail'], [/google|rating|review|★/i, 'i-star'], [/hour|phone|insta|@/i, 'i-info']];
export function factParts(f) {
  const m = String(f).match(/^([^:]{1,32}):\s*(.+)$/);
  return { label: m ? m[1] : '', value: m ? m[2] : String(f), icon: (FACT_ICONS.find(([re]) => re.test(f)) || [, 'i-info'])[1] };
}

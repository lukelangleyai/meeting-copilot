/* ===================== Meeting Copilot: the logic, with no page attached =====================
   Everything here is plain functions over plain data: no DOM, no storage, no timers, no clock unless one is passed in.
   The page loads it as a normal script (window.MC); the tests load it with require(). No build step either way.

   Sections:  plan checks · text matching · meeting state · prompting (cards + checklist) · notes · notes view */
(function (root) {
'use strict';

/* ===================== small helpers ===================== */
function arr(a) { return Array.isArray(a) ? a : []; }
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const mmss = s => Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
// "The Lash Spot — walkthrough" → { name: 'The Lash Spot', kind: 'Walkthrough' }
const splitTitle = t => { const [name, ...rest] = String(t).split(/\s+[—–-]\s+/); const kind = rest.join(' — '); return { name, kind: kind ? kind[0].toUpperCase() + kind.slice(1) : '' }; };

/* ===================== plan checks ===================== */
// Keep only the fields the app knows, as plain text, with size limits, so a bad paste can't break or bloat it.
function txt(v, max = 400) { return (typeof v === 'string' || typeof v === 'number') ? String(v).slice(0, max) : ''; }
function txts(a, max) { return arr(a).map(v => txt(v, max)).filter(Boolean).slice(0, 50); }
// A usable plan, or null. Needs a title and at least one checklist item.
function cleanPlan(p) {
  if (!p || typeof p !== 'object' || Array.isArray(p)) return null;
  const checklist = arr(p.checklist).filter(c => c && typeof c === 'object').slice(0, 20).map((c, i) => ({
    id: txt(c.id, 40) || 'item' + i, label: txt(c.label, 120) || 'Item ' + (i + 1),
    keywords: txts(c.keywords, 60), say: txt(c.say, 200) || txt(c.label, 120) }));
  if (!txt(p.title) || !checklist.length) return null;
  return {
    title: txt(p.title, 120), when: txt(p.when, 120), where: txt(p.where, 200), who: txt(p.who, 200), purpose: txt(p.purpose, 200),
    facts: txts(p.facts), mismatches: txts(p.mismatches), watchouts: txts(p.watchouts), toConfirm: txts(p.toConfirm),
    checklist,
    objections: arr(p.objections).filter(o => o && typeof o === 'object').slice(0, 30).map(o => ({
      title: txt(o.title, 80) || 'Objection', triggers: txts(o.triggers, 80), answer: txt(o.answer, 300), points: txts(o.points, 200).slice(0, 8), watch: o.watch === true })),
    disclosure: txt(p.disclosure, 200), followUp: txt(p.followUp, 3000) };
}
const MAX_PLAN_CHARS = 200000;
// Pasted text → { plan } or { error } with a message Luke can act on.
function parsePlanText(text) {
  if (String(text).length > MAX_PLAN_CHARS) return { error: 'That plan is too big.' };
  let raw;
  try { raw = JSON.parse(text); } catch (e) { return { error: e.message }; }
  const plan = cleanPlan(raw);
  return plan ? { plan } : { error: 'Needs a "title" and at least one "checklist" item with a "label".' };
}

/* ===================== text matching ===================== */
// Loose on purpose: speech-to-text is rough and people word things differently. A trigger matches when all its
// meaningful words turn up close together, in any order. Plurals and endings (price/prices/pricing), contractions
// (what's/whats/what is), filler (is/the/would/um) and common swaps (cost/price, packages/tiers) don't matter.
const SAY_AS = {   // whole words, before anything else
  whats: 'what is', thats: 'that is', hows: 'how is', wheres: 'where is', whos: 'who is', theres: 'there is', lets: 'let us',
  dont: 'do not', doesnt: 'does not', didnt: 'did not', isnt: 'is not', arent: 'are not', cant: 'can not', cannot: 'can not',
  wont: 'will not', wouldnt: 'would not', couldnt: 'could not', shouldnt: 'should not', youre: 'you are', theyre: 'they are',
  im: 'i am', ive: 'i have', youve: 'you have', gonna: 'going to', wanna: 'want to', gotta: 'got to', ya: 'you', u: 'you',
  this: 'it', that: 'it', these: 'it', those: 'it', them: 'it', they: 'it', we: 'i', us: 'me', our: 'my', ours: 'mine',
  site: 'website', web: 'website', insta: 'instagram', ig: 'instagram', gram: 'instagram', mail: 'email', ok: 'okay'
};
const FILLER = new Set(('is are was were be been being am the a an do does did would will shall should can could may might must ' +
  'have has had um uh er erm ah oh so like just really actually well okay yeah yep hey then very kind sort basically literally going to').split(' '));
const SAME = {   // word stems that mean the same thing here
  cost: 'pric', fee: 'pric', invest: 'pric', investment: 'pric', afford: 'pric', dollar: 'pric', spend: 'pric', pricey: 'pric',
  packag: 'tier', option: 'tier', level: 'tier', bundl: 'tier', inclusion: 'includ', involv: 'includ', entail: 'includ',
  written: 'writ', listen: 'record', consider: 'think', mull: 'think'
};
function stem(w) {
  if (/\d/.test(w)) return w;
  if (w.length > 3 && w.endsWith('s') && !w.endsWith('ss')) w = w.slice(0, -1);
  if (w.length > 5 && w.endsWith('ing')) w = w.slice(0, -3); else if (w.length > 4 && w.endsWith('ed')) w = w.slice(0, -2);
  if (w.length > 4 && w.endsWith('e')) w = w.slice(0, -1);   // price→pric, but note/here/one stay whole
  return SAME[w] || w;
}
function words(s) {   // text → list of comparable word stems, filler kept out
  return String(s).toLowerCase().replace(/[’‘]/g, "'")
    .replace(/(\d)[.](\d)/g, '$1:$2').replace(/(\d)\s?(am|pm)\b/g, '$1')
    .replace(/\bcan't\b/g, 'can not').replace(/\bwon't\b/g, 'will not').replace(/n't\b/g, ' not').replace(/'re\b/g, ' are').replace(/'ll\b/g, ' will').replace(/'ve\b/g, ' have')
    .replace(/'m\b/g, ' am').replace(/'d\b/g, ' would').replace(/'s\b/g, ' is').replace(/'/g, '')
    .replace(/[^a-z0-9: ]+/g, ' ').split(' ').filter(Boolean)
    .flatMap(w => (SAY_AS[w] || w).split(' ')).filter(w => !FILLER.has(w)).map(stem);
}
// How well one trigger fits the text: 0 = no match, otherwise the number of its words found together (more = more specific).
function fit(textWords, trigger) {
  const need = [...new Set(words(trigger))]; if (!need.length) return 0;
  const span = need.length * 2 + 2;
  for (let i = 0; i < textWords.length; i++) {
    if (!need.includes(textWords[i])) continue;
    const win = new Set(textWords.slice(i, i + span));
    if (need.every(w => win.has(w))) return need.length + Math.min(String(trigger).length, 60) / 1000;
  }
  return 0;
}
const best = (text, triggers) => { const t = words(text); return Math.max(0, ...arr(triggers).map(w => w ? fit(t, w) : 0)); };
const hits = (text, triggers) => best(text, triggers) > 0;

/* ===================== meeting state ===================== */
function newMeeting(now = Date.now()) {
  return { start: now, chunks: [], done: {}, manual: {}, heard: {}, objHits: [], shown: {}, logged: {}, consent: false, interim: '', saved: false, answers: {}, prefill: {} };
}
const elapsed = (M, now = Date.now()) => Math.floor(((M.end || now) - M.start) / 1000);
// Worth backing up? Only once something has been said, ticked or typed.
const hasContent = M => !!(M.chunks.length || Object.keys(M.done).length || M.interim || Object.values(M.answers).some(Boolean));
// A stored backup ({ title, ended, m }) → a clean one, or null if it's missing or mangled. Never trusts the stored shape.
function parseDraft(d) {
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
const curItem = (plan, M) => plan.checklist.find(c => !M.done[c.id]);

/* ===================== speech results ===================== */
// What to do with a new final phrase, given the last line kept:
// 'skip' = exact repeat, 'replace' = the same phrase resent with more words (Android Chrome does this), 'add' = new line.
function mergeFinal(last, lastFinal, text) {
  if (last && last.src === 'speech' && last.text.toLowerCase() === text.toLowerCase()) return 'skip';
  if (last && last.src === 'speech' && lastFinal && text.toLowerCase().startsWith(lastFinal.toLowerCase())) return 'replace';
  return 'add';
}
// Chrome stops after silence: wait a bit longer before each restart while it keeps failing.
const restartDelay = fails => [250, 1000, 3000][Math.min(Math.max(fails, 0), 2)];

/* ===================== prompting: answer cards ===================== */
const CARD_COOLDOWN = 45000;   // ms before the same card can pop (or be logged) again
// A card's own title counts as a trigger too ("What are the tiers?"), so a new card works before any triggers are added.
// Watch-out titles don't: they're notes to Luke, not things the client says.
const cardTriggers = o => o.watch ? arr(o.triggers) : [...arr(o.triggers), String(o.title || '').replace(/^watch-?out:?/i, '')];
// Every card that fits the text, best first. A watch-out wins a tie: "put prices on the website" beats a loose "price" match.
function rankObjections(plan, text) {
  return arr(plan.objections).map(o => { const f = best(text, cardTriggers(o)); return { o, score: f && f + (o.watch ? .3 : 0) }; })
    .filter(x => x.score > 0).sort((a, b) => b.score - a.score);
}
// Heard some text: log the top card for the notes (final text only) and return the card to show, or null.
// Updates M.logged / M.objHits / M.shown so a card doesn't pop again for 45 seconds.
function checkObjections(plan, M, text, final, now = Date.now()) {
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
const cardTimeout = o => arr(o.points).length ? 60000 : 30000;

/* ===================== prompting: checklist ===================== */
// Auto-tick only the current item (or the one after). Hearing its words marks it "heard";
// it ticks once one more sentence comes after — so reading your own prompt doesn't tick it before they answer.
// Returns the items ticked just now, each with the sentence after the question (the likely reply).
function checkChecklist(plan, M, text) {
  const open = plan.checklist.filter(c => !M.done[c.id] && !M.manual[c.id]).slice(0, 2);
  const ticked = [];
  for (const c of plan.checklist) if (M.heard[c.id] !== undefined && !M.done[c.id] && !M.manual[c.id] && M.chunks.length > M.heard[c.id]) {
    M.done[c.id] = 'auto'; ticked.push({ item: c, reply: M.chunks[M.heard[c.id]] }); delete M.heard[c.id]; }
  for (const c of open) if (M.heard[c.id] === undefined && !M.done[c.id] && hits(text, c.keywords)) M.heard[c.id] = M.chunks.length;
  return ticked;
}
// Which "still to confirm" questions belong to a checklist item: the first item whose keywords the question contains.
const confirmIndexes = (plan, item) => arr(plan.toConfirm).map((q, i) => i).filter(i => plan.checklist.find(x => hits(plan.toConfirm[i], x.keywords)) === item);
// Drop the reply into the item's empty answer boxes, marked "heard" so Luke checks it. Never overwrites anything typed.
// busy(i) says Luke is typing in box i right now. Returns the boxes filled.
function prefillAnswers(plan, M, item, reply, busy = () => false) {
  if (!reply) return [];
  return confirmIndexes(plan, item).filter(i => !M.answers[i] && !busy(i)).map(i => {
    M.answers[i] = reply.text.slice(0, 200); M.prefill[i] = true; return i;
  });
}

/* ===================== after-meeting notes (all on the phone, $0) ===================== */
const DECIDE = /\b(agreed|sounds good|let's do|lets do|go with that|go ahead|happy with that|that works|that's right|thats right)\b/i;
const ME = /\b(i'll|i will|i'm going to|im going to|we'll|we will)\b/i;
const YOU = /\b(can you|could you|you'll|you will|if you can)\b/i;

// The meeting → { notes, follow, transcript } as plain text. Dates are en-AU in the phone's own time zone.
function buildNotes(plan, M, now = Date.now()) {
  const when = new Date(M.start);
  const dateStr = when.toLocaleDateString('en-AU', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }) + ' · ' +
                  when.toLocaleTimeString('en-AU', { hour: 'numeric', minute: '2-digit' });
  const mins = Math.max(1, Math.round(elapsed(M, now) / 60));
  const decisions = M.chunks.filter(c => DECIDE.test(c.text)).map(c => `- ${c.text} (${mmss(c.t)})`);
  // no speaker labels, so owners are a best guess for Luke to check
  const actions = M.chunks.filter(c => ME.test(c.text) || YOU.test(c.text))
    .map(c => `- [${YOU.test(c.text) ? 'Them?' : 'Luke?'}] ${c.text} (${mmss(c.t)})`);
  const covered = plan.checklist.map(c => `${M.done[c.id] ? '✓' : '✗'} ${c.label}${M.done[c.id] === 'auto' ? ' (heard)' : ''}`);
  const objs = M.objHits.map(o => `- ${o.title} (${mmss(o.t)})`);
  const notes = [
    plan.title.toUpperCase(),
    `${dateStr} · ${mins} min`,
    `Disclosure given: ${M.consent ? 'yes' : 'no'} — "${plan.disclosure || ''}"`,
    '', 'MUST-COVER', ...covered,
    '', 'CONFIRMED IN THE ROOM', ...arr(plan.toConfirm).map((x, i) => `- ${x}: ${(M.answers[i] || '').trim() ? M.answers[i].trim() + (M.prefill[i] ? ' (heard — check)' : '') : '(not captured — check)'}`),
    '', 'DECISIONS (auto-picked — check)', ...(decisions.length ? decisions : ['- (none picked up)']),
    '', 'ACTIONS / PROMISES (auto-picked — check owners)', ...(actions.length ? actions : ['- (none picked up)']),
    '', 'OBJECTIONS THAT CAME UP', ...(objs.length ? objs : ['- none'])
  ].join('\n');
  const strip = a => a.map(l => l.replace(/ \(\d+:\d\d\)$/, '').replace(/^- \[(Luke|Them)\?\] /, '- ')).join('\n') || '- [add]';
  const follow = (plan.followUp || '').replaceAll('{decisions}', () => strip(decisions)).replaceAll('{actions}', () => strip(actions.filter(a => a.startsWith('- [Luke?]'))));
  const transcript = M.chunks.map(c => `[${mmss(c.t)}] ${c.text}`).join('\n');
  return { notes, follow, transcript };
}
// "✓ / ✗" lines in saved notes → how many must-cover items were covered.
function coverage(notes) {
  const lines = String(notes || '').split('\n');
  return { ok: lines.filter(l => /^✓ /.test(l)).length, all: lines.filter(l => /^[✓✗] /.test(l)).length };
}
const fullText = (notes, follow, transcript) => `${notes}\n\nFOLLOW-UP DRAFT\n${follow}\n\nTRANSCRIPT (auto, no speaker labels)\n${transcript}`;
// What "Copy for Claude" puts on the clipboard.
const claudePrompt = (watchouts, text) =>
  `Below are my auto-notes and a raw transcript from an in-person meeting (no speaker labels; speech-to-text, so expect errors). ` +
  `Write, in Australian English, short and plain: 1) a 3-line summary, 2) decisions, 3) action items with owners (Luke or them), ` +
  `4) a short, friendly follow-up message from Luke. Don't invent anything that isn't in the notes or transcript.\n` +
  (arr(watchouts).length ? `Watch-outs: ${arr(watchouts).join(' ')}\n` : '') + `\n` + text;

/* ===================== notes view: text → cards ===================== */
// The text stays the record (it's what's saved and copied); cards are just a clearer view of it, so Luke's edits show up.
const NOTE_ICONS = [[/^MUST/, 'i-check'], [/^CONFIRMED/, 'i-help'], [/^DECISION/, 'i-flag'], [/^ACTION/, 'i-list'], [/^OBJECTION/, 'i-shield']];
const isHead = l => /[A-Z]{3}/.test(l) && !/[a-z]/.test(l.replace(/\(.*\)/, ''));
// Notes text → { meta: 'date · mins · Disclosure given', cards: [{ head, name, hint, icon, count, lines }] }
function parseNotes(text) {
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
function noteLineHtml(l) {
  let cls = '', mk = 'dot', t = l;
  if (/^✓ /.test(t)) { mk = 'ok'; t = t.slice(2); } else if (/^✗ /.test(t)) { mk = 'no'; cls = 'miss'; t = t.slice(2); } else t = t.replace(/^[-•]\s*/, '');
  if (/^\(none picked up\)$|^none$/.test(t)) cls = 'none';
  const h = esc(t)
    .replace(/\(not captured — check\)/g, '<span class="flag">not captured — check</span>')
    .replace(/ \(heard\)$/, ' <span class="soft">· heard</span>')
    .replace(/ \(heard — check\)$/, ' <span class="soft">· heard, check</span>')
    .replace(/^\[(Luke|Them)\?\] /, '<span class="tag">$1?</span> ')
    .replace(/ \((\d+:\d\d)\)$/, ' <span class="ts">$1</span>');
  return `<li class="${cls}"><span class="mk ${mk}"></span><span>${h}</span></li>`;
}
// A plan fact "Phone: 0424 252 743" → { label: 'Phone', value: '0424 252 743', icon: 'i-phone' }
const FACT_ICONS = [[/^[^:]*(hour|open|closed)/i, 'i-clock'], [/^[^:]*(phone|mobile|call)/i, 'i-phone'], [/^[^:]*(insta|facebook|tiktok|social)/i, 'i-camera'],
  [/^[^:]*(address|street|location)/i, 'i-pin'], [/^[^:]*(email|website)/i, 'i-mail'], [/google|rating|review|★/i, 'i-star'], [/hour|phone|insta|@/i, 'i-info']];
function factParts(f) {
  const m = String(f).match(/^([^:]{1,32}):\s*(.+)$/);
  return { label: m ? m[1] : '', value: m ? m[2] : String(f), icon: (FACT_ICONS.find(([re]) => re.test(f)) || [, 'i-info'])[1] };
}

const MC = {
  arr, esc, mmss, splitTitle, txt, txts, cleanPlan, parsePlanText, MAX_PLAN_CHARS,
  SAY_AS, FILLER, SAME, stem, words, fit, best, hits,
  newMeeting, elapsed, hasContent, parseDraft, curItem, mergeFinal, restartDelay,
  CARD_COOLDOWN, cardTriggers, rankObjections, checkObjections, cardTimeout,
  checkChecklist, confirmIndexes, prefillAnswers,
  DECIDE, ME, YOU, buildNotes, coverage, fullText, claudePrompt,
  parseNotes, noteLineHtml, factParts
};
if (typeof module === 'object' && module.exports) module.exports = MC; else root.MC = MC;
})(typeof globalThis !== 'undefined' ? globalThis : this);

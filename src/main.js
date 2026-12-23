/* ===================== Meeting Copilot: the page =====================
   Screens and what the buttons do. The logic (plan checks, trigger matching, checklist, notes) lives in the other
   modules as plain functions with no DOM, so it can be tested without a browser. Listening is in listen.js, pop-up
   questions in dialog.js, the answer card in card.js. No build step: the browser loads these files as they are.
   Keep every ?v= the same, and bump them all together (a test checks). */
import { arr, esc, mmss, splitTitle } from './util.js?v=28';
import { SAMPLE, QUICK, STARTER, parsePlanText, cleanPlan, splitQuestion, planHints } from './plan.js?v=28';
import { newMeeting, elapsed as elapsedOf, resumeMeeting, hasContent, curItem as curItemOf, checkObjections as decideCard, checkChecklist as tickChecklist,
  hearLine, mergeFinal, tapCard, quickCards, tickByHand, pickAnswer, openQuestions, markMoment, markPause } from './meeting.js?v=28';
import { WRAP_UP, scripted } from './script.js?v=28';
import { confirmIndexes, hearAnswers } from './answers.js?v=28';
import { buildNotes, coverage, fullText as joinNotes, claudePrompt, parseNotes, noteLineHtml, dropPicked, swapOwner, inMessage, leaveOut, factParts, placeholders, signedName } from './notes.js?v=28';
import * as storage from './storage.js?v=28';
import { openDisk } from './disk.js?v=28';
import { buildForm, readForm, formProblem, leftOut } from './plan-form.js?v=28';
import { micAllowed, askForMic, stopNative } from './native-speech.js?v=28';   // Android app: background listening that looks like Chrome's speech
import { hasPlan, linkToPlan } from './planlink.js?v=28';
import { makeListener } from './listen.js?v=28';
import { ask, asking, closeAsk, toast, untoast } from './dialog.js?v=28';
import { cardKinds } from './objections.js?v=28';
import { showCard, hideCard, cardUp } from './card.js?v=28';
import { startUpdates } from './updates.js?v=28';

/* ===================== safety ===================== */
// Never run inside another site's frame: a hostile page could wrap this one and borrow its mic permission.
if (window.top !== window.self) { document.body.textContent = 'Open this app directly: https://lukelangleyai.github.io/meeting-copilot/'; throw new Error('framed'); }

/* ===================== basics ===================== */
const $ = s => document.querySelector(s);
const put = (el, text) => { if (el.textContent !== text) el.textContent = text; };   // unchanged text isn't read out again
const isApp = !!(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform());   // the Android app
const DEVICE = isApp || /Android|iPhone|iPad|Mobile/i.test(navigator.userAgent) ? 'phone' : 'computer';
document.querySelectorAll('[data-device]').forEach(e => { e.textContent = DEVICE; });
document.documentElement.dataset.on = DEVICE;
const icon = (id, cls = '') => `<span class="chip ${cls}"><svg class="ico"><use href="#${id}"/></svg></span>`;
const TRASH = '<svg class="ico"><use href="#i-trash"/></svg>';
const wide = window.matchMedia('(min-width: 1400px)'), roomy = window.matchMedia('(min-width: 900px)');   // same widths as styles.css

// Everything saved has a second copy that survives a crash (disk.js). At start-up it takes a moment to read, so what
// it brings back is drawn when it's there, and a tap before then waits for it.
const reach = name => { try { return window[name]; } catch (e) { return null; } };   // Chrome throws here when site data is blocked
const disk = openDisk(reach('localStorage'), reach('indexedDB'), Object.values(storage.KEYS));
storage.useDisk(disk);
let isReady = false;
const ready = Promise.race([
  disk.restore().then(newer => { if (newer) plan = storage.loadPlan(); if ((newer || !storage.works()) && screenNow() === 'home') renderHome(); }),
  new Promise(res => setTimeout(res, 2000))
]).then(() => { isReady = true; });
document.addEventListener('click', e => {
  if (isReady) return;
  e.stopImmediatePropagation(); e.preventDefault();
  const at = e.target.closest('button, a, summary, input, label'); if (at) ready.then(() => at.click());
}, true);

let plan = storage.loadPlan();
let offered = null;      // a plan from a link ({ plan, cuts } or { error }) waiting to be shown: see "plan links" below
let M = null;            // the current meeting, live or just ended
let mplan = plan;        // the plan that meeting runs on: a copy, so editing the saved plan mid-meeting changes nothing
let live = false;        // a meeting is on (listening, or paused)
let note = null;         // the notes on the review screen

const screenNow = () => (document.querySelector('.screen.on') || {}).id;
const inMeeting = () => live || screenNow() === 'consent';
const TITLES = { receive: 'New plan', editor: 'Meeting plan', review: 'Meeting notes', consent: 'Before you start' };   // no client names: others can see your tabs
function show(id) {
  const was = screenNow();
  document.querySelectorAll('.screen').forEach(s => s.classList.toggle('on', s.id === id));
  if (id !== 'live') document.title = (TITLES[id] ? TITLES[id] + ' · ' : '') + 'Meeting Copilot';
  if (was === id) return;
  window.scrollTo(0, 0);
  $('.screen.on').focus({ preventScroll: true });   // keyboards and screen readers start at the top of the new screen
  backGuard(id);
}
function goHome() { M = null; note = null; next = null; renderHome(); show('home'); if (offered) offerPlan(); }   // a plan link that arrived mid-meeting

/* ===================== home ===================== */
// The big plan summary card: on Home and on the "New plan" screen.
function heroHtml(p, label, h = 'h1') {
  const { name, kind } = splitTitle(p.title);   // "Demo Café — walkthrough" → name + kind of meeting
  const line = (ic, text) => text ? `<li><svg class="ico"><use href="#${ic}"/></svg><span>${esc(text)}</span></li>` : '';
  const meta = line('i-cal', p.when) + line('i-pin', p.where) + line('i-user', p.who);
  return `
    <p class="hero-when">${esc(label)}</p>
    <${h} class="hero-title">${esc(name)}</${h}>
    ${kind ? `<p class="hero-kind">${esc(kind)}</p>` : ''}
    ${p.purpose ? `<p class="hero-purpose">${esc(p.purpose)}</p>` : ''}
    ${meta ? `<ul class="hero-meta">${meta}</ul>` : ''}`;
}
function renderHome() {
  const n = arr(plan.checklist).length, o = arr(plan.objections).length, q = arr(plan.toConfirm).length;
  const sample = storage.isSample(plan), notes = storage.loadNotes(), others = storage.loadRecent(), works = storage.works();
  const met = notes.some(x => x.plan === storage.planKey(plan));
  $('#planSummary').innerHTML = heroHtml(plan, sample ? 'Example plan' : met ? 'Last meeting' : 'Next meeting');
  const stat = (ic, num, label) => `<li class="tile">${icon(ic)}<span><span class="stat-n">${num}</span><span class="stat-l">${label}</span></span></li>`;
  $('#planStats').innerHTML = stat('i-check', n, 'to cover') + (o ? stat('i-chat', o, o === 1 ? 'answer ready' : 'answers ready') : '') + (q ? stat('i-help', q, 'to confirm') : '');
  $('#btnEditPlan').textContent = storage.readJSON(storage.KEYS.form) ? 'Finish editing the plan' : 'Edit meeting plan';
  $('#homeWarn').hidden = works;
  $('#homeWarn').textContent = works ? '' : 'This browser won\'t let the app save anything. Notes will be lost when you close it, so copy them out after each meeting.';
  $('#plansCard').hidden = !others.length;
  $('#plansList').innerHTML = others.map(p => {
    const { name, kind } = splitTitle(p.title), key = esc(storage.planKey(p));
    return `<li><div class="row-main"><p class="row-title">${esc(name)}</p><p class="row-sub"><span class="meta">${esc(p.when || kind || 'No time set')}</span></p></div>
      <button class="btn btn-quiet" data-use="${key}" aria-label="Use the plan for ${esc(name)}">Use</button><button class="btn-icon btn-icon-quiet" data-drop="${key}" aria-label="Remove the plan for ${esc(name)}">${TRASH}</button></li>`; }).join('');
  $('#howCard').hidden = !(sample && !notes.length && !others.length);   // first run only
  $('#planLook').innerHTML = lookHtml(plan); renderResume(); renderSaved();
}
// The whole plan to read through: what to ask, what still needs an answer, and what to say when they ask.
function lookHtml(plan) {
  const part = (title, rows, tag = 'ul') => rows.length ? `<section><h3 class="group-title">${title}</h3><${tag}>${rows.map(r => `<li>${r}</li>`).join('')}</${tag}></section>` : '';
  const pair = (head, ...lines) => `<b>${esc(head)}</b>` + lines.filter(l => l && l !== head).map(l => `<span>${esc(l)}</span>`).join('');
  return part('To cover', plan.checklist.map(c => pair(c.label, c.say)), 'ol') +
    part('Still to confirm', arr(plan.toConfirm).map(q => esc(q))) +
    part('Watch-outs', [...arr(plan.watchouts), ...arr(plan.mismatches)].map(x => esc(x))) +
    part('Answers ready', arr(plan.objections).map(o => pair(o.title, o.answer, ...arr(o.points).map(x => '– ' + x)))) +
    part('Good to know', arr(plan.facts).map(x => esc(x)));
}
const clock = at => new Date(at).toLocaleTimeString('en-AU', { hour: 'numeric', minute: '2-digit' });
const dayAndTime = at => new Date(at).toLocaleString('en-AU', { weekday: 'short', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });
const isToday = at => new Date(at).toDateString() === new Date().toDateString();
// Short enough for a phone's list: "Today, 2:05 pm", "3 Dec, 2:05 pm", "3 Dec 2025"
function shortWhen(at) {
  const d = new Date(at), day = d.toLocaleDateString('en-AU', { day: 'numeric', month: 'short' });
  return isToday(at) ? 'Today, ' + clock(at) : d.getFullYear() === new Date().getFullYear() ? day + ', ' + clock(at) : day + ' ' + d.getFullYear();
}

// Switch plans: the one you had goes into the list, so nothing's lost.
$('#plansList').addEventListener('click', e => {
  const b = e.target.closest('[data-use],[data-drop]'); if (!b) return;
  const key = b.dataset.use ?? b.dataset.drop, p = storage.loadRecent().find(x => storage.planKey(x) === key);
  if (p && b.dataset.use !== undefined) { if (setPlan(p)) { toast(splitTitle(p.title).name + ' is next'); window.scrollTo(0, 0); } }
  else if (p) { storage.dropRecent(key); toast('Plan removed', { act: 'Undo', run: () => { storage.keepPlan(p); renderHome(); } }); }
  renderHome(); $('#home').focus({ preventScroll: true });
});
function setPlan(p) {
  if (!storage.usePlan(p)) { toast(`Couldn't save the plan: this ${DEVICE} is out of space for it. Delete some old notes and try again.`); return false; }
  plan = p; return true;
}

/* ---------- saved notes ---------- */
const FEW = 5;   // shown before "Show all"
let findText = '', showAll = false;
function renderSaved() {
  const all = storage.loadNotes(), words = findText.toLowerCase().split(/\s+/).filter(Boolean);
  const whole = n => [n.title, n.date, n.notes, n.follow, n.transcript].join('\n');
  const found = words.length ? all.filter(n => { const t = whole(n).toLowerCase(); return words.every(w => t.includes(w)); }) : all;
  const list = words.length || showAll ? found : found.slice(0, FEW);
  $('#savedCard').hidden = !all.length;
  $('#savedFind').hidden = all.length <= FEW;
  $('#savedList').hidden = !list.length;
  $('#savedNone').hidden = !!list.length; $('#savedNone').textContent = list.length ? '' : `Nothing saved with "${findText.trim()}" in it.`;
  $('#btnSavedAll').hidden = list.length === found.length; $('#btnSavedAll').textContent = 'Show all ' + found.length;
  $('#savedList').innerHTML = list.map(n => {
    const { name, kind } = splitTitle(n.title), { ok, all: of } = coverage(n.notes), id = esc(n.id);
    const said = words.length ? whole(n).split('\n').slice(1).find(l => l.toLowerCase().includes(words[0])) : '';   // the line it was found in
    return `<li><button class="row-main" data-open="${id}"><span class="row-title">${esc(name)}</span>
      <span class="row-sub">${kind ? `<span class="tag">${esc(kind)}</span>` : ''}<span class="meta">${esc(n.at ? shortWhen(n.at) : n.date)}${of ? ` · ${ok}/${of} covered` : ''}</span></span>${said ? `<span class="row-said">${esc(said.slice(0, 160))}</span>` : ''}</button>
      <button class="btn-icon btn-icon-quiet" data-del="${id}" aria-label="Delete notes: ${esc(name)}, ${esc(n.date)}">${TRASH}</button></li>`; }).join('');
}
$('#savedFind').addEventListener('input', e => { findText = e.target.value; renderSaved(); });
$('#btnSavedAll').onclick = () => { showAll = true; renderSaved(); };
$('#savedList').addEventListener('click', async e => {
  const b = e.target.closest('[data-open],[data-del]'); if (!b) return;
  if (b.dataset.del !== undefined) { if (await deleteNote(b.dataset.del)) renderHome(); return; }
  const n = storage.getNote(b.dataset.open); if (n) openReview(n); else renderHome();   // deleted in another tab
});
// Delete, after asking by name, and with a way back. True once they're gone.
async function deleteNote(id) {
  const n = storage.getNote(id); if (!n) return true;
  if (!await ask({ title: 'Delete these notes?', text: `${splitTitle(n.title).name}, ${n.date}. The notes, follow-up and transcript go from this ${DEVICE}.`, yes: 'Delete', no: 'Keep', danger: true })) return false;
  const at = storage.dropNote(id);
  if (at < 0) { toast('Couldn\'t delete them. Try again.'); return false; }
  toast('Notes deleted', { act: 'Undo', run: () => { toast(storage.restoreNote(n, at) ? 'Notes are back' : 'Couldn\'t bring them back: out of space'); if (screenNow() === 'home') renderHome(); } });
  return true;
}
// Another tab changed something: show it, rather than an old copy.
window.addEventListener('storage', e => { if (screenNow() !== 'home' || /~$/.test(e.key || '')) return; plan = storage.loadPlan(); renderHome(); });

/* ===================== plan editor: a plain form ===================== */
let formAtOpen = '', formIsNew = false, formTimer = 0;   // to tell whether anything was changed, and whether it's the plan you have or another one
const formChanged = () => JSON.stringify(readForm($('#planForm'))) !== formAtOpen;
// What's typed is kept as you go, so a phone call or a closed app doesn't lose half a plan.
function keepForm() {
  clearTimeout(formTimer); if (screenNow() !== 'editor') return;
  if (formChanged()) storage.writeJSON(storage.KEYS.form, { isNew: formIsNew, form: readForm($('#planForm')) }); else dropForm();
}
const dropForm = () => { clearTimeout(formTimer); storage.remove(storage.KEYS.form); };
async function leaveEditor() {
  if (formChanged() && !await ask({ title: 'Leave without saving?', text: 'Your changes to this plan will be lost.', yes: 'Leave', no: 'Keep editing', danger: true })) return false;
  dropForm(); return true;
}
function openEditor(p, { isNew = false, unsaved = false } = {}) {
  buildForm($('#planForm'), p); formIsNew = isNew;
  formAtOpen = unsaved ? '' : JSON.stringify(readForm($('#planForm')));
  $('#edKept').hidden = true; $('#planErr').textContent = ''; $('#planTextErr').textContent = ''; $('#planText').value = '';
  $('.pf-advanced').open = false; window.scrollTo(0, 0);
}
$('#btnEditPlan').onclick = () => {
  const kept = storage.readJSON(storage.KEYS.form);   // half-finished from last time
  if (kept && kept.form) { openEditor(kept.form, { isNew: kept.isNew === true, unsaved: true }); $('#edKept').hidden = false; } else openEditor(plan);
  show('editor');
};
$('#btnStartOver').onclick = () => { dropForm(); openEditor(plan); $('#editor').focus({ preventScroll: true }); toast('Back to the saved plan'); };
$('#btnCancelPlan').onclick = async () => { if (await leaveEditor()) goHome(); };
const swapForm = p => async () => { if (await leaveEditor()) { openEditor(p, { isNew: true }); $('#planForm input').focus({ preventScroll: true }); } };
$('#btnSample').onclick = swapForm(SAMPLE);
$('#btnBlank').onclick = swapForm(STARTER);
$('#planForm').addEventListener('submit', e => e.preventDefault());
for (const ev of ['input', 'click']) $('#planForm').addEventListener(ev, () => { clearTimeout(formTimer); formTimer = setTimeout(keepForm, 500); });
$('#btnSavePlan').onclick = async () => {
  const raw = readForm($('#planForm')), problem = formProblem(raw), p = problem ? null : cleanPlan(raw);
  $('#planErr').textContent = p ? '' : problem || 'Fill in who the meeting is with, and at least one topic.';
  if (!p) { $(raw.title ? '#planForm [data-list="topics"] input' : '#planForm input').focus(); return; }   // to what's missing; the message stays above Save
  const lost = leftOut($('#planForm'), STARTER.objections.map(o => o.title)), one = lost.length === 1;   // questions typed in, with no answer yet
  if (lost.length && !await ask({ title: one ? 'One question has no answer yet' : lost.length + ' questions have no answer yet',
    text: `${lost.map(t => `"${t}"`).join(', ')}. A card needs an answer to show, so ${one ? 'it' : 'they'} won't be saved.`, yes: 'Save without', no: 'Go back' })) return;
  // the same business: update the plan. Another one: the plan you had goes into the list.
  const other = formIsNew || splitTitle(p.title).name.toLowerCase() !== splitTitle(plan.title).name.toLowerCase();
  if (!(other ? storage.usePlan(p) : storage.writeJSON(storage.KEYS.plan, p))) { $('#planErr').textContent = `Couldn't save: this ${DEVICE} is out of space for it. Delete some old notes and try again. What you typed is still here.`; return; }
  plan = p; dropForm(); goHome(); toast('Plan saved');
};
$('#btnUseText').onclick = async () => {   // an assistant's plan pasted as text: fills the form, so it can be checked before saving
  const { plan: p, error, cuts } = parsePlanText($('#planText').value);
  if (error) { $('#planTextErr').textContent = 'That text isn\'t a plan the app can read: ' + error; return; }
  if (formChanged() && !await ask({ title: 'Replace what\'s in the form?', text: 'Your changes to it haven\'t been saved.', yes: 'Replace', no: 'Keep them', danger: true })) return;
  openEditor(p, { isNew: true, unsaved: true }); $('#planForm input').focus({ preventScroll: true }); keepForm();
  toast(cuts ? 'Check it over: ' + cuts + '.' : 'Filled in. Check it over, then save.');
};

/* ===================== the meeting on the screen ===================== */
const curItem = () => curItemOf(M, mplan);
const box = i => $(`#lvConfirm [data-i="${i}"]`);
let choicesFor = '', timerId = 0, lastBackup = 0;

function drawLive() {   // once per meeting: the parts that don't change while it runs
  put($('#lvPurpose'), mplan.purpose || mplan.title);
  $('#lvDots').innerHTML = mplan.checklist.map(() => '<i></i>').join('');
  $('#checklist').innerHTML = mplan.checklist.map(c =>
    `<li data-id="${esc(c.id)}"><button type="button" role="checkbox" aria-checked="false"><span class="box"></span><span>${esc(c.label)}</span></button></li>`).join('');
  choicesFor = ''; renderFacts(); renderConfirm(); renderLive();
}
function renderLive() {   // touches only what changed, so a tap or a focused button is never pulled away mid-press
  const cur = curItem(), list = mplan.checklist, n = list.length, d = list.filter(c => M.done[c.id]).length;
  put($('#lvNow'), cur ? cur.label : 'All covered — wrap up');
  put($('#lvStep'), cur ? `${list.indexOf(cur) + 1} of ${n}` : `${d} of ${n} done`);
  const say = cur ? cur.say : WRAP_UP;
  $('.now-say').hidden = say === $('#lvNow').textContent; put($('#lvSay'), say); $('#lvSay').classList.toggle('long', say.length > 110);
  $('#lvNext').hidden = !cur;
  const dots = $('#lvDots').children, rows = $('#checklist').children;
  list.forEach((c, i) => {
    const done = M.done[c.id], tick = rows[i].firstChild;
    dots[i].className = done ? 'done' : c === cur ? 'cur' : '';
    rows[i].className = [done ? 'done' : '', done === 'auto' ? 'auto' : '', c === cur ? 'cur' : ''].filter(Boolean).join(' ');
    tick.setAttribute('aria-checked', String(!!done));
    if (c === cur) tick.setAttribute('aria-current', 'step'); else tick.removeAttribute('aria-current');
  });
  // This topic's unanswered questions, with their answers to tap: speech may miss the reply, a tap never does.
  // Once everything's covered: whatever is still unanswered, so it gets asked before you leave.
  const open = cur ? confirmIndexes(mplan, cur).filter(i => !String(M.answers[i] || '').trim()) : openQuestions(M, mplan).slice(0, 4);
  const want = (cur ? cur.id : '(end)') + '|' + open.join();
  if (want !== choicesFor) {
    if (choicesFor) settleTaps($('.now'));
    choicesFor = want;
    $('#lvChoices').innerHTML = (cur || !open.length ? '' : '<p class="choice-label choice-last">Before you go, ask:</p>') + open.map(i => { const { text, options } = splitQuestion(mplan.toConfirm[i]);
      return `<div class="choice-q"><p class="choice-label">${esc(text)}</p>${choiceButtons(i, options)}</div>`; }).join('');
  }
  renderTail();
}
// What's under your finger just changed by itself: a tap already on its way was meant for what was there. Let it miss,
// rather than record "yes" to a question nobody asked.
function settleTaps(el) {
  el.classList.add('settling'); clearTimeout(el.settle); el.settle = setTimeout(() => el.classList.remove('settling'), 500);
}
function renderTail() {   // cheap: runs on every partial result
  const rows = M.chunks.slice(wide.matches ? -14 : -3).map(c => `<p>${esc(c.text)}</p>`).join(' ');
  $('#lvTail').innerHTML = rows + (M.interim ? ` <p class="interim">${esc(M.interim)}</p>` : '') || '<p class="soft">Words show up here as they\'re heard.</p>';
}
$('#checklist').addEventListener('click', e => {      // tap to tick / untick by hand
  const li = e.target.closest('li'); if (!li || !M) return;
  const id = li.dataset.id;
  if (M.done[id]) { delete M.done[id]; M.manual[id] = true; delete M.heard[id]; }   // your tap wins
  else showFilled(tickByHand(M, mplan, id, typingIn));
  renderLive(); backup();
});
// Done, next: tick the item on screen by hand (speech missed it) and move on. Same as tapping it in the list.
function nextTopic() {
  const cur = curItem(); if (!cur) return;
  showFilled(tickByHand(M, mplan, cur.id, typingIn));
  renderLive(); backup();
}
$('#lvNext').addEventListener('click', nextTopic);

const choiceButtons = (i, options, other = true) => `<div class="choices">${options.map(o =>
  `<button type="button" data-pick="${i}" data-v="${esc(o)}">${esc(o)}</button>`).join('')}${other ? `<button type="button" class="other" data-other="${i}">${options.length ? 'Other…' : 'Type the answer'}</button>` : ''}</div>`;
// Tap an answer: fill its box; when that answers everything for the topic, it ticks and the meeting moves on.
$('#live').addEventListener('click', e => {
  const b = e.target.closest('[data-pick],[data-other]'); if (!b || !M) return;
  const i = +(b.dataset.pick ?? b.dataset.other), el = box(i);
  if (b.dataset.other !== undefined) { el.focus({ preventScroll: true }); el.scrollIntoView({ block: 'center' }); return; }
  pickAnswer(M, mplan, i, b.dataset.v);
  showAnswer(i); confirmState(); renderLive(); backup();
});

/* ---------- still to confirm ---------- */
function renderConfirm() {   // drawn once per meeting so typing isn't interrupted
  const q = arr(mplan.toConfirm);
  $('#confirmCard').hidden = !q.length;
  $('#lvConfirm').innerHTML = q.map((x, i) => { const { text, options } = splitQuestion(x);
    return `<li><label><span class="ans-q">${esc(text)}</span><textarea data-i="${i}" rows="1" maxlength="200" placeholder="Type the answer" autocomplete="off" enterkeyhint="done"></textarea></label>${options.length ? choiceButtons(i, options, false) : ''}</li>`; }).join('');
  q.forEach((x, i) => showAnswer(i));
  confirmState();
}
function showAnswer(i) {   // the box shows what the meeting has for question i
  const el = box(i), a = M.answers[i] || '', li = el.closest('li');
  if (el.value !== a) el.value = a;
  li.classList.toggle('answered', !!a.trim()); li.classList.toggle('heard', !!M.prefill[i]);
}
// One question at a time: the first unanswered one is open, answered ones fold to a line, the rest wait.
// Moves on when you finish typing (Enter / tap away) or when the reply is heard. Tap a waiting one, or tab to it, to
// answer it out of order.
function confirmState() {
  const lis = [...$('#lvConfirm').children]; if (!lis.length) return;
  const val = li => li.querySelector('textarea').value.trim();
  const focused = lis.findIndex(li => li.contains(document.activeElement));
  const cur = focused >= 0 ? focused : lis.findIndex(li => !val(li)), was = lis.findIndex(li => li.classList.contains('cur'));
  if (focused < 0 && was >= 0 && was !== cur) settleTaps($('#lvConfirm'));
  lis.forEach((li, i) => { li.classList.toggle('cur', i === cur); li.classList.toggle('upcoming', i !== cur && !val(li)); });
  put($('#confirmCount'), `${lis.filter(val).length} of ${lis.length}`);
}
$('#lvConfirm').addEventListener('focusin', confirmState);
$('#lvConfirm').addEventListener('focusout', () => setTimeout(() => { if (live) { confirmState(); renderLive(); } }, 0));
$('#lvConfirm').addEventListener('input', e => {
  const i = e.target.dataset.i; if (i === undefined || !M) return;
  M.answers[i] = e.target.value.replace(/\s*\n\s*/g, ' ').slice(0, 200); delete M.prefill[i];   // typed by hand: it's yours now
  showAnswer(+i); backup();
});
$('#lvConfirm').addEventListener('keydown', e => {
  if (e.key !== 'Enter' || !M || e.target.dataset.i === undefined) return;
  e.preventDefault();                                                // boxes wrap a long answer, but Enter means done
  delete M.prefill[e.target.dataset.i]; showAnswer(+e.target.dataset.i); backup();   // Enter on a heard answer: checked, it's right
  e.target.blur();
});
// A reply that was heard drops into its box, marked "heard". A box you typed in, or are in now, is left alone.
const typingIn = i => document.activeElement === box(i);
function showFilled(filled) { for (const { i } of filled) showAnswer(i); if (filled.length) confirmState(); }

/* ---------- facts, and answers to tap ---------- */
const QUICK_FEW = 6, LIT_FOR = 25000;
let quickAll = false, brought = new Set(), lit = [], litTimer = 0;   // brought: tucked behind "more", until they came up
function renderQuick() {
  const cards = quickCards(mplan), all = quickAll || roomy.matches || cards.length <= QUICK_FEW + 1;
  const few = cards.map((o, i) => i).filter(i => all || i < QUICK_FEW || brought.has(i));
  $('#quickCard').hidden = !cards.length;
  $('#lvQuick').innerHTML = few.map(i => `<button type="button" data-q="${i}"${lit.includes(i) ? ' class="lit"' : ''}>${i < 9 ? `<kbd aria-hidden="true">${i + 1}</kbd>` : ''}${esc(cards[i].title)}</button>`).join('') +
    (few.length < cards.length ? `<button type="button" class="more" data-more>${cards.length - few.length} more</button>` : '');
}
// It might be one of these she's asking for, but not surely enough to pop it up: light the button, where it is, for a tap.
function lightUp(cards) {
  const all = quickCards(mplan); lit = cards.map(o => all.indexOf(o));
  clearTimeout(litTimer); if (lit.length) litTimer = setTimeout(() => { if (live) lightUp([]); }, LIT_FOR);
  if (lit.some(i => !$(`#lvQuick [data-q="${i}"]`))) { lit.forEach(i => brought.add(i)); settleTaps($('#live')); renderQuick(); }
  document.querySelectorAll('#lvQuick [data-q]').forEach(b => b.classList.toggle('lit', lit.includes(+b.dataset.q)));
}
function pop(o) { showCard(o); lightUp([]); }
function renderFacts() {
  quickAll = false; brought = new Set(); lit = []; clearTimeout(litTimer); renderQuick();
  const group = (ic, cls, title, a) => arr(a).length ? `<section class="tile"><h2 class="tile-head">${icon(ic, cls)}${title}</h2><ul class="tile-list">${arr(a).map(x => `<li>${esc(x)}</li>`).join('')}</ul></section>` : '';
  const fact = f => {
    const { label, value, icon: ic } = factParts(f);
    return `<li class="tile fact">${icon(ic)}${label ? `<span class="fact-label">${esc(label)}</span>` : ''}<span class="fact-value">${esc(value)}</span></li>`;
  };
  const html = group('i-alert', 'warn', 'Watch-outs', mplan.watchouts) + group('i-diff', '', 'Mismatches', mplan.mismatches) +
    (arr(mplan.facts).length ? `<ul class="fact-grid">${arr(mplan.facts).map(fact).join('')}</ul>` : '');
  $('#lvFacts').innerHTML = html; $('#factsBox').hidden = !html;
  $('#factsBox').open = storage.loadPrefs().facts === true;   // shut unless you left it open: watch-outs aren't for the client's eyes
}
$('#factsBox').addEventListener('toggle', () => { const open = $('#factsBox').open; if (live && open !== (storage.loadPrefs().facts === true)) storage.setPref('facts', open); });
function tapAnswer(i) { const o = quickCards(mplan)[i]; if (o) { pop(tapCard(M, o)); backup(); } }
$('#lvQuick').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b || !M) return;
  if (b.dataset.more === undefined) return tapAnswer(+b.dataset.q);
  const first = quickCards(mplan).findIndex((o, i) => !$(`#lvQuick [data-q="${i}"]`));   // the first of the ones it brings out
  quickAll = true; renderQuick(); $(`#lvQuick [data-q="${first}"]`).focus({ preventScroll: true });
});
wide.addEventListener('change', () => { if (live) renderTail(); });
roomy.addEventListener('change', () => { if (live) renderQuick(); });

/* ===================== what was heard ===================== */
function addLine(text, src, at = Date.now()) {
  const r = hearLine(M, mplan, text, src, at, typingIn); if (!r) return;
  showFilled(r.filled);
  if (Date.now() - at < 20000) { if (r.card) pop(r.card); else if (r.maybe.length) lightUp(r.maybe); }   // caught up from the background, minutes later: too late to help
  renderLive(); backup();
}
let hearing = 0;
function pulse() {   // the dot swells while words are coming in: a glance says it's hearing you
  $('#lvMic').classList.add('hearing'); clearTimeout(hearing); hearing = setTimeout(() => $('#lvMic').classList.remove('hearing'), 900);
}
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;   // Chrome's, or in the Android app its own (native-speech.js)
const mic = makeListener({
  SR,
  askState: micPermission,
  askMic: isApp ? askForMic : undefined,
  onState: setMic,
  onPartial(text) {
    M.interim = text; if (text) pulse();
    if (text && !scripted(mplan, text)) { const o = decideCard(M, mplan, text, false); if (o) pop(o); }   // cards fire on partial speech: faster
    renderTail();
  },
  onLine(text, { lastFinal, at }) {
    pulse(); M.interim = '';
    const last = M.chunks[M.chunks.length - 1], how = isApp ? 'add' : mergeFinal(last, lastFinal, text);   // the app numbers its lines: a second "yes" is a second yes
    if (how === 'skip') return;                       // exact repeat
    if (how === 'add') return addLine(text, 'speech', at);
    last.text = text;                                 // the same phrase sent again with more words: tick, and catch any reply now in view
    tickChecklist(M, mplan, text);
    showFilled(hearAnswers(M, mplan, typingIn));
    if (!scripted(mplan, text)) { const o = decideCard(M, mplan, text, true); if (o) pop(o); }
    renderLive(); backup();
  }
});
// Is the mic allowed? 'granted', 'prompt' (it will ask), 'denied', or '' when there's no telling.
async function micPermission() { try { return isApp ? await micAllowed() : (await navigator.permissions.query({ name: 'microphone' })).state; } catch (e) { return ''; } }

// What the mic pill says, and the plain line (and one button) under it when it isn't listening.
const allowIn = isApp ? 'Allow the microphone in Settings › Apps › Meeting Copilot' : 'Allow the microphone in the browser\'s settings for this site';
const MIC = {
  starting: ['wait', 'Starting…'],
  asking: ['wait', 'Waiting for the mic', isApp ? 'Tap “While using the app”, so it can listen.' : 'Tap Allow, so it can listen.'],
  on: ['on', 'Listening'],
  off: ['off', 'Paused', 'Not listening. Nothing is being heard or written down.', 'Listen again'],
  stopped: ['off', 'Paused', 'Listening was stopped from the notification.', 'Listen again'],
  retry: ['err', 'Not hearing', 'It\'s trying again. Type anything important for now.'],
  offline: ['err', 'No internet', 'It can\'t hear without it, and starts again by itself when it\'s back. Type anything important for now.'],
  nomic: ['err', 'No microphone', 'Check it\'s plugged in and switched on. It keeps trying.'],
  busy: ['err', 'Mic in use', 'A call or another app has the microphone, or your phone\'s mic switch is off. It carries on by itself after.'],
  blocked: ['err', 'Mic blocked', allowIn + ', then tap Try again.', 'Try again'],
  none: ['err', 'Can\'t listen here', 'This browser can\'t turn speech into text. Use Chrome, or type what\'s said.']
};
function setMic(state) {
  if (!live) return;
  const [look, word, help = '', act = ''] = MIC[state], on = mic.wanted;
  $('#lvMic').className = 'mic ' + look; put($('#lvMic span'), word);
  put($('#lvHelpText'), help); $('#lvHelp').classList.toggle('on', !!help);
  $('#btnRetry').hidden = !act; put($('#btnRetry'), act);
  $('#pauseIco').setAttribute('href', on ? '#i-pause' : '#i-mic'); put($('#pauseLabel'), on ? 'Pause' : 'Listen');
  $('#btnPause').setAttribute('aria-label', on ? 'Pause listening' : 'Listen again'); $('#btnPause').hidden = state === 'none';
  document.title = word + ' · Meeting Copilot';   // seen from another tab: is it on?
  if (state === 'blocked' || state === 'none') openType(true, false);
  if (look === 'on') markPause(M, true); else if (look !== 'wait') markPause(M, false);   // the transcript shows the gap
  if (state === 'stopped') backup();
}
const listen = () => mic.start({ hints: planHints(mplan), key: M.id });
function togglePause() {
  if (!live) return;
  if (mic.wanted) {
    if (M.interim) { addLine(M.interim, 'speech'); M.interim = ''; }   // keep the half-heard sentence
    mic.stop(); setMic('off');
  } else listen();
  renderTail(); backup();
}
$('#btnPause').onclick = togglePause;
$('#btnRetry').onclick = togglePause;
window.addEventListener('online', () => mic.nudge());
if (navigator.mediaDevices) navigator.mediaDevices.addEventListener('devicechange', () => mic.nudge());

/* ---------- type, mark, keyboard ---------- */
function openType(on, focus = true) {
  $('#typeRow').classList.toggle('on', on); $('#btnType').setAttribute('aria-pressed', String(on));
  if (on && focus) $('#typeIn').focus({ preventScroll: true });
}
$('#btnType').onclick = () => openType(!$('#typeRow').classList.contains('on'));
const typed = () => { const v = $('#typeIn').value.slice(0, 1000); $('#typeIn').value = ''; if (M) addLine(v, 'typed'); };
$('#typeGo').onclick = typed;
$('#typeIn').addEventListener('keydown', e => {
  if (e.key === 'Enter') typed();
  if (e.key !== 'Escape') return;
  openType(false); $('#btnType').focus(); if (document.activeElement === e.target) $('#live').focus({ preventScroll: true });   // wide screens have no Type button: back to the shortcuts either way
});

function mark() { if (markMoment(M)) { toast('Marked at ' + mmss(elapsedOf(M))); backup(); } }
$('#btnFlag').onclick = mark;

const keysOn = () => storage.loadPrefs().keys !== false;
const openKeys = () => { $('#keysOn').checked = keysOn(); $('#keysBox').showModal(); };
const KEYS = { n: nextTopic, m: mark, p: togglePause, t: () => openType(true), '/': () => openType(true), '?': openKeys, escape: hideCard };
$('#btnKeys').onclick = openKeys;
$('#keysClose').onclick = () => $('#keysBox').close();
$('#keysOn').onchange = e => { storage.setPref('keys', e.target.checked); };
document.addEventListener('keydown', e => {
  if (!live || e.ctrlKey || e.metaKey || e.altKey || e.repeat || asking() || $('#keysBox').open || e.target.matches('input, textarea')) return;
  const key = e.key.toLowerCase(); if (key !== 'escape' && !keysOn()) return;
  if (/^[1-9]$/.test(key)) { e.preventDefault(); tapAnswer(+key - 1); }
  else if (Object.hasOwn(KEYS, key)) { e.preventDefault(); KEYS[key](); }
});

/* ===================== start / resume / end ===================== */
// The unfinished meeting is kept as it goes, so a closed tab or a phone call doesn't lose it (text only, never audio).
function backup(ended = false) {
  lastBackup = Date.now();
  const ok = storage.saveDraft(M, mplan, ended, undefined, Date.now(), isApp && !ended); if (ok === null) return;
  const say = kept => {
    $('#lvWarn').hidden = kept;
    put($('#lvWarn'), kept ? '' : `This ${DEVICE} is out of space, so this meeting isn't being backed up. Keep the app open, and copy the notes when you finish.`);
  };
  if (ok) disk.settled().then(say); else say(false);
}
// Two tabs can't run a meeting each: they'd write over one another. The browser holds this for as long as the tab is
// open, so a crash frees it. The app has only the one page; if Android restarts it, the old one can linger a few seconds.
let release = null, starting = false;
const free = () => { if (release) release(); release = null; };
async function claim() {
  if (isApp || release || !navigator.locks) return true;
  const got = await new Promise(res => navigator.locks.request('mc-meeting', { ifAvailable: true }, lock => {
    res(!!lock); return lock && new Promise(r => { release = r; });
  }).catch(() => res(true)));
  if (!got) await ask({ title: 'A meeting is already running', text: 'It\'s open in another tab. Finish it there first.', yes: 'OK', no: '' });
  return got;
}
async function runningElsewhere() {
  try { return !isApp && !release && (await navigator.locks.query()).held.some(l => l.name === 'mc-meeting'); } catch (e) { return false; }
}
let wakeLock = null;
async function keepAwake() { try { wakeLock = await navigator.wakeLock.request('screen'); } catch (e) {} }

let next = null;   // what's about to start: { plan }, or { draft } to carry on with
function toConsent(what) {
  next = what; const p = what.plan || what.draft.plan || plan;
  $('#consentLine').textContent = '“' + (p.disclosure || plan.disclosure || 'I take AI notes — alright?') + '”';
  show('consent'); checkReady();
  setTimeout(() => cardKinds(p), 300);   // gets the card listening ready now, not on the first thing they say
}
// Only says something when something's wrong: better found out here than two minutes in.
async function checkReady() {
  const line = (id, text) => { $(id).hidden = !text; $(id + ' span').textContent = text; };
  line('#chkNet', navigator.onLine !== false ? '' : isApp ? 'No internet. It can only hear if this phone has the offline speech pack. You can still type.' : 'No internet. It can\'t hear without it, but you can still type.');
  const p = await micPermission();
  line('#chkMic', p === 'denied' ? 'The microphone is blocked. ' + allowIn + ' first.' : p !== 'prompt' ? '' : isApp ? 'Android will ask for the microphone. Tap “While using the app”.' : 'The browser will ask for the microphone. Tap Allow.');
  $('#chkMic').classList.toggle('bad', p === 'denied');
}
async function begin() {
  if (starting || !next) return; starting = true;
  try {
    if (!await claim()) return;
    const { draft, plan: p } = next, left = storage.loadDraft();
    if (draft) {
      if (left && left.m.id !== draft.m.id) putAway(left);   // somebody else's, from another tab
      M = resumeMeeting(draft.m, draft.seen); mplan = draft.plan || plan;
    }   // older backups have no copy of the plan: use the saved one
    else {
      // a meeting that never got finished becomes notes: starting a new one doesn't delete it
      if (left && !putAway(left) && !await ask({ title: 'Start anyway?', text: `This ${DEVICE} is out of space, so the unfinished meeting, ${splitTitle(left.title).name}, can't be saved as notes. Starting a new one deletes it.`, yes: 'Start anyway', danger: true })) return;
      storage.clearDraft(); M = newMeeting(); M.consent = true; mplan = p;
      if (left) toast(splitTitle(left.title).name + ' is in Saved notes');
    }
    goLive();
  } finally { starting = false; if (!live) free(); }
}
$('#btnStart').onclick = () => toConsent({ plan });
$('#btnQuick').onclick = () => toConsent({ plan: cleanPlan({ ...QUICK, disclosure: plan.disclosure }) });
$('#btnConsentYes').onclick = begin;
$('#btnConsentNo').onclick = goHome;
$('#consent').addEventListener('keydown', e => { if (e.key === 'Escape') goHome(); });

function goLive() {
  live = true; next = null; note = null; openType(false); $('#lvWarn').hidden = true; hideCard();
  drawLive(); show('live');
  const tick = () => { put($('#lvTimer'), mmss(elapsedOf(M))); if (Date.now() - lastBackup > 15000) backup(); };
  backup(); tick(); clearInterval(timerId); timerId = setInterval(tick, 1000);
  keepAwake(); listen();
}

/* ---------- a meeting that was cut off ---------- */
const LONG_GAP = 30 * 60e3;   // after this, whoever's in the room needs telling again
async function renderResume() {
  const d = storage.loadDraft(); $('#resumeCard').hidden = !d; if (!d) return;
  const n = d.m.chunks.length, late = Date.now() - d.seen > LONG_GAP;
  $('#resumeTitle').textContent = splitTitle(d.title).name;
  $('#resumeSub').textContent = (d.ended ? 'Ended, notes not saved yet' : 'Started ' + (isToday(d.m.start) ? clock(d.m.start) : dayAndTime(d.m.start))) + ' · ' + n + (n === 1 ? ' line' : ' lines') + ' heard';
  $('#resumeActs').hidden = false; $('#btnResume').hidden = d.ended;
  $('#btnMakeNotes').textContent = d.ended ? 'Open notes' : 'Make notes';
  $('#btnResume').classList.toggle('btn-accent', !late); $('#btnMakeNotes').classList.toggle('btn-accent', late || d.ended);
  if (await runningElsewhere()) { $('#resumeSub').textContent = 'Running in another tab'; $('#resumeActs').hidden = true; }
}
$('#btnResume').onclick = () => {
  const draft = storage.loadDraft(); if (!draft) return renderHome();
  if (Date.now() - draft.seen > LONG_GAP) return toConsent({ draft });
  next = { draft }; return begin();
};
const cutOff = d => { d.m.end = d.m.end || d.seen; return noteFrom(d.m, d.plan || plan); };   // it ended when it was last running
$('#btnMakeNotes').onclick = () => {
  const d = storage.loadDraft(); if (!d) return renderHome();
  const n = cutOff(d); M = d.m; mplan = d.plan || plan; openReview(n, true);
};
$('#btnDropDraft').onclick = async () => {
  const d = storage.loadDraft(); if (!d) return renderHome();
  if (!await ask({ title: 'Delete the unfinished meeting?', text: `${splitTitle(d.title).name}. Everything heard in it goes for good. To keep it, tap Make notes instead.`, yes: 'Delete', no: 'Keep', danger: true })) return;
  storage.clearDraft(); goHome();
};
const putAway = d => storage.fileNote(cutOff(d));   // the unfinished meeting → saved notes, without opening them

$('#btnEnd').onclick = async () => {
  const open = openQuestions(M, mplan).map(i => splitQuestion(mplan.toConfirm[i]).text), ends = 'Listening stops and your notes are made.';
  const text = open.length ? `Not answered yet: ${open.slice(0, 3).join('; ')}${open.length > 3 ? `; and ${open.length - 3} more` : ''}. ${ends}` : ends;
  if (!await ask({ title: 'End the meeting?', text, yes: 'End meeting', no: 'Keep going' }) || !live) return;
  if (M.interim) { addLine(M.interim, 'speech'); M.interim = ''; }   // keep the last half-heard sentence
  live = false; mic.stop(); clearInterval(timerId); hideCard(); free();
  try { if (wakeLock) wakeLock.release(); } catch (e) {}
  M.end = Date.now(); backup(true);                                  // kept until the notes are saved
  openReview(noteFrom(M, mplan), true);
};

// Phone call, app switch, screen off, tab closed: write everything down first.
function flush() { if (live) backup(); if (note) saveNote(); keepForm(); }
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'hidden') return flush();
  if (live) { keepAwake(); mic.nudge(); }
});
window.addEventListener('pagehide', flush);

/* ===================== after the meeting: notes ===================== */
function noteFrom(m, p) {
  const { notes, follow, transcript } = buildNotes(m, m.name ? { ...p, title: m.name } : p, Date.now(), { me: String(storage.loadPrefs().me || '') });
  return { id: m.id, at: m.start, plan: storage.planKey(p), title: m.name || p.title, date: dayAndTime(m.start), notes, follow, transcript, watchouts: arr(p.watchouts) };
}
let fresh = false, dirty = false, saved = true, saveTimer = 0;   // fresh: straight from a meeting that's still in memory
function openReview(n, isFresh = false) {
  note = n; fresh = isFresh; dirty = false; saved = true; savedLine('', 'none');
  $('#rvTitle').textContent = n.title; $('#rvNotes').value = n.notes; $('#rvFollow').value = n.follow; $('#rvTranscript').value = n.transcript;
  $('#btnKeep').hidden = !fresh;
  document.querySelectorAll('#review details').forEach(d => { d.open = false; });
  renderNoteCards(); show('review');
  if (fresh && hasContent(M)) saveNote(true); else sayWhetherSaved();
}
// Saved by itself: once when the meeting ends, then a moment after every change.
function saveNote(now = dirty) {
  clearTimeout(saveTimer); if (!note || !now) return;
  Object.assign(note, { notes: $('#rvNotes').value, follow: $('#rvFollow').value, transcript: $('#rvTranscript').value });
  const me = signedName(note.follow); if (me && me !== storage.loadPrefs().me) storage.setPref('me', me);   // sign the next one the same way
  saved = fresh ? storage.fileNote(note) : storage.putNote(note);   // a meeting's backup goes once its notes are in
  dirty = !saved; if (!saved) return sayWhetherSaved();
  const n = note;                                                   // "Saved" only once it's safely on the disk
  disk.settled().then(ok => { if (note !== n) return; if (!ok) { saved = false; dirty = true; } if (!saved || !dirty) sayWhetherSaved(); });
}
function savedLine(text, look) {
  const el = $('#rvSaved'); el.className = 'saved ' + look;
  el.setAttribute('aria-live', look === 'bad' ? 'assertive' : document.activeElement && document.activeElement.tagName === 'TEXTAREA' ? 'off' : 'polite');   // not read out after every pause in typing
  put(el, text);
}
function sayWhetherSaved() {
  if (!saved) savedLine(`Not saved: this ${DEVICE} is out of space. Copy the notes now, or delete some old ones.`, 'bad');
  else if (fresh && !hasContent(M) && !storage.getNote(note.id)) savedLine('Nothing was heard this time, so there\'s nothing to save.', 'none');
  else savedLine(`Saved on this ${DEVICE}`, 'ok');
}
for (const id of ['#rvNotes', '#rvFollow', '#rvTranscript']) $(id).addEventListener('input', () => {
  dirty = true; savedLine('Saving…', 'none'); $('#btnKeep').hidden = true; if (id === '#rvNotes') renderNoteCards();
  untoast();   // an Undo from before would take this typing with it
  clearTimeout(saveTimer); saveTimer = setTimeout(saveNote, 400);
});
// Notes text → cards. The text stays the record (it's what's saved and copied); cards are just a clearer view of it.
function renderNoteCards() {
  const { meta, cards } = parseNotes($('#rvNotes').value);
  $('#rvMeta').textContent = meta;
  $('#rvCards').innerHTML = cards.map(({ head, name, hint, icon: ic, count, lines, at, picked }) =>
    `<section class="tile">${head ? `<h2 class="tile-head">${icon(ic)}<span>${esc(name[0] + name.slice(1).toLowerCase())}${hint ? `<br><span class="hint">${esc(hint)}</span>` : ''}</span>${count ? `<span class="count">${count}</span>` : ''}</h2>` : ''}
      <ul class="note-items${picked ? ' picks' : ''}">${lines.map((l, i) => noteLineHtml(l, picked ? at[i] : -1)).join('')}</ul></section>`).join('');
}
// Picked up wrongly? × takes the line out; tapping Me or Them gives the job to the other person. The follow-up draft keeps up.
$('#rvCards').addEventListener('click', e => {
  const b = e.target.closest('[data-cut], [data-own]'); if (!b) return;
  const kind = b.dataset.cut !== undefined ? 'cut' : 'own', alike = () => [...document.querySelectorAll(`#rvCards [data-${kind}]`)], nth = alike().indexOf(b);
  const n = note, was = { notes: $('#rvNotes').value, follow: $('#rvFollow').value };
  const use = v => {
    $('#rvNotes').value = v.notes; $('#rvFollow').value = v.follow; $('#btnKeep').hidden = true; renderNoteCards(); saveNote(true);
    const all = alike(); (all[nth] || all[nth - 1] || $('#review')).focus({ preventScroll: true });   // the list was drawn again: stay where you were
  };
  use((kind === 'cut' ? dropPicked : swapOwner)(was.notes, was.follow, +b.dataset[kind]));
  if (kind === 'cut') toast('Taken out', { act: 'Undo', run: () => { if (note === n) use(was); } }); else untoast();
});
async function leaveReview() {
  saveNote(); untoast();
  if (!saved && !await ask({ title: 'These notes aren\'t saved', text: `This ${DEVICE} is out of space. Copy them somewhere first, or delete some old notes.`, yes: 'Leave anyway', no: 'Stay', danger: true })) return;
  const done = fresh && storage.getNote(note.id);
  goHome();
  if (!await disk.settled()) toast(`Not saved: this ${DEVICE} is out of space. Open the notes and copy them before you close the app.`);
  else if (done) toast('Notes saved');
}
$('#btnDone').onclick = leaveReview;
$('#btnRename').onclick = async () => {
  const name = await ask({ title: 'Name these notes', input: note.title, yes: 'Save' }); if (!name || !note) return;
  const text = $('#rvNotes').value, old = note.title.toUpperCase();
  if (text.startsWith(old + '\n')) $('#rvNotes').value = name.toUpperCase() + text.slice(old.length);
  note.title = name; if (fresh) M.name = name; $('#rvTitle').textContent = name; saveNote(true);
};
$('#btnKeep').onclick = () => {   // ended too soon: carry on with the same meeting, into the same notes
  if (!M || starting) return; const draft = { m: M, plan: mplan, seen: M.end };
  if (Date.now() - M.end > LONG_GAP) return toConsent({ draft });
  next = { draft }; return begin();
};
$('#btnDiscard').onclick = async () => {
  if (storage.getNote(note.id)) { if (await deleteNote(note.id)) goHome(); return; }
  if (!saved && !await ask({ title: 'Delete these notes?', text: 'They aren\'t saved anywhere else.', yes: 'Delete', no: 'Keep', danger: true })) return;
  if (fresh) storage.clearDraft(undefined, note.id);
  goHome();
};

/* ---------- out of the app ---------- */
const allText = () => joinNotes($('#rvNotes').value, $('#rvFollow').value, $('#rvTranscript').value, unticked().length > 0);
async function copy(text, msg) {
  try { await navigator.clipboard.writeText(text); toast(msg); return true; } catch (e) { toast('Couldn\'t copy. Open Edit notes text, then select and copy it by hand.'); return false; }
}
// One tap: Android's share sheet (pick Claude, Muse, Messages…). The web version uses the phone's share sheet where
// there is one, otherwise the clipboard. Luke always picks who gets it and sends it himself.
async function share(text, title, copied) {
  text = String(text || '').trim(); if (!text) return toast('Nothing to send yet.');
  try {
    if (isApp) return await window.Capacitor.nativePromise('Link', 'share', { text, title });
    if (navigator.share && DEVICE === 'phone') return await navigator.share({ text });
  } catch (e) { if (e && e.name === 'AbortError') return 'closed'; }   // closed the share sheet: nothing to do
  return await copy(text, copied) ? 'copied' : 'closed';
}
$('#btnCopyNotes').onclick = () => copy(allText(), 'Notes, follow-up and transcript copied');
$('#btnCopyClaude').onclick = () => share(claudePrompt(note.watchouts, allText()), 'Send notes to', 'Copied. Paste it into Claude.');
// A guess by ear never goes to a client by itself: each picked-up line gets a tick from you first, once.
let ticked = new Set(), tickedFor = '';
const inDraft = () => { if (tickedFor !== note.id) { ticked = new Set(); tickedFor = note.id; } return inMessage($('#rvNotes').value, $('#rvFollow').value); };
const unticked = () => inDraft().filter(x => !ticked.has(x.key));
// → the message with only the ticked lines, or null for Back. The draft itself isn't touched until it's gone out.
function checkLines() {
  const all = inDraft(), draft = $('#rvFollow').value; if (!unticked().length) return Promise.resolve(draft);
  $('#sendList').innerHTML = all.map((x, i) => (x.head && x.head !== (all[i - 1] || {}).head ? `<h3>${esc(x.head)}</h3>` : '') +
    `<label><input type="checkbox"${ticked.has(x.key) ? ' checked' : ''}><span>${esc(x.text)}</span></label>`).join('');
  $('#sendBox').showModal(); $('#sendList input').focus();
  return new Promise(done => {
    $('#sendBox').onclose = () => done(null); $('#sendNo').onclick = () => $('#sendBox').close();
    $('#sendYes').onclick = () => {
      const yes = [...document.querySelectorAll('#sendList input')].map(b => b.checked); ticked = new Set(all.filter((x, i) => yes[i]).map(x => x.key));
      done(leaveOut(draft, all.filter((x, i) => !yes[i]))); $('#sendBox').close();
    };
  });
}
$('#btnShareFollow').onclick = async () => {
  const text = await checkLines(); if (text === null) return;
  const el = $('#rvFollow'), was = el.value, n = note, gaps = placeholders(text);   // "[Your name]" still in there
  if (gaps.length && await ask({ title: 'Not quite ready to send', text: `It still has ${gaps.join(' and ')} in it.${gaps.some(g => /your name/i.test(g)) ? ' Your name only needs filling in once.' : ''}`, yes: 'Fix it', no: 'Send as is' })) {
    const at = el.value.indexOf(gaps[0]); el.focus(); el.setSelectionRange(at, at + gaps[0].length); return;
  }
  const how = await share(text, 'Send follow-up with', 'Follow-up copied. Paste it into your message.');
  if (how === 'closed' || text === was || note !== n || el.value !== was) return;
  const put = v => { if (note !== n) return; el.value = v; $('#btnKeep').hidden = true; saveNote(true); };
  put(text); toast(how === 'copied' ? 'Follow-up copied. Paste it into your message.' : 'The draft now matches what you sent', { act: 'Undo', run: () => put(was) });
};

/* ===================== Back ===================== */
// The Android app asks the page first (MainActivity). true = handled here; false = on Home, so Android leaves the app as usual.
window.mcBack = () => {
  if ($('#keysBox').open) { $('#keysBox').close(); return true; }
  if (asking()) { closeAsk(); return true; }
  if ($('#sendBox').open) { $('#sendBox').close(); return true; }
  const cur = screenNow();
  if (!cur || cur === 'home') return false;
  if (cur === 'live') { if (cardUp()) hideCard(); else toast('The meeting\'s still going. End meeting finishes it.'); }   // never leave one by accident
  else if (cur === 'editor') $('#btnCancelPlan').onclick();
  else if (cur === 'review') leaveReview();
  else goHome();
  return true;
};
// The web version: the browser's Back button does the same. One extra history entry sits under every screen but Home.
let guarded = !!(history.state && history.state.mc), leaving = false;
function backGuard(id) {
  if (isApp || leaving) return;
  if (id !== 'home' && !guarded) { history.pushState({ mc: 1 }, ''); guarded = true; }
  else if (id === 'home' && guarded) { leaving = true; history.back(); setTimeout(() => { leaving = false; }, 1000); }
}
if (!isApp) {
  window.addEventListener('popstate', () => {
    guarded = !!(history.state && history.state.mc);
    const ours = leaving; leaving = false;
    if (!ours && !guarded) window.mcBack();
    if (screenNow() !== 'home') backGuard(screenNow());   // still here: a meeting's running, or there's a question to answer
  });
  window.addEventListener('beforeunload', e => { if (live || (note && !saved)) e.preventDefault(); });   // closing the tab mid-meeting: "Leave site?"
}

/* ===================== plan links: an agent sends a link, one tap offers the plan ===================== */
// The plan rides in the link after '#', so it never touches a server. Always shown first; nothing loads without a tap.
function offer(what) {
  offered = what;
  if (note && !saved) toast('A new plan arrived. You\'ll see it when you leave these notes.');   // they'd be gone for good
  else if (!inMeeting()) offerPlan(); else if (live) toast('A new plan arrived. You\'ll see it after this meeting.');
}
async function receiveLink(url) { if (hasPlan(url)) offer(await linkToPlan(url)); }
function receiveText(text) {   // a message shared to the app: a plain-text plan (or JSON) shows the plan first
  const { plan: p, error, cuts } = parsePlanText(text);
  offer(p ? { plan: p, cuts } : { error: /With:|Cover:|\{/.test(text) ? 'That message has a plan in it, but the app can\'t read it: ' + error
    : 'That message doesn\'t have a meeting plan in it. Ask your assistant to send it in the meeting plan layout.' });
}
function offerPlan() {
  const r = offered; offered = null; if (!r) return;
  closeAsk(); flush(); note = null; M = null;           // a half-typed plan and any notes on screen are kept
  $('#rcErr').textContent = r.error || '';
  $('#rcPlan').hidden = $('#btnLoadPlan').hidden = $('#btnKeepPlan').hidden = !r.plan;
  $('#btnSkipPlan').textContent = r.plan ? 'Not now' : 'OK';
  if (r.plan) {
    const p = r.plan, n = p.checklist.length, o = p.objections.length, q = p.toConfirm.length;
    $('#rcSummary').innerHTML = heroHtml(p, 'Sent to you', 'h2') +
      `<p class="hero-count" id="rcCount">${n} to cover · ${o} ${o === 1 ? 'answer' : 'answers'} ready${q ? ` · ${q} to confirm` : ''}</p>`;
    $('#rcLook').hidden = false; $('#rcLook').open = false; $('#rcLook .look').innerHTML = lookHtml(p);
    $('#rcCuts').hidden = !r.cuts; $('#rcCuts').textContent = r.cuts ? 'Check this one: ' + r.cuts + '.' : '';
    const same = storage.planKey(p) === storage.planKey(plan), old = splitTitle(plan.title).name;
    $('#rcNote').textContent = (same ? 'Updates the plan you have for ' + old + '.' : 'Load plan makes it your next meeting.' + (storage.isSample(plan) ? '' : ` ${old} moves to Other plans.`)) +
      (!isApp && DEVICE === 'phone' ? ' Got the Android app? Go back to the message, press and hold the link, tap Share, then Meeting Copilot.' : '');
    $('#btnKeepPlan').hidden = same;
    $('#btnLoadPlan').onclick = () => { if (setPlan(p)) { goHome(); toast('Plan loaded: ' + splitTitle(p.title).name); } };
    $('#btnKeepPlan').onclick = () => { const ok = storage.keepPlan(p); goHome(); toast(ok ? 'Kept in Other plans' : 'Couldn\'t keep it: out of space'); };
  }
  show('receive');
}
$('#btnSkipPlan').onclick = goHome;
window.addEventListener('hashchange', () => takeHash());
function takeHash() {   // the web version: the link opened this page
  if (!hasPlan(location.hash)) return;
  const h = location.hash; history.replaceState(history.state, '', location.pathname + location.search);   // so a reload doesn't offer it again
  receiveLink(h);
}

/* ===================== start-up ===================== */
$('#lookBox').open = roomy.matches;   // room beside the plan: show it. On a phone it's one tap away.
renderHome();
ready.then(takeHash);
if (isApp) ready.then(() => {
  const take = () => window.Capacitor.nativePromise('Link', 'take', {}).then(d => {
    if (d && d.url) receiveLink(d.url); else if (d && d.text) receiveText(d.text);
    else if (d && d.tooLong) offer({ error: 'That message is too long to be a meeting plan. Ask your assistant for a shorter one.' });
  }).catch(() => {});
  window.Capacitor.addListener('Link', 'link', take);   // arrived while open
  take();                                                // opened the app
  startUpdates(inMeeting);
  // Android can close the page while the listening service carries on. Then go straight back to the meeting: it must
  // never be listening with nothing on the screen to say so. If it has stopped since, what it heard goes into the meeting.
  const d = storage.loadDraft(undefined, true), open = d && !d.ended;
  SR.unheard(open ? d.m.id : '').then(({ running, mine, lines }) => {
    if (live) return;
    if (running && !(open && mine)) return stopNative();
    if (running) { next = { draft: { ...d, seen: Date.now() } }; return begin(); }
    if (!open || !lines.length) return;
    for (const l of lines) hearLine(d.m, d.plan || plan, l.text, 'speech', l.at);
    storage.saveDraft(d.m, d.plan || plan, false, undefined, lines[lines.length - 1].at);
    if (!note) renderHome();
  }).catch(() => {});
});

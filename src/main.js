/* ===================== Meeting Copilot: the page =====================
   Screens, speech and timers. The logic (plan checks, trigger matching, checklist, notes) lives in the other
   modules as plain functions with no DOM, so it can be tested without a browser. No build step: the browser
   loads these files as they are. Keep every ?v= the same, and bump them all together (a test checks). */
import { arr, esc, mmss, splitTitle } from './util.js?v=27';
import { SAMPLE, BLANK, parsePlanText, cleanPlan, splitQuestion, planHints } from './plan.js?v=27';
import { newMeeting, elapsed as elapsedOf, curItem as curItemOf, checkObjections as decideCard, checkChecklist as tickChecklist,
  captureAnswers, hearLine, scripted, prefillAnswers, mergeFinal, restartDelay, cardTimeout, tapCard, quickCards, WRAP_UP, tickByHand, pickAnswer, confirmIndexes } from './meeting.js?v=27';
import { buildNotes as notesFor, coverage, fullText as joinNotes, claudePrompt, parseNotes, noteLineHtml, factParts } from './notes.js?v=27';
import * as storage from './storage.js?v=27';
import { buildForm, readForm, formProblem } from './plan-form.js?v=27';
import './native-speech.js?v=27';
import { hasPlan, linkToPlan } from './planlink.js?v=27';   // Android app: native background listening, looks like Chrome's speech to the code below

/* ===================== safety ===================== */
// Never run inside another site's frame: a hostile page could wrap this one and borrow its mic permission.
if (window.top !== window.self) { document.body.textContent = 'Open this app directly: https://lukelangleyai.github.io/meeting-copilot/'; throw new Error('framed'); }

/* ===================== storage (this phone only) ===================== */
const $ = s => document.querySelector(s);
const savedNotes = () => storage.loadNotes();
function store(key, value) {   // false if the phone's browser storage is full or blocked
  if (storage.writeJSON(key, value)) return true;
  alert('Couldn\'t save on this phone (storage full or blocked). Copy your notes somewhere first.'); return false;
}
let plan = storage.loadPlan();
const isApp = !!(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform());   // the Android app
let offered = null;   // a plan from a link ({ plan } or { error }) waiting to be shown: see "plan links" below

function show(id) { document.querySelectorAll('.screen').forEach(s => s.classList.toggle('on', s.id === id)); window.scrollTo(0, 0); }
const screenNow = () => (document.querySelector('.screen.on') || {}).id;
const icon = (id, cls = '') => `<span class="chip ${cls}"><svg class="ico"><use href="#${id}"/></svg></span>`;

/* ===================== home ===================== */
// The big plan summary card: on Home ("Next meeting") and on the "New plan" screen.
function heroHtml(p, label) {
  const { name, kind } = splitTitle(p.title);   // "Demo Café — walkthrough" → name + kind of meeting
  return `
    <p class="hero-when">${esc(label)}</p>
    <h1 class="hero-title">${esc(name)}</h1>
    ${kind ? `<p class="hero-kind">${esc(kind)}</p>` : ''}
    ${p.purpose ? `<p class="hero-purpose">${esc(p.purpose)}</p>` : ''}
    <ul class="hero-meta">
      ${p.when ? `<li><svg class="ico"><use href="#i-cal"/></svg><span>${esc(p.when)}</span></li>` : ''}
      ${p.where ? `<li><svg class="ico"><use href="#i-pin"/></svg><span>${esc(p.where)}</span></li>` : ''}
    </ul>`;
}
function renderHome() {
  const n = arr(plan.checklist).length, o = arr(plan.objections).length, q = arr(plan.toConfirm).length;
  $('#planSummary').innerHTML = heroHtml(plan, 'Next meeting');
  const stat = (ic, num, label) => `<li class="tile">${icon(ic)}<span><span class="stat-n">${num}</span><span class="stat-l">${label}</span></span></li>`;
  $('#planStats').innerHTML = stat('i-check', n, 'to cover') + stat('i-chat', o, o === 1 ? 'answer ready' : 'answers ready') + (q ? stat('i-help', q, 'to confirm') : '');
  const list = savedNotes();
  $('#savedList').innerHTML = list.length ? list.map((n, i) => {
    const { name, kind } = splitTitle(n.title);
    const { ok, all } = coverage(n.notes);
    return `<li><div class="row-main"><p class="row-title">${esc(name)}</p><p class="row-sub">${kind ? `<span class="tag">${esc(kind)}</span>` : ''}<span class="meta">${esc(n.date)}${all ? ` · ${ok}/${all} covered` : ''}</span></p></div>
     <button class="btn btn-quiet" data-open="${i}">Open</button><button class="btn btn-quiet btn-danger" data-del="${i}">Delete</button></li>`; }).join('')
    : '';
  $('#savedCard').style.display = list.length ? '' : 'none';
  const d = loadDraft();
  $('#resumeCard').hidden = !d;
  if (offered && !inMeeting()) setTimeout(offerPlan, 0);   // a plan link that arrived mid-meeting
  if (d) {
    $('#resumeTitle').textContent = d.title;
    const t = new Date(d.m.start).toLocaleTimeString('en-AU', { hour: 'numeric', minute: '2-digit' });
    const n = d.m.chunks.length;
    $('#resumeSub').textContent = (d.ended ? 'Ended, notes not saved' : 'Started ' + t) + ' · ' + n + (n === 1 ? ' line' : ' lines');
    $('#btnResume').textContent = d.ended ? 'Open notes' : 'Resume';
  }
}
$('#savedList').addEventListener('click', e => {
  const list = savedNotes();
  if (e.target.dataset.open) { const n = list[+e.target.dataset.open]; if (!n) return; openReview(n.title, n.notes, n.follow, n.transcript, +e.target.dataset.open, n.watchouts); }
  if (e.target.dataset.del && confirm('Delete these notes from this phone? This can\'t be undone.')) {
    list.splice(+e.target.dataset.del, 1); store(storage.KEYS.notes, list); renderHome();
  }
});

/* ===================== plan editor: a plain form ===================== */
// A new plan starts with one empty topic and the questions people usually ask, answers left for you to fill in.
const STARTER = {
  checklist: [{ label: '', say: '' }],
  objections: [
    { title: 'How much is it?', triggers: ['how much', 'cost', 'price'] },
    { title: 'Can you send it in writing?', triggers: ['in writing', 'email me', 'send it through'] },
    { title: 'Not right now', triggers: ['not now', 'bad time', 'maybe later'] },
    { title: 'Let me think about it', triggers: ['think about it', 'have a think'] }],
  disclosure: BLANK.disclosure, followUp: BLANK.followUp };
let formAtOpen = '';   // to tell whether anything was changed before leaving the editor
const formChanged = () => JSON.stringify(readForm($('#planForm'))) !== formAtOpen;
const leaveEditor = () => !formChanged() || confirm('Leave without saving your changes?');
const openEditor = p => {
  buildForm($('#planForm'), p); formAtOpen = JSON.stringify(readForm($('#planForm')));
  $('#planErr').textContent = ''; $('#planTextErr').textContent = ''; $('#planText').value = '';
  $('.pf-advanced').open = false;
};
$('#btnEditPlan').onclick = () => { openEditor(plan); show('editor'); };
$('#btnCancelPlan').onclick = () => { if (leaveEditor()) show('home'); };
$('#btnSample').onclick = () => { if (leaveEditor()) { openEditor(SAMPLE); window.scrollTo(0, 0); } };
$('#btnBlank').onclick = () => { if (leaveEditor()) { openEditor(STARTER); window.scrollTo(0, 0); } };
$('#planForm').addEventListener('submit', e => e.preventDefault());
$('#btnSavePlan').onclick = () => {
  const raw = readForm($('#planForm'));
  const problem = formProblem(raw);
  const p = problem ? null : cleanPlan(raw);
  if (!p) { $('#planErr').textContent = problem || 'Fill in who the meeting is with, and at least one topic.'; return; }
  if (!store(storage.KEYS.plan, p)) return;
  plan = p; renderHome(); show('home'); toast('Plan saved', '#homeMsg');
};
$('#btnUseText').onclick = () => {   // an assistant's plan pasted as text: fills the form, so it can be checked before saving
  const { plan: p, error } = parsePlanText($('#planText').value);
  if (error) { $('#planTextErr').textContent = 'That text isn\'t a plan the app can read: ' + error; return; }
  openEditor(p); window.scrollTo(0, 0);
};

/* ===================== meeting state ===================== */
let M = null;            // current meeting (in memory only)
let mplan = plan;        // the plan that meeting runs on: a copy, so editing the saved plan mid-meeting changes nothing
let timerId = null, objTimer = null, wakeLock = null;

const elapsed = () => elapsedOf(M);

/* ===== unfinished meeting: kept on the phone so a closed tab or a phone call doesn't lose it (text only, never audio) ===== */
const saveDraft = ended => { storage.saveDraft(M, mplan, ended); };   // quiet: a failed backup mustn't interrupt the meeting
const clearDraft = () => storage.clearDraft();
const loadDraft = () => storage.loadDraft();

/* ===================== live render ===================== */
const curItem = () => curItemOf(M, mplan);
function renderLive() {
  const cur = curItem();
  const n = mplan.checklist.length, d = mplan.checklist.filter(c => M.done[c.id]).length;
  $('#lvPurpose').textContent = mplan.purpose || mplan.title;
  $('#lvNow').textContent = cur ? cur.label : 'All covered — wrap up';
  $('#lvDots').innerHTML = mplan.checklist.map(c => `<i class="${M.done[c.id] ? 'done' : (c === cur ? 'cur' : '')}"></i>`).join('');
  $('#lvStep').textContent = cur ? `${mplan.checklist.indexOf(cur) + 1} of ${n}` : `${d} of ${n} done`;
  $('#lvNext').hidden = !cur;
  $('#lvSay').textContent = cur ? cur.say : WRAP_UP;
  // the current topic's unanswered questions, with their answers to tap: speech may miss the reply, a tap never does
  const open = cur ? confirmIndexes(mplan, cur).filter(i => !String(M.answers[i] || '').trim()) : [];
  $('#lvChoices').innerHTML = open.map(i => { const { text, options } = splitQuestion(mplan.toConfirm[i]);
    return `<div class="choice-q"><p class="choice-label">${esc(text)}</p>${choiceButtons(i, options)}</div>`; }).join('');
  $('#checklist').innerHTML = mplan.checklist.map(c =>
    `<li data-id="${esc(c.id)}" class="${M.done[c.id] ? 'done' + (M.done[c.id] === 'auto' ? ' auto' : '') : ''} ${c === cur ? 'cur' : ''}"><span class="box"></span><span>${esc(c.label)}</span></li>`).join('');
  renderTail();
}
function renderTail() {   // cheap: runs on every partial result, leaves the checklist alone so taps aren't lost
  const last = M.chunks.slice(-3).map(c => esc(c.text)).join(' · ');
  $('#lvTail').innerHTML = last + (M.interim ? ` <span class="interim">${esc(M.interim)}</span>` : '');
}
$('#checklist').addEventListener('click', e => {      // tap to tick / untick by hand
  const li = e.target.closest('li'); if (!li) return;
  const id = li.dataset.id;
  if (M.done[id]) { delete M.done[id]; delete M.awaiting[id]; M.manual[id] = true; delete M.heard[id]; }   // your tap wins
  else for (const { item, reply } of tickByHand(M, mplan, id)) prefill(item, reply);
  renderLive(); saveDraft();
});
// Done, next: tick the item on screen by hand (speech missed it) and move on. Same as tapping it in the list.
$('#lvNext').addEventListener('click', () => {
  const cur = curItem(); if (!cur) return;
  for (const { item, reply } of tickByHand(M, mplan, cur.id)) prefill(item, reply);
  renderLive(); saveDraft();
});
const choiceButtons = (i, options) => `<div class="choices">${options.map(o =>
  `<button type="button" data-pick="${i}" data-v="${esc(o)}">${esc(o)}</button>`).join('')}<button type="button" class="other" data-other="${i}">Other…</button></div>`;
// Tap an answer: fill its box; when that answers everything for the topic, it ticks and the meeting moves on.
document.addEventListener('click', e => {
  const b = e.target.closest('[data-pick],[data-other]'); if (!b || !M) return;
  const i = +(b.dataset.pick ?? b.dataset.other), el = document.querySelector(`#lvConfirm input[data-i="${i}"]`);
  if (b.dataset.other !== undefined) { if (el) { el.closest('li').classList.remove('upcoming'); el.scrollIntoView({ block: 'center' }); el.focus(); } return; }
  pickAnswer(M, mplan, i, b.dataset.v);
  if (el) { el.value = M.answers[i]; const li = el.closest('li'); li.classList.add('answered'); li.classList.remove('heard'); }
  confirmState(); renderLive(); saveDraft();
});
function renderConfirm() {   // drawn once per meeting so typing isn't interrupted
  const q = arr(mplan.toConfirm);
  $('#confirmCard').hidden = !q.length;
  $('#lvConfirm').innerHTML = q.map((x, i) => { const a = M.answers[i] || '', { text, options } = splitQuestion(x);
    return `<li class="${a ? 'answered' : ''}${M.prefill[i] ? ' heard' : ''}"><label><span class="ans-q">${esc(text)}</span><input type="text" data-i="${i}" maxlength="200" placeholder="Type the answer" value="${esc(a)}" autocomplete="off" enterkeyhint="done"></label>${options.length ? choiceButtons(i, options).replace('<button type="button" class="other"', '<button hidden type="button" class="other"') : ''}</li>`; }).join('');
  confirmState();
}
// One question at a time: the first unanswered one is open, answered ones fold to a line, the rest wait dimmed.
// Moves on when you finish typing (Enter / tap away) or when the reply is heard. Tap a dimmed one to answer it out of order.
function confirmState() {
  const lis = [...document.querySelectorAll('#lvConfirm li')]; if (!lis.length) return;
  const val = i => (lis[i].querySelector('input').value || '').trim();
  const focused = lis.findIndex(li => li.contains(document.activeElement));
  const cur = focused >= 0 ? focused : lis.findIndex((li, i) => !val(i));
  lis.forEach((li, i) => { li.classList.toggle('cur', i === cur); li.classList.toggle('upcoming', i !== cur && !val(i)); });
  $('#confirmCount').textContent = `${lis.filter((li, i) => val(i)).length} of ${lis.length}`;
}
$('#lvConfirm').addEventListener('focusin', confirmState);
$('#lvConfirm').addEventListener('focusout', () => setTimeout(confirmState, 0));
$('#lvConfirm').addEventListener('click', e => {
  const li = e.target.closest('li.upcoming'); if (!li) return;
  li.classList.remove('upcoming'); li.querySelector('input').focus();
});
$('#lvConfirm').addEventListener('input', e => {
  const i = e.target.dataset.i; if (i === undefined || !M) return;
  M.answers[i] = e.target.value.slice(0, 200); delete M.prefill[i];   // typed by hand: it's yours now
  e.target.closest('li').classList.toggle('answered', !!M.answers[i].trim()); e.target.closest('li').classList.remove('heard');
  saveDraft();
});
$('#lvConfirm').addEventListener('keydown', e => { if (e.key === 'Enter') e.target.blur(); });
function renderFacts() {
  const wide = (ic, cls, title, a) => arr(a).length ? `<section class="tile"><h2 class="tile-head">${icon(ic, cls)}${title}</h2><ul class="tile-list">${arr(a).map(x => `<li>${esc(x)}</li>`).join('')}</ul></section>` : '';
  const fact = f => {
    const { label, value, icon: ic } = factParts(f);
    return `<li class="tile fact">${icon(ic)}${label ? `<span class="fact-label">${esc(label)}</span>` : ''}<span class="fact-value">${esc(value)}</span></li>`;
  };
  const quick = quickCards(mplan);
  $('#quickCard').hidden = !quick.length;
  $('#lvQuick').innerHTML = quick.map((o, i) => `<button type="button" data-q="${i}">${esc(o.title)}</button>`).join('');
  $('#lvFacts').innerHTML = wide('i-alert', 'warn', 'Watch-outs', mplan.watchouts) + wide('i-diff', '', 'Mismatches', mplan.mismatches) +
    (arr(mplan.facts).length ? `<ul class="fact-grid">${arr(mplan.facts).map(fact).join('')}</ul>` : '');
}

/* ===================== prompting ===================== */
function showObjection(o) {
  $('#objTitle').textContent = o.title; $('#objAnswer').textContent = o.answer;
  $('#objPoints').innerHTML = arr(o.points).map(p => `<li>${esc(p)}</li>`).join('');
  $('#objIco').setAttribute('href', o.watch ? '#i-alert' : '#i-chat');
  const c = $('#objCard'); c.style.transform = ''; c.style.opacity = '';
  c.className = 'answer on' + (o.watch ? ' watch' : '');
  clearTimeout(objTimer); objTimer = setTimeout(hideObjection, cardTimeout(o));
}
function hideObjection() { clearTimeout(objTimer); const c = $('#objCard'); c.className = 'answer'; c.style.transform = ''; c.style.opacity = ''; }
// Tap to hide, or flick it down / sideways. A small wobble counts as a tap.
$('#objClose').addEventListener('click', e => { e.stopPropagation(); hideObjection(); });
(() => {
  const c = $('#objCard'); let x0 = 0, y0 = 0, dx = 0, dy = 0, down = false;
  c.addEventListener('pointerdown', e => { if (e.target.closest('.qa-x')) return; try { c.setPointerCapture(e.pointerId); } catch (_) {} down = true; x0 = e.clientX; y0 = e.clientY; dx = dy = 0; c.classList.add('drag'); c.classList.remove('snap'); });
  c.addEventListener('pointermove', e => {
    if (!down) return; dx = e.clientX - x0; dy = Math.max(0, e.clientY - y0);
    if (Math.abs(dx) > Math.abs(dy)) dy = 0; else dx = 0;
    c.style.transform = `translate(${dx}px, ${dy}px)`; c.style.opacity = String(1 - Math.min(.7, (Math.abs(dx) + dy) / 300));
  });
  const up = () => {
    if (!down) return; down = false; c.classList.remove('drag');
    if (Math.abs(dx) < 8 && dy < 8) return hideObjection();                       // tap
    if (dy > 60 || Math.abs(dx) > 90) return hideObjection();                    // flicked away
    c.classList.add('snap'); c.style.transform = ''; c.style.opacity = '';        // not far enough: spring back
  };
  c.addEventListener('pointerup', up); c.addEventListener('pointercancel', up);
})();

$('#lvQuick').addEventListener('click', e => {
  const b = e.target.closest('button[data-q]'); if (!b) return;
  const o = quickCards(mplan)[+b.dataset.q]; if (o) { showObjection(tapCard(M, o)); saveDraft(); }
});

// The decisions live in meeting.js; these apply them to the page.
function checkObjections(text, final) { const o = decideCard(M, mplan, text, final); if (o) showObjection(o); }
function checkChecklist(text) {   // a resent phrase (more words): tick, and catch any reply now in view
  const ticked = tickChecklist(M, mplan, text);
  for (const { item, reply } of captureAnswers(M, mplan)) prefill(item, reply);
  return ticked.length > 0;
}
// A reply caught for a checklist item: drop it into the matching "still to confirm" box, marked "heard".
// A reply heard for a "still to confirm" question with no topic: same as prefill, one box.
function fillBox(i, reply) {
  const el = document.querySelector(`#lvConfirm input[data-i="${i}"]`);
  if (M.answers[i] || (el && (el.value || document.activeElement === el))) return;
  M.answers[i] = reply.text.slice(0, 200); M.prefill[i] = true;
  if (el) { el.value = M.answers[i]; el.closest('li').classList.add('answered', 'heard'); confirmState(); }
}
function prefill(item, reply) {
  const box = i => document.querySelector(`#lvConfirm input[data-i="${i}"]`);
  const busy = i => { const el = box(i); return !!(el && (el.value || document.activeElement === el)); };   // Luke is typing in it
  for (const i of prefillAnswers(M, mplan, item, reply, busy)) {
    const el = box(i);
    if (el) { el.value = M.answers[i]; el.closest('li').classList.add('answered', 'heard'); confirmState(); }
  }
}
function addChunk(text, src) {
  const r = hearLine(M, mplan, text, src || 'speech'); if (!r) return;
  for (const { item, reply } of r.replies) prefill(item, reply);
  for (const { i, reply } of r.filled || []) fillBox(i, reply);
  if (r.card) showObjection(r.card);
  renderLive(); saveDraft();
}

/* ===================== speech (Web Speech API) ===================== */
let rec = null, listening = false, lastFinal = '', handled = new Set(), fails = 0, watchdog = null;
function setMic(state, msg) { const m = $('#lvMic'); m.className = 'mic ' + state; m.querySelector('span').textContent = msg; }

async function startSpeech() {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR) { setMic('err', 'No speech recognition here — use ⌨'); $('#typeRow').classList.add('on'); return; }
  const r = rec = new SR();
  rec.lang = 'en-AU'; rec.continuous = true; rec.interimResults = true;
  if ('hints' in rec) rec.hints = planHints(mplan);   // Android app: names and numbers from the plan, to hear them better
  try {   // newer Chrome can transcribe on the phone itself if the language pack is installed
    if (SR.available && await SR.available({ langs: ['en-AU'], processLocally: true }) === 'available') rec.processLocally = true;
  } catch (e) {}
  if (rec !== r) return;   // meeting ended (or restarted) while we were checking — don't touch it
  rec.onstart = () => { lastFinal = ''; handled = new Set(); fails = 0; clearTimeout(watchdog); setMic('on', 'Listening'); };
  rec.onresult = e => {
    let interim = '';
    // Android Chrome can resend old results: walk them all, handle each final index once per session
    for (let i = 0; i < e.results.length; i++) {
      const r = e.results[i], txt = r[0].transcript.trim();
      if (r.isFinal) {
        if (handled.has(i)) continue;
        handled.add(i);
        const last = M.chunks[M.chunks.length - 1], how = mergeFinal(last, lastFinal, txt);
        if (how === 'skip') continue;   // exact repeat
        if (how === 'replace') { last.text = txt; checkChecklist(txt); if (!scripted(mplan, txt)) checkObjections(txt, true); }   // phrase resent with more words
        else addChunk(txt, 'speech');
        lastFinal = txt;
      } else interim += txt + ' ';
    }
    M.interim = interim.trim();
    if (M.interim && !scripted(mplan, M.interim)) checkObjections(M.interim, false);   // objection cards fire on partial speech: faster
    renderTail();
  };
  rec.onerror = e => {
    if (e.error === 'stopped') { listening = false; setMic('err paused', 'Paused — tap here to listen again'); return; }   // Android app: Stop in the notification
    if (e.error === 'not-allowed' || e.error === 'service-not-allowed') { listening = false; setMic('err', isApp ? 'Mic blocked — allow it in Settings › Apps › Meeting Copilot' : 'Mic blocked — allow it in Chrome site settings'); $('#typeRow').classList.add('on'); }
    else if (rec.processLocally && /language|device|unavailable/.test(e.error)) rec.processLocally = false;
    else if (e.error === 'network') setMic('err', 'No internet — transcription paused, retrying');
    else if (e.error !== 'no-speech' && e.error !== 'aborted') setMic('err', 'Mic: ' + e.error);
  };
  // Chrome stops after silence: restart, backing off if it keeps failing, and check it actually came back
  rec.onend = () => {
    if (!listening) return;
    setTimeout(restart, restartDelay(fails));
  };
  listening = true;
  restart();
}
// Android app: the native service recovers by itself; show it's back after a network or audio hiccup
window.addEventListener('mc-speech-state', e => { if (listening && e.detail && e.detail.state === 'listening') setMic('on', 'Listening'); });
$('#lvMic').addEventListener('click', () => { if (M && !listening && $('#lvMic').classList.contains('paused')) startSpeech(); });
function restart() {
  if (!listening || !rec) return;
  try { rec.start(); } catch (e) { fails++; setMic('err', 'Mic paused — retrying'); }
  clearTimeout(watchdog);
  watchdog = setTimeout(() => { if (listening) { fails++; setMic('err', 'Mic paused — retrying'); try { rec.abort(); } catch (e) {} } }, 6000);
}
function stopSpeech() { listening = false; clearTimeout(watchdog); try { rec && rec.stop(); } catch (e) {} rec = null; }

async function keepAwake() { try { wakeLock = await navigator.wakeLock.request('screen'); } catch (e) {} }
document.addEventListener('visibilitychange', () => {
  if (M && listening && document.visibilityState === 'visible') keepAwake();
  if (M && listening && document.visibilityState === 'hidden') saveDraft();   // phone call, app switch, screen off
});
window.addEventListener('pagehide', () => { if (M && listening) saveDraft(); });

/* ===================== start / end ===================== */
$('#btnStart').onclick = () => {
  if (loadDraft() && !confirm('Start a new meeting? The unfinished one will be deleted.')) return;
  $('#consentLine').textContent = '“' + (plan.disclosure || 'I take AI notes — alright?') + '”'; show('consent'); };
$('#btnConsentNo').onclick = () => show('home');
$('#btnConsentYes').onclick = () => {
  clearDraft(); M = newMeeting(); M.consent = true; mplan = plan;
  goLive();
};
function goLive() {
  renderFacts(); renderConfirm(); renderLive(); show('live'); $('#lvTimer').textContent = mmss(elapsed());
  clearInterval(timerId);
  timerId = setInterval(() => { const s = elapsed(); $('#lvTimer').textContent = mmss(s); if (s % 15 === 0) saveDraft(); }, 1000);
  keepAwake(); startSpeech();
}
$('#btnResume').onclick = () => {
  const d = loadDraft(); if (!d) return renderHome();
  M = d.m; mplan = d.plan || plan;   // older backups have no copy of the plan: use the saved one
  if (d.ended) { const { notes, follow, transcript } = buildNotes(); openReview(d.title, notes, follow, transcript, null); }
  else goLive();
};
$('#btnDropDraft').onclick = () => {
  if (!confirm('Delete the unfinished meeting? Its transcript is gone for good.')) return;
  clearDraft(); renderHome();
};
$('#btnType').onclick = () => { const on = $('#typeRow').classList.toggle('on'); $('#btnType').setAttribute('aria-pressed', on); if (on) $('#typeIn').focus(); };
const typed = () => { const v = $('#typeIn').value.slice(0, 1000); $('#typeIn').value = ''; addChunk(v, 'typed'); };
$('#typeGo').onclick = typed;
$('#typeIn').addEventListener('keydown', e => { if (e.key === 'Enter') typed(); });

$('#btnEnd').onclick = () => {
  if (!confirm('End the meeting and make notes?')) return;
  if (M.interim) { addChunk(M.interim, 'speech'); M.interim = ''; }   // keep the last half-heard sentence
  stopSpeech(); clearInterval(timerId); try { wakeLock && wakeLock.release(); } catch (e) {}
  M.end = Date.now(); saveDraft(true);   // kept until the notes are saved or deleted
  const { notes, follow, transcript } = buildNotes();
  openReview(mplan.title, notes, follow, transcript, null);
};

/* ===================== after-meeting notes (all on the phone, $0) ===================== */
const buildNotes = () => notesFor(M, mplan);

/* Notes text → cards. The text stays the record (it's what's saved and copied); cards are just a clearer view of it. */
function renderNoteCards() {
  const { meta, cards } = parseNotes($('#rvNotes').value);
  $('#rvMeta').textContent = meta;
  $('#rvCards').innerHTML = cards.map(({ head, name, hint, icon: ic, count, lines }) =>
    `<section class="tile">${head ? `<h2 class="tile-head">${icon(ic)}<span>${esc(name[0] + name.slice(1).toLowerCase())}${hint ? `<br><span class="hint">${esc(hint)}</span>` : ''}</span>${count ? `<span class="count">${count}</span>` : ''}</h2>` : ''}
      <ul class="note-items">${lines.map(noteLineHtml).join('')}</ul></section>`).join('');
}
$('#rvNotes').addEventListener('input', renderNoteCards);

let reviewIndex = null, reviewWatch = [];
function openReview(title, notes, follow, transcript, idx, watch) {
  reviewIndex = idx; reviewWatch = watch || arr(mplan.watchouts);
  $('#rvTitle').textContent = title; $('#rvNotes').value = notes; $('#rvFollow').value = follow; $('#rvTranscript').value = transcript;
  renderNoteCards(); $('#rvMsg').textContent = ''; show('review');
}
const fullText = () => joinNotes($('#rvNotes').value, $('#rvFollow').value, $('#rvTranscript').value);
let toastTimer = null;
function toast(msg, where = '#rvMsg') { const el = $(where); el.textContent = msg; clearTimeout(toastTimer); toastTimer = setTimeout(() => el.textContent = '', 2600); }
async function copy(t, msg) { try { await navigator.clipboard.writeText(t); toast(msg); } catch (e) { toast('Couldn\'t copy. Select the text and copy it by hand.'); } }

// Out of the app in one tap: Android's share sheet (pick Claude, Muse, Messages…). The web version uses the phone's
// share sheet where there is one, otherwise the clipboard. Luke always picks who gets it and sends it himself.
async function share(text, title, copied) {
  text = String(text || '').trim(); if (!text) return toast('Nothing to send yet.');
  try {
    if (isApp) return await window.Capacitor.nativePromise('Link', 'share', { text, title });
    if (navigator.share) return await navigator.share({ text });
  } catch (e) { if (e && e.name === 'AbortError') return; }   // closed the share sheet: nothing to do
  copy(text, copied);
}
$('#btnCopyClaude').onclick = () => share(claudePrompt(reviewWatch, fullText()), 'Send notes to', 'Copied. Paste it into Claude.');
$('#btnShareFollow').onclick = () => share($('#rvFollow').value, 'Send follow-up with', 'Follow-up copied. Paste it into your message.');
$('#btnSaveNotes').onclick = () => {
  const list = savedNotes();
  const item = { title: $('#rvTitle').textContent, date: new Date().toLocaleString('en-AU', { weekday: 'short', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' }), notes: $('#rvNotes').value, follow: $('#rvFollow').value, transcript: $('#rvTranscript').value, watchouts: reviewWatch };
  const fromDraft = reviewIndex === null;
  if (reviewIndex !== null) list[reviewIndex] = item; else { list.unshift(item); reviewIndex = 0; }
  if (!store(storage.KEYS.notes, list)) return; if (fromDraft) clearDraft();
  M = null; renderHome(); show('home'); toast('Notes saved on this phone', '#homeMsg');
};
$('#btnDiscard').onclick = () => {
  if (!confirm('Delete these notes? If you haven\'t saved them, they\'re gone for good.')) return;
  if (reviewIndex !== null) { const l = savedNotes(); l.splice(reviewIndex, 1); store(storage.KEYS.notes, l); } else clearDraft();
  M = null; renderHome(); show('home');
};

/* ===================== Android back button ===================== */
// The app asks the page first (MainActivity). true = handled here; false = on Home, so Android leaves the app as usual.
window.mcBack = () => {
  const cur = screenNow();
  if (!cur || cur === 'home') return false;
  if (cur === 'live') return true;                         // never leave a meeting by accident: End does that
  if (cur === 'editor' && !leaveEditor()) return true;
  if (cur === 'review' && reviewIndex === null && loadDraft()) toast('Notes kept: tap Open notes to finish them', '#homeMsg');
  show('home'); renderHome();
  return true;
};

renderHome();

/* ===================== plan links: an agent sends a link, one tap offers the plan ===================== */
// The plan rides in the link after '#', so it never touches a server. Always shown first; nothing loads without a tap.
function inMeeting() { return $('#live').classList.contains('on') || $('#consent').classList.contains('on'); }
async function receiveLink(url) {
  if (!hasPlan(url)) return;
  offered = await linkToPlan(url);
  if (!inMeeting()) offerPlan();   // mid-meeting: held until the meeting ends (renderHome offers it)
}
function receiveText(text) {   // a message shared to the app: a plain-text plan (or JSON) shows the plan first
  const { plan: p, error } = parsePlanText(text);
  offered = p ? { plan: p } : { error: /With:|Cover:|\{/.test(text) ? 'That message has a plan in it, but the app can\'t read it: ' + error
    : 'That message doesn\'t have a meeting plan in it. Ask your assistant to send it in the meeting plan layout.' };
  if (!inMeeting()) offerPlan();
}
function offerPlan() {
  const r = offered; offered = null; if (!r) return;
  $('#rcErr').textContent = r.error || '';
  $('#rcPlan').hidden = !r.plan; $('#btnLoadPlan').hidden = !r.plan;
  $('#btnSkipPlan').textContent = r.plan ? 'Not now' : 'OK';
  if (r.plan) {
    const p = r.plan, n = p.checklist.length, o = p.objections.length, q = p.toConfirm.length;
    $('#rcSummary').innerHTML = heroHtml(p, 'Sent to you') +
      `<p class="hero-count" id="rcCount">${n} to cover · ${o} ${o === 1 ? 'answer' : 'answers'} ready${q ? ` · ${q} to confirm` : ''}</p>`;
    $('#rcNote').textContent = 'Replaces the current plan, ' + splitTitle(plan.title).name + '.' +
      (loadDraft() ? ' Your unfinished meeting keeps its own copy, so it won\'t change.' : '') +
      (!isApp && /Android/i.test(navigator.userAgent) ? ' Got the Android app? Go back to the message, press and hold the link, tap Share, then Meeting Copilot.' : '');
    $('#btnLoadPlan').onclick = () => {
      if (!store(storage.KEYS.plan, p)) return;
      plan = p; renderHome(); show('home'); toast('Plan loaded: ' + splitTitle(p.title).name, '#homeMsg');
    };
  }
  show('receive');
}
$('#btnSkipPlan').onclick = () => show('home');
window.addEventListener('hashchange', () => takeHash());
function takeHash() {   // the web version: the link opened this page
  if (!hasPlan(location.hash)) return;
  const h = location.hash; history.replaceState(null, '', location.pathname + location.search);   // so a reload doesn't offer it again
  receiveLink(h);
}
if (window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform()) {   // the Android app: the link opened the app
  const take = () => window.Capacitor.nativePromise('Link', 'take', {})
    .then(d => { if (d && d.url) receiveLink(d.url); else if (d && d.text) receiveText(d.text); }).catch(() => {});
  window.Capacitor.addListener('Link', 'link', take);   // arrived while open
  take();                                                // opened the app
}
takeHash();

/* ===================== app updates (Android app only) ===================== */
// The app asks GitHub "is there a newer version?" every time it opens, and when you come back to it (at most every
// 15 minutes: GitHub allows 60 checks an hour). It used to wait 6 hours, so a release made soon after an install
// didn't show until much later. Nothing about you or your
// meetings is sent. Update downloads it and Android's installer asks before installing. Never shown mid-meeting.
let update = null;
async function checkUpdate(force) {
  if (!isApp) return;
  const last = +(storage.readJSON('smc.updcheck.v1') || 0);
  if (!force && Date.now() - last < 15 * 60e3) return;
  try {
    const r = await window.Capacitor.nativePromise('Update', 'check', {});
    storage.writeJSON('smc.updcheck.v1', Date.now());
    update = r && r.available ? r : null;
  } catch (e) { return; }   // offline: try next time
  showUpdate();
}
function showUpdate() {
  $('#updateCard').hidden = !update;
  if (!update) return;
  $('#updTitle').textContent = 'Version ' + update.latest;
  $('#updSub').textContent = 'You have ' + update.current + '. Takes about a minute; your notes and plan stay.';
}
let awaitingPermission = false;   // sent to Android's "Install unknown apps" screen: carry on when they come back
async function installUpdate(ask) {
  if (!update) return;
  const btn = $('#btnUpdate'); if (btn.disabled) return;
  btn.disabled = true; btn.textContent = 'Downloading…';
  try {
    const r = await window.Capacitor.nativePromise('Update', 'install', { url: update.url, ask });
    awaitingPermission = !!(r && r.needsPermission);
    if (awaitingPermission) $('#updSub').textContent = 'Turn on "Allow from this source" for Meeting Copilot, then come back here.';
    else $('#updSub').textContent = 'Tap Update on Android\'s screen to finish.';
  } catch (e) { awaitingPermission = false; $('#updSub').textContent = (e && e.message) || 'Download failed — try again.'; }
  btn.disabled = false; btn.textContent = 'Update';
}
$('#btnUpdate').onclick = () => installUpdate(true);
if (isApp) {
  window.Capacitor.addListener('Update', 'progress', d => { if (d && d.percent >= 0) $('#btnUpdate').textContent = d.percent + '%'; });
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState !== 'visible' || inMeeting()) return;
    if (awaitingPermission) { awaitingPermission = false; installUpdate(false); }   // back from settings: no second tap
    else checkUpdate();
  });
  checkUpdate(true);   // opened the app: always ask
}

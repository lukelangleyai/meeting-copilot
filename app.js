/* ===================== Sample plan: The Lash Spot =====================
   Prospect facts come only from Luke's brief (12 Dec 2026).
   Objection answers are starter wording — Luke, rewrite them in your own words. */
const SAMPLE = {
  "title": "The Lash Spot — walkthrough",
  "when": "Fri 18 Dec 2026, 2:30pm",
  "where": "31a Crombie Ave, Bundall QLD 4217",
  "who": "Owner (known personally)",
  "purpose": "Free pilot, not a pitch — walk through the fixes",
  "facts": [
    "Google: 4.8★, 27 reviews",
    "Hours (Google): Tue–Fri 9am–7pm, Sat 7:30–11:30am",
    "Phone: 0424 252 743",
    "Instagram: @thelashspot__ (two underscores), 3,386 followers"
  ],
  "mismatches": [
    "Address: 31a on Google vs 31 on the website",
    "Saturday: open 7:30–11:30 on Google, closed on the website",
    "Website links @Thelashspot_ (one underscore) — wrong handle"
  ],
  "watchouts": [
    "Don't suggest putting prices on the website — hidden prices are her funnel. Her call."
  ],
  "toConfirm": [
    "The right address (31 or 31a)",
    "Saturday hours",
    "Screenshot of Google numbers (before/after baseline)"
  ],
  "checklist": [
    { "id": "address", "label": "Confirm address (31 or 31a?)",
      "keywords": ["31a", "31 a", "thirty one", "crombie", "address"],
      "say": "Is it 31 or 31a Crombie? Google and your website differ." },
    { "id": "saturday", "label": "Confirm Saturday hours",
      "keywords": ["saturday", "7:30", "730", "seven thirty", "half seven", "11:30", "eleven thirty"],
      "say": "Open Saturdays 7:30–11:30? Google says yes, the site says closed." },
    { "id": "fixes", "label": "Show the two fixes (address + IG handle)",
      "keywords": ["instagram", "handle", "underscore", "two fixes"],
      "say": "Two fixes: one address everywhere, and the IG link — two underscores, not one." },
    { "id": "numbers", "label": "Agree how we capture before/after numbers",
      "keywords": ["screenshot", "google numbers", "baseline", "before and after", "insights", "profile views"],
      "say": "Can we screenshot your Google numbers today, as our 'before'?" },
    { "id": "next", "label": "Agree next step",
      "keywords": ["next step", "next week", "follow up"],
      "say": "Next step: I make the fixes, we recheck the numbers in a few weeks. When suits?" }
  ],
  "objections": [
    { "title": "How much?",
      "triggers": ["how much is it", "how much for it", "how much do i pay", "how much do you charge", "how much will it", "what does it cost",
                   "cost me", "pay you", "what is the price", "what is the catch", "is there a fee", "what do i owe", "any cost"],
      "answer": "Nothing — it's a free pilot. I just want a before-and-after I can show other businesses." },
    { "title": "What do I get?",
      "triggers": ["what do i get", "what is included", "what is in it", "what does it involve", "what would you do", "what are you going to do",
                   "how does it work", "what is the process", "walk me through it"],
      "answer": "The free pilot covers:",
      "points": ["One address everywhere: Google, website, socials", "Saturday hours matching on Google and the site", "Instagram link fixed to @thelashspot__", "Before/after Google numbers so you see the change"] },
    { "title": "What are the tiers?",
      "triggers": ["what are the tiers", "what tiers", "what packages", "what are my options", "after the pilot", "after the free", "once the pilot",
                   "monthly cost", "what is the monthly cost", "ongoing cost", "per month", "how much per month", "how much after", "what packages do you have", "difference between them", "which one should i get", "what does it cost after"],
      "answer": "Pilot's free. After the proof, if you want ongoing help — no lock-in:",
      "points": ["Starter $299/mo — Google profile kept up to date, review flow, up to 10 review replies drafted a month, 30-min monthly check-in",
                 "Pro $599/mo — Starter plus AI phone answering, missed-call text-back, booking follow-ups. Coming soon",
                 "Growth $1,199/mo — Pro plus 4 short video clips a month, weekly check-in. Coming soon",
                 "Only Starter is available now. Cancel with 7 days' notice"] },
    { "title": "Send it in writing",
      "triggers": ["in writing", "email me", "email it", "send it through", "send me something", "send me the details", "text me"],
      "answer": "Happy to — I'll send a short summary tonight. Can we lock in the address and Saturday hours now so it's right?" },
    { "title": "Not now",
      "triggers": ["not now", "not right now", "bad time", "another time", "busy at the moment", "maybe later", "not a good time", "flat out", "come back later"],
      "answer": "No worries. Two minutes to show you the two fixes, and the rest whenever suits?" },
    { "title": "Let me think about it",
      "triggers": ["think about it", "have a think", "run it past", "check with him", "check with her", "talk to him about", "talk to her about",
                   "sleep on it", "not sure about it", "need some time"],
      "answer": "Course. What would you want to see before you're comfortable?" },
    { "title": "Are you recording?",
      "triggers": ["are you recording", "is it recording", "record this", "is it listening", "phone listening", "phone recording", "what is that app", "is that ai", "taking notes"],
      "answer": "No audio's saved — Google's speech service turns it into text and I keep the notes. Happy to switch it off." },
    { "title": "Watch-out: prices", "watch": true,
      "triggers": ["prices on the website", "put prices", "show prices", "prices online", "price list", "list my prices", "add prices", "pricing page"],
      "answer": "Leave it — hidden prices are her funnel strategy. Her call. Move on." }
  ],
  "disclosure": "I take AI notes — alright?",
  "followUp": "Hi [her name], thanks for having me in today.\n\nQuick recap of what we agreed:\n{decisions}\n\nWhat I'm doing next:\n{actions}\n\nI'll be in touch once the fixes are live so we can compare the numbers.\n\nCheers,\nLuke"
};

const BLANK = {
  "title": "[Business] — [meeting type]",
  "when": "[Day, date, time]", "where": "[Address]", "who": "[Who you're meeting]",
  "purpose": "[What this meeting is for, one line]",
  "facts": ["[Google rating and review count]", "[Other facts you've checked]"],
  "mismatches": ["[Something that doesn't match across Google / website / socials]"],
  "watchouts": ["[Anything NOT to say or suggest]"],
  "toConfirm": ["[What you need to confirm in the room]"],
  "checklist": [
    { "id": "step1", "label": "[Topic 1]", "keywords": ["[word they'd say]"], "say": "[What to say or ask]" },
    { "id": "step2", "label": "[Topic 2]", "keywords": ["[word]"], "say": "[What to say or ask]" },
    { "id": "next", "label": "Agree next step", "keywords": ["next step", "follow up"], "say": "[Close: what happens next and when]" }
  ],
  "objections": [
    { "title": "How much?", "triggers": ["how much", "cost", "price"], "answer": "[Your answer]" },
    { "title": "What are the tiers?", "triggers": ["tiers", "packages", "what are my options", "what is in them", "what do they include", "which one should i get", "difference between them"],
      "answer": "[One line]", "points": ["[Tier 1 — price — what's in it]", "[Tier 2 — price — what's in it]"] },
    { "title": "Send it in writing", "triggers": ["in writing", "email me"], "answer": "[Your answer]" },
    { "title": "Not now", "triggers": ["not now", "bad time"], "answer": "[Your answer]" },
    { "title": "Let me think about it", "triggers": ["think about it", "have a think"], "answer": "[Your answer]" }
  ],
  "disclosure": "I take AI notes — alright?",
  "followUp": "Hi [name], thanks for your time today.\n\nWhat we agreed:\n{decisions}\n\nNext steps:\n{actions}\n\nCheers,\nLuke"
};

/* ===================== safety ===================== */
// Never run inside another site's frame: a hostile page could wrap this one and borrow its mic permission.
if (window.top !== window.self) { document.body.textContent = 'Open this app directly: https://lukelangleyai.github.io/meeting-copilot/'; throw new Error('framed'); }

/* ===================== storage (this phone only) ===================== */
const LS_PLAN = 'smc.plan.v1', LS_NOTES = 'smc.notes.v1', LS_LIVE = 'smc.live.v1';
const $ = s => document.querySelector(s);
function loadPlan() { try { return cleanPlan(JSON.parse(localStorage.getItem(LS_PLAN))) || SAMPLE; } catch { return SAMPLE; } }
function savedNotes() { try { const v = JSON.parse(localStorage.getItem(LS_NOTES)); return Array.isArray(v) ? v : []; } catch { return []; } }
function store(key, value) {   // false if the phone's browser storage is full or blocked
  try { localStorage.setItem(key, JSON.stringify(value)); return true; }
  catch (e) { alert('Couldn\'t save on this phone (storage full or blocked). Copy your notes somewhere first.'); return false; }
}
let plan = loadPlan();

function show(id) { document.querySelectorAll('.screen').forEach(s => s.classList.toggle('on', s.id === id)); window.scrollTo(0, 0); }
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
function arr(a) { return Array.isArray(a) ? a : []; }
const icon = (id, cls = '') => `<span class="chip ${cls}"><svg class="ico"><use href="#${id}"/></svg></span>`;
const splitTitle = t => { const [name, ...rest] = String(t).split(/\s+[—–-]\s+/); const kind = rest.join(' — '); return { name, kind: kind ? kind[0].toUpperCase() + kind.slice(1) : '' }; };

/* ===================== home ===================== */
function renderHome() {
  // "The Lash Spot — walkthrough" → name + kind of meeting
  const { name, kind } = splitTitle(plan.title);
  const n = arr(plan.checklist).length, o = arr(plan.objections).length, q = arr(plan.toConfirm).length;
  $('#planSummary').innerHTML = `
    <p class="hero-when">Next meeting</p>
    <h1 class="hero-title">${esc(name)}</h1>
    ${kind ? `<p class="hero-kind">${esc(kind)}</p>` : ''}
    ${plan.purpose ? `<p class="hero-purpose">${esc(plan.purpose)}</p>` : ''}
    <ul class="hero-meta">
      ${plan.when ? `<li><svg class="ico"><use href="#i-cal"/></svg><span>${esc(plan.when)}</span></li>` : ''}
      ${plan.where ? `<li><svg class="ico"><use href="#i-pin"/></svg><span>${esc(plan.where)}</span></li>` : ''}
    </ul>`;
  const stat = (ic, num, label) => `<li class="tile">${icon(ic)}<span><span class="stat-n">${num}</span><span class="stat-l">${label}</span></span></li>`;
  $('#planStats').innerHTML = stat('i-check', n, 'to cover') + stat('i-chat', o, o === 1 ? 'answer ready' : 'answers ready') + (q ? stat('i-help', q, 'to confirm') : '');
  const list = savedNotes();
  $('#savedList').innerHTML = list.length ? list.map((n, i) => {
    const { name, kind } = splitTitle(n.title);
    const lines = String(n.notes || '').split('\n'), all = lines.filter(l => /^[✓✗] /.test(l)).length, ok = lines.filter(l => /^✓ /.test(l)).length;
    return `<li><div class="row-main"><p class="row-title">${esc(name)}</p><p class="row-sub">${kind ? `<span class="tag">${esc(kind)}</span>` : ''}<span class="meta">${esc(n.date)}${all ? ` · ${ok}/${all} covered` : ''}</span></p></div>
     <button class="btn btn-quiet" data-open="${i}">Open</button><button class="btn btn-quiet btn-danger" data-del="${i}">Delete</button></li>`; }).join('')
    : '';
  $('#savedCard').style.display = list.length ? '' : 'none';
  const d = loadDraft();
  $('#resumeCard').hidden = !d;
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
    list.splice(+e.target.dataset.del, 1); store(LS_NOTES, list); renderHome();
  }
});

/* ===================== plan editor ===================== */
$('#btnEditPlan').onclick = () => { $('#planText').value = JSON.stringify(plan, null, 2); $('#planErr').textContent = ''; show('editor'); };
$('#btnCancelPlan').onclick = () => show('home');
$('#btnSample').onclick = () => { $('#planText').value = JSON.stringify(SAMPLE, null, 2); };
$('#btnBlank').onclick = () => { $('#planText').value = JSON.stringify(BLANK, null, 2); };
// Keep only the fields the app knows, as plain text, with size limits, so a bad paste can't break or bloat it.
function txt(v, max = 400) { return (typeof v === 'string' || typeof v === 'number') ? String(v).slice(0, max) : ''; }
function txts(a, max) { return arr(a).map(v => txt(v, max)).filter(Boolean).slice(0, 50); }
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
$('#btnSavePlan').onclick = () => {
  try {
    if ($('#planText').value.length > 200000) throw new Error('That plan is too big.');
    const p = cleanPlan(JSON.parse($('#planText').value));
    if (!p) throw new Error('Needs a "title" and at least one "checklist" item with a "label".');
    if (!store(LS_PLAN, p)) return;
    plan = p; renderHome(); show('home');
  } catch (err) { $('#planErr').textContent = 'Can\'t save: ' + err.message; }
};

/* ===================== text matching ===================== */
// Loose on purpose: speech-to-text is rough and people word things differently. A trigger matches when all its
// meaningful words turn up close together, in any order. Plurals and endings (price/prices/pricing), contractions
// (what's/whats/what is), filler (is/the/would/um) and common swaps (cost/price, packages/tiers) don't matter.
const SAY_AS = {   // whole words, before anything else
  whats: 'what is', thats: 'that is', hows: 'how is', wheres: 'where is', whos: 'who is', theres: 'there is', lets: 'let us',
  dont: 'do not', doesnt: 'does not', didnt: 'did not', isnt: 'is not', arent: 'are not', cant: 'can not', cannot: 'can not',
  wont: 'will not', wouldnt: 'would not', couldnt: 'could not', shouldnt: 'should not', youre: 'you are', theyre: 'they are',
  im: 'i am', ive: 'i have', ill: 'i will', youve: 'you have', gonna: 'going to', wanna: 'want to', gotta: 'got to', ya: 'you', u: 'you',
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
function tokens(s) {   // text → every word in order; filler is kept but flagged, so the guards below can read "I will …"
  return String(s).toLowerCase().replace(/[’‘]/g, "'")
    .replace(/(\d)[.](\d)/g, '$1:$2').replace(/(\d)\s?(am|pm)\b/g, '$1')
    .replace(/n't\b/g, ' not').replace(/'re\b/g, ' are').replace(/'ll\b/g, ' will').replace(/'ve\b/g, ' have')
    .replace(/'m\b/g, ' am').replace(/'d\b/g, ' would').replace(/'s\b/g, ' is').replace(/'/g, '')
    .replace(/[^a-z0-9: ]+/g, ' ').split(' ').filter(Boolean)
    .flatMap(w => (SAY_AS[w] || w).split(' ')).map(w => FILLER.has(w) ? { w, f: true } : { w: stem(w) });
}
const words = s => tokens(s).filter(t => !t.f).map(t => t.w);   // comparable word stems, filler kept out

// There are no speaker labels, so two guards keep Luke's own words from popping the client's cards (objections only):
//  • negated: "I don't need it in writing", "no need to email me", "it's not a bad time"
//  • Luke offering to do it: "I'll send it through", "I can email it", "happy to put it in writing", "I'm taking notes".
//    Only for triggers with a doing-it-for-you word (send, email, text, writing, notes…), so the client's own
//    "I'll have a think" or "I'll run it past him" still fire.
const NEG = new Set(['not', 'no', 'never', 'without']);
const NEG_NEED = new Set(['need', 'want', 'mind', 'bother', 'worry', 'point']);
const SERVICE = new Set(['send', 'email', 'text', 'writ', 'record', 'tak', 'take', 'note', 'call', 'show', 'giv', 'give', 'forward']);
const OFFER_SKIP = new Set(['it', 'you', 'put', 'get', 'pop', 'shoot', 'flick', 'drop', 'quickly', 'also']);   // "I'll just put it …"
const WANT = new Set(['like', 'love', 'want', 'need', 'prefer', 'rather']);
const MODAL = new Set(['will', 'can', 'could', 'would', 'shall', 'am', 'going', 'to']);
function negated(toks, content, k) {   // the matched words start at content[k]
  const back = j => k - j >= 0 ? toks[content[k - j]].w : '';
  if (NEG.has(back(1))) return true;                                            // "not busy", "don't email me"
  for (let j = 1; j <= 3; j++) if (NEG_NEED.has(back(j)) && NEG.has(back(j + 1))) return true;   // "don't need it in writing"
  return false;
}
function offered(toks, i) {   // the matched words start at toks[i]
  let modal = false;
  for (let j = i - 1; j >= 0 && j >= i - 6; j--) {
    const w = toks[j].w;
    if (WANT.has(w)) return false;                                              // "I'd like it in writing" is asking
    if (MODAL.has(w)) { modal = true; continue; }
    if (OFFER_SKIP.has(w) || SERVICE.has(w) || toks[j].f) continue;           // "I'll send it in writing"
    if (w === 'i') return modal;                                                // "I will send" yes, "can I get" no
    if (w === 'me') return j > 0 && toks[j - 1].w === 'let';                    // "let me email it"
    return w === 'happy' || w === 'glad';                                       // "happy to send it through"
  }
  return false;
}
// How well one trigger fits the text: 0 = no match, otherwise the number of its words found together (more = more specific).
// guard = true for objection cards (not watch-outs, which should fire whoever says it): skip a match that's negated or is Luke offering to do it.
function fit(toks, trigger, guard) {
  const need = [...new Set(words(trigger))]; if (!need.length) return 0;
  const content = toks.map((t, i) => t.f ? -1 : i).filter(i => i >= 0);
  const span = need.length * 2 + 2;
  const checkNeg = guard && !need.some(w => NEG.has(w)), checkOffer = guard && need.some(w => SERVICE.has(w));
  for (let k = 0; k < content.length; k++) {
    if (!need.includes(toks[content[k]].w)) continue;
    const win = new Set(content.slice(k, k + span).map(i => toks[i].w));
    if (!need.every(w => win.has(w))) continue;
    const doing = content.slice(k, k + span).find(i => SERVICE.has(toks[i].w) && need.includes(toks[i].w));   // "let me email it" matches from "me"
    if ((checkNeg && negated(toks, content, k)) || (checkOffer && (offered(toks, content[k]) || offered(toks, doing)))) continue;
    return need.length + Math.min(String(trigger).length, 60) / 1000;
  }
  return 0;
}
const best = (text, triggers, guard) => { const t = tokens(text); return Math.max(0, ...arr(triggers).map(w => w ? fit(t, w, guard) : 0)); };
const hits = (text, triggers) => best(text, triggers) > 0;

// Is this Luke reading one of his own lines from the plan (the disclosure, a "say next" prompt, a card's answer)?
// Most of the line's words and most of what was heard have to overlap, so a client line sharing a word or two isn't caught.
function scripted(text) {
  const heard = new Set(words(text)); if (heard.size < 3) return false;
  return [plan.disclosure, ...arr(plan.checklist).map(c => c.say), ...arr(plan.objections).filter(o => !o.watch).map(o => o.answer)].some(line => {
    const need = new Set(words(line || '')); if (need.size < 3) return false;
    const both = [...need].filter(w => heard.has(w)).length;
    return both / need.size >= .6 && both / heard.size >= .6;
  });
}
// Does a line look like the reply to a "still to confirm" question? Speech has no speaker labels, so be strict:
// not a question, not Luke offering something, not an objection, and it carries the topic's words or an answer word.
const QUESTION_START = new Set('is are am do does did can could would will what which where when how who whose why should shall'.split(' '));
const ANSWER_WORD = new Set(('yes yeah yep yup yea no nope nah correct right exactly sure definitely closed open shut both neither either ' +
  'two three four five six seven eight nine ten eleven twelve thirty half quarter noon midday ' +
  'monday tuesday wednesday thursday friday saturday sunday morning afternoon evening').split(' '));
function looksLikeAnswer(text, c) {
  const raw = String(text).trim().toLowerCase();
  if (!raw || raw.endsWith('?') || QUESTION_START.has(raw.split(/[^a-z0-9']+/)[0])) return false;
  const toks = tokens(text);
  if (toks.some((t, i) => SERVICE.has(t.w) && offered(toks, i))) return false;   // "I will send it through"
  if (scripted(text)) return false;                                              // Luke reading his next prompt
  if (matchObjections(text).length) return false;                                // "I'm flat out at the moment"
  return hits(text, c.keywords) || toks.some(t => /\d/.test(t.w) || ANSWER_WORD.has(t.w) || ANSWER_WORD.has(t.w + 's'));
}

/* ===================== meeting state ===================== */
let M = null;            // current meeting (in memory only)
let timerId = null, objTimer = null, wakeLock = null;

function newMeeting() {
  return { start: Date.now(), chunks: [], done: {}, manual: {}, heard: {}, objHits: [], shown: {}, logged: {}, consent: false, interim: '', saved: false, answers: {}, prefill: {}, awaiting: {} };
}
const elapsed = () => Math.floor(((M.end || Date.now()) - M.start) / 1000);

/* ===== unfinished meeting: kept on the phone so a closed tab or a phone call doesn't lose it (text only, never audio) ===== */
function saveDraft(ended) {
  if (!M || !M.consent) return;
  if (!M.chunks.length && !Object.keys(M.done).length && !M.interim && !Object.values(M.answers).some(Boolean)) return;
  try { localStorage.setItem(LS_LIVE, JSON.stringify({ title: plan.title, ended: !!ended, m: M })); } catch (e) {}   // quiet: a failed backup mustn't interrupt the meeting
}
function clearDraft() { try { localStorage.removeItem(LS_LIVE); } catch (e) {} }
function loadDraft() {
  try {
    const d = JSON.parse(localStorage.getItem(LS_LIVE));
    if (!d || !d.m || typeof d.m.start !== 'number' || !Array.isArray(d.m.chunks)) return null;
    const m = Object.assign(newMeeting(), {
      start: d.m.start, end: d.ended && typeof d.m.end === 'number' ? d.m.end : 0, consent: true, interim: txt(d.m.interim, 2000),
      chunks: d.m.chunks.filter(c => c && typeof c.text === 'string').map(c => ({ t: +c.t || 0, text: c.text.slice(0, 2000), src: txt(c.src, 10) })).slice(0, 5000)
    });
    for (const k of ['done', 'manual', 'heard', 'shown', 'logged', 'awaiting']) if (d.m[k] && typeof d.m[k] === 'object') m[k] = d.m[k];
    if (d.m.answers && typeof d.m.answers === 'object') for (const k in d.m.answers) m.answers[k] = txt(d.m.answers[k], 200);
    if (d.m.prefill && typeof d.m.prefill === 'object') for (const k in d.m.prefill) if (d.m.prefill[k] === true) m.prefill[k] = true;
    m.objHits = arr(d.m.objHits).filter(o => o && typeof o.title === 'string');
    return { title: txt(d.title) || 'Meeting', ended: !!d.ended, m };
  } catch (e) { return null; }
}
const mmss = s => Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');

/* ===================== live render ===================== */
function curItem() { return plan.checklist.find(c => !M.done[c.id]); }
function renderLive() {
  const cur = curItem();
  const n = plan.checklist.length, d = plan.checklist.filter(c => M.done[c.id]).length;
  $('#lvPurpose').textContent = plan.purpose || plan.title;
  $('#lvNow').textContent = cur ? cur.label : 'All covered — wrap up';
  $('#lvDots').innerHTML = plan.checklist.map(c => `<i class="${M.done[c.id] ? 'done' : (c === cur ? 'cur' : '')}"></i>`).join('');
  $('#lvStep').textContent = cur ? `${plan.checklist.indexOf(cur) + 1} of ${n}` : `${d} of ${n} done`;
  $('#lvSay').textContent = cur ? cur.say : 'Recap what you agreed, confirm the next step, thank them.';
  $('#checklist').innerHTML = plan.checklist.map(c =>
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
  if (M.done[id]) delete M.done[id]; else M.done[id] = 'manual';
  M.manual[id] = true; delete M.heard[id];   // your tap wins: auto-ticking leaves this item alone from now on
  renderLive(); saveDraft();
});
function renderConfirm() {   // drawn once per meeting so typing isn't interrupted
  const q = arr(plan.toConfirm);
  $('#confirmCard').hidden = !q.length;
  $('#lvConfirm').innerHTML = q.map((x, i) => { const a = M.answers[i] || '';
    return `<li class="${a ? 'answered' : ''}${M.prefill[i] ? ' heard' : ''}"><label><span class="ans-q">${esc(x)}</span><input type="text" data-i="${i}" maxlength="200" placeholder="Type the answer" value="${esc(a)}" autocomplete="off" enterkeyhint="done"></label></li>`; }).join('');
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
const FACT_ICONS = [[/^[^:]*(hour|open|closed)/i, 'i-clock'], [/^[^:]*(phone|mobile|call)/i, 'i-phone'], [/^[^:]*(insta|facebook|tiktok|social)/i, 'i-camera'],
  [/^[^:]*(address|street|location)/i, 'i-pin'], [/^[^:]*(email|website)/i, 'i-mail'], [/google|rating|review|★/i, 'i-star'], [/hour|phone|insta|@/i, 'i-info']];
function renderFacts() {
  const wide = (ic, cls, title, a) => arr(a).length ? `<section class="tile"><h2 class="tile-head">${icon(ic, cls)}${title}</h2><ul class="tile-list">${arr(a).map(x => `<li>${esc(x)}</li>`).join('')}</ul></section>` : '';
  const fact = f => {
    const m = f.match(/^([^:]{1,32}):\s*(.+)$/), label = m ? m[1] : '', value = m ? m[2] : f;
    const ic = (FACT_ICONS.find(([re]) => re.test(f)) || [, 'i-info'])[1];
    return `<li class="tile fact">${icon(ic)}${label ? `<span class="fact-label">${esc(label)}</span>` : ''}<span class="fact-value">${esc(value)}</span></li>`;
  };
  $('#lvFacts').innerHTML = wide('i-alert', 'warn', 'Watch-outs', plan.watchouts) + wide('i-diff', '', 'Mismatches', plan.mismatches) +
    (arr(plan.facts).length ? `<ul class="fact-grid">${arr(plan.facts).map(fact).join('')}</ul>` : '');
}

/* ===================== prompting ===================== */
function showObjection(o) {
  $('#objTitle').textContent = o.title; $('#objAnswer').textContent = o.answer;
  $('#objPoints').innerHTML = arr(o.points).map(p => `<li>${esc(p)}</li>`).join('');
  $('#objIco').setAttribute('href', o.watch ? '#i-alert' : '#i-chat');
  const c = $('#objCard'); c.style.transform = ''; c.style.opacity = '';
  c.className = 'answer on' + (o.watch ? ' watch' : '');
  clearTimeout(objTimer); objTimer = setTimeout(hideObjection, arr(o.points).length ? 60000 : 30000);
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

// A card's own title counts as a trigger too ("What are the tiers?"), so a new card works before any triggers are added.
// Watch-out titles don't: they're notes to Luke, not things the client says.
const cardTriggers = o => o.watch ? arr(o.triggers) : [...arr(o.triggers), o.title.replace(/^watch-?out:?/i, '')];
// The best-fitting card comes first (a watch-out wins a tie): "put prices on the website" beats a loose "price" match.
const matchObjections = text => arr(plan.objections).map(o => { const f = best(text, cardTriggers(o), !o.watch); return { o, score: f && f + (o.watch ? .3 : 0) }; })
  .filter(x => x.score > 0).sort((a, b) => b.score - a.score);
function checkObjections(text, final) {
  const now = Date.now();
  const found = matchObjections(text);
  if (!found.length) return;
  const top = found[0].o;
  if (final && now - (M.logged[top.title] || 0) > 45000) { M.logged[top.title] = now; M.objHits.push({ title: top.title, t: elapsed() }); }
  for (const { o } of found) {   // show the best one that hasn't just been shown
    if (now - (M.shown[o.title] || 0) > 45000) { M.shown[o.title] = now; showObjection(o); return; }
  }
}
// Auto-tick only the current item (or the one after). Hearing its words marks it "heard";
// it ticks once one more sentence comes after — so reading your own prompt doesn't tick it before they answer.
function checkChecklist(text) {
  const open = plan.checklist.filter(c => !M.done[c.id] && !M.manual[c.id]).slice(0, 2);
  let changed = false;
  for (const c of plan.checklist) if (M.heard[c.id] !== undefined && !M.done[c.id] && !M.manual[c.id] && M.chunks.length > M.heard[c.id]) {
    M.done[c.id] = 'auto'; M.awaiting[c.id] = M.heard[c.id]; delete M.heard[c.id]; changed = true; }
  for (const c of open) if (M.heard[c.id] === undefined && !M.done[c.id] && hits(text, c.keywords)) M.heard[c.id] = M.chunks.length;
  return changed;
}
// The reply comes in the next few lines after a question: the first of the next three that looks like an answer
// goes into the matching "still to confirm" box. Lines that don't (Luke's "I'll send it through", a question back,
// an objection) are skipped; if none of the three fits, the box is left for Luke to type.
function captureAnswers() {
  for (const id in M.awaiting) {
    const from = M.awaiting[id], c = plan.checklist.find(x => x.id === id);
    const reply = c && M.chunks.slice(from, from + 3).find(ch => looksLikeAnswer(ch.text, c));
    if (reply) prefill(c, reply);
    if (reply || !c || M.chunks.length >= from + 3) delete M.awaiting[id];
  }
}
// Drop the reply into the matching "still to confirm" box, marked "heard" so Luke checks it.
// Never overwrites anything typed. A question matches the checklist item whose keywords it contains.
function prefill(c, reply) {
  if (!reply) return;
  arr(plan.toConfirm).forEach((q, i) => {
    if (M.answers[i] || plan.checklist.find(x => hits(q, x.keywords)) !== c) return;
    const el = document.querySelector(`#lvConfirm input[data-i="${i}"]`);
    if (el && (el.value || document.activeElement === el)) return;   // Luke is typing in it
    M.answers[i] = reply.text.slice(0, 200); M.prefill[i] = true;
    if (el) { el.value = M.answers[i]; el.closest('li').classList.add('answered', 'heard'); confirmState(); }
  });
}
function addChunk(text, src) {
  text = text.trim(); if (!text) return;
  const prev = M.chunks.length ? M.chunks[M.chunks.length - 1].text : '';
  M.chunks.push({ t: elapsed(), text, src: src || 'speech' });
  const win = prev + ' ' + text;          // phrases can split across results
  checkChecklist(win); captureAnswers();
  if (!scripted(text)) checkObjections(scripted(prev) ? text : win, true);   // Luke reading his own lines pops no cards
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
  let where = 'via Google speech service';
  try {   // newer Chrome can transcribe on the phone itself if the language pack is installed
    if (SR.available && await SR.available({ langs: ['en-AU'], processLocally: true }) === 'available') { rec.processLocally = true; where = 'on this phone'; }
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
        const last = M.chunks[M.chunks.length - 1];
        if (last && last.src === 'speech' && last.text.toLowerCase() === txt.toLowerCase()) continue;   // exact repeat
        if (last && last.src === 'speech' && lastFinal && txt.toLowerCase().startsWith(lastFinal.toLowerCase())) {
          last.text = txt; checkChecklist(txt); checkObjections(txt, true);   // phrase resent with more words: replace
        } else addChunk(txt, 'speech');
        lastFinal = txt;
      } else interim += txt + ' ';
    }
    M.interim = interim.trim();
    if (M.interim) checkObjections(M.interim, false);   // objection cards fire on partial speech: faster
    renderTail();
  };
  rec.onerror = e => {
    if (e.error === 'not-allowed' || e.error === 'service-not-allowed') { listening = false; setMic('err', 'Mic blocked — allow it in Chrome site settings'); $('#typeRow').classList.add('on'); }
    else if (rec.processLocally && /language|device|unavailable/.test(e.error)) { rec.processLocally = false; where = 'Google servers'; }
    else if (e.error === 'network') setMic('err', 'No internet — transcription paused, retrying');
    else if (e.error !== 'no-speech' && e.error !== 'aborted') setMic('err', 'Mic: ' + e.error);
  };
  // Chrome stops after silence: restart, backing off if it keeps failing, and check it actually came back
  rec.onend = () => {
    if (!listening) return;
    const wait = [250, 1000, 3000][Math.min(fails, 2)];
    setTimeout(restart, wait);
  };
  listening = true;
  restart();
}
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
  clearDraft(); M = newMeeting(); M.consent = true;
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
  M = d.m;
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
  openReview(plan.title, notes, follow, transcript, null);
};

/* ===================== after-meeting notes (all on the phone, $0) ===================== */
const DECIDE = /\b(agreed|sounds good|let's do|lets do|go with that|go ahead|happy with that|that works|that's right|thats right)\b/i;
const ME = /\b(i'll|i will|i'm going to|im going to|we'll|we will)\b/i;
const YOU = /\b(can you|could you|you'll|you will|if you can)\b/i;

function buildNotes() {
  const when = new Date(M.start);
  const dateStr = when.toLocaleDateString('en-AU', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }) + ' · ' +
                  when.toLocaleTimeString('en-AU', { hour: 'numeric', minute: '2-digit' });
  const mins = Math.max(1, Math.round(elapsed() / 60));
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

/* Notes text → cards. The text stays the record (it's what's saved and copied); cards are just a clearer view of it. */
const NOTE_ICONS = [[/^MUST/, 'i-check'], [/^CONFIRMED/, 'i-help'], [/^DECISION/, 'i-flag'], [/^ACTION/, 'i-list'], [/^OBJECTION/, 'i-shield']];
function renderNoteCards() {
  const blocks = $('#rvNotes').value.split(/\n\s*\n/).map(b => b.split('\n').filter(l => l.trim())).filter(b => b.length);
  const isHead = l => /[A-Z]{3}/.test(l) && !/[a-z]/.test(l.replace(/\(.*\)/, ''));
  let meta = '';
  if (blocks.length && !blocks[0].slice(1).some(isHead) && blocks[0].length <= 4 && isHead(blocks[0][0])) {
    meta = blocks.shift().slice(1).map(l => l.replace(/^Disclosure given: yes.*$/, 'Disclosure given').replace(/^Disclosure given: no.*$/, 'No disclosure')).join(' · ');
  }
  $('#rvMeta').textContent = meta;
  const line = l => {
    let cls = '', mk = 'dot', t = l;
    if (/^✓ /.test(t)) { mk = 'ok'; t = t.slice(2); } else if (/^✗ /.test(t)) { mk = 'no'; cls = 'miss'; t = t.slice(2); } else t = t.replace(/^[-•]\s*/, '');
    if (/^\(none picked up\)$|^none$/.test(t)) cls = 'none';
    let h = esc(t)
      .replace(/\(not captured — check\)/g, '<span class="flag">not captured — check</span>')
      .replace(/ \(heard\)$/, ' <span class="soft">· heard</span>')
      .replace(/ \(heard — check\)$/, ' <span class="soft">· heard, check</span>')
      .replace(/^\[(Luke|Them)\?\] /, '<span class="tag">$1?</span> ')
      .replace(/ \((\d+:\d\d)\)$/, ' <span class="ts">$1</span>');
    return `<li class="${cls}"><span class="mk ${mk}"></span><span>${h}</span></li>`;
  };
  $('#rvCards').innerHTML = blocks.map(b => {
    const head = isHead(b[0]) ? b.shift() : '';
    const m = head.match(/^(.*?)\s*(?:\((.*)\))?$/), name = m ? m[1] : '', hint = m && m[2] ? m[2] : '';
    const ic = (NOTE_ICONS.find(([re]) => re.test(head)) || [, 'i-info'])[1];
    const all = b.filter(l => /^[✓✗] /.test(l)).length, ok = b.filter(l => /^✓ /.test(l)).length;
    const got = /^CONFIRMED/.test(head) ? b.filter(l => !/\(not captured — check\)/.test(l)).length : -1;
    const count = all ? `${ok} of ${all}` : got >= 0 ? `${got} of ${b.length}` : '';
    return `<section class="tile">${head ? `<h2 class="tile-head">${icon(ic)}<span>${esc(name[0] + name.slice(1).toLowerCase())}${hint ? `<br><span class="hint">${esc(hint)}</span>` : ''}</span>${count ? `<span class="count">${count}</span>` : ''}</h2>` : ''}
      <ul class="note-items">${b.map(line).join('')}</ul></section>`;
  }).join('');
}
$('#rvNotes').addEventListener('input', renderNoteCards);

let reviewIndex = null, reviewWatch = [], reviewSaved = false;
function openReview(title, notes, follow, transcript, idx, watch) {
  reviewIndex = idx; reviewWatch = watch || arr(plan.watchouts); reviewSaved = idx !== null;
  $('#rvTitle').textContent = title; $('#rvNotes').value = notes; $('#rvFollow').value = follow; $('#rvTranscript').value = transcript;
  renderNoteCards(); $('#rvMsg').textContent = ''; show('review');
}
const fullText = () => `${$('#rvNotes').value}\n\nFOLLOW-UP DRAFT\n${$('#rvFollow').value}\n\nTRANSCRIPT (auto, no speaker labels)\n${$('#rvTranscript').value}`;
let toastTimer = null;
function toast(msg, where = '#rvMsg') { const el = $(where); el.textContent = msg; clearTimeout(toastTimer); toastTimer = setTimeout(() => el.textContent = '', 2600); }
async function copy(t, msg) { try { await navigator.clipboard.writeText(t); toast(msg); } catch (e) { toast('Couldn\'t copy. Select the text and copy it by hand.'); } }

$('#btnCopyClaude').onclick = () => copy(
  `Below are my auto-notes and a raw transcript from an in-person meeting (no speaker labels; speech-to-text, so expect errors). ` +
  `Write, in Australian English, short and plain: 1) a 3-line summary, 2) decisions, 3) action items with owners (Luke or them), ` +
  `4) a short, friendly follow-up message from Luke. Don't invent anything that isn't in the notes or transcript.\n` +
  (reviewWatch.length ? `Watch-outs: ${reviewWatch.join(' ')}\n` : '') + `\n` + fullText(),
  'Copied. Paste it into Claude.');
$('#btnSaveNotes').onclick = () => {
  const list = savedNotes();
  const item = { title: $('#rvTitle').textContent, date: new Date().toLocaleString('en-AU', { weekday: 'short', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' }), notes: $('#rvNotes').value, follow: $('#rvFollow').value, transcript: $('#rvTranscript').value, watchouts: reviewWatch };
  const fromDraft = reviewIndex === null;
  if (reviewIndex !== null) list[reviewIndex] = item; else { list.unshift(item); reviewIndex = 0; }
  if (!store(LS_NOTES, list)) return; if (fromDraft) clearDraft();
  reviewSaved = true; M = null; renderHome(); show('home'); toast('Notes saved on this phone', '#homeMsg');
};
$('#btnDiscard').onclick = () => {
  if (!confirm('Delete these notes? If you haven\'t saved them, they\'re gone for good.')) return;
  if (reviewIndex !== null) { const l = savedNotes(); l.splice(reviewIndex, 1); store(LS_NOTES, l); } else clearDraft();
  M = null; renderHome(); show('home');
};

renderHome();

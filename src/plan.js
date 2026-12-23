/* Meeting plans: the sample, the ones to start from, and checking a pasted plan. No DOM. */
import { arr } from './util.js?v=28';
import { looksLikeTextPlan, textToPlan } from './plantext.js?v=28';

/* ===================== Sample plan: Demo Café (made up) =====================
   A made-up business so you can try the app. Nothing here is a real person or place.
   Edit meeting plan → Start a new plan to write your own, or paste one an assistant wrote. */
export const SAMPLE = {
  "title": "Demo Café — walkthrough",
  "when": "Any weekday, 2:30pm",
  "where": "12 Example St, Sampletown",
  "who": "Owner",
  "purpose": "Free check-up, not a pitch — walk through the fixes",
  "facts": [
    "Google: 4.6★, 41 reviews (made up)",
    "Hours (Google): Mon–Fri 7am–3pm, Sat 7am–12pm",
    "Phone: 0400 000 000 (made up)",
    "Instagram: @democafe__ (two underscores)"
  ],
  "mismatches": [
    "Address: 12A on Google vs 12 on the website",
    "Saturday: open 7–12 on Google, closed on the website",
    "Website links @democafe_ (one underscore) — wrong handle"
  ],
  "watchouts": [
    "Don't push them to put prices on the website — that's the owner's choice."
  ],
  "toConfirm": [
    "The right address (12 or 12A)",
    "Saturday hours",
    "Screenshot of Google numbers (before/after baseline)"
  ],
  "checklist": [
    { "id": "address", "label": "Confirm address (12 or 12A?)",
      "keywords": ["12a", "12 a", "twelve a", "example street", "address"],
      "say": "Is it 12 or 12A Example St? Google and your website differ." },
    { "id": "saturday", "label": "Confirm Saturday hours",
      "keywords": ["saturday", "7 till 12", "seven till twelve", "midday", "noon"],
      "say": "Open Saturdays 7–12? Google says yes, the site says closed." },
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
      "answer": "Nothing — the check-up is free. I just want a before-and-after I can show other businesses." },
    { "title": "What do I get?",
      "triggers": ["what do i get", "what is included", "what is in it", "what does it involve", "what would you do", "what are you going to do",
                   "how does it work", "what is the process", "walk me through it"],
      "answer": "The free check-up covers:",
      "points": ["One address everywhere: Google, website, socials", "Saturday hours matching on Google and the site", "Instagram link fixed", "Before/after Google numbers so you see the change"] },
    { "title": "What are the tiers?",
      "triggers": ["what are the tiers", "what tiers", "what packages", "what are my options", "after the pilot", "after the free", "once the pilot",
                   "monthly cost", "what is the monthly cost", "ongoing cost", "per month", "how much per month", "how much after", "what packages do you have", "difference between them", "which one should i get", "what does it cost after"],
      "answer": "The check-up's free. After that, if you want ongoing help (example prices — put your own here):",
      "points": ["Basic $[price]/mo — Google profile kept up to date, review replies drafted",
                 "Plus $[price]/mo — Basic plus missed-call text-back",
                 "No lock-in. Cancel any time"] },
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
      "answer": "No audio's saved — the phone's speech service turns it into text and I keep the notes. Happy to switch it off." },
    { "title": "Watch-out: prices", "watch": true,
      "triggers": ["prices on the website", "put prices", "show prices", "prices online", "price list", "list my prices", "add prices", "pricing page"],
      "answer": "Leave it — their call. Move on." }
  ],
  "disclosure": "I take AI notes — alright?",
  "followUp": "Hi [their name], thanks for having me in today.\n\nQuick recap of what we agreed:\n{decisions}\n\nWhat I'm doing next:\n{actions}\n\nI'll be in touch once the fixes are live so we can compare the numbers.\n\nCheers,\n[Your name]"
};

/* ===================== Start without a plan ===================== */
// For a meeting nobody planned: a few good questions that suit any business, and nothing about anyone else.
export const QUICK = {
  "title": "Quick meeting",
  "purpose": "Find out what they need, and agree what happens next",
  "checklist": [
    { "id": "business", "label": "What they do, and who for", "keywords": ["customers", "clients", "we mostly", "our business"],
      "say": "Tell me a bit about the business. Who do you mostly look after?" },
    { "id": "problem", "label": "What's getting in the way", "keywords": ["problem", "struggling", "struggle", "frustrating", "too slow", "missing out", "the hard part"],
      "say": "What's the one thing you'd fix first if you could?" },
    { "id": "tried", "label": "What they've tried", "keywords": ["we tried", "i tried", "we've tried", "used to", "last time"],
      "say": "What have you tried so far, and how did it go?" },
    { "id": "good", "label": "What good looks like", "keywords": ["ideally", "in a perfect world", "i'd love", "the goal", "hoping"],
      "say": "If this went really well, what would be different in three months?" },
    { "id": "decide", "label": "Who decides, and by when", "keywords": ["my partner", "my husband", "my wife", "business partner", "deadline", "decide"],
      "say": "Is there anyone else who needs to be across this before you decide?" },
    { "id": "next", "label": "Agree next step", "keywords": ["next step", "follow up", "next week", "catch up again"],
      "say": "So what's the next step, and when suits?" }
  ],
  "toConfirm": ["Their name and best contact", "Who else needs to agree?"]
};
// The follow-up a plan gets when it doesn't bring its own.
export const DEFAULT_FOLLOW = "Hi [name], thanks for your time today.\n\nWhat we agreed:\n{decisions}\n\nNext steps:\n{actions}\n\nCheers,\n[Your name]";
// What "Start a new plan" opens with: one empty topic, and the questions people usually ask, answers left to fill in.
export const STARTER = {
  "checklist": [{ "label": "", "say": "" }],
  "objections": [
    { "title": "How much is it?", "triggers": ["how much", "cost", "price"] },
    { "title": "Can you send it in writing?", "triggers": ["in writing", "email me", "send it through"] },
    { "title": "Not right now", "triggers": ["not now", "bad time", "maybe later"] },
    { "title": "Let me think about it", "triggers": ["think about it", "have a think"] }],
  "disclosure": "I take AI notes — alright?", "followUp": DEFAULT_FOLLOW
};

/* ===================== plan checks ===================== */
// How long each part of a plan can be. The form stops typing at these; a plan that's sent gets cut to them, and the
// app says so (see planCuts).
export const LIMITS = { title: 120, when: 120, where: 200, who: 200, purpose: 200, line: 400, label: 120, keyword: 60, say: 300,
  card: 80, trigger: 80, answer: 500, point: 200, disclosure: 200, followUp: 3000, topics: 20, cards: 30, lines: 50, points: 8 };
// Keep only the fields the app knows, as plain text, with size limits, so a bad paste can't break or bloat it.
// Too long: cut at a word, with "…", so half a sentence never looks like all of it.
export function txt(v, max = 400) {
  const s = typeof v === 'string' || typeof v === 'number' ? String(v) : ''; if (s.length <= max) return s;
  const cut = s.slice(0, max - 1).replace(/[\ud800-\udbff]$/, ''), word = cut.search(/\s\S*$/);   // never half an emoji
  return (word > max / 2 && /\S/.test(s[cut.length]) ? cut.slice(0, word) : cut).trimEnd() + '…';
}
export function txts(a, max) { return arr(a).map(v => txt(v, max)).filter(Boolean).slice(0, LIMITS.lines); }
// A topic with no "words that tick it off" (plans sent as a message have none) gets them from its own label, plus any
// house-number-like word in its prompt ("31a"). Without them the topic can't tick itself by voice and its "still to
// confirm" question can't catch the reply. Doing words like "confirm" or "check" are left out: they say nothing about the topic.
const PLAIN = new Set(('conf' + 'irm check show agree tell talk about with from their your them they what when where that this ' +
  'have make sure quick first then also just into over the and for get ask asks give send close wrap correct right which sent still').split(' '));
/* "Still to confirm" questions can carry their answers to tap: "Right address: 31a or 31? | 31a / 31 Example Ave".
   With none listed they're worked out from the question: "A or B?" gives A and B, "…correct?" gives Yes and No. */
// too common to tell topics apart: "thanks for making time" isn't the opening-time topic
const VAGUE = new Set('nothing without something really going there these those would could should okay changes thing things time times today people stuff'.split(' '));
// Said in passing about any topic, so no use for telling them apart when picked from a "say" line.
const SAY_VAGUE = new Set('google website wrong right links link says feel much which first second last proper correct'.split(' '));
const upFirst = s => /^[a-z]+\b/.test(s) ? s[0].toUpperCase() + s.slice(1) : s;
function guessOptions(text) {
  const t = text.replace(/\?\s*$/, '').trim();
  const br = t.match(/\(([^()]*\sor\s[^()]*)\)$/i);   // "The right address (12 or 12A)": the choice is in the brackets
  const tail = br ? br[1].trim() : (t.includes(':') ? t.slice(t.lastIndexOf(':') + 1) : t).trim();
  if (/\sor\s/i.test(tail)) {
    const parts = tail.replace(/^(is it|is that|are you|are they|do you|was it|which is it)\s+/i, '')
      .split(/\s*,\s*|\s+or\s+/i).map(x => x.replace(/^(just|the|either)\s+/i, '').trim()).filter(Boolean);
    if (parts.length >= 2 && parts.length <= 4 && parts.every(p => p.split(/\s+/).length <= 4)) return parts.map(upFirst);
  }
  if (/\b(which|what|who|whose|when|where|how|why|or)\b/i.test(t)) return [];
  if (/\b(correct|right|ok|okay|sent|done|happy|keen|closed|open|live|working|ready|paid|signed|sorted|set up|switched on|turned on)$/i.test(t) ||
    /^(is|are|do|does|did|can|has|have|will|would|should)\b|^(happy|keen|ok|okay|fine|comfortable|ready|willing|able) (for|to|with|if)\b|\bstill\b/i.test(t)) return ['Yes', 'No'];
  return [];
}
export function splitQuestion(q) {
  const s = String(q || ''), k = s.indexOf(' | ');
  const text = (k >= 0 ? s.slice(0, k) : s).trim();
  const listed = k >= 0 ? s.slice(k + 3).split('/').map(x => x.trim()).filter(Boolean).slice(0, 5) : [];
  return { text, options: listed.length ? listed : guessOptions(text) };
}

/* Words to tell the phone's speech recogniser to listen out for: names and numbers from the plan that it has
   never heard ("Example Ave", "31a", "Harbour Cafe"), plus the words that tick topics off. The Android app passes
   them on; a recogniser that doesn't use them just ignores them. Most useful first, at most 40. */
const HINT_SKIP = new Set('i a an is it if or and but so do does did can has have will was are any no yes ok okay'.split(' '));
const NAME = /^\p{Lu}[\p{L}']+$/u, HOUSE = /^\d{1,4}[a-z]?$/i;   // "Example", "Café"; "31", "12a"
function namePhrases(s) {   // runs of capitalised words, with house numbers: "The Harbour Cafe", "31 Example Ave"
  const out = [];
  for (const part of String(s || '').split(/[.!?:;,\n|/()"\u2014\u2013]+/)) {
    const words = part.trim().split(/\s+/).filter(Boolean);
    let run = [], first = true;
    const flush = () => {
      while (run.length && (HINT_SKIP.has(run[0].toLowerCase()) || PLAIN.has(run[0].toLowerCase()))) run.shift();
      const named = run.filter(w => !HOUSE.test(w));
      // a lone capitalised word that starts the line ("Saturday hours") is just a capital letter, not a name
      if (named.length && !(first && run.length === 1)) out.push(run.join(' '));
      run = [];
    };
    words.forEach((w, i) => {
      const clean = w.replace(/^[^\p{L}\d]+|[^\p{L}\d']+$/gu, '');
      if (!w.includes('@') && (NAME.test(clean) || HOUSE.test(clean))) { if (!run.length) first = i === 0; run.push(clean); }
      else flush();
    });
    flush();
  }
  return out;
}
export function planHints(p) {
  if (!p) return [];
  const qs = arr(p.toConfirm).map(splitQuestion);
  const phrases = [
    ...qs.flatMap(q => q.options.filter(o => !/^(yes|no|\d+)$/i.test(o))),
    ...[p.title, p.who, p.where, ...arr(p.facts), ...qs.map(q => q.text), ...arr(p.checklist).map(c => c.label)].flatMap(namePhrases),
    ...arr(p.checklist).flatMap(c => arr(c.keywords)),
    ...arr(p.objections).flatMap(o => arr(o.triggers)),
  ];
  const seen = new Set(), out = [];
  for (const h of phrases.map(x => String(x).trim()).filter(x => x.length >= 2 && x.length <= 40)) {
    const k = h.toLowerCase();
    if (!seen.has(k)) { seen.add(k); out.push(h); }
  }
  return out.slice(0, 40);
}

// A plan with no follow-up (most plans sent as a message) still gets a draft to edit, not an empty box.
// avoid: words of the other topics. A topic doesn't listen for another topic's words from its "say" line
// ("If screenshots feel too much, we can park it" mustn't tick "Close / park" when the screenshot topic comes up).
export function autoKeywords(label, say = '', avoid = new Set()) {
  if (/^item \d+$/i.test(label)) return [];                                 // a made-up label: nothing to go on
  const num = w => /\d/.test(w) && (/[a-z]/.test(w) || w.length >= 3);     // "12a", "2026"; not a lone "1"
  const own = String(label).toLowerCase().split(/[^a-z0-9]+/).filter(w => (w.length >= 4 && !/\d/.test(w) && !PLAIN.has(w) && !VAGUE.has(w)) || num(w));
  const nums = String(say).toLowerCase().split(/[^a-z0-9]+/).filter(w => /\d/.test(w) && /[a-z]/.test(w));
  // A label that says little ("Reassure first", "Close / park") also listens for the main words of what to say
  // ("…you stay in control", "I'll send a recap"): the label's own words often never get said.
  const fromSay = own.length + nums.length >= 2 ? [] : String(say).toLowerCase().split(/[^a-z']+/)
    .filter(w => w.length >= 4 && !PLAIN.has(w) && !VAGUE.has(w) && !SAY_VAGUE.has(w) && !w.includes("'") && !avoid.has(w.replace(/s$/, ''))).slice(0, 3);
  return [...new Set([...own, ...nums, ...fromSay])].slice(0, 6);
}
// Were a topic's words worked out by the app, rather than chosen by whoever wrote the plan? Chosen ones are trusted more.
export const pickedByApp = (plan, c) => c.keywords.join() === autoKeywords(c.label, c.say, otherWords(plan.checklist, plan.checklist.indexOf(c))).join();
const otherWords = (all, i) => new Set(all.filter((x, j) => j !== i).flatMap(x => (x.label + ' ' + (x.say === x.label ? '' : x.say)).toLowerCase().split(/[^a-z]+/)).map(w => w.replace(/s$/, '')));
// A usable plan, or null. Needs a title and at least one checklist item.
export function cleanPlan(p) {
  if (!p || typeof p !== 'object' || Array.isArray(p)) return null;
  const L = LIMITS, ids = new Set();
  const uid = (id, i) => {   // ids must differ, or ticking one topic would tick another
    if (!id || ({})[id] !== undefined) id = 'item' + i;
    while (ids.has(id)) id += '-' + i;
    ids.add(id); return id;
  };
  const checklist = arr(p.checklist).filter(c => c && typeof c === 'object').slice(0, L.topics).map((c, i) => ({
    id: uid(txt(c.id, 40), i), label: txt(c.label, L.label) || 'Item ' + (i + 1),
    keywords: txts(c.keywords, L.keyword), say: txt(c.say, L.say) || txt(c.label, L.label) }))
    .map((c, i, all) => c.keywords.length ? c : { ...c, keywords: autoKeywords(c.label, c.say, otherWords(all, i)) });
  if (!txt(p.title) || !checklist.length) return null;
  return {
    title: txt(p.title, L.title), when: txt(p.when, L.when), where: txt(p.where, L.where), who: txt(p.who, L.who), purpose: txt(p.purpose, L.purpose),
    facts: txts(p.facts), mismatches: txts(p.mismatches), watchouts: txts(p.watchouts), toConfirm: txts(p.toConfirm),
    checklist,
    objections: arr(p.objections).filter(o => o && typeof o === 'object').slice(0, L.cards).map(o => ({
      title: txt(o.title, L.card) || 'Objection', triggers: txts(o.triggers, L.trigger), answer: txt(o.answer, L.answer), points: txts(o.points, L.point).slice(0, L.points), watch: o.watch === true })),
    disclosure: txt(p.disclosure, L.disclosure), followUp: txt(p.followUp, L.followUp) || DEFAULT_FOLLOW };
}
// What cleanPlan had to cut from a plan that was sent, in plain words, or '' if it all fitted. Nothing is shortened quietly.
export function planCuts(p) {
  if (!p || typeof p !== 'object') return '';
  const L = LIMITS, long = (v, max) => typeof v === 'string' && v.length > max;
  const count = (list, f) => arr(list).filter(x => x && f(x)).length;
  const out = [], some = (n, one, many) => { if (n) out.push(n === 1 ? '1 ' + one : n + ' ' + many); };
  some(count(p.objections, o => long(o.answer, L.answer) || arr(o.points).some(x => long(x, L.point)) || arr(o.points).length > L.points), 'answer was too long', 'answers were too long');
  some(count(p.checklist, c => long(c.label, L.label) || long(c.say, L.say)), 'topic was too long', 'topics were too long');
  some(['facts', 'mismatches', 'watchouts', 'toConfirm'].reduce((n, k) => n + count(p[k], x => long(x, L.line)), 0), 'note was too long', 'notes were too long');
  some(['title', 'when', 'where', 'who', 'purpose', 'disclosure', 'followUp'].filter(k => long(p[k], L[k])).length, 'line was too long', 'lines were too long');
  const cut = out.length ? out.join(', ') + ' and got shortened' : '';
  const extra = [[arr(p.checklist).length - L.topics, 'topics'], [arr(p.objections).length - L.cards, 'answers']].filter(([n]) => n > 0).map(([n, what]) => `the last ${n === 1 ? what.slice(0, -1) : n + ' ' + what} didn't fit`);
  return [cut, ...extra].filter(Boolean).join('; ');
}
export const MAX_PLAN_CHARS = 200000;
// Pasted or shared text → { plan } or { error } with a message Luke can act on. Takes a plain-text plan
// ("With: … / Cover: …", see plantext.js) or JSON, even with chat around it ("Here's the plan: {…}").
export function parsePlanText(text) {
  text = String(text);
  if (text.length > MAX_PLAN_CHARS) return { error: 'That plan is too big.' };
  if (looksLikeTextPlan(text)) {
    const raw = textToPlan(text), plan = cleanPlan(raw);
    return plan ? { plan, cuts: planCuts(raw) } : { error: 'It needs a "With:" line and at least one topic under "Cover:".' };
  }
  const from = text.indexOf('{'), to = text.lastIndexOf('}');
  if (from > 0 && to > from) text = text.slice(from, to + 1);
  let raw;
  try { raw = JSON.parse(text); } catch { return { error: /\{\s*"/.test(text) ? 'Part of it is missing or mistyped. Copy the whole message and try again.' : 'There\'s no plan in it. A plan has a "With:" line and a "Cover:" list.' }; }
  const plan = cleanPlan(raw);
  return plan ? { plan, cuts: planCuts(raw) } : { error: 'It needs a name and at least one topic to cover.' };
}

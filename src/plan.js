/* Meeting plans: the sample, the blank template, and checking a pasted plan. No DOM. */
import { arr } from './util.js?v=27';
import { looksLikeTextPlan, textToPlan } from './plantext.js?v=27';

/* ===================== Sample plan: Demo Café (made up) =====================
   A made-up business so you can try the app. Nothing here is a real person or place.
   Edit plan → Blank to write your own, or paste a plan you've written elsewhere. */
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

export const BLANK = {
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
  "followUp": "Hi [name], thanks for your time today.\n\nWhat we agreed:\n{decisions}\n\nNext steps:\n{actions}\n\nCheers,\n[Your name]"
};

/* ===================== plan checks ===================== */
// Keep only the fields the app knows, as plain text, with size limits, so a bad paste can't break or bloat it.
export function txt(v, max = 400) { return (typeof v === 'string' || typeof v === 'number') ? String(v).slice(0, max) : ''; }
export function txts(a, max) { return arr(a).map(v => txt(v, max)).filter(Boolean).slice(0, 50); }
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
  if (/\b(which|what|who|when|where|how)\b/i.test(t)) return [];
  if (/\b(correct|right|ok|okay|still current|still the same|sent|done|happy|keen)$/i.test(t) || /^(is|are|do|does|did|can|has|have|will)\b/i.test(t)) return ['Yes', 'No'];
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
const DEFAULT_FOLLOW = "Hi [name], thanks for your time today.\n\nWhat we agreed:\n{decisions}\n\nNext steps:\n{actions}\n\nCheers,\n[Your name]";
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
const otherWords = (all, i) => new Set(all.filter((x, j) => j !== i).flatMap(x => (x.label + ' ' + (x.say === x.label ? '' : x.say)).toLowerCase().split(/[^a-z]+/)).map(w => w.replace(/s$/, '')));
// A usable plan, or null. Needs a title and at least one checklist item.
export function cleanPlan(p) {
  if (!p || typeof p !== 'object' || Array.isArray(p)) return null;
  const checklist = arr(p.checklist).filter(c => c && typeof c === 'object').slice(0, 20).map((c, i) => ({
    id: txt(c.id, 40) || 'item' + i, label: txt(c.label, 120) || 'Item ' + (i + 1),
    keywords: txts(c.keywords, 60), say: txt(c.say, 200) || txt(c.label, 120) }))
    .map((c, i, all) => c.keywords.length ? c : { ...c, keywords: autoKeywords(c.label, c.say, otherWords(all, i)) });
  if (!txt(p.title) || !checklist.length) return null;
  return {
    title: txt(p.title, 120), when: txt(p.when, 120), where: txt(p.where, 200), who: txt(p.who, 200), purpose: txt(p.purpose, 200),
    facts: txts(p.facts), mismatches: txts(p.mismatches), watchouts: txts(p.watchouts), toConfirm: txts(p.toConfirm),
    checklist,
    objections: arr(p.objections).filter(o => o && typeof o === 'object').slice(0, 30).map(o => ({
      title: txt(o.title, 80) || 'Objection', triggers: txts(o.triggers, 80), answer: txt(o.answer, 300), points: txts(o.points, 200).slice(0, 8), watch: o.watch === true })),
    disclosure: txt(p.disclosure, 200), followUp: txt(p.followUp, 3000) || DEFAULT_FOLLOW };
}
export const MAX_PLAN_CHARS = 200000;
// Pasted or shared text → { plan } or { error } with a message Luke can act on. Takes a plain-text plan
// ("With: … / Cover: …", see plantext.js) or JSON, even with chat around it ("Here's the plan: {…}").
export function parsePlanText(text) {
  text = String(text);
  if (text.length > MAX_PLAN_CHARS) return { error: 'That plan is too big.' };
  if (looksLikeTextPlan(text)) {
    const plan = cleanPlan(textToPlan(text));
    return plan ? { plan } : { error: 'It needs a "With:" line and at least one topic under "Cover:".' };
  }
  const from = text.indexOf('{'), to = text.lastIndexOf('}');
  if (from > 0 && to > from) text = text.slice(from, to + 1);
  let raw;
  try { raw = JSON.parse(text); } catch (e) { return { error: e.message }; }
  const plan = cleanPlan(raw);
  return plan ? { plan } : { error: 'Needs a "title" and at least one "checklist" item with a "label".' };
}

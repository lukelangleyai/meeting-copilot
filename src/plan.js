/* Meeting plans: the sample, the blank template, and checking a pasted plan. No DOM. */
import { arr } from './util.js?v=11';

/* ===================== Sample plan: The Lash Spot =====================
   Prospect facts come only from Luke's brief (12 Dec 2026).
   Objection answers are starter wording — Luke, rewrite them in your own words. */
export const SAMPLE = {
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
  "followUp": "Hi [name], thanks for your time today.\n\nWhat we agreed:\n{decisions}\n\nNext steps:\n{actions}\n\nCheers,\nLuke"
};

/* ===================== plan checks ===================== */
// Keep only the fields the app knows, as plain text, with size limits, so a bad paste can't break or bloat it.
export function txt(v, max = 400) { return (typeof v === 'string' || typeof v === 'number') ? String(v).slice(0, max) : ''; }
export function txts(a, max) { return arr(a).map(v => txt(v, max)).filter(Boolean).slice(0, 50); }
// A usable plan, or null. Needs a title and at least one checklist item.
export function cleanPlan(p) {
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
export const MAX_PLAN_CHARS = 200000;
// Pasted text → { plan } or { error } with a message Luke can act on.
export function parsePlanText(text) {
  if (String(text).length > MAX_PLAN_CHARS) return { error: 'That plan is too big.' };
  let raw;
  try { raw = JSON.parse(text); } catch (e) { return { error: e.message }; }
  const plan = cleanPlan(raw);
  return plan ? { plan } : { error: 'Needs a "title" and at least one "checklist" item with a "label".' };
}

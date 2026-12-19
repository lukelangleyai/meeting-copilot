/* A meeting plan written as a plain message, so an assistant that can only send text (or a person) can send one.
   Shared to the app (Share → Meeting Copilot) or pasted into it. Lenient: headings in any case, with or without
   bold or bullets, and chat around the plan is ignored. No DOM. See docs/plan-text.md.

     With: Harbour Cafe — first visit
     For: Show them the three fixes
     When: Tue 10am
     Where: 12 Example St
     Meeting: Sam, the owner
     Cover:
     - Confirm the address | Is it 12 or 12A?
     - Agree next step
     Answers:
     Q: How much is it?
     A: It pays for itself in a month.
     - Extra point shown under the answer
     Also: what does it cost, price
     Confirm:
     - Saturday hours
     Facts: / Mismatches: / Watch-outs: (one per line)
     Opening line: I take AI notes — alright?
     Follow-up: (the lines after it)                                                                       */

const HEADS = [
  ['title', /^(with|plan|title|who it'?s with|business|client)$/],
  ['purpose', /^(for|purpose|goal|what it'?s for)$/],
  ['when', /^(when|time|date)$/],
  ['where', /^(where|address|place|location)$/],
  ['who', /^(meeting|meeting with|who|people|attendees|who you'?re meeting)$/],
  ['checklist', /^(cover|topics|to cover|things to cover|agenda|checklist)$/],
  ['objections', /^(answers|ready answers|objections|if they say)$/],
  ['toConfirm', /^((to |things to |still to )?conf[i]rm|questions)$/],   // [i] keeps the page-API test from reading it as confirm()
  ['facts', /^(facts|key facts)$/],
  ['mismatches', /^(mismatches|things that don'?t match|doesn'?t match)$/],
  ['watchouts', /^(watch-?outs?|watch out|careful|notes to self|for you only)$/],
  ['disclosure', /^(opening line|disclosure|say first|before it listens)$/],
  ['followUp', /^(follow-?up|follow-?up message)$/],
];
const ONE_LINE = new Set(['title', 'purpose', 'when', 'where', 'who', 'disclosure']);
const LISTS = new Set(['toConfirm', 'facts', 'mismatches', 'watchouts']);

// Bold markers come off; underscores only when they wrap words (__With:__), never inside a handle like @cafe__.
const clean = s => s.replace(/\*\*/g, '').replace(/(^|[\s(])__(?=\S)(.+?)__(?=$|[\s:.,;!?)])/g, '$1$2').replace(/^\s*#+\s*/, '').trim();
const bullet = s => { const m = s.match(/^\s*(?:[-•*·–]|\d+[.)])\s+(.*)$/); return m ? m[1].trim() : null; };
const commas = s => s.split(',').map(x => x.trim()).filter(Boolean);
function heading(line) {   // "Cover:" / "**With:** Harbour Cafe" → { key, rest } or null
  const m = clean(line).match(/^([A-Za-z][A-Za-z' -]{0,30}?)\s*:\s*(.*)$/);
  if (!m) return null;
  const name = m[1].toLowerCase().trim(), hit = HEADS.find(([, re]) => re.test(name));
  return hit ? { key: hit[0], rest: m[2].trim() } : null;
}
// "Confirm the address | Is it 12 or 12A?" → label + what to say
function topic(s) {
  const parts = s.split(/\s+\|\s+|\s+—\s+/);
  return { label: parts[0].trim(), say: parts.slice(1).join(' — ').trim() };
}

/* Does this text look like a plain-text plan? (Has a "With:" line and a "Cover:" section.) */
export function looksLikeTextPlan(text) {
  const keys = new Set(String(text).split(/\r?\n/).map(heading).filter(Boolean).map(h => h.key));
  return keys.has('title') && keys.has('checklist');
}

/* Text → a raw plan object (cleanPlan checks it after). Never throws. */
export function textToPlan(text) {
  const plan = { checklist: [], objections: [], toConfirm: [], facts: [], mismatches: [], watchouts: [] };
  let section = null, card = null, follow = null;
  const endCard = () => { if (card && card.title) plan.objections.push(card); card = null; };
  for (const raw of String(text).split(/\r?\n/)) {
    const h = heading(raw);
    // inside an answer card, Q:/A:/Also: are its parts, not headings
    const qa = section === 'objections' ? clean(raw).match(/^(q|a|say|also|or|reminder)\s*:\s*(.*)$/i) : null;
    if (qa) {
      const k = qa[1].toLowerCase(), v = qa[2].trim();
      if (k === 'q') { endCard(); card = { title: v, triggers: [], answer: '', points: [] }; }
      else if (!card) continue;
      else if (k === 'a' || k === 'say') card.answer = card.answer ? card.answer + ' ' + v : v;
      else if (k === 'reminder') { card.watch = true; if (v) card.answer = v; }
      else card.triggers.push(...commas(v));
      continue;
    }
    if (h) {
      endCard();
      section = h.key;
      if (ONE_LINE.has(h.key)) { if (h.rest) plan[h.key] = h.rest; }
      else if (h.key === 'followUp') follow = h.rest ? [h.rest] : [];
      else if (h.rest) {   // "Confirm: Saturday hours" on one line
        // several on one line, split by semicolons: "Cover: Reassure first; Confirm address; Close"
        const many = h.rest.split(/\s*;\s+/).filter(Boolean);
        if (LISTS.has(h.key)) plan[h.key].push(...many);
        else if (h.key === 'checklist') plan.checklist.push(...many.map(topic));
        else if (h.key === 'objections') card = { title: h.rest, triggers: [], answer: '', points: [] };
      }
      continue;
    }
    const line = clean(raw), b = bullet(raw);
    if (section === 'followUp') { follow.push(raw.replace(/\s+$/, '')); continue; }
    if (!line) continue;
    if (section === 'checklist') plan.checklist.push(topic(b ?? line));
    else if (LISTS.has(section)) plan[section].push(clean(b ?? line));
    else if (section === 'objections' && card) {
      if (b !== null) card.points.push(clean(b)); else card.answer = card.answer ? card.answer + ' ' + line : line;
    }
  }
  endCard();
  if (follow) plan.followUp = follow.join('\n').trim();
  plan.checklist = plan.checklist.filter(c => c.label).map(c => ({ ...c, say: c.say || c.label }));
  return plan;
}

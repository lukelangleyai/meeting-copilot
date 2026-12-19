// Plain-text plans: what an assistant that can only send a message writes, and what the app makes of it.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { looksLikeTextPlan, textToPlan } from '../../src/plantext.js';
import { parsePlanText, cleanPlan } from '../../src/plan.js';

// The way a chat assistant tends to write it: chat around it, bold headings, bullets, emoji.
const MESSAGE = `Hi Luke! Here's your plan for today 👇

**With:** Harbour Cafe — first visit
**For:** Show them the three fixes
**When:** Sat 19 Dec, 2:30pm
**Where:** 12 Example St, Sampletown
**Meeting:** Sam, the owner

**Cover:**
1. Confirm the address | Is it 12 or 12A Example St?
2. Saturday hours — Google says 9–1, the website says 9–3
- Agree next step

**Answers:**
Q: How much is it?
A: The starter fix is a one-off.
- No lock-in
Also: what does it cost, price
Q: Don't mention the old owner
Reminder: they bought it in March

**Confirm:**
- Which address is right
- Saturday hours
**Facts:**
- Google: 4.6 stars, 41 reviews
**Watch-outs:** Keep it short, they're busy

**Opening line:** Mind if I take AI notes?
**Follow-up:**
Hi Sam, thanks for today.

{decisions}

Cheers, Luke

Good luck! Let me know how it goes.`;

test('a chat message with a plan in it is recognised; ordinary text is not', () => {
  assert.equal(looksLikeTextPlan(MESSAGE), true);
  assert.equal(looksLikeTextPlan('See you at 2:30 with the coffee'), false);
  assert.equal(looksLikeTextPlan('With: Harbour Cafe'), false, 'needs topics too');
});

test('the meeting details, topics and lists come through', () => {
  const p = textToPlan(MESSAGE);
  assert.equal(p.title, 'Harbour Cafe — first visit');
  assert.equal(p.purpose, 'Show them the three fixes');
  assert.equal(p.when, 'Sat 19 Dec, 2:30pm');
  assert.equal(p.where, '12 Example St, Sampletown');
  assert.equal(p.who, 'Sam, the owner');
  assert.deepEqual(p.checklist.map(c => c.label), ['Confirm the address', 'Saturday hours', 'Agree next step']);
  assert.equal(p.checklist[0].say, 'Is it 12 or 12A Example St?');
  assert.equal(p.checklist[2].say, 'Agree next step', 'no "say" part: says the topic');
  assert.deepEqual(p.toConfirm, ['Which address is right', 'Saturday hours']);
  assert.deepEqual(p.facts, ['Google: 4.6 stars, 41 reviews']);
  assert.deepEqual(p.watchouts, ["Keep it short, they're busy"]);
  assert.equal(p.disclosure, 'Mind if I take AI notes?');
});

test('ready answers: question, answer, points, other wordings, and reminders for you only', () => {
  const [a, b] = textToPlan(MESSAGE).objections;
  assert.deepEqual(a, { title: 'How much is it?', triggers: ['what does it cost', 'price'], answer: 'The starter fix is a one-off.', points: ['No lock-in'] });
  assert.equal(b.title, "Don't mention the old owner");
  assert.equal(b.watch, true);
  assert.equal(b.answer, 'they bought it in March');
});

test('the follow-up keeps its lines, and the chat after the plan stays in it rather than being lost', () => {
  const f = textToPlan(MESSAGE).followUp;
  assert.match(f, /^Hi Sam, thanks for today\.\n\n\{decisions\}\n\nCheers, Luke/);
});

test('parsePlanText takes plain text, JSON, and JSON with chat around it', () => {
  assert.equal(parsePlanText(MESSAGE).plan.title, 'Harbour Cafe — first visit');
  const json = JSON.stringify({ title: 'Harbour Cafe', checklist: [{ label: 'Say hi' }] });
  assert.equal(parsePlanText(json).plan.title, 'Harbour Cafe');
  assert.equal(parsePlanText("Here's the plan:\n" + json + '\nGood luck!').plan.title, 'Harbour Cafe');
  assert.match(parsePlanText('With: Harbour Cafe\nCover:\n').error, /topic under "Cover:"/);
});

test('text is shown as text: HTML in a plan stays plain characters', () => {
  const p = parsePlanText('With: <img src=x onerror=alert(1)>\nCover:\n- <b>hi</b>').plan;
  assert.equal(p.title, '<img src=x onerror=alert(1)>');
  assert.equal(p.checklist[0].label, '<b>hi</b>');
});

test('underscores inside a handle stay; bold markers around words go', () => {
  const p = textToPlan('__With:__ Harbour Cafe\n**Cover:**\n- Fix IG handle | Is it @harbourcafe__ ?\nConfirm:\n- Instagram @harbourcafe__ correct?');
  assert.equal(p.title, 'Harbour Cafe');
  assert.equal(p.toConfirm[0], 'Instagram @harbourcafe__ correct?');
  assert.equal(p.checklist[0].say, 'Is it @harbourcafe__ ?');
});

test('a plan with no follow-up still gets a draft to edit', () => {
  const p = cleanPlan(textToPlan('With: Harbour Cafe\nCover:\n- Confirm address'));
  assert.match(p.followUp, /thanks for your time today/);
});

test('several topics or questions on one line, split by semicolons', () => {
  const r = parsePlanText('With: Harbour Cafe\nCover: Reassure first; Confirm address; Close / park\nConfirm: Saturday closed?; Right address: 12a or 12?');
  assert.deepEqual(r.plan.checklist.map(c => c.label), ['Reassure first', 'Confirm address', 'Close / park']);
  assert.deepEqual(r.plan.toConfirm, ['Saturday closed?', 'Right address: 12a or 12?']);
});

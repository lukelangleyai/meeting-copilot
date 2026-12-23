// Real-sounding phrases from a meeting, run through the same path a heard line takes (hearLine), against the sample plan.
// There are no speaker labels, so Luke's own lines must not pop the client's cards or land in the answer boxes.
// The phrase set lives in tests/fixtures/trigger-phrases.json: add a line whenever the app gets one wrong in a meeting.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as MC from './mc.js';
import { SAMPLE } from '../../src/plan.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const phrases = JSON.parse(fs.readFileSync(path.join(root, 'tests/fixtures/trigger-phrases.json'), 'utf8'));
const PLAN = MC.cleanPlan(SAMPLE);
const T0 = 1_800_000_000_000;
const meeting = () => Object.assign(MC.newMeeting(T0), { consent: true });

test('the phrase set is there and every card it names is in the sample plan', () => {
  assert.ok(phrases.objections.length >= 30 && phrases.answers.length >= 5);
  const titles = new Set(PLAN.objections.map(o => o.title));
  for (const p of phrases.objections) if (p.card !== null) assert.ok(titles.has(p.card), `"${p.card}" is not a card in the sample plan`);
});

// A fresh meeting for each line, so the 45-second card rest never hides a card.
for (const p of phrases.objections) {
  test(`card: "${p.text}" → ${p.card ?? 'no card'} (${p.why})`, () => {
    const r = MC.hearLine(meeting(), PLAN, p.text, 'typed', T0 + 1000);
    assert.equal(r.card ? r.card.title : null, p.card);
  });
}

for (const a of phrases.answers) {
  test(`answer: ${a.why}`, () => {
    const M = meeting();
    a.heard.forEach((line, i) => MC.hearLine(M, PLAN, line, 'typed', T0 + i * 1000));
    for (const [i, want] of Object.entries(a.expect)) assert.equal(M.answers[i] || '', want, `box ${i}`);
  });
}

/* ---------- the guards on their own ---------- */
test('offered: Luke offering to do it, not the client asking', () => {
  const at = (s, w) => { const t = MC.tokens(s); return MC.offered(t, t.findIndex(x => x.w === w)); };
  assert.equal(at("I'll send it through", 'send'), true);
  assert.equal(at('ill send it through', 'send'), true, 'speech drops the apostrophe');
  assert.equal(at('let me email it', 'email'), true);
  assert.equal(at('happy to send it', 'send'), true);
  assert.equal(at('can I get it sent', 'sent'), false, '"can I" asks');
  assert.equal(at("I'd like you to send it", 'send'), false, 'wanting it is asking');
  assert.equal(at('send it', 'send'), false);
  assert.equal(MC.offered(MC.tokens('send'), undefined), false, 'no matched word');
});

test('negated: "not", "no" and "don\'t need" right before the match', () => {
  const neg = (s, w) => { const t = MC.tokens(s); const content = t.map((x, i) => x.f ? -1 : i).filter(i => i >= 0); return MC.negated(t, content, content.findIndex(i => t[i].w === w)); };
  assert.equal(neg("I don't need it in writing", 'writ'), true);
  assert.equal(neg('not busy', 'busy'), true);
  assert.equal(neg('I am busy', 'busy'), false);
});

test('fit: objection guard skips offers and negatives, watch-outs and plain matching ignore it', () => {
  const t = MC.tokens("I'll email it to you tonight");
  assert.equal(MC.fit(t, 'email', true), 0);
  assert.ok(MC.fit(t, 'email', false) > 0);
  assert.ok(MC.fit(MC.words('can you email it'), 'email', true) > 0, 'plain word stems still work');
});

test('an answer that says the question back doesn\'t make the question sound like Luke reading', () => {
  const plan = MC.cleanPlan({ title: 'T', checklist: [{ label: 'a' }], objections: [{ title: 'How long does it take?', answer: 'How long does it take? About a week.', triggers: ['up and running'] }] });
  assert.equal(MC.hearLine(meeting(), plan, 'so how long does it take', 'speech', T0 + 1000).card?.title, 'How long does it take?');
  assert.equal(MC.hearLine(meeting(), plan, 'how long does it take well about a week', 'speech', T0 + 1000).card, null, 'reading the answer out');
});

test('scripted: Luke reading his own plan line, not a client line sharing a word', () => {
  const say = PLAN.checklist.find(c => MC.words(c.say || '').length >= 3).say;
  assert.equal(MC.scripted(PLAN, say), true);
  assert.equal(MC.scripted(PLAN, 'how much is it'), false);
  assert.equal(MC.scripted(PLAN, 'hi'), false, 'too short to tell');
});

test('a question gives up after three lines with no answer-like reply', () => {
  const M = meeting();
  ['is the address 12 or 12A?', 'is it on google?', 'what do you mean?', 'how come?'].forEach((t, i) => MC.hearLine(M, PLAN, t, 'speech', T0 + i * 1000));
  assert.deepEqual(M.answers, {});
  assert.deepEqual(M.wait, {});
});

test('the reply wait survives a reload (it is in the backup)', () => {
  const M = meeting(); MC.hearLine(M, PLAN, 'is the address 12 or 12A?', 'speech', T0);
  const m = MC.parseDraft(JSON.parse(JSON.stringify({ title: 't', m: M }))).m;
  assert.equal(m.wait[0].from, 0);
  MC.hearLine(m, PLAN, 'twelve a', 'speech', T0 + 2000);
  assert.equal(m.answers[0], 'twelve a');
});

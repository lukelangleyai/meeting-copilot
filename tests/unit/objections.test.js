// Objections in everyday words: the right card pops on the line that raises it, and nothing pops on small talk or on
// Luke's own reassurances. The wordings are in objection-cases.js; add a line whenever a real meeting gets one wrong.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as MC from './mc.js';
import { TERSE_PLAN, OBJECTIONS, QUIET, OTHER_PLAN, HOLDOUT, BLIND } from './objection-cases.js';

const T0 = 1_800_000_000_000;
const meeting = () => Object.assign(MC.newMeeting(T0), { consent: true });
const PLAN = MC.parsePlanText(TERSE_PLAN).plan, OTHER = MC.parsePlanText(OTHER_PLAN).plan;
// a fresh meeting for each line, so the 45-second card rest never hides a card
const cardFor = (plan, text) => { const r = MC.hearLine(meeting(), plan, text, 'speech', T0 + 1000); return r.card ? r.card.title : null; };
const misses = (plan, cases) => cases.filter(([t, want]) => cardFor(plan, t) !== want).map(([t, want]) => `${t} -> ${cardFor(plan, t)} (want ${want})`);

test('each card in a short plan is matched to the objection it answers', () => {
  const fams = MC.cardFamilies(PLAN);
  const ids = o => fams.get(o).map(f => f.id).join(',');
  const by = Object.fromEntries(PLAN.objections.map(o => [o.title, ids(o)]));
  assert.equal(by['How much is it?'], 'price');
  assert.equal(by['Do you need my password?'], 'access');
  assert.equal(by["I'm too busy right now"], 'busy');
  assert.equal(by['Why is it free?'], 'trust');
  assert.equal(by["What if it doesn't work?"], 'proof');
  assert.equal(by['I already have someone for that'], 'someone');
});

test('everyday wordings of common objections pop the right card (short plan)', () => {
  const m = misses(PLAN, OBJECTIONS);
  assert.ok(m.length <= 2, 'missed:\n' + m.join('\n'));
});

test('the same with the cards titled differently, wordings not tuned against', () => {
  const m = misses(OTHER, HOLDOUT);
  assert.ok(m.length <= 3, 'missed:\n' + m.join('\n'));
});

test('wordings written blind, with speech-to-text slips', () => {
  const m = misses(PLAN, BLIND);
  assert.ok(m.length <= 3, 'missed:\n' + m.join('\n'));
});

test('small talk, her answers and Luke\'s own reassurances pop nothing', () => {
  for (const plan of [PLAN, OTHER]) {
    const wrong = QUIET.filter(t => cardFor(plan, t)).map(t => `${t} -> ${cardFor(plan, t)}`);
    assert.deepEqual(wrong, []);
  }
});

test('Luke offering, or asking her for something, is not her objection', () => {
  for (const t of ['do you want me to email it to you', "I'll put it all in writing for you", 'could you send me a screenshot of your google numbers',
    "I'm taking a few notes on my phone", "there's no contract", "you won't need to give me any passwords", "it won't cost you anything",
    'mind if I record a quick voice note for myself'])
    assert.equal(cardFor(PLAN, t), null, t);
});

test('a half-heard "how much…" waits for the rest: it may be "how much time"', () => {
  const M = meeting();
  assert.equal(MC.checkObjections(M, PLAN, 'so how much', false, T0 + 1000), null, 'partial speech, could go either way');
  assert.equal(MC.checkObjections(M, PLAN, 'so how much time will', false, T0 + 1500).title, 'How long does it take?');
  assert.equal(MC.checkObjections(meeting(), PLAN, 'so how much', true, T0 + 2000).title, 'How much is it?', 'said and finished');
  assert.equal(MC.checkObjections(meeting(), PLAN, 'how much would it', false, T0 + 2000).title, 'How much is it?', 'enough heard to be sure');
});

test('a whole conversation: each card pops on her line, not on the lines around it', () => {
  // [line, card expected on that line or null]
  const convo = [
    ['mind if I use my notes app while we chat', null], ['yeah no worries', null],
    ['nothing changes without your okay you stay in control', null], ['good', null],
    ['hang on is that thing recording us', 'Are you recording this?'],
    ['no audio is saved it just turns speech into notes', null], ['oh okay', null],
    ['is it 12a or 12 Example Ave', null], ['12a', null],
    ['so what sort of money are we talking', 'How much is it?'],
    ["nothing to start it's a free pilot you only pay after it's proven", null],
    ["there's got to be a catch", 'Why is it free?'],
    ['I want a before and after I can show other businesses', null],
    ['would you need my log in for google', 'Do you need my password?'],
    ['no password ever you stay the owner', null],
    ['we had a guy do our google before and it went nowhere', "We've tried this before"],
    ['fair enough what happened last time', null], ['he just took the money', null],
    ['look I need to run it past my husband', 'I need to think about it'],
    ['of course what would you want to see', null], ['can you email me something', 'Can you send it in writing?'],
    ["happy to I'll send a short recap tonight", null], ['great thanks', null]
  ];
  const M = meeting(), got = [];
  convo.forEach(([line], i) => { const r = MC.hearLine(M, PLAN, line, 'speech', T0 + i * 4000); got.push(r.card ? r.card.title : null); });
  const wrong = convo.map(([line, want], i) => got[i] === want ? null : `"${line}": got ${got[i]}, want ${want}`).filter(Boolean);
  assert.deepEqual(wrong, []);
});

// Two pretend meetings spoken by two voices and heard through the phone's real speech recognition (emulator), as the
// phone wrote them down. Each card has to pop on her line, not a line later when Luke is already answering.
const replay = (plan, convo) => {
  const M = meeting(), got = [];
  convo.forEach(([line], i) => { const r = MC.hearLine(M, plan, line, 'speech', T0 + i * 3000); got.push(r.card ? r.card.title : null); });
  return convo.map(([line, want], i) => got[i] === want ? null : `"${line}": got ${got[i]}, want ${want}`).filter(Boolean);
};
test('emulator meeting 1 (short plan): seven objections, each card on her line', () => {
  assert.deepEqual(replay(PLAN, [
    ['mind if I use my notes app while we chat', null], ['it just prompts me', null], ["yeah that's fine", null],
    ['nothing changes without your okay', null], ['you stay in control', null],
    ['hang on is your phone actually recording what I say', 'Are you recording this?'], ['no audio saved', null],
    ['it just turns speech into notes', null], ['ok', null], ['so what am I up for cost-wise', 'How much is it?'],
    ['nothing to start', null], ["it's a free pilot you only pay after its proven", null], ['really', null],
    ["so what's the Catch then", 'Why is it free?'], ['I want to be for an after I can show other businesses', null],
    ['would you need to log into my Google account', 'Do you need my password?'], ['no password ever', null], ['you stay the owner', null],
    ['to be honest we paid someone last year and got nothing out of it', "We've tried this before"], ['fear enough', null],
    ['what happened last time', null], ['he just disappeared', null], ["look I'm a bit flat out today", "I'm too busy right now"],
    ['no stress we can park it', null], ['too minutes now the rest whenever suits', null],
    ["I'd also want to talk it over with my husband", 'I need to think about it'], ['of course', null], ['what would you want to see', null],
    ['can you just email me the details', 'Can you send it in writing?'], ['happy to', null], ["I'll send a short recap tonight", null], ['great thanks', null]
  ]), []);
});
test('emulator meeting 2 (cards titled differently): misheard words, each card on her line', () => {
  assert.deepEqual(replay(OTHER, [
    ['thanks for having me', null], ['I take a few notes on my phone alright', null], ['sure', null],
    ["sorry it's a bit hectic in here today", null], ["no worries I'll be quick", null], ['is your best number still the one ending in 412', null],
    ['yep that still the one', null], ['before we go on how much is all this going to run me', "What's it cost?"], ['nothing upfront', null],
    ["it's a free pilot", null], ['nobody works for freedo', null], ['what do you get out of it', 'Why free?'],
    ['I want a case study I can show other cafes', null], ['okay', null], ["and I don't want to hand over my Google password", 'Is my login safe?'],
    ["you won't need to", null], ['I never ask for passwords', null], ['am I signing up to anything long-term', 'Am I locked in?'],
    ['no lock in', null], ['stop anytime', null], ['and how long until I actually notice a difference', 'How long?'],
    ['usually a few weeks', null], ['20 minutes of your time today', null],
    ['my daughter looks after our Instagram and the website already', 'Got someone already'], ['great I can send her the list', null],
    ['can you shoot it through in an email so I can read it later', 'Email me'], ["we'll do tonight", null], ['thanks so much', null]
  ]), []);
});

test('watch-outs get no everyday wordings; a card names its own family before one that only mentions it', () => {
  const plan = { objections: [{ title: 'Watch-out: prices', watch: true, triggers: ['price list'] }, { title: 'Is there a contract?', triggers: ['how much to cancel'] },
    { title: 'How much?', triggers: [] }] };
  const fams = MC.cardFamilies(plan);
  assert.deepEqual(fams.get(plan.objections[0]), undefined, 'watch-outs are left out');
  assert.deepEqual(fams.get(plan.objections[1]).map(f => f.id), ['contract']);
  assert.ok(fams.get(plan.objections[2]).some(f => f.id === 'price'), 'the title wins over another card\'s phrase');
});

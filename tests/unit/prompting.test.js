// What pops up and what ticks itself during the meeting.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as MC from './mc.js';
import { SAMPLE } from '../../src/plan.js';

const PLAN = MC.cleanPlan(SAMPLE);
const T0 = 1_800_000_000_000;
const meeting = () => Object.assign(MC.newMeeting(T0), { consent: true });
// what addChunk does: hearLine keeps the line and checks it together with the line before; replies go into the boxes
function hear(plan, M, text, now) {
  const r = MC.hearLine(M, plan, text, 'speech', now);
  for (const { item, reply } of r.replies) MC.prefillAnswers(M, plan, item, reply);
  return r;
}

/* ---------- answer cards ---------- */
test('a card pops, is logged for the notes with its time, then rests for 45 seconds', () => {
  const M = meeting();
  const card = MC.checkObjections(M, PLAN, 'how much is it', true, T0 + 65000);
  assert.equal(card.title, 'How much?');
  assert.deepEqual(M.objHits, [{ title: 'How much?', t: 65 }]);
  assert.equal(MC.checkObjections(M, PLAN, 'how much is it', true, T0 + 100000), null, 'still resting');
  assert.equal(M.objHits.length, 1, 'not logged twice');
  assert.equal(MC.checkObjections(M, PLAN, 'how much is it', true, T0 + 65000 + MC.CARD_COOLDOWN + 1).title, 'How much?');
  assert.equal(M.objHits.length, 2);
});

test('partial speech pops a card but is not logged (the final text will be)', () => {
  const M = meeting();
  assert.equal(MC.checkObjections(M, PLAN, 'how much', false, T0).title, 'How much?');
  assert.deepEqual(M.objHits, []);
  assert.equal(MC.checkObjections(M, PLAN, 'how much is it', true, T0 + 2000), null, 'card already showing');
  assert.deepEqual(M.objHits.map(o => o.title), ['How much?'], 'but the final text logs it');
});

test('if the best card was just shown, the next best one shows instead', () => {
  const M = meeting();
  M.shown['What are the tiers?'] = T0;
  assert.equal(MC.checkObjections(M, PLAN, 'what packages do you have and what is included', true, T0 + 1000).title, 'What do I get?');
  assert.deepEqual(M.objHits.map(o => o.title), ['What are the tiers?'], 'the notes log the best fit, not the one shown');
});

test('nothing said that matches: no card, nothing logged', () => {
  const M = meeting();
  assert.equal(MC.checkObjections(M, PLAN, 'lovely weather today', true, T0), null);
  assert.deepEqual(M.objHits, []);
  assert.equal(MC.checkObjections(M, { checklist: [] }, 'how much', true, T0), null, 'a plan with no cards');
});

test('cards with bullet points stay up longer', () => {
  assert.equal(MC.cardTimeout({ points: ['a'] }), 60000);
  assert.equal(MC.cardTimeout({ points: [] }), 30000);
  assert.equal(MC.cardTimeout({}), 30000);
});

/* ---------- checklist ---------- */
test('asking the question marks the item heard; the reply after it ticks it', () => {
  const M = meeting();
  let r = hear(PLAN, M, 'Is it 12 or 12A Example St?', T0 + 1000);
  assert.deepEqual(r.ticked, []);
  assert.equal(M.heard.address, 1);
  assert.equal(M.done.address, undefined);
  r = hear(PLAN, M, "It's 12a, the website is wrong", T0 + 5000);
  assert.deepEqual(r.ticked.map(x => x.item.id), ['address']);
  assert.deepEqual(r.replies.map(x => [x.item.id, x.reply.text]), [['address', "It's 12a, the website is wrong"]]);
  assert.equal(M.answers[0], "It's 12a, the website is wrong");
  assert.equal(M.done.address, 'auto');
  assert.equal(M.heard.address, undefined);
  assert.equal(MC.curItem(M, PLAN).id, 'saturday');
});

test('topics tick in any order: a conversation that jumps ahead still counts', () => {
  const M = meeting();
  hear(PLAN, M, 'can we screenshot your google numbers', T0);   // item 4, raised first
  hear(PLAN, M, 'sure', T0 + 1000);
  assert.equal(M.done.numbers, 'auto');
  hear(PLAN, M, 'open saturdays?', T0 + 2000);                  // item 2
  hear(PLAN, M, 'yes 7:30 till 11:30', T0 + 3000);
  assert.equal(M.done.saturday, 'auto');
  assert.equal(M.done.address, undefined, 'item 1 not raised yet: still open');
});

test('an item Luke tapped is his: auto-ticking leaves it alone', () => {
  const M = meeting();
  M.manual.address = true;
  hear(PLAN, M, 'what is the address', T0);
  hear(PLAN, M, '12a', T0 + 1000);
  assert.equal(M.done.address, undefined);
  assert.equal(M.heard.address, undefined);
});

test('curItem: first item not done, or nothing once all are done', () => {
  const M = meeting();
  assert.equal(MC.curItem(M, PLAN).id, 'address');
  for (const c of PLAN.checklist) M.done[c.id] = 'manual';
  assert.equal(MC.curItem(M, PLAN), undefined);
});

/* ---------- answer boxes ---------- */
test('each "still to confirm" question belongs to the checklist item it talks about', () => {
  const byItem = id => MC.confirmIndexes(PLAN, PLAN.checklist.find(c => c.id === id));
  assert.deepEqual(byItem('address'), [0]);
  assert.deepEqual(byItem('saturday'), [1]);
  assert.deepEqual(byItem('numbers'), [2]);
  assert.deepEqual(byItem('fixes'), []);
});

test('the reply fills the empty box, marked heard', () => {
  const M = meeting();
  const item = PLAN.checklist[0];
  assert.deepEqual(MC.prefillAnswers(M, PLAN, item, { text: "It's 12a" }), [0]);
  assert.equal(M.answers[0], "It's 12a");
  assert.equal(M.prefill[0], true);
});

test('never overwrites a typed answer, or a box Luke is typing in', () => {
  const M = meeting();
  M.answers[0] = '12a (typed)';
  assert.deepEqual(MC.prefillAnswers(M, PLAN, PLAN.checklist[0], { text: 'something else' }), []);
  assert.equal(M.answers[0], '12a (typed)');
  assert.deepEqual(MC.prefillAnswers(M, PLAN, PLAN.checklist[1], { text: 'yes' }, i => i === 1), []);
  assert.equal(M.answers[1], undefined);
  assert.deepEqual(MC.prefillAnswers(M, PLAN, PLAN.checklist[1], null), [], 'no reply heard');
});

test('long replies are cut to the box size', () => {
  const M = meeting();
  MC.prefillAnswers(M, PLAN, PLAN.checklist[0], { text: 'x'.repeat(500) });
  assert.equal(M.answers[0].length, 200);
});

/* ---------- speech results ---------- */
test('mergeFinal: repeats are skipped, resent longer phrases replace, typed lines are never merged', () => {
  const sp = t => ({ text: t, src: 'speech' });
  assert.equal(MC.mergeFinal(undefined, '', 'hello'), 'add');
  assert.equal(MC.mergeFinal(sp('Hello there'), 'Hello there', 'hello there'), 'skip');
  assert.equal(MC.mergeFinal(sp('we can do'), 'we can do', 'We can do the fixes'), 'replace');
  assert.equal(MC.mergeFinal(sp('we can do'), 'we can do', 'next week'), 'add');
  assert.equal(MC.mergeFinal({ text: 'hello', src: 'typed' }, 'hello', 'hello'), 'add');
  assert.equal(MC.mergeFinal(sp('we can do'), '', 'we can do more'), 'add', 'new session: nothing to extend');
});

test('restartDelay backs off: 0.25s, 1s, then 3s', () => {
  assert.deepEqual([0, 1, 2, 3, 10, -1].map(MC.restartDelay), [250, 1000, 3000, 3000, 3000, 250]);
});

/* ---------- meeting state ---------- */
test('elapsed counts to now while running, and stops at the end', () => {
  const M = meeting();
  assert.equal(MC.elapsed(M, T0 + 61500), 61);
  M.end = T0 + 120000;
  assert.equal(MC.elapsed(M, T0 + 999999), 120);
});

test('hasContent: nothing worth backing up until something is said, ticked or typed', () => {
  const M = meeting();
  assert.equal(MC.hasContent(M), false);
  for (const fill of [m => m.chunks.push({ t: 0, text: 'hi' }), m => { m.done.x = 'manual'; }, m => { m.interim = 'hal'; }, m => { m.answers[0] = '12a'; }]) {
    const m = meeting(); fill(m); assert.equal(MC.hasContent(m), true);
  }
  const m = meeting(); m.answers[0] = ''; assert.equal(MC.hasContent(m), false, 'an emptied box is not content');
});

/* ---------- answer buttons (speech missed the question) ---------- */
test('quickCards: answer cards with an answer, no watch-outs', () => {
  const titles = MC.quickCards(PLAN).map(o => o.title);
  assert.ok(titles.includes('How much?'));
  assert.ok(!titles.some(t => /watch-?out/i.test(t)), 'watch-outs stay under Facts');
});

test('a tapped card is logged for the notes once, and rests like a heard one', () => {
  const M = meeting(), o = MC.quickCards(PLAN)[0];
  MC.tapCard(M, o, T0 + 30000);
  assert.deepEqual(M.objHits, [{ title: o.title, t: 30 }]);
  MC.tapCard(M, o, T0 + 40000);
  assert.equal(M.objHits.length, 1, 'tapping twice in a row logs it once');
  assert.equal(MC.checkObjections(M, PLAN, o.triggers[0] || o.title, true, T0 + 50000), null, 'speech catching up does not pop it again');
});

/* ---------- plans with no trigger words (sent as a message) ---------- */
const TEXT_PLAN = MC.cleanPlan({ title: 'Harbour Cafe', checklist: [
  { id: 'a', label: 'Confirm address', say: 'Is it 12a or 12 Example St?' },
  { id: 'b', label: 'Confirm Saturday hours', say: 'Are you open Saturdays?' },
  { id: 'c', label: 'Baseline screenshot', say: 'Can I grab a screenshot of your Google profile?' }],
  toConfirm: ['Right address: 12a or 12?', 'Saturday hours: which is right?', 'Baseline screenshot sent?'] });

test('a topic with no trigger words gets them from its label (and house numbers in its prompt)', () => {
  assert.deepEqual(MC.autoKeywords('Confirm address', 'Is it 31a or 31 Example Ave?'), ['address', '31a']);
  assert.deepEqual(MC.autoKeywords('Confirm Saturday hours'), ['saturday', 'hours']);
  assert.deepEqual(TEXT_PLAN.checklist[2].keywords, ['baseline', 'screenshot']);
  assert.deepEqual(MC.cleanPlan(SAMPLE).checklist[0].keywords, SAMPLE.checklist[0].keywords, 'given words are kept as they are');
});

test('plan sent as a message: asking, then the reply, ticks the topic and fills its answer box', () => {
  const M = meeting();
  hear(TEXT_PLAN, M, 'Quick one, is your address 12a or just 12?', T0 + 1000);
  hear(TEXT_PLAN, M, "It's 12a", T0 + 4000);
  assert.equal(M.done.a, 'auto');
  assert.equal(M.answers[0], "It's 12a");
  hear(TEXT_PLAN, M, 'And on Saturday, are you open?', T0 + 9000);
  hear(TEXT_PLAN, M, "No, we're closed Saturdays", T0 + 12000);
  assert.equal(M.answers[1], "No, we're closed Saturdays");
});

test('ticked by hand: a reply just heard, or the next line, still fills the box', () => {
  const M = meeting();
  hear(TEXT_PLAN, M, 'so which one is right', T0 + 1000);
  hear(TEXT_PLAN, M, 'twelve a, the website is wrong', T0 + 3000);
  for (const { item, reply } of MC.tickByHand(M, TEXT_PLAN, 'a')) MC.prefillAnswers(M, TEXT_PLAN, item, reply);
  assert.equal(M.answers[0], 'twelve a, the website is wrong', 'reply already said');
  const M2 = meeting();
  MC.tickByHand(M2, TEXT_PLAN, 'b');
  hear(TEXT_PLAN, M2, 'closed on Saturdays', T0 + 5000);
  assert.equal(M2.answers[1], 'closed on Saturdays', 'reply after the tap');
});

test('ticked by hand never grabs the previous topic\'s answer', () => {
  const M = meeting();
  hear(TEXT_PLAN, M, 'is your address 12a or 12?', T0 + 1000);
  hear(TEXT_PLAN, M, "It's 12a", T0 + 3000);
  hear(TEXT_PLAN, M, 'and Saturday, are you open?', T0 + 6000);
  MC.tickByHand(M, TEXT_PLAN, 'b');
  assert.equal(M.answers[1], undefined, 'not "It\'s 12a"');
  hear(TEXT_PLAN, M, "No, we're closed Saturdays", T0 + 9000);
  assert.equal(M.answers[1], "No, we're closed Saturdays");
});

/* ---------- "still to confirm" questions with no topic of their own ---------- */
const LONE = MC.cleanPlan({ title: 'Harbour Cafe', checklist: [{ id: 'a', label: 'Confirm address', say: 'Is it 12a or 12?' }],
  toConfirm: ['Right address: 12a or 12?', 'Instagram @harbourcafe__ correct?', 'Owner name'] });

test('loneQuestions: questions no topic owns', () => {
  assert.deepEqual(MC.loneQuestions(LONE), [1, 2]);
});

test('a lone question fills from the reply after it comes up, not from the question itself', () => {
  const M = meeting();
  hear(LONE, M, 'and your instagram, is it harbourcafe with two underscores?', T0);
  assert.equal(M.answers[1], undefined, 'Luke\'s question is not the answer');
  const r = MC.hearLine(M, LONE, "yep that's the one, two underscores", 'speech', T0 + 3000);
  assert.deepEqual(r.filled.map(f => [f.i, f.reply.text]), [[1, "yep that's the one, two underscores"]]);
});

test('a lone question fills when the client brings it up themselves', () => {
  const M = meeting();
  const r = MC.hearLine(M, LONE, 'oh and the instagram handle is right by the way', 'speech', T0);
  assert.deepEqual(r.filled.map(f => f.i), [1]);
});

test('a lone question gives up after three lines with no answer', () => {
  const M = meeting();
  hear(LONE, M, 'is your instagram the one with underscores?', T0);
  for (const t of ['hmm let me see', 'hang on', 'the kettle is on']) hear(LONE, M, t, T0 + 1000);
  assert.equal(M.qAwait[1], undefined);
});

test('a passing mention doesn\'t tick a topic further ahead; an answer or a question does', () => {
  const M = meeting();
  hear(PLAN, M, 'most of our clients find us on instagram', T0);
  hear(PLAN, M, 'yeah it has been busy', T0 + 2000);
  assert.equal(M.done.fixes, undefined, 'item 3, just mentioned');
  hear(PLAN, M, 'can we screenshot your google numbers today', T0 + 4000);
  hear(PLAN, M, 'sure', T0 + 6000);
  assert.equal(M.done.numbers, 'auto', 'item 4, asked about');
});

test('pickAnswer: a tapped answer fills the box and, once the topic is answered, ticks it', () => {
  const M = meeting();
  assert.equal(MC.pickAnswer(M, TEXT_PLAN, 0, '12a').id, 'a');
  assert.equal(M.answers[0], '12a'); assert.equal(M.prefill[0], undefined); assert.equal(M.done.a, 'manual');
  assert.equal(MC.curItem(M, TEXT_PLAN).id, 'b');
});

test('one reply fills the one question it answers, not every empty box of the topic', () => {
  const plan = MC.cleanPlan({ title: 'Check-in', checklist: [{ id: 'all', label: 'Confirm details', keywords: ['address', 'name', 'saturday'] }],
    toConfirm: ['Right address: 12a or 12 Example Ave?', 'Business name still Harbour Cafe?', 'Saturday closed?'] });
  const M = meeting(), item = plan.checklist[0];
  assert.deepEqual(MC.prefillAnswers(M, plan, item, { text: 'yes harbour cafe' }), [1], 'a yes skips the A-or-B question');
  assert.deepEqual(MC.prefillAnswers(M, plan, item, { text: 'yes closed on saturdays' }), [2]);
  assert.deepEqual(MC.prefillAnswers(M, plan, item, { text: '12 example avenue' }), [0]);
  assert.equal(M.answers[0], '12 example avenue', 'her words are kept');
});

test('matchOption: numbers exact, words loose, ties name nothing', () => {
  const opts = ['31a', '31 Example Ave'];
  assert.equal(MC.matchOption(opts, '31 exampel'), '31 Example Ave');
  assert.equal(MC.matchOption(opts, 'it is 31 a'), '31a', 'speech splits "31a"');
  assert.equal(MC.matchOption(opts, 'thirty something'), '');
  assert.equal(MC.matchOption(['12', '12A'], '12'), '12');
  assert.equal(MC.matchOption(['Monday', 'Tuesday'], 'monday or tuesday'), '');
});

test('fitAnswer: what kind of reply each kind of question takes', () => {
  assert.equal(MC.fitAnswer('Right address: 12a or 12?', 'yes'), '');
  assert.equal(MC.fitAnswer('Right address: 12a or 12?', 'the second one'), 'the second one');
  assert.equal(MC.fitAnswer('Instagram correct?', 'yeah that one'), 'yeah that one');
  assert.equal(MC.fitAnswer('Instagram correct?', 'we are closed sunday'), '');
  assert.equal(MC.fitAnswer('Owner name', 'Sam'), 'Sam');
});

/* A real run through the Android speech service (emulator, two voices), names changed. The address question came out
   misheard ("12 or 12 curve Avenue"), so the reply line is the first to name the topic. */
const CHECKIN = `With: Harbour Lash Studio — friendly check-in
Where: 12 Example Ave
Cover:
- Reassure first | Nothing changes without your OK, you stay in control.
- Confirm address | Is it 12A or 12 Example Ave?
- Confirm Saturday hours | Google says Sat 9–1, website says closed. Which is right?
- Baseline screenshot | Screenshot of Google numbers, last 30 days
- Confirm Instagram | Is Instagram still your main page?
- Close / park | I'll send a recap.
Answers:
Q: How much is it?
A: Nothing to start. It's a free pilot; you only pay after it's proven.
Also: what does it cost, how much will this cost
Q: Do you need my password?
A: No password, ever. Manager access later, and only if you're happy.
Also: password, login details
Confirm:
- Right address: 12a or 12 Example Ave?
- Saturday hours: open or closed?
- Baseline screenshot sent?
- Instagram still the main page?`;
function checkin(lines) {
  const plan = MC.parsePlanText(CHECKIN).plan, M = meeting(), cards = [];
  lines.forEach((t, i) => { const x = hear(plan, M, t, T0 + i * 5000); if (x.card) cards.push(x.card.title); });
  return { plan, M, cards };
}
test('a whole check-in as the phone heard it: topics tick, each box gets its own reply, both cards pop', () => {
  const lines = ['mind if I use my notes app while we chat', "it just prompts me so I don't forget anything", 'yeah no worries',
    'nothing changes without your okay', 'you stay in control the whole time', 'okay good',
    'is it 12 or 12 curve Avenue', '12A Avenue', 'the websites wrong',
    'Google says Saturday lying to one but the website says closed', 'which is right', 'we are closed on Saturdays now',
    'so how much is this going to cost me', 'nothing to start', "it's a free pilot and you only pay after its proven",
    'could you send me a screenshot of your Google numbers for the last 30 days', 'yeah I can do that tonight',
    'and is Instagram still your main page', "yes that's the main one",
    'do you need my password for any of this', 'word ever', "manager access later and only if you're happy",
    'great', "I'll send you a recap", 'thanks for your time'];
  const { plan, M, cards } = checkin(lines);
  assert.deepEqual(plan.checklist.filter(c => !M.done[c.id]).map(c => c.label), [], 'every topic ticked');
  assert.deepEqual(Object.values(M.answers), ['12A Avenue', 'we are closed on Saturdays now', 'yeah I can do that tonight', "yes that's the main one"]);
  assert.deepEqual(cards, ['How much is it?', 'Do you need my password?']);
});

test('the same check-in heard another way: the reply names the street but not the topic; the recap is the last line', () => {
  const lines = ['mind if I use my notes app while we chat', 'yeah no worries', 'nothing changes without your okay',
    'you stay in control the whole time', 'okay good', 'is it 12 or 12 currama Avenue', '12 karawa Avenue', 'the websites wrong',
    'Google says Saturday nine to one but the website says closed', 'which is right', 'we are closed on Saturdays now',
    'could you send me a screenshot of your Google numbers for the last 30 days', 'yeah I can do that tonight',
    'and is Instagram still your main page', "yes that's the main one", 'great', "I'll send you a recap"];
  const { plan, M } = checkin(lines);
  assert.equal(M.answers[0], '12 karawa Avenue');
  assert.equal(M.answers[1], 'we are closed on Saturdays now');
  const notes = MC.buildNotes(M, plan, T0 + 120000);
  assert.ok(!/✗/.test(notes.notes || notes), 'every topic counts as covered once the meeting ends:\n' + (notes.notes || notes));
});

// Today's real check-in (names changed), as the phone heard it. Two misses fixed: "Saturday closed" is her reply even
// when "closed" is one of the topic's words, and a topic no longer listens for another topic's words ("Google",
// "screenshots"), so the parked screenshot box stays empty and her Instagram "Yes" lands in the Instagram box only.
const CHECKIN2 = `With: Harbour Lash Studio — friendly check-in
Cover:
- Reassure first | Nothing scary, no changes without your OK. You're in control the whole time.
- Baseline screenshot | Screenshot of Google numbers, last 30 days, so we can prove the fixes helped. Screenshot first, fixes second.
- Confirm address | Is it 12a or 12 Example Ave?
- Confirm Saturday hours | Google says Saturday 7:30–11:30, website says closed. Which is right?
- Confirm Instagram | Google links the wrong Instagram. Is @harbourlash__ the right one?
- Close / park | If screenshots feel too much today, no stress, we can park it.
Confirm:
- Right address: 12a or 12 Example Ave?
- Saturday hours — which is right?
- Instagram @harbourlash__ correct?
- Baseline screenshot sent?`;
const CHECKIN2_HEARD = ["Okay so nothing scary no changes today without using the first you're in control the whole time",
  "Baseline screenshots of Google novels so it's the last 30 days so we can prove if fix this help screenshots first fix this second",
  'Is it 12a or 12 Exam B have', '12 Exampy Ave', 'Google says Saturday 7 30 till 11 30 websites has closed which is right', 'Saturday closed',
  'Google links the wrong Instagram is at the harbour lash underscore underscore the right one yes it is', 'Yes',
  "Okay your screenshots feel too much today no stress we can park it", "That's fine"];
const runCheckin = (plan, lines) => { const M = meeting(); lines.forEach((t, i) => hear(plan, M, t, T0 + i * 5000)); return M; };
test('real check-in: Saturday "closed" is caught, the parked screenshot stays empty, one "Yes" fills one box', () => {
  const plan = MC.parsePlanText(CHECKIN2).plan;
  assert.ok(!plan.checklist.find(c => c.label === 'Confirm Instagram').keywords.includes('google'), 'no other topic\'s words');
  assert.ok(!plan.checklist.find(c => c.label === 'Close / park').keywords.includes('screenshots'));
  const M = runCheckin(plan, CHECKIN2_HEARD);
  assert.deepEqual(M.answers, { 0: '12 Exampy Ave', 1: 'Saturday closed', 2: 'Yes' });
  assert.deepEqual(plan.checklist.filter(c => !M.done[c.id]).map(c => c.label), []);
});
test('real check-in, the same with keywords set by the assistant: "closed" as a keyword still lets "Saturday closed" in', () => {
  const plan = MC.parsePlanText(CHECKIN2).plan;
  plan.checklist.find(c => c.label === 'Confirm Saturday hours').keywords = ['saturday', 'closed', '7:30', 'hours'];
  assert.equal(runCheckin(plan, CHECKIN2_HEARD).answers[1], 'Saturday closed');
  assert.equal(MC.looksLikeAnswer(plan, 'and saturdays', { keywords: ['saturday', 'closed'] }), false, 'still: just the topic word is my prompt');
});
test('the emulator replay of that check-in, spoken by two voices', () => {
  const M = runCheckin(MC.parsePlanText(CHECKIN2).plan, ['ok so nothing scary', 'no changes to day without your ok', 'your in control the whole time',
    'baseline screenshot of your Google numbers the last 30 days so we can prove the fixes helped', 'screenshot first fix a second',
    'is it 12A or 12 example Avenue', '12 example Avenue', 'Google says Saturday 7:30 till 11:30 the website says closed', 'which is right',
    'Saturday closed', 'Google links the wrong Instagram', 'is at Harbor lash_underscore the right one', 'yes',
    'ok if screenshots feel too much today no stress we can park it', "that's fine"]);
  assert.deepEqual(M.answers, { 0: '12 example Avenue', 1: 'Saturday closed', 2: 'yes' });
});

test('bestOption: street abbreviations and sound-alike names', () => {
  assert.equal(MC.matchOption(['12a', '12 Example Ave'], '12 exampel avenue'), '12 Example Ave');
  assert.equal(MC.bestOption(['12a', '12 Kurrawa Ave'], '12 karawa avenue').got, 3);
  assert.equal(MC.matchOption(['Kurrawa', 'Burleigh'], 'currama'), '', 'a different consonant is a different word');
});

test('the same check-in, messier: topics out of order, short prompts of mine are not her replies', () => {
  const lines = ['mind if I use my notes app while we chat', 'sure go for it', 'just so you know nothing changes unless you say so',
    'your in control', 'good to know', "so what's the damage", 'what does all this cost', 'nothing to stop',
    "it's a free pilot and you only pay after its proven", 'oh nice', "by the way we've moved out Instagram the old ones did",
    'ah so is Instagram still your main page', 'no we use the new one now', 'got it', 'and the address Google has 12', 'is that right',
    "no it's just 12 not 12 though", 'and Saturdays', "we don't open Saturdays anymore",
    'could you send me a screenshot of your Google numbers when you get a chance', "I'm flat out this week maybe next week",
    'no stress we can park it', "I'll send you a recap"];
  const { M, cards } = checkin(lines);
  assert.deepEqual(M.answers, { 0: "no it's just 12 not 12 though", 1: "we don't open Saturdays anymore", 3: 'no we use the new one now' });
  assert.deepEqual(cards, ['How much is it?']);
});

test('a different plan and conversation (café follow-up): common words tick nothing, times and "want me to…" work', () => {
  const plan = MC.parsePlanText(`With: Harbour Cafe — follow-up visit
Cover:
- Confirm phone number | Google's number ends in 412. Still the best one?
- Weekday opening time | 6:30 or 7?
- Review replies | Offer to draft replies for her to approve
- Agree next step | Drafts by Friday
Answers:
Q: How long does it take?
A: About two weeks to see the first changes.
Also: how long, how quickly, when will I see
Q: Is there a contract?
A: No contract. Free pilot, stop any time.
Also: sign anything, lock in, contract
Confirm:
- Best phone number?
- Weekdays: 6:30 or 7?
- Happy for us to draft review replies?`).plan;
  const M = meeting(), cards = [];
  ['thanks for making time', "I'll keep it quick", "no worries it's quiet this arvo", 'your phone number on Google ends in 412',
    'is that still the best number', 'actually thats the old landline', 'use the mobile it ends in h89',
    'and weak days do you open at 6:30 or 7', '6 30 Monday to Friday', 'how long does all of this take roughly',
    'about two weeks to see the first changes', "you've got a few reviews with no reply", 'want me to draft replies for you to approve',
    'you that should be great', 'do I have to sign anything like a contract', 'no contract', "it's a free pilot you can stop any time",
    "so next step I'll send the drafts by Friday", 'thanks']
    .forEach((t, i) => { const x = hear(plan, M, t, T0 + i * 5000); if (x.card) cards.push(x.card.title); });
  assert.equal(M.answers[1], '6 30 Monday to Friday');
  assert.equal(M.answers[2], 'you that should be great');
  assert.ok(/mobile/.test(M.answers[0]), M.answers[0]);
  assert.deepEqual(cards, ['How long does it take?', 'Is there a contract?']);
  assert.deepEqual(plan.checklist.filter(c => !M.done[c.id]).map(c => c.label), []);
});

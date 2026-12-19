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
  assert.deepEqual(MC.autoKeywords('Confirm address', 'Is it 31a or 31 Crombie Ave?'), ['address', '31a']);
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

// What pops up and what ticks itself during the meeting.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const MC = require('../../logic.js');
const { SAMPLE } = require('../../plans.js');

const PLAN = MC.cleanPlan(SAMPLE);
const T0 = 1_800_000_000_000;
const meeting = () => Object.assign(MC.newMeeting(T0), { consent: true });
// what addChunk does: keep the line, then check it together with the line before (phrases split across results)
function hear(plan, M, text, now) {
  const prev = M.chunks.length ? M.chunks[M.chunks.length - 1].text : '';
  M.chunks.push({ t: MC.elapsed(M, now), text, src: 'speech' });
  const win = prev + ' ' + text;
  return { ticked: MC.checkChecklist(plan, M, win), card: MC.checkObjections(plan, M, win, true, now) };
}

/* ---------- answer cards ---------- */
test('a card pops, is logged for the notes with its time, then rests for 45 seconds', () => {
  const M = meeting();
  const card = MC.checkObjections(PLAN, M, 'how much is it', true, T0 + 65000);
  assert.equal(card.title, 'How much?');
  assert.deepEqual(M.objHits, [{ title: 'How much?', t: 65 }]);
  assert.equal(MC.checkObjections(PLAN, M, 'how much is it', true, T0 + 100000), null, 'still resting');
  assert.equal(M.objHits.length, 1, 'not logged twice');
  assert.equal(MC.checkObjections(PLAN, M, 'how much is it', true, T0 + 65000 + MC.CARD_COOLDOWN + 1).title, 'How much?');
  assert.equal(M.objHits.length, 2);
});

test('partial speech pops a card but is not logged (the final text will be)', () => {
  const M = meeting();
  assert.equal(MC.checkObjections(PLAN, M, 'how much', false, T0).title, 'How much?');
  assert.deepEqual(M.objHits, []);
  assert.equal(MC.checkObjections(PLAN, M, 'how much is it', true, T0 + 2000), null, 'card already showing');
  assert.deepEqual(M.objHits.map(o => o.title), ['How much?'], 'but the final text logs it');
});

test('if the best card was just shown, the next best one shows instead', () => {
  const M = meeting();
  M.shown['What are the tiers?'] = T0;
  assert.equal(MC.checkObjections(PLAN, M, 'what packages have you got', true, T0 + 1000).title, 'What do I get?');
  assert.deepEqual(M.objHits.map(o => o.title), ['What are the tiers?'], 'the notes log the best fit, not the one shown');
});

test('nothing said that matches: no card, nothing logged', () => {
  const M = meeting();
  assert.equal(MC.checkObjections(PLAN, M, 'lovely weather today', true, T0), null);
  assert.deepEqual(M.objHits, []);
  assert.equal(MC.checkObjections({ checklist: [] }, M, 'how much', true, T0), null, 'a plan with no cards');
});

test('cards with bullet points stay up longer', () => {
  assert.equal(MC.cardTimeout({ points: ['a'] }), 60000);
  assert.equal(MC.cardTimeout({ points: [] }), 30000);
  assert.equal(MC.cardTimeout({}), 30000);
});

/* ---------- checklist ---------- */
test('asking the question marks the item heard; the reply after it ticks it', () => {
  const M = meeting();
  let r = hear(PLAN, M, 'Is it 31 or 31a Crombie?', T0 + 1000);
  assert.deepEqual(r.ticked, []);
  assert.equal(M.heard.address, 1);
  assert.equal(M.done.address, undefined);
  r = hear(PLAN, M, "It's 31a, the website is wrong", T0 + 5000);
  assert.deepEqual(r.ticked.map(x => [x.item.id, x.reply.text]), [['address', "It's 31a, the website is wrong"]]);
  assert.equal(M.done.address, 'auto');
  assert.equal(M.heard.address, undefined);
  assert.equal(MC.curItem(PLAN, M).id, 'saturday');
});

test('only the current item and the one after can tick themselves', () => {
  const M = meeting();
  hear(PLAN, M, 'can we screenshot your google numbers', T0);   // item 4
  hear(PLAN, M, 'sure', T0 + 1000);
  assert.equal(M.done.numbers, undefined);
  hear(PLAN, M, 'open saturdays?', T0 + 2000);                  // item 2: next after current
  hear(PLAN, M, 'yes 7:30 till 11:30', T0 + 3000);
  assert.equal(M.done.saturday, 'auto');
});

test('an item Luke tapped is his: auto-ticking leaves it alone', () => {
  const M = meeting();
  M.manual.address = true;
  hear(PLAN, M, 'what is the address', T0);
  hear(PLAN, M, '31a', T0 + 1000);
  assert.equal(M.done.address, undefined);
  assert.equal(M.heard.address, undefined);
});

test('curItem: first item not done, or nothing once all are done', () => {
  const M = meeting();
  assert.equal(MC.curItem(PLAN, M).id, 'address');
  for (const c of PLAN.checklist) M.done[c.id] = 'manual';
  assert.equal(MC.curItem(PLAN, M), undefined);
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
  assert.deepEqual(MC.prefillAnswers(PLAN, M, item, { text: "It's 31a" }), [0]);
  assert.equal(M.answers[0], "It's 31a");
  assert.equal(M.prefill[0], true);
});

test('never overwrites a typed answer, or a box Luke is typing in', () => {
  const M = meeting();
  M.answers[0] = '31a (typed)';
  assert.deepEqual(MC.prefillAnswers(PLAN, M, PLAN.checklist[0], { text: 'something else' }), []);
  assert.equal(M.answers[0], '31a (typed)');
  assert.deepEqual(MC.prefillAnswers(PLAN, M, PLAN.checklist[1], { text: 'yes' }, i => i === 1), []);
  assert.equal(M.answers[1], undefined);
  assert.deepEqual(MC.prefillAnswers(PLAN, M, PLAN.checklist[1], null), [], 'no reply heard');
});

test('long replies are cut to the box size', () => {
  const M = meeting();
  MC.prefillAnswers(PLAN, M, PLAN.checklist[0], { text: 'x'.repeat(500) });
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
  for (const fill of [m => m.chunks.push({ t: 0, text: 'hi' }), m => { m.done.x = 'manual'; }, m => { m.interim = 'hal'; }, m => { m.answers[0] = '31a'; }]) {
    const m = meeting(); fill(m); assert.equal(MC.hasContent(m), true);
  }
  const m = meeting(); m.answers[0] = ''; assert.equal(MC.hasContent(m), false, 'an emptied box is not content');
});

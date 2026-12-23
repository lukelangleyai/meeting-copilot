// The meeting's own record: time away, marks, what's still unanswered, and very long meetings.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as MC from './mc.js';

const T0 = 1.7e12;
const plan = MC.cleanPlan({ title: 'Harbour Cafe — check-in', checklist: [{ id: 'a', label: 'Confirm address' }], toConfirm: ['Right address: 12a or 12?', 'Best phone number'] });
const meeting = () => Object.assign(MC.newMeeting(T0), { consent: true });

test('every meeting has its own id, kept through a backup', () => {
  const a = meeting(), b = meeting();
  assert.notEqual(a.id, b.id);
  assert.equal(MC.parseDraft(JSON.parse(JSON.stringify({ title: 't', m: a }))).m.id, a.id);
});

test('time the app was closed is not meeting time', () => {
  const M = meeting();
  MC.hearLine(M, plan, 'hello there', 'speech', T0 + 60e3);
  const d = MC.parseDraft(JSON.parse(JSON.stringify({ title: 't', seen: T0 + 90e3, m: M })));   // last running at 1:30
  assert.equal(d.seen, T0 + 90e3);
  const back = T0 + 90e3 + 3600e3;                                                                // opened again an hour later
  MC.resumeMeeting(d.m, d.seen, back);
  assert.equal(MC.elapsed(d.m, back), 90);
  MC.hearLine(d.m, plan, 'where were we', 'speech', back + 10e3);
  assert.equal(d.m.chunks.at(-1).t, 100);
  // a second gap adds to the first
  MC.resumeMeeting(d.m, back + 20e3, back + 620e3);
  assert.equal(MC.elapsed(d.m, back + 620e3), 110);
});

test('a quick reload is not a gap, and a backup with no last-seen time uses its last line', () => {
  const M = MC.resumeMeeting(meeting(), T0 + 60e3, T0 + 63e3);
  assert.equal(MC.elapsed(M, T0 + 63e3), 63);
  const old = meeting(); MC.hearLine(old, plan, 'last thing said', 'speech', T0 + 300e3);
  assert.equal(MC.parseDraft(JSON.parse(JSON.stringify({ title: 't', m: old }))).seen, T0 + 300e3);
});

test('mark a moment: where in the meeting, and a double tap is one mark', () => {
  const M = meeting();
  assert.equal(MC.hasContent(M), false);
  MC.hearLine(M, plan, 'we miss ten calls a week', 'speech', T0 + 30e3);
  assert.equal(MC.markMoment(M, T0 + 31e3), true);
  assert.equal(MC.markMoment(M, T0 + 32e3), false);
  assert.equal(MC.markMoment(M, T0 + 90e3), true);
  assert.deepEqual(M.marks, [{ kind: 'flag', t: 31, i: 1 }, { kind: 'flag', t: 90, i: 1 }]);
  assert.deepEqual(MC.parseDraft(JSON.parse(JSON.stringify({ title: 't', m: M }))).m.marks, M.marks);
  const only = meeting(); MC.markMoment(only, T0 + 1e3); assert.equal(MC.hasContent(only), true, 'a mark alone is worth keeping');
  const paused = meeting(); MC.markPause(paused, false, T0 + 1e3); assert.equal(MC.hasContent(paused), false, 'pausing alone is not');
});

test('pauses are kept in pairs: "on" only counts after an "off", and twice is once', () => {
  const M = meeting();
  MC.markPause(M, true, T0 + 1e3);                                             // first start, or "Try again" after a blocked mic
  assert.deepEqual(M.marks, []);
  MC.markPause(M, false, T0 + 5e3); MC.markPause(M, false, T0 + 6e3); MC.markMoment(M, T0 + 7e3); MC.markPause(M, true, T0 + 9e3);
  assert.deepEqual(M.marks.map(k => [k.kind, k.t]), [['off', 5], ['flag', 7], ['on', 9]]);
});

test('what is still unanswered', () => {
  const M = meeting();
  assert.deepEqual(MC.openQuestions(M, plan), [0, 1]);
  M.answers[0] = '12a'; M.answers[1] = '  ';
  assert.deepEqual(MC.openQuestions(M, plan), [1]);
});

test('a backup longer than the limit keeps the end of the meeting, and drops line numbers that no longer match', () => {
  const M = meeting();
  M.chunks = Array.from({ length: 10050 }, (_, i) => ({ t: i, text: 'line ' + i, src: 'speech' }));
  M.heard = { a: 10049 }; M.wait = { 0: { from: 10049 } }; M.done = { b: 'auto' };
  const d = MC.parseDraft({ title: 't', m: M });
  assert.equal(d.m.chunks.length, 10000);
  assert.equal(d.m.chunks.at(-1).text, 'line 10049');
  assert.deepEqual([d.m.heard, d.m.wait], [{}, {}]); assert.deepEqual(d.m.done, { b: 'auto' });
});

test('time away is marked with how long, survives a backup, and moves with the lines if old ones are dropped', () => {
  const M = meeting(); MC.hearLine(M, plan, 'hello', 'speech', T0 + 60e3);
  MC.resumeMeeting(M, T0 + 90e3, T0 + 690e3);
  assert.deepEqual(M.marks, [{ kind: 'away', t: 90, i: 1, n: 600 }]);
  assert.deepEqual(MC.parseDraft(JSON.parse(JSON.stringify({ title: 't', m: M }))).m.marks, M.marks);
  M.chunks = Array.from({ length: 10050 }, (_, i) => ({ t: i, text: 'line ' + i, src: 'speech' })); M.marks[0].i = 10049;
  assert.equal(MC.parseDraft({ title: 't', m: M }).m.marks[0].i, 9999);
});

test('a short answer is its own line, even when the next phrase starts with the same letters', () => {
  const line = text => ({ text, src: 'speech' });
  for (const [a, b] of [['No', 'Now let me show you'], ['Yes', 'Yesterday we had ten'], ['12', '120 a month']]) assert.equal(MC.mergeFinal(line(a), a, b), 'add', a + ' / ' + b);
  assert.equal(MC.mergeFinal(line('No'), 'No', 'No, not on Sundays'), 'replace');
  assert.equal(MC.mergeFinal(line('we can do it'), 'we can do it', 'we can do it next week'), 'replace');
});

test('a meeting that was cut off comes back waiting for the same answers', () => {
  const M = MC.newMeeting(T0); M.chunks.push({ t: 1, text: 'Fridays we go till', src: 'speech' });
  M.wait = { 0: { from: 0, said: '', passed: false, told: true, trail: 'Fridays we go till' }, 1: { from: 0, said: 'six', passed: true, told: false, trail: '' } };
  assert.deepEqual(MC.parseDraft(JSON.parse(JSON.stringify({ title: 't', m: M }))).m.wait, M.wait);
  M.wait = { 0: { from: 0, said: 5, trail: { x: 1 }, told: 'yes' } };   // mangled: safe shapes, never a crash
  assert.deepEqual(MC.parseDraft(JSON.parse(JSON.stringify({ title: 't', m: M }))).m.wait[0], { from: 0, said: '5', passed: false, told: true, trail: '' });
});

test('topics named after things JavaScript already knows ("constructor", "__proto__") tick like any other', () => {
  const plan = MC.cleanPlan({ title: 'T', checklist: ['constructor', '__proto__', 'toString', 'hours'].map(id => ({ id, label: 'Topic ' + id, keywords: ['zz' + id] })) });
  const ids = plan.checklist.map(c => c.id); assert.equal(new Set(ids).size, 4); for (const id of ids) assert.equal(({})[id], undefined, id);
  const M = Object.assign(MC.newMeeting(1.8e12), { consent: true }); MC.tickByHand(M, plan, ids[0]);
  assert.deepEqual(ids.filter(id => M.done[id]), [ids[0]]);
});
test('two people in one heard line are told apart: where the question starts, and where its answer does', () => {
  const t = s => MC.turns(s).map(x => (x.asks ? 'Q ' : 'A ') + x.text);
  assert.deepEqual(t("is Instagram still your main page yes that's the one"), ['Q is Instagram still your main page', "A yes that's the one"]);
  assert.deepEqual(t('yeah closed Saturdays and do you take walk-ins'), ['A yeah closed Saturdays', 'Q and do you take walk-ins']);
  assert.deepEqual(t('we open at nine'), ['A we open at nine']);
});

test('a correction still lands when the page was refreshed just before it', () => {
  const plan = MC.cleanPlan({ title: 'T', checklist: [{ label: 'Hello' }], toConfirm: ['How many staff?'] }), M = Object.assign(MC.newMeeting(T0), { consent: true });
  MC.hearLine(M, plan, 'how many staff have you got', 'speech', T0 + 4000); MC.hearLine(M, plan, 'nine or ten', 'speech', T0 + 8000);
  M.was = { 0: 'six' }; const back = MC.parseDraft(JSON.parse(JSON.stringify({ title: 't', m: M }))).m;
  assert.deepEqual([back.got, back.was], [M.got, M.was]);
  MC.hearLine(back, plan, "no hang on it's more like six now", 'speech', T0 + 12000); assert.match(back.answers[0], /six/);
  assert.deepEqual(MC.parseDraft({ title: 't', m: { start: T0, chunks: [], got: { 0: 'x', 1: { at: -4 } }, was: { 0: { a: 1 } } } }).m.got, {}, 'mangled: left out');
});
test('a hesitation with no card for it still gets into the notes, in their words', () => {
  const plan = MC.cleanPlan({ title: 'T', checklist: [{ label: 'Hello' }], objections: [{ title: 'Is it a lock-in contract?', answer: 'No.' }] }), M = MC.newMeeting(1.8e12); let t = 1.8e12;
  for (const l of ["that's a bit steep for us", 'the driveway is a bit steep', "I'd have to talk it over with my husband", 'my husband does the books', 'is there a contract', 'how much is it', "we're not worried about the price", "I haven't been burnt before", 'uh let me think, maybe a dozen']) MC.hearLine(M, plan, l, 'speech', t += 6e4);
  const said = MC.buildNotes(M, plan, t).notes.split('OBJECTIONS THAT CAME UP\n')[1];
  assert.equal(said, `- "that's a bit steep for us" (1:00)\n- "I'd have to talk it over with my husband" (3:00)\n- Is it a lock-in contract? (5:00)`);
});
test('"Agree next step" needs a day or a deal: sending something tonight isn\'t one', () => {
  const plan = MC.cleanPlan({ title: 'T', checklist: [{ label: 'Agree next step' }] });
  const ticks = (...lines) => { const M = MC.newMeeting(1.8e12); let t = 1.8e12; for (const l of [...lines, 'righto', 'cheers']) MC.hearLine(M, plan, l, 'speech', t += 6e3); return Object.keys(M.done).length; };
  assert.equal(ticks("okay I'll text you a summary tonight"), 0); assert.equal(ticks("I'll come back Thursday with the tablet"), 1); assert.equal(ticks("let's catch up Tuesday at ten"), 1);
});
test('an old backup with no id gets the same one every time it is read', () => {
  const d = { m: { start: 1.8e12, chunks: [] } }; assert.equal(MC.parseDraft(d).m.id, MC.parseDraft(d).m.id);
});
test('hesitations in more words; "flat out" about their week isn\'t one', () => {
  const plan = MC.cleanPlan({ title: 'T', checklist: [{ label: 'Hello' }], objections: [{ title: 'How much is it?', answer: 'Free to start.' }] });
  const objs = (...lines) => { const M = MC.newMeeting(1.8e12); let t = 1.8e12; for (const l of lines) MC.hearLine(M, plan, l, 'speech', t += 6e4); return M.objHits.length; };
  for (const t of ["hmm that's a bit steep for us at the moment", "ooh, that's more than I was expecting", "I'm not sure we can stretch to that right now", 'can I sit on it for a bit', 'geez, that adds up over a year', "that's a bit out of our budget", "let me sleep on it"]) assert.equal(objs(t), 1, t);
  assert.equal(objs("how's your week been", 'oh flat out'), 0); assert.equal(objs('have you been busy', 'yeah flat out as usual'), 0);
  for (const t of ['we expected more rain than that', 'you can sit on it, it folds out', 'the stairs are a bit steep']) assert.equal(objs(t), 0, t);
});
test('"Agree next step" waits for a day, or for them to say so', () => {
  const plan = MC.cleanPlan({ title: 'T', checklist: [{ label: 'Agree next step' }] });
  const ticks = (...lines) => { const M = MC.newMeeting(1.8e12); let t = 1.8e12; for (const l of [...lines, 'righto', 'cheers']) MC.hearLine(M, plan, l, 'speech', t += 6e3); return Object.keys(M.done).length; };
  assert.equal(ticks('and the missed call text back, want me to set it up', "yeah let's do that"), 0); assert.equal(ticks("let's do that, start on Monday"), 1); assert.equal(ticks("so what's the next step"), 1);
});

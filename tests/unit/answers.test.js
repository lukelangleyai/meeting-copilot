// The "Still to confirm" boxes: which replies they take, and which they leave alone.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as MC from './mc.js';

const T0 = 1_800_000_000_000;
const { cases } = JSON.parse(fs.readFileSync(new URL('../fixtures/answers.json', import.meta.url), 'utf8'));
const planOf = (...ask) => MC.cleanPlan({ title: 'Harbour Cafe', checklist: [{ label: 'Say hello' }], toConfirm: ask });
function play(plan, lines) {
  const M = Object.assign(MC.newMeeting(T0), { consent: true });
  lines.forEach((t, i) => MC.hearLine(M, plan, t, 'speech', T0 + i * 4000));
  return M;
}

for (const c of cases) test(`box: ${c.ask} / ${c.heard.join(' / ')} → ${c.box || '(empty)'}`, () => {
  assert.equal(play(planOf(c.ask), c.heard).answers[0] || '', c.box);
});

// Nobody asks a box word for word. The question is recognised by what it's about, then the reply has to be the right kind.
const heard = (ask, ...lines) => play(planOf(...[ask].flat()), lines).answers[0] || '';
test('asked in quite different words: the box still knows its question', () => {
  assert.equal(heard('Friday closing time', 'so if I rang at six on a Friday would anyone pick up', 'nah we knock off at four'), 'nah we knock off at four');
  assert.equal(heard('Who does the books', 'and whos the one stuck doing the receipts of a night', 'My wife, bless her.'), 'My wife, bless her.');
  assert.equal(heard('How many staff', "how big's the crew these days", 'there are six of us'), 'there are six of us');
  assert.equal(heard('Which booking system', 'what do people use to make a time with you', 'we use Fresha for all of it'), 'we use Fresha for all of it');
});
test('asked in different words, dodged: the box stays empty', () => {
  assert.equal(heard('Friday closing time', 'so if I rang at six on a Friday would anyone pick up', "I'd have to check"), '');
  assert.equal(heard('How many staff', "how big's the crew these days", 'hang on, two customers at the counter'), '');
});
test('mentioned without being asked: the box fills when the line holds the answer', () => {
  assert.equal(heard('How many staff', "we've got six staff now, seven if you count mum on Saturdays"), "we've got six staff now, seven if you count mum on Saturdays");
  assert.equal(heard('Friday closing time', "we don't get out of here till six on a Friday"), "we don't get out of here till six on a Friday");
  assert.equal(heard('Friday closing time', 'Fridays are mad in here'), '');
});
test('the question and its answer in one breath, and an answer that trails into the next line', () => {
  assert.equal(heard('price of a full groom', 'whats a full groom set you back these days ninety five'), 'ninety five');
  assert.equal(heard('Friday closing time', 'Fridays we go till', 'half six'), 'Fridays we go till half six');
});
test('a question goes to the box it fits best', () => {
  const M = play(planOf('What time do they open?', 'Who does the books', 'How many staff'), ["who's the one stuck doing the receipts of a night", 'My sister does it']);
  assert.deepEqual([M.answers[0] || '', M.answers[1], M.answers[2] || ''], ['', 'My sister does it', '']);
});
test('talk that only mentions the subject does not turn the next "yeah" into an answer', () => {
  assert.equal(heard('Is the Google listing in your name?', 'Google is where most of them find us', 'yeah it is great'), '');
  assert.equal(heard('Do they take walk-ins?', 'walk-ins drive me up the wall some days', 'yep'), '');
});
test('a question about something close by does not overwrite a yes or no already heard', () => {
  const M = play(planOf('After-hours callouts: yes or no?'), ['And after hours, do you still do call outs?', 'Nah, gave that up when we had the baby.', 'And the emergency call outs, want them off Google?', "Yes please, I'm sick of the 2am calls."]);
  assert.equal(M.answers[0], 'Nah, gave that up when we had the baby.');
});
test('the end of a question is not its answer, and "what, no" is not a question', () => {
  assert.equal(heard('Is it pick-up or delivery only?', 'and is it pick up as well or delivery only'), '');
  assert.equal(heard('Is it pick-up or delivery only?', 'and is it pick up as well or delivery only', 'delivery only, always has been'), 'delivery only, always has been');
  assert.equal(heard('Saturdays: open or closed?', "it's got you closed on Saturdays is that right", "what no we're open Saturdays nine till two"), "no we're open Saturdays nine till two");
});
test('a reply that carries on past its first few words is kept whole', () => {
  assert.equal(heard('Do they bulk bill?', 'do you bulk bill', 'We bulk bill, yes. Kids only though, adults pay the gap.'), 'We bulk bill, yes. Kids only though, adults pay the gap.');
  assert.equal(heard('Which till do they use', 'what do you ring the sales up on', "Don't laugh. It's an old cash register from the eighties."), "It's an old cash register from the eighties.");
});
test('a reply that starts "yeah we go till…" and lands in the next line, longer than the bare time', () => {
  assert.equal(heard('Friday close', 'what about friday nights how late', 'fridays we go till', "half six if there's still heads to do"), "fridays we go till half six if there's still heads to do");
});
test('a yes or no question answered without a yes or no', () => {
  assert.equal(heard('Do they offer payment plans?', "what if somebody can't pay it all in one hit", 'we put the Afterpay on for anything over two hundred'), 'we put the Afterpay on for anything over two hundred');
  assert.equal(heard('Do they offer payment plans?', "what if somebody can't pay it all in one hit", 'did you see the footy on the weekend'), '');
});
test('a date said in words', () => {
  assert.equal(heard('Christmas shutdown dates', 'when are you downing tools for the break', 'we pull the roller door down on the twenty second'), 'we pull the roller door down on the twenty second');
});
test('"half" is an answer to "20% or 50%"', () => {
  assert.equal(heard('Deposit 20% or 50%?', 'what deposit do you take', 'Half. Learnt that the hard way.'), 'Half. Learnt that the hard way.');
});
test('offered without being asked: the box names its subject, and the line gives a clear value', () => {
  const said = [
    ['How many chairs', 'four chairs but only three of us most days'],
    ['Delivery fee', 'the phone has not stopped since we put delivery up to fifteen bucks'],
    ['How much is the joining fee', 'no joining fee, we scrapped it'],
    ["Accountant's name", 'Gary at the accountants rings me about it every June'],
    ['Preferred contact: text or call', "text me, I never pick up numbers I don't know"],
    ['Facebook or Insta?', 'the oldies are all on Facebook'],
    ['Is the consult free?', 'nah consults are free, it is the drawing that costs'],
    ['Is the first consult free?', 'consults are free, it is the drawing that costs'],
    ['Pool test free?', "we don't charge for a test, just the chemicals"],
    ['Do they do emergency callouts', 'burst pipe last night, we take emergencies till nine'],
  ];
  assert.deepEqual(said.map(([ask, line]) => [ask, heard(ask, line)]), said);
});
test('…and stays empty when the subject comes up without one', () => {
  const said = [
    ['How many chairs', 'those chairs are killing my back'],
    ['Delivery fee', 'the delivery guy was late again'],
    ["Accountant's name", 'I hate talking to accountants'],
    ['Preferred contact: text or call', 'I had a call from the bank this morning'],
    ['Facebook or Insta?', 'my sister put something on Facebook about her dog'],
    ['How many chairs', 'two of those chairs broke last week'],
    ['Do they do emergency callouts', 'it was a bit of an emergency getting here'],
    ['Is the first consult free?', 'the consult room is being painted'],
  ];
  assert.deepEqual(said.map(([ask, line]) => [ask, heard(ask, line)]), said.map(([ask]) => [ask, '']));
});
test('an answer offered in passing keeps the rest of its line, and drops what a sign says', () => {
  assert.equal(heard('Do they bulk bill?', 'We bulk bill, yes. Kids only though, adults pay the gap.'), 'We bulk bill, yes. Kids only though, adults pay the gap.');
  assert.equal(heard('Saturday hours?', 'what time do you knock off on a Saturday', 'usually one but the sign says two'), 'usually one but the sign says two');
});
test('small talk that shares a word with a box leaves it alone', () => {
  assert.equal(heard('Open weekends?', 'how was your weekend', 'yeah good thanks'), '');
  assert.equal(heard('How many staff', 'how many kids have you got', 'three and one on the way'), '');
});

test('they correct themselves: the box follows, for a little while and only when it is a correction', () => {
  const sat = ['Saturday opening time?', 'what time do you open Saturdays', "8 o'clock"];
  assert.equal(heard(...sat, 'actually no sorry half eight'), 'actually no sorry half eight');
  assert.equal(heard('How many staff?', 'how many staff have you got', 'six', 'oh hang on seven now with Jess'), 'seven now with Jess');
  assert.equal(heard('Best email?', "what's the best email", 'hello@example.com', 'actually use bookings@example.com that one gets checked'), 'actually use bookings@example.com that one gets checked');
  for (const next of ["and parking's out the back", 'no worries let me write that down', "no I said we'd never do Sundays again"]) assert.equal(heard(...sat, next), "8 o'clock", next);
  assert.equal(heard(...sat, 'and Sundays', 'nine'), "8 o'clock", 'the next question\'s answer');
});

test('"the one near the highway" is not the number one', () => {
  const hours = ['Saturday hours: 8 to 12 or 8 to 1?', 'what are your Saturday hours', '8 to 1'];
  assert.equal(heard(...hours, 'so what does someone do now if they ring at ten at night', "They're meant to go to the animal hospital, you know, the one near the highway. They're twenty four hours."), '8 to 1');
  assert.equal(heard(...hours, 'and what are the Saturday hours at that one over the road', 'no one knows'), '8 to 1');
  assert.equal(heard('Closing time: 1 or 2?', 'what time do you close Saturdays', 'we shut at one'), 'we shut at one', 'still a number when it is one');
});
test('a box that lists its options is still known by its subject, asked in other words', () => {
  assert.equal(heard('Closing time: 4 or 5?', 'what time do you shut', 'five'), 'five');
  assert.equal(heard('Closing time (4 or 5)', 'when do you knock off', 'we shut at five'), 'we shut at five');
  assert.equal(heard('Closing time: 4 or 5?', 'how long have you been here', 'five years'), '');
});
test('a question that lists both options is not its own answer', () => {
  const area = 'Service area: Gold Coast only or Brisbane too?';
  for (const asked of ['Do you cover just the Gold Coast or up to Brisbane as well?', 'do you cover just the Gold Coast or up to Brisbane as well']) {
    assert.equal(heard(area, asked), '', asked);
    assert.equal(heard(area, asked, 'Just the Gold Coast these days.'), 'Just the Gold Coast these days.', asked);
  }
});
test('two different answers, well apart: the earlier one is kept, to check against', () => {
  const plan = planOf('Sundays: open or closed?'), far = Array(6).fill('and how long have you been in this shop');
  const M = play(plan, ['are you open Sundays', 'yeah we do Sundays', ...far, "that Sunday thing, we don't do Sundays anymore"]);
  assert.equal(M.answers[0], "that Sunday thing, we don't do Sundays anymore"); assert.equal(M.was[0], 'yeah we do Sundays');
  const quick = play(plan, ['are you open Sundays', 'yeah we do Sundays', "actually no we don't do Sundays anymore"]);
  assert.equal(quick.was[0], undefined, 'put right in the same breath: nothing to check');
});
test('hours put right a moment later: the new ones are kept, for an open-or-closed box too', () => {
  const ask = 'Saturday: open or closed?', first = ['are you open Saturdays', 'we do nine till three on Saturdays'];
  assert.match(heard(ask, ...first, "oh no sorry, actually it's nine till two on Saturdays now"), /nine till two/);
  assert.match(heard(ask, ...first, 'okay', "actually no, scratch that, it's nine till two"), /nine till two/);
  assert.match(heard(ask, ...first, 'yeah nine till three'), /nine till three/);
});
test('put right in other words', () => {
  assert.match(heard('Address: 8 or 8A?', 'is it 8 or 8A Example Lane', "it's 8A", "hang on, I tell a lie, it's just 8"), /just 8/);
  assert.match(heard('Saturday hours: 9 till 1 or 9 till 3?', 'Saturday, is it nine till one or nine till three', 'nine till three', 'my bad, nine till one'), /nine till one/);
  assert.match(heard('What time do you knock off?', 'right, and Google says you knock off at three, is that right', 'nah we go till five, sometimes six'), /till five/);
  assert.match(heard('What time do you knock off?', 'what time do you knock off', 'we go till five', 'actually make that half past four, I promised the missus'), /half past four/);
});
test('a correction it can\'t work out is shown with the answer, never dropped', () => {
  const said = (ask, ...lines) => { const plan = planOf(ask), M = MC.newMeeting(T0); let t = T0; for (const l of lines) MC.hearLine(M, plan, l, 'speech', t += 5000); return MC.buildNotes(M, plan, t).notes.split('CONFIRMED IN THE ROOM\n')[1].split('\n')[0]; };
  assert.match(said('Best mobile number?', "what's your mobile", "it's 0491 570 156", 'no wait, last bit is 157'), /156.*heard — check.*Then: no wait, last bit is 157/);
  assert.match(said('Saturday: open or closed?', 'are you open Saturdays', 'nine till three', 'my mistake, we close at two'), /close at two.*nine till three/);
  assert.doesNotMatch(said('Best mobile number?', "what's your mobile", "it's 0491 570 156", 'no worries, got it'), /Then:/);
  assert.doesNotMatch(said('Best mobile number?', "what's your mobile", "it's 0491 570 156", 'actually do you want the landline too?'), /Then:/);
});
test('a whole visit: each answer in its own box, even when a topic\'s prompt asks nearly the same thing', () => {
  const plan = MC.parsePlanText(`With: Example Plumbing
Cover:
- Missed calls | What happens to calls when you're under a house?
- Google hours | Google says you close at 3. Is that right?
Confirm:
- Weekend call-outs: yes or no?
- What time do you knock off?`).plan;
  const a = lines => play(plan, lines).answers;
  assert.deepEqual(a(["so what happens to your calls when you're under a house", 'they go to voicemail and half of them never leave a message']), {});
  assert.match(a(['right, and Google says you knock off at three, is that right', 'nah we go till five, sometimes six'])[1], /till five/);
  assert.match(a(['right, and Google says you knock off at three, is that right', 'nah we go till five, sometimes six', 'actually make that half past four, I promised the missus'])[1], /half past four/);
  assert.match(a(['do you do weekend call outs', 'yeah nah, not anymore'])[0], /not anymore/);
});

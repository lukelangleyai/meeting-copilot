// Decisions and promises picked out of a meeting: real ones in, small talk out. No speaker labels, so owners are a guess.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as MC from './mc.js';

const PLAN = MC.parsePlanText(`With: Harbour Cafe — first visit
Cover:
- Google profile | Can we go through what Google shows?
- Missed calls | Happy to start with the missed calls?
- Agree next step | What's a good day to come back?
Answers:
Q: Can you send me something?
A: Yep, I'll send one page tonight with the three fixes.
Opening line: I'll take a few notes on my phone, alright?`).plan;
// lines five seconds apart, or [seconds, text]
const meet = (...lines) => { const M = MC.newMeeting(1.8e12); let t = 0; for (const l of lines) { const [at, text] = Array.isArray(l) ? l : [t += 5, l]; t = at; M.chunks.push({ t: at, text, src: 'speech' }); } return M; };
const decided = (...lines) => MC.decisions(meet(...lines), PLAN).map(d => d.text);
const jobs = (...lines) => MC.actions(meet(...lines), PLAN).map(a => `${a.who}: ${a.text}`);

test('decisions: the ways people settle something', () => {
  for (const t of ["yeah let's start with the quotes and leave the rest", "alright look let's just do the missed calls first", "let's say next Tuesday at 10 then",
    "we'll change it so the emergency number comes first", "No, let's make it the second, Mondays are markets", 'Yes please, take the emergency bit off', 'Monday the 25th works for me',
    "I'm happy to start with the missed call texts", "alright I'm in let's give it a crack with the missed calls", "let's go with Monday the 8th", 'I want to go ahead with the missed calls', 'Friday the 9th it is'])
    assert.deepEqual(decided(t), [t], t);
});
test('decisions: not agenda talk, small talk, questions, or what-ifs', () => {
  for (const t of ["that's right", 'sounds good', "let's see", "let's have a look at your Google page", "let's start with your Google page", "let's move on to the hours", "let's make sure that's right",
    "let's say you miss a call while you're with a client", "let's not worry about that", "let's leave it there for today", 'should we go ahead with that?', "if we go ahead with it who does the setup", "I'm not ready to go ahead yet",
    "it's a big deal for us", 'we agreed on that with the last company', 'that works really well', "I don't know what it is", "I'm in the shop most days"])
    assert.deepEqual(decided(t), [], t);
});
test('decisions: "let\'s lock that in" brings the line it\'s about, unless that\'s listed already', () => {
  assert.deepEqual(decided('so two weeks free and we start on Monday the 11th', "yep let's lock that in"), ["so two weeks free and we start on Monday the 11th — yep let's lock that in"]);
  assert.deepEqual(decided("let's go with Monday the 8th", 'that works for me'), ["let's go with Monday the 8th"], 'no second line for the same thing');
  assert.deepEqual(decided([10, 'the van is nearly paid off'], [90, 'deal']), ['deal'], 'nothing recent to point at');
  assert.deepEqual(decided('mind if I take some notes on my phone', 'yeah go for it mate'), [], 'that was about the notes');
});
test('decisions: reading out your own prompt isn\'t one', () => {
  assert.deepEqual(decided('happy to start with the missed calls'), []);
  assert.deepEqual(decided('recap what we agreed check the next step thank them'), []);
});

test('promises: things somebody said they would do', () => {
  assert.deepEqual(jobs("I'll send you a one page summary tonight", "I'll find out and tell you straight", "I'll have the two messages written up by Wednesday", "I'm going to call Google in the morning",
    "I'll have a look at it tonight", "I'll let you know by Friday").map(x => x.slice(0, 3)), ['Me:', 'Me:', 'Me:', 'Me:', 'Me:', 'Me:']);
  assert.deepEqual(jobs("yep I'll send one page tonight with the three fixes"), ["Me: yep I'll send one page tonight with the three fixes"], 'read off the card, but still a promise');
});
test('promises: "I\'ll…" that nobody means as one', () => {
  for (const t of ["I'll be honest with you money's a bit tight", "I'll have a water thanks", "we'll see how we go", "I'll let you get back to it", "I'll get out of your hair", "I'll be back in a sec", "I'll think about it",
    "I'll let that one slide", "I'll never complain about that", "I'll see myself out", "every week I go I'll do it Sunday", "nobody really I mean I'll ring the big ones", "we'll look at deposits later on",
    "you'll see that drop pretty quickly", "you'll get a text", "I'll show you on my phone", "I'll keep it quick", "I'll start with the address"])
    assert.deepEqual(jobs(t), [], t);
  assert.deepEqual(jobs("I'll take a few notes on my phone alright"), [], 'the opening line');
});
test('promises: whose job it is, as a guess', () => {
  assert.deepEqual(jobs("I'll get Jas to add you on the Google thing by Friday"), ["Them: I'll get Jas to add you on the Google thing by Friday"]);
  assert.deepEqual(jobs("I'll need to check with our insurance people"), ["Them: I'll need to check with our insurance people"]);
  assert.deepEqual(jobs("I'll talk to Google about the address"), ["Me: I'll talk to Google about the address"], 'Google isn\'t staff');
  assert.deepEqual(jobs("you'll need to add me as a manager"), ["Them: you'll need to add me as a manager"]);
});
test('asked for: listed when agreed to, not when turned down or answered with a promise of its own', () => {
  assert.deepEqual(jobs('could you send me a screenshot of your Google numbers', 'yeah I can do that tonight'), ['Them: could you send me a screenshot of your Google numbers — yeah I can do that tonight']);
  assert.deepEqual(jobs('can you email me the details'), ['Me: can you email me the details'], 'the client asking you');
  assert.deepEqual(jobs('can you pop that in an email', "yep I'll send it tonight"), ["Me: yep I'll send it tonight"]);
  assert.deepEqual(jobs('could you send me the login', "no I'd rather not"), []);
  for (const t of ['can you tell me what you charge', 'can you give me an idea', 'could you do the flyers for the school fete', 'can you text customers from it', 'can you give me a sec'])
    assert.deepEqual(jobs(t), [], t);
});
test('a line that settles something with "we\'ll" is a decision, not a promise as well', () => {
  const M = meet("alright we'll change it so the emergency number comes first", "yep that works I'll put it in the book on Monday");
  assert.equal(MC.decisions(M, PLAN).length, 1);
  assert.deepEqual(MC.actions(M, PLAN).map(a => a.text), ["yep that works I'll put it in the book on Monday"]);
});

/* ===================== topics ===================== */
const TOPICS = MC.parsePlanText(`With: Harbour Cafe — first visit
Cover:
- Google profile
- Missed calls
- Online bookings
- Asking for reviews
- Agree next step | What's a good day to come back?`).plan;
const ticked = (...lines) => { const M = MC.newMeeting(1.8e12); lines.forEach((t, i) => MC.hearLine(M, TOPICS, t, 'speech', 1.8e12 + i * 5000)); return TOPICS.checklist.filter(c => M.done[c.id]).map(c => c.label); };
test('topics: an everyday word doesn\'t tick one, a question about it does', () => {
  assert.deepEqual(ticked('I called my sister on the weekend', 'she missed the bus again', 'yeah right'), []);
  assert.deepEqual(ticked('do you get many reviews', 'a few'), ['Asking for reviews']);
  assert.deepEqual(ticked('I had a look at you on Google before I came in', 'what did it say', 'have you looked at your Google page lately', 'not for ages'), ['Google profile']);
});
test('topics: "Agree next step" ticks on a day or a deal near the end, whatever the words', () => {
  const lead = ['have you seen your Google profile', 'no', 'what happens with missed calls', 'they go to voicemail', 'do you take online bookings', 'not yet'];
  assert.ok(ticked(...lead, "alright let's give it a crack with the missed calls", 'good man').includes('Agree next step'));
  assert.ok(!ticked("let's do the missed calls thing one day", 'yeah'  ).includes('Agree next step'), 'not at the start');
});

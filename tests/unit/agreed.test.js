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

test('decisions: a time to meet, settled the way people say it', () => {
  for (const t of ["Wednesday's good. Come at half six, before it gets silly.", 'sounds good same time next month works', "yeah Thursday's fine for me", 'see you Thursday at ten', "I'll see you on the 14th then",
    'two o\'clock\'s perfect', 'tomorrow arvo is easy for me', 'same time next week', "Friday suits, come after nine", "yep let's do Monday week"])
    assert.deepEqual(decided(t), [t], t);
  for (const [ask, t] of [['when can we catch up again', 'okay so Thursday the 28th half one again'], ['what day suits for the next one', "Monday week that's the 1st of Feb 9 o'clock"], ['I could drop in one morning next week', 'yeah Tuesday 9am'], ['when are you coming back', 'Perfect, Tuesday at ten.']])
    assert.deepEqual(decided(ask, t), [t], t);
  assert.deepEqual(decided("I'll make the fixes this week", 'sounds good same time next month works'), ['sounds good same time next month works'], 'it stands by itself');
  assert.deepEqual(decided('I could do Tuesday or Wednesday at ten', "Wednesday's good"), ["I could do Tuesday or Wednesday at ten — Wednesday's good"], 'the line with the time comes with it');
  for (const t of ['just the enquiry one do that now and leave the rest', 'do that one first and leave the others'])
    assert.deepEqual(decided(t), [t], t);
});
test('decisions: a day or a time that isn\'t one', () => {
  for (const t of ['nine till five Monday to Friday', 'Saturday 8 o\'clock', "Monday's good for walk-ins", "Fridays are good for us", 'she comes in Tuesdays at ten', "Thursday's our late night we go till nine", 'is Wednesday good for you', 'what about Tuesday at ten',
    "Monday's not good for me", 'we got back on the 28th', 'the 14th was perfect weather for it', "see you've got a new sign", "I'll see you out", "last Wednesday was good", "it's the same time every week", 'we do that first and then the colour', 'you could do that now if you wanted',
    "so let's pick a date", 'Sunday is great for the markets'])
    assert.deepEqual(decided(t), [], t);
  assert.deepEqual(decided('what time do you open Saturdays', 'Saturday 8 o\'clock'), [], 'opening hours');
  assert.deepEqual(decided("Go for it. I've got the phone taking notes again, same as last time."), [], 'about the notes, with nothing before it');
  assert.deepEqual(decided('come in out of the rain', "Go for it. I've got the phone taking notes again."), [], 'or with something else before it');
  assert.deepEqual(decided("let's say Wednesday at ten then", 'I can bring the flyers', 'Good luck. See you Wednesday.'), ["let's say Wednesday at ten then"], 'saying goodbye isn\'t settling it again');
});

test('promises: things somebody said they would do', () => {
  assert.deepEqual(jobs("I'll send you a one page summary tonight", "I'll find out and tell you straight", "I'll have the two messages written up by Wednesday", "I'm going to call Google in the morning",
    "I'll have a look at it tonight", "I'll let you know by Friday").map(x => x.slice(0, 3)), ['Me:', 'Me:', 'Me:', 'Me:', 'Me:', 'Me:']);
  assert.deepEqual(jobs("yep I'll send one page tonight with the three fixes"), ["Me: yep I'll send one page tonight with the three fixes"], 'read off the card, but still a promise');
});
test('promises: "I\'ll…" that nobody means as one', () => {
  for (const t of ["I'll be honest with you money's a bit tight", "I'll have a water thanks", "we'll see how we go", "I'll let you get back to it", "I'll get out of your hair", "I'll be back in a sec", "I'll think about it",
    "I'll let that one slide", "I'll never complain about that", "I'll see myself out", "every week I go I'll do it Sunday", "nobody really I mean I'll ring the big ones", "we'll look at deposits later on",
    "you'll see that drop pretty quickly", "you'll get a text", "I'll show you on my phone", "I'll keep it quick", "I'll start with the address",
    "I'm just worried I'll stuff it up", "I'm scared that I'll send the wrong one", "no worries we'll park it", "I doubt I'll send any more flyers"])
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
test('topics: "Agree next step" ticks on a day near the end, whatever the words; a yes with no day isn\'t a booking', () => {
  const lead = ['have you seen your Google profile', 'no', 'what happens with missed calls', 'they go to voicemail', 'do you take online bookings', 'not yet'];
  assert.ok(ticked(...lead, "alright let's give it a crack with the missed calls on Monday", 'good man').includes('Agree next step'));
  assert.ok(!ticked(...lead, "alright let's give it a crack with the missed calls", 'good man').includes('Agree next step'));
  assert.ok(!ticked("let's do the missed calls thing one day", 'yeah'  ).includes('Agree next step'), 'not at the start');
});

test('they change their mind: what was taken back is left out, and the line that did it is in', () => {
  const chat = Array(4).fill('and how long have you been in this shop');
  assert.deepEqual(decided("let's start with the deposits", ...chat, "alright look forget the deposits let's just do the missed calls first"), ["alright look forget the deposits let's just do the missed calls first"]);
  assert.deepEqual(decided("I'm happy to start with the reminders", ...chat, 'you know what scrap the reminders'), ['you know what scrap the reminders']);
  assert.deepEqual(decided("let's start with the reminders", ...chat, "actually let's leave the reminders till March"), ["actually let's leave the reminders till March"]);
  assert.deepEqual(jobs("I'll drop off some flyers on Friday", ...chat, "don't worry about the flyers", "I'll email you the list tonight"), ["Me: I'll email you the list tonight"]);
});
test('…but not by a line that only sounds like it', () => {
  for (const t of ["don't forget the deposits", 'people always forget the deposits', 'half of them skip the deposits', 'forget the parking out the back', "let's leave the deposits the way they are on Facebook"])
    assert.ok(decided("let's start with the deposits", 'righto', t).includes("let's start with the deposits"), t);
});
test('a day that no longer suits is left out once there is another', () => {
  assert.deepEqual(jobs("I'll give you a buzz Wednesday to sort the wording", "not Wednesday I'm at the tip all day", "okay I'll ring you Thursday after lunch then"), ["Me: okay I'll ring you Thursday after lunch then"]);
  assert.deepEqual(decided('when suits for a catch up', 'Wednesday at ten works for me', "oh hang on I can't do Wednesday it's payroll", 'Thursday at ten works'), ['Thursday at ten works']);
  assert.deepEqual(jobs("I'll give you a buzz Wednesday to sort the wording", "not Wednesday I'm at the tip all day"), ["Me: I'll give you a buzz Wednesday to sort the wording"], 'no other day yet: better in than lost');
});
test('settled twice is listed once, unless the second time adds something', () => {
  assert.deepEqual(decided("let's do the missed calls first", 'righto', "nah stuff it let's do the missed calls and see what happens"), ["let's do the missed calls first"]);
  assert.deepEqual(decided("let's start with the quotes", 'righto', "we'll start with the quotes on Monday"), ["let's start with the quotes", "we'll start with the quotes on Monday"]);
});
test('"park that one": the line says what was parked', () => {
  assert.deepEqual(decided("while you're at it could you do the flyers for the school fete", "let's park that one and get the first thing right"), ["while you're at it could you do the flyers for the school fete — let's park that one and get the first thing right"]);
});
test('taken back in passing ("actually no, let\'s not"): still in the notes with a mark, but not sent to the client', () => {
  const plan = MC.cleanPlan({ title: 'T', checklist: [{ label: 'Hello' }], followUp: 'Agreed:\n{decisions}\nMe:\n{actions}' });
  for (const back of ["actually no, let's not", "nah I've changed my mind", "nah I've changed my mind, we won't go ahead", 'actually hold off on that', "on second thoughts we're not going to do that", 'hang on, scrap that', "actually no"]) {
    const { notes, follow } = MC.buildNotes(meet("let's go with the monthly plan", 'righto', back), plan);
    assert.match(notes, /- \(taken back\? check\) let's go with the monthly plan/, back); assert.ok(!follow.includes('monthly'), back + ' → ' + follow);
  }
  const { follow } = MC.buildNotes(meet("I'll email you the contract tonight", "actually no, let's not"), plan); assert.ok(!follow.includes('contract'), follow);
});
test('…but only what came just before it, and not when it is about something else', () => {
  for (const t of ["should we hold off on that?", 'leave it with me', 'no worries', "let's not forget the photos", 'no', "I haven't changed my mind"])
    assert.ok(!MC.decisions(meet("let's go with the monthly plan", t), PLAN)[0].shaky, t);
  const [a, b] = MC.decisions(meet("let's start with the reminders", "and let's go with the monthly plan", 'actually scrap that'), PLAN); assert.ok(!a.shaky && b.shaky);
  assert.ok(!MC.decisions(meet([5, "let's go with the monthly plan"], [300, "actually no, let's not"]), PLAN)[0].shaky, 'minutes later');
});
test('"no, let\'s not do deposits" takes the deposits off', () => {
  assert.deepEqual(decided("let's start with the deposits", 'righto', "no let's not do the deposits"), ["no let's not do the deposits"]);
});
test('a promise that answers your request is theirs', () => {
  assert.deepEqual(jobs('could you send me some photos of the shop', "yep I'll send you those tonight"), ["Them: yep I'll send you those tonight"]);
  assert.deepEqual(jobs('can you send me something in writing', "yep I'll send you that tonight"), ["Me: yep I'll send you that tonight"]);
});
test('"go for it" counts when it answers something put to them, not a chair, a coffee or a sorry', () => {
  assert.deepEqual(decided('shall we start with the missed calls', 'yeah go for it'), ['shall we start with the missed calls — yeah go for it']);
  assert.deepEqual(decided('want me to fix the hours on Google then', 'go ahead'), ['want me to fix the hours on Google then — go ahead']);
  for (const lines of [['go for it, do you want a coffee'], ['do you mind if I sit here', 'sure, go for it'], ['mind if I grab a seat', 'go for it, do you want a coffee'], ['we get a lot of walk-ins', 'oh sorry go ahead'], ['can I ask you something', 'yeah go for it'], ['it was a busy week at the shop', 'go ahead']])
    assert.deepEqual(decided(...lines), [], lines.join(' / '));
});
test('promises: not what somebody is doing at home, unless it is what the meeting is about', () => {
  for (const lines of [["my dog is going to the vet next week, I'll take him Friday"], ["I'll pick the kids up at three tomorrow"], ["the dog's at the vet", "I'll take him home tonight"], ["I'll cook dinner tonight"]]) assert.deepEqual(jobs(...lines), [], lines.join(' / '));
  assert.deepEqual(jobs("I'll ask my mum tonight, she does the books"), ["Them: I'll ask my mum tonight, she does the books"]);
  assert.deepEqual(jobs("I'll ask mum for the login"), ["Them: I'll ask mum for the login"]);
  assert.deepEqual(jobs("the kids are off school", "I'll send you the photos tonight"), ["Me: I'll send you the photos tonight"]);
  const vet = MC.cleanPlan({ title: 'Harbour Vet', checklist: [{ label: 'Dog photos for the vet page' }] });
  assert.equal(MC.actions(meet("I'll take a photo of the dog for the vet page Friday"), vet).length, 1);
});
test('"let\'s catch up Tuesday at ten" is a time agreed; "let\'s catch up soon" isn\'t', () => {
  for (const t of ["let's catch up Tuesday at ten", "let's catch up again on Tuesday at ten", "let's meet Thursday at two", "let's chat next week", "let's meet up on Friday then"]) assert.deepEqual(decided(t), [t], t);
  for (const t of ["let's catch up soon", "let's meet the team", "let's chat about the hours", "let's talk about Tuesday"]) assert.deepEqual(decided(t), [], t);
  assert.deepEqual(decided("let's catch up again Tuesday at ten", 'Tuesday is no good for me, can we do Thursday instead', 'Thursday at 2pm works'), ['Thursday at 2pm works']);
});
const mark = l => MC.buildNotes(meet(...l), MC.cleanPlan({ title: 'T', checklist: [{ label: 'Hello' }], followUp: '{decisions}\n{actions}' }));
test('taken back in all sorts of words: marked, and not in the message', () => {
  for (const [said, back, word] of [["let's do the missed call text back", "actually, let's leave it", 'missed'], ["I'll send you the photos tonight", "oh actually I can't, I haven't got them any more", 'photos'],
    ["let's go ahead and update the Google hours", "wait, don't do that yet, I need to check with the staff", 'Google'], ["let's go with the yearly one", 'hmm hang on, maybe not', 'yearly'], ["I'll drop the flyers in Friday", "no sorry I won't be able to", 'flyers'],
    ["let's book the photo shoot", "you know what, let's hold off", 'shoot'], ["let's start with the reviews", "actually I'd rather not", 'reviews'], ["let's catch up Monday at nine", "actually forget Monday, I'll call you", 'Monday at nine']]) {
    const { notes, follow } = mark([said, back]); assert.ok(!follow.includes(word), back + ' → ' + follow); assert.match(notes, /taken back\? check/, back);
  }
});
test('taken back later by name, though the agreed line never named it', () => {
  const { follow } = mark(['how do you ask happy customers for a review', 'I forget every time', 'we can send them a text link after each job if you like', "yeah that'd be good, let's do that", "I'll set up the text back on Monday", "actually don't worry about the review texts just yet"]);
  assert.ok(!follow.includes('each job'), follow); assert.match(follow, /text back on Monday/);
});
test('…and a "no" or "actually" about something else leaves it alone', () => {
  for (const t of ["no it's fine, honestly", 'actually that reminds me, parking is out the back', "wait till you see the photos", "nah I'm not fussed about the colour", 'actually yeah, good idea', "sorry, I can't hear you", "I can't wait"]) assert.ok(!mark(["let's do the missed call text back", t]).notes.includes('taken back'), t);
  const { notes } = mark(["let's start with the reviews", "I'll send you the photos tonight", "oh actually I can't"]); assert.match(notes, /- let's start with the reviews/); assert.match(notes, /taken back\? check\) I'll send you the photos/);   // the nearest one only
});
test('a time put to them and accepted, or changed as they accept it', () => {
  assert.equal(mark(['how about I swing past again Wednesday week at seven', 'make it half past seven, see you then']).follow.split('\n')[0], '- Next catch-up: Wednesday week at half past seven');
  assert.equal(mark(['shall I come back Thursday at two', 'yep perfect']).follow.split('\n')[0], '- Next catch-up: Thursday at two');
  assert.deepEqual(decided('shall I come back Thursday at two', "no I'm away Thursday"), []);
  assert.deepEqual(decided('we do nine till three on Saturdays', 'actually make that half past two'), []);
});
test('more ways to say yes', () => {
  for (const t of ["yeah let's get started on the Google profile", 'happy for you to change the hours on Facebook', "let's get going on the reviews"]) assert.deepEqual(decided(t), [t], t);
  assert.equal(jobs('can you send me the report on Friday? yep, will do').length, 1);   // whose it is, there's no telling
  assert.deepEqual(jobs('can you send me your logo', 'yep no worries', "I'm going to set up the review link this afternoon").pop(), "Me: I'm going to set up the review link this afternoon");
});
test('small talk that sounds like a promise', () => {
  for (const t of ["don't mind if I do, I'll have two", "we're going to Noosa on Friday, I can't wait", "we're going to the Broncos game Friday", "I'll grab us a couple of waters", "I'll have a flat white thanks"]) assert.deepEqual(jobs(t), [], t);
  assert.deepEqual(decided('my husband will kill me if I forget the milk', 'yeah go ahead, plug your laptop in there'), []);
});
test('"we\'ll give it a crack" is something agreed, not a job', () => {
  for (const t of ["alright, we'll give the free month a crack", "yeah we'll give it a go", "I'll give the text back a try"]) { assert.deepEqual(decided(t), [t], t); assert.deepEqual(jobs(t), [], t); }
  assert.deepEqual(decided("I'll give the bloke a call"), []);
});
test('a change of tune: about the thing agreed, or about something else?', () => {
  const off = t => mark(["let's start with the missed call text back", t]).notes.includes('taken back');
  for (const t of ["actually, let's leave it", 'on second thoughts no', 'actually can we not', 'hang on, let me think about it first', 'oh wait, I need to ask my partner first', 'actually maybe next month', "let's put that on ice", "hmm, actually I don't think we should", "actually I can't, sorry"]) assert.ok(off(t), t);
  for (const t of ["sorry, I can't find my pen", "actually we can't keep up with the calls", "nah we don't want any contracts", "no we can't answer when we're cutting", "actually I don't think we've ever had a bad review", "oh sorry, we won't be open Monday", 'wait, how long does it take', "hang on, I'll grab my phone", 'actually maybe the blue one']) assert.ok(!off(t), t);
});
test('a bike shop: "we\'re in", what "it" was, and the next visit', () => {
  assert.deepEqual(decided("alright, we're in for the trial month"), ["alright, we're in for the trial month"]);
  for (const t of ["we're in for a wet week", "we're in the old shop", "we're in on Tuesdays"]) assert.deepEqual(decided(t), [], t);
  assert.deepEqual(decided('we could put a booking button straight on your Google listing', "I reckon that's worth doing, let's put it on"), ["we could put a booking button straight on your Google listing — I reckon that's worth doing, let's put it on"]);
  assert.match(mark(["when's good for me to drop back in", 'eight thirty Friday the eighth works for me']).follow, /^- Next catch-up: Eight thirty Friday the eighth$/m);
  assert.match(mark(["let's catch up Monday at nine", "actually forget Monday, I'll call you"]).follow, /^- I'll call you$/m);
  assert.deepEqual(jobs('can you send me the report on Friday? yep, will do', "I'm going to set up the review link this afternoon").pop(), "Me: I'm going to set up the review link this afternoon");
});

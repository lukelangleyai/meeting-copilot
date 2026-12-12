// Trigger phrase matching: loose on purpose, because speech-to-text is rough and people word things differently.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const MC = require('../../logic.js');
const { SAMPLE } = require('../../plans.js');

const PLAN = MC.cleanPlan(SAMPLE);
const topCard = text => { const r = MC.rankObjections(PLAN, text); return r.length ? r[0].o.title : null; };

test('stem: plurals and endings fold together, short words stay whole', () => {
  assert.deepEqual(['price', 'prices', 'pricing', 'priced'].map(MC.stem), ['pric', 'pric', 'pric', 'pric']);
  assert.deepEqual(['note', 'here', 'one', 'class', 'yes'].map(MC.stem), ['note', 'here', 'one', 'class', 'yes']);
  assert.equal(MC.stem('310'), '310', 'numbers untouched');
  assert.equal(MC.stem('7:30'), '7:30');
});

test('stem: swaps that mean the same thing here', () => {
  assert.equal(MC.stem('cost'), 'pric');
  assert.equal(MC.stem('fees'), 'pric');
  assert.equal(MC.stem('packages'), 'tier');
  assert.equal(MC.stem('options'), 'tier');
  assert.equal(MC.stem('listening'), 'record');
  assert.equal(MC.stem('written'), 'writ');
});

test('words: contractions, curly quotes, filler, times and short forms', () => {
  assert.deepEqual(MC.words("What's the price?"), ['what', 'pric']);
  assert.deepEqual(MC.words('What’s the price?'), ['what', 'pric'], 'curly apostrophe');
  assert.deepEqual(MC.words('whats the price'), ['what', 'pric'], 'speech often drops the apostrophe');
  assert.deepEqual(MC.words("I don't want it"), ['i', 'not', 'want', 'it']);
  assert.deepEqual(MC.words("We can't"), ['i', 'not']);
  assert.deepEqual(MC.words("they won't"), ['it', 'not']);
  assert.deepEqual(MC.words('open 7.30am'), ['open', '7:30'], 'dots and am/pm on times');
  assert.deepEqual(MC.words('open 7:30 am'), ['open', '7:30']);
  assert.deepEqual(MC.words('the IG link on your site'), ['instagram', 'link', 'on', 'your', 'websit']);
  assert.deepEqual(MC.words('um yeah so like basically'), []);
  assert.deepEqual(MC.words(''), []);
  assert.deepEqual(MC.words(null), ['null'], 'never throws on odd input');
});

test('fit: all of a trigger\'s words close together, in any order', () => {
  const t = MC.words('so how much would it cost me then');
  assert.ok(MC.fit(t, 'cost me') > 0);
  assert.ok(MC.fit(t, 'me cost') > 0, 'order does not matter');
  assert.equal(MC.fit(t, 'cost you'), 0, 'every word is needed');
  assert.equal(MC.fit(MC.words('cost is something I think about a lot when we talk to anyone about me'), 'cost me'), 0, 'too far apart');
  assert.equal(MC.fit(t, 'the um'), 0, 'a trigger of only filler matches nothing');
});

test('fit: longer, more specific triggers score higher', () => {
  const t = MC.words('what is the monthly cost after the pilot');
  assert.ok(MC.fit(t, 'monthly cost') > MC.fit(t, 'cost'));
});

test('best / hits over a list of triggers, ignoring blanks', () => {
  assert.equal(MC.best('hello there', ['how much', '', null]), 0);
  assert.ok(MC.hits('how much is it', ['', 'how much']));
  assert.equal(MC.hits('anything', undefined), false);
});

// [what the client says, card that should pop (null = none)]
const CASES = [
  ['How much is it?', 'How much?'],
  ['whats it cost', 'How much?'],
  ["What's the catch?", 'How much?'],
  ['how much do you charge', 'How much?'],
  ['so what do I get for that', 'What do I get?'],
  ['how does it work', 'What do I get?'],
  ['what packages have you got', 'What are the tiers?'],
  ["what's the monthly cost after the pilot", 'What are the tiers?'],
  ['which one should I get', 'What are the tiers?'],
  ['can you email it to me', 'Send it in writing'],
  ['could you put it in writing', 'Send it in writing'],
  ['not right now sorry, flat out', 'Not now'],
  ['maybe later', 'Not now'],
  ['let me sleep on it', 'Let me think about it'],
  ['I need to run it past my husband', 'Let me think about it'],
  ['Are you recording this?', 'Are you recording?'],
  ['is that phone listening to us', 'Are you recording?'],
  ["I wouldn't put prices on the website", 'Watch-out: prices'],
  ['hello how are you', null],
  ['the website is wrong', null],
  ['we were busy last week', null],
  ['no worries at all', null],
  ['Saturday we open at 7:30', null]
];
for (const [said, card] of CASES) {
  test(`"${said}" → ${card || 'no card'}`, () => assert.equal(topCard(said), card));
}

test('a watch-out wins a tie with an ordinary card', () => {
  const plan = MC.cleanPlan({ title: 'T', checklist: [{ label: 'a' }], objections: [
    { title: 'Price', triggers: ['price list'], answer: 'Free pilot' },
    { title: 'Watch-out: prices', watch: true, triggers: ['price list'], answer: 'Leave it' }] });
  const r = MC.rankObjections(plan, 'can you do me a price list');
  assert.deepEqual(r.map(x => x.o.title), ['Watch-out: prices', 'Price']);
});

test('the more specific card wins: "monthly cost" beats a bare "cost"', () => {
  const plan = MC.cleanPlan({ title: 'T', checklist: [{ label: 'a' }], objections: [
    { title: 'How much?', triggers: ['cost'], answer: 'a' }, { title: 'Tiers', triggers: ['monthly cost'], answer: 'b' }] });
  assert.equal(MC.rankObjections(plan, 'what is the monthly cost')[0].o.title, 'Tiers');
});

test('a card\'s title works as a trigger, but a watch-out\'s title does not', () => {
  const plan = MC.cleanPlan({ title: 'T', checklist: [{ label: 'a' }], objections: [
    { title: 'Parking', answer: 'Out the back' },
    { title: 'Watch-out: parking fines', watch: true, answer: 'Do not mention' }] });
  assert.deepEqual(MC.rankObjections(plan, 'where is the parking').map(x => x.o.title), ['Parking']);
  assert.deepEqual(MC.cardTriggers(plan.objections[1]), []);
});

test('every sample trigger matches its own card (no dead triggers)', () => {
  for (const o of PLAN.objections) for (const t of o.triggers) {
    assert.ok(MC.rankObjections(PLAN, t).some(x => x.o === o), `"${t}" should pop "${o.title}"`);
  }
});

test('every sample checklist keyword is heard as itself', () => {
  for (const c of PLAN.checklist) for (const k of c.keywords) assert.ok(MC.hits(`yeah ${k} sure`, [k]), `${c.id}: "${k}"`);
});

// Known gap (no speaker labels): Luke's own promise fires the client's "Send it in writing" card.
// Being fixed in the "Fix false trigger cards" thread; flip this to a normal test when that lands.
test('Luke saying "I\'ll send it through tonight" does not pop "Send it in writing"', { todo: 'fixed in the false-trigger work' }, () => {
  assert.equal(topCard("I'll send it through tonight"), null);
});

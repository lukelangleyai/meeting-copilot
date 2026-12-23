// Plan checks: what a pasted plan is cleaned into, and what's refused.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as MC from './mc.js';
import { SAMPLE, QUICK, STARTER } from '../../src/plan.js';

test('the sample and quick-meeting plans are already clean (cleaning changes nothing that matters)', () => {
  for (const p of [SAMPLE, { objections: [], followUp: STARTER.followUp, ...QUICK }]) {
    const c = MC.cleanPlan(p);
    assert.ok(c, p.title);
    assert.equal(c.title, p.title);
    assert.equal(c.checklist.length, p.checklist.length);
    assert.equal(c.objections.length, p.objections.length);
    assert.deepEqual(c.checklist.map(x => x.keywords), p.checklist.map(x => x.keywords));
    assert.deepEqual(c.objections.map(o => o.triggers), p.objections.map(o => o.triggers));
    assert.deepEqual(c.objections.map(o => o.points), p.objections.map(o => o.points || []));
    assert.equal(c.followUp, p.followUp);
  }
});

test('the sample plan stays within every limit, so nothing in it gets cut off', () => {
  const c = MC.cleanPlan(SAMPLE);
  assert.deepEqual(c.objections.map(o => o.answer), SAMPLE.objections.map(o => o.answer));
  assert.deepEqual(c.checklist.map(x => x.say), SAMPLE.checklist.map(x => x.say));
  assert.deepEqual(c.facts, SAMPLE.facts);
  assert.ok(SAMPLE.followUp.includes('{decisions}') && SAMPLE.followUp.includes('{actions}'));
  assert.equal(new Set(c.checklist.map(x => x.id)).size, c.checklist.length, 'checklist ids are unique');
  assert.equal(new Set(c.objections.map(o => o.title)).size, c.objections.length, 'card titles are unique (cooldowns key on them)');
});

test('refuses anything without a title and a checklist item', () => {
  for (const bad of [null, undefined, 'plan', 42, [], [{ title: 'x' }], {}, { title: 'X' }, { title: 'X', checklist: [] },
    { title: 'X', checklist: ['not an object', null] }, { title: '', checklist: [{ label: 'a' }] }, { title: {}, checklist: [{ label: 'a' }] }]) {
    assert.equal(MC.cleanPlan(bad), null, JSON.stringify(bad));
  }
});

test('fills in missing checklist ids, labels and say lines', () => {
  const c = MC.cleanPlan({ title: 'T', checklist: [{}, { label: 'Second' }, { id: 'x', label: 'Third', say: 'Ask it' }] });
  assert.deepEqual(c.checklist, [
    { id: 'item0', label: 'Item 1', keywords: [], say: '' },
    { id: 'item1', label: 'Second', keywords: ['second'], say: 'Second' },
    { id: 'x', label: 'Third', keywords: ['third'], say: 'Ask it' }
  ]);
});

test('drops unknown fields and non-text values, keeps numbers as text', () => {
  const c = MC.cleanPlan({ title: 'T', evil: '<script>', when: 18, facts: ['ok', 3, null, {}, ['x'], ''], checklist: [{ label: 'a', keywords: ['k', 5, false] }] });
  assert.equal('evil' in c, false);
  assert.equal(c.when, '18');
  assert.deepEqual(c.facts, ['ok', '3']);
  assert.deepEqual(c.checklist[0].keywords, ['k', '5']);
});

test('caps sizes so a bad paste cannot bloat the phone storage', () => {
  const long = 'x'.repeat(5000);
  const c = MC.cleanPlan({
    title: long, purpose: long, followUp: long + long,
    facts: Array(80).fill('f'),
    checklist: Array(30).fill({ label: long, keywords: Array(70).fill(long) }),
    objections: Array(40).fill({ title: long, answer: long, triggers: [long], points: Array(20).fill(long) })
  });
  assert.equal(c.title.length, 120);
  assert.equal(c.purpose.length, 200);
  assert.equal(c.followUp.length, 3000);
  assert.equal(c.facts.length, 50);
  assert.equal(c.checklist.length, 20);
  assert.equal(c.checklist[0].label.length, 120);
  assert.equal(c.checklist[0].keywords.length, 50);
  assert.equal(c.checklist[0].keywords[0].length, 60);
  assert.equal(c.objections.length, 30);
  assert.equal(c.objections[0].title.length, 80);
  assert.equal(c.objections[0].answer.length, 500);
  assert.equal(c.objections[0].points.length, 8);
});

test('objection cards: defaults, and watch must be exactly true', () => {
  const c = MC.cleanPlan({ title: 'T', checklist: [{ label: 'a' }], objections: [{}, { title: 'W', watch: 'yes' }, { title: 'W2', watch: true }, 'junk'] });
  assert.deepEqual(c.objections, [
    { title: 'Objection', triggers: [], answer: '', points: [], watch: false },
    { title: 'W', triggers: [], answer: '', points: [], watch: false },
    { title: 'W2', triggers: [], answer: '', points: [], watch: true }
  ]);
});

test('parsePlanText: good text gives a plan, bad text gives a message Luke can act on', () => {
  assert.equal(MC.parsePlanText(JSON.stringify(SAMPLE)).plan.title, SAMPLE.title);
  assert.match(MC.parsePlanText('{ "title": ').error, /missing or mistyped/);
  assert.equal(MC.parsePlanText('{"title":"x"}').error, 'It needs a name and at least one topic to cover.');
  for (const t of ['Hey, are we still on for Tuesday?', '', 'asdf']) assert.equal(MC.parsePlanText(t).error, 'There\'s no plan in it. A plan has a "With:" line and a "Cover:" list.', t);
  assert.equal(MC.parsePlanText('{"title":"x", "checklist": [').error, 'Part of it is missing or mistyped. Copy the whole message and try again.');
  assert.equal(MC.parsePlanText(' '.repeat(MC.MAX_PLAN_CHARS + 1)).error, 'That plan is too big.');
});

test('splitTitle: business name and the kind of meeting', () => {
  assert.deepEqual(MC.splitTitle('Demo Café — walkthrough'), { name: 'Demo Café', kind: 'Walkthrough' });
  assert.deepEqual(MC.splitTitle('Example Electrical - site audit'), { name: 'Example Electrical', kind: 'Site audit' });
  assert.deepEqual(MC.splitTitle('Harbour Cafe – audit – round two'), { name: 'Harbour Cafe', kind: 'Audit — round two' });
  assert.deepEqual(MC.splitTitle('Just a name'), { name: 'Just a name', kind: '' });
  assert.deepEqual(MC.splitTitle('Smith-Jones Plumbing'), { name: 'Smith-Jones Plumbing', kind: '' }, 'a hyphen inside a name is not a split');
});

test('esc makes plan text safe to put in the page', () => {
  assert.equal(MC.esc('<img src=x onerror="a()"> & co'), '&lt;img src=x onerror=&quot;a()&quot;&gt; &amp; co');
  assert.equal(MC.esc(5), '5');
});

test('mmss timer format', () => {
  assert.equal(MC.mmss(0), '0:00');
  assert.equal(MC.mmss(65), '1:05');
  assert.equal(MC.mmss(3600), '60:00');
});

test('splitQuestion: answers to tap, listed by the agent or worked out from the question', () => {
  const o = q => MC.splitQuestion(q).options;
  assert.deepEqual(o('Right address: 31a or 31?'), ['31a', '31']);
  assert.deepEqual(o('Saturday hours: open or closed?'), ['Open', 'Closed']);
  assert.deepEqual(o('Is it 12a or 12 Example St?'), ['12a', '12 Example St']);
  assert.deepEqual(o('Instagram @harbourcafe__ correct?'), ['Yes', 'No']);
  assert.deepEqual(o('Baseline screenshot sent?'), ['Yes', 'No']);
  assert.deepEqual(o('Saturday hours: which is right?'), []);
  assert.deepEqual(o('Owner name'), []);
  assert.deepEqual(MC.splitQuestion('Right address: 31a or 31? | 31a / 31 Example Ave'), { text: 'Right address: 31a or 31?', options: ['31a', '31 Example Ave'] });
});

test('splitQuestion: a choice in brackets at the end gives those answers', () => {
  assert.deepEqual(MC.splitQuestion('The right address (12 or 12A)').options, ['12', '12A']);
});

test('planHints: names, house numbers and answers from the plan, most useful first, no junk', () => {
  const r = MC.parsePlanText(`Meeting: Harbour Cafe — friendly check-in
With: Sam Nguyen, owner
Where: 12 Example St, Burleigh Heads
Cover: Reassure first; Confirm address; Confirm Saturday hours; Confirm Instagram
Confirm:
- Right address: 12a or 12 Example St?
- Saturday hours which is right?
- Instagram @harbourcafe__ correct?`);
  const h = MC.planHints(r.plan);
  assert.deepEqual(h.slice(0, 2), ['12a', '12 Example St'], 'the answers to tap come first');
  assert.deepEqual(h.slice(2, 5).sort(), ['Burleigh Heads', 'Harbour Cafe', 'Sam Nguyen']);
  assert.ok(h.includes('reassure') && h.includes('saturday'), 'the words that tick topics off');
  for (const junk of ['Confirm Saturday', 'Saturday hours', 'Right address', 'Yes', 'No', '@harbourcafe__', 'harbourcafe__'])
    assert.ok(!h.includes(junk), junk);
  assert.equal(new Set(h.map(x => x.toLowerCase())).size, h.length, 'no repeats');
});

test('planHints: phone numbers, times and long lists stay out; at most 40', () => {
  const h = MC.planHints(MC.cleanPlan(MC.SAMPLE));
  assert.ok(h.includes('Demo Café') && h.includes('12A') && h.includes('12 Example St'), h.join(' | '));
  assert.ok(!h.some(x => /0400|7am|\(|\)/.test(x)), h.join(' | '));
  assert.ok(h.length <= 40 && h.every(x => x.length <= 40));
  assert.deepEqual(MC.planHints(null), []);
});

test('a sent plan that had to be cut says so in plain words; one that fits says nothing', () => {
  const long = n => 'x'.repeat(n);
  assert.equal(MC.planCuts(MC.SAMPLE), '');
  assert.equal(MC.planCuts(null), '');
  assert.equal(MC.planCuts({ title: 'a', checklist: [{ label: 'b' }], objections: [{ title: 'q', answer: long(501) }] }), '1 answer was too long and got shortened');
  assert.equal(MC.planCuts({ checklist: [{ label: long(200) }, { label: long(200) }], facts: [long(401)] }), '2 topics were too long, 1 note was too long and got shortened');
  assert.equal(MC.planCuts({ checklist: Array(23).fill({ label: 'a' }), objections: Array(31).fill({ title: 'a' }) }), "the last 3 topics didn't fit; the last answer didn't fit");
  const r = MC.parsePlanText(JSON.stringify({ title: 'a', checklist: [{ label: 'b' }], objections: [{ title: 'q', answer: long(600) }] }));
  assert.equal(r.plan.objections[0].answer.length, 500);
  assert.match(r.cuts, /1 answer was too long/);
});

test('two topics with the same id get different ones, so ticking one never ticks the other', () => {
  const c = MC.cleanPlan({ title: 't', checklist: [{ id: 'a', label: 'One' }, { id: 'a', label: 'Two' }, { id: 'a', label: 'Three' }, { id: '__proto__', label: 'Four' }] });
  assert.equal(new Set(c.checklist.map(x => x.id)).size, 4);
  assert.ok(!c.checklist.some(x => x.id === '__proto__'));
});

test('something too long is cut at a word and says so, so half a sentence never looks like the whole of it', () => {
  const title = 'The Extraordinarily Long-Named Harbourside Cafe, Bakery and Function Centre of Upper Sampletown — first visit and walkthrough';
  const p = MC.cleanPlan({ title, checklist: [{ label: 'x' }], objections: [{ title: 'How much?', triggers: ['how much'], answer: 'It is free. '.repeat(60) }] });
  assert.equal(p.title, 'The Extraordinarily Long-Named Harbourside Cafe, Bakery and Function Centre of Upper Sampletown — first visit and…');
  assert.match(p.objections[0].answer, /It is free\. It is…$|It is free\.…$|It…$/); assert.ok(p.objections[0].answer.length <= MC.LIMITS.answer);
  assert.deepEqual(MC.cleanPlan(p), p, 'cleaning it again changes nothing');
  const face = MC.txt('x'.repeat(8) + '\u{1F600}'.repeat(5), 12); assert.ok(face.length <= 12); assert.doesNotThrow(() => encodeURIComponent(face), 'never half an emoji');
  assert.equal(MC.txt('exactly ten', 11), 'exactly ten'); assert.equal(MC.txt(12), '12'); assert.equal(MC.txt(null), '');
});

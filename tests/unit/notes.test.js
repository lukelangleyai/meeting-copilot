// After the meeting: the notes text, the follow-up draft, the transcript, and how the notes show as cards.
process.env.TZ = 'Australia/Brisbane';   // before any Date is made: notes use the phone's own time zone
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as MC from './mc.js';
import { SAMPLE } from '../../src/plan.js';

const PLAN = MC.cleanPlan(SAMPLE);
const START = Date.UTC(2026, 11, 18, 4, 30);   // Fri 18 Dec 2026, 2:30pm in Brisbane
const spaces = s => s.replace(/[\u00a0\u202f]/g, ' ');   // ICU versions differ on the space before "pm"

function demoMeeting() {
  const M = Object.assign(MC.newMeeting(START), { consent: true, end: START + 31 * 60000 });
  M.chunks = [
    { t: 5, text: 'Is it 12 or 12A Example St?', src: 'speech' },
    { t: 12, text: "It's 12a", src: 'speech' },
    { t: 70, text: "Sounds good, let's do that", src: 'speech' },
    { t: 95, text: "I'll fix the Instagram link tonight", src: 'speech' },
    { t: 130, text: 'Can you send me the screenshot?', src: 'typed' }
  ];
  M.done = { address: 'auto', fixes: 'manual' };
  M.answers = { 0: "It's 12a", 2: '   ' };
  M.prefill = { 0: true };
  M.objHits = [{ title: 'How much?', t: 40 }];
  return M;
}

test('notes: the whole text, section by section', () => {
  const { notes } = MC.buildNotes(demoMeeting(), PLAN);
  assert.equal(spaces(notes), [
    'DEMO CAFÉ — WALKTHROUGH',
    'Fri, 18 Dec 2026 · 2:30 pm · 31 min',
    'Disclosure given: yes — "I take AI notes — alright?"',
    '',
    'MUST-COVER',
    '✓ Confirm address (12 or 12A?) (heard)',
    '✗ Confirm Saturday hours',
    '✓ Show the two fixes (address + IG handle)',
    '✗ Agree how we capture before/after numbers',
    '✗ Agree next step',
    '',
    'CONFIRMED IN THE ROOM',
    "- The right address (12 or 12A): It's 12a (heard — check)",
    '- Saturday hours: (not captured — check)',
    '- Screenshot of Google numbers (before/after baseline): (not captured — check)',
    '',
    'DECISIONS (auto-picked — check)',
    "- Sounds good, let's do that (1:10)",
    '',
    'ACTIONS / PROMISES (auto-picked — check owners)',
    "- [Me?] I'll fix the Instagram link tonight (1:35)",
    '- [Them?] Can you send me the screenshot? (2:10)',
    '',
    'OBJECTIONS THAT CAME UP',
    '- How much? (0:40)'
  ].join('\n'));
});

test('follow-up draft: decisions and Luke\'s own actions, without times or owner tags', () => {
  const { follow } = MC.buildNotes(demoMeeting(), PLAN);
  assert.equal(follow, SAMPLE.followUp
    .replace('{decisions}', "- Sounds good, let's do that")
    .replace('{actions}', "- I'll fix the Instagram link tonight"));
  assert.ok(!follow.includes('screenshot'), "the client's action isn't Luke's promise");
});

test('transcript: one timed line per thing heard', () => {
  assert.equal(MC.buildNotes(demoMeeting(), PLAN).transcript, [
    '[0:05] Is it 12 or 12A Example St?', "[0:12] It's 12a", "[1:10] Sounds good, let's do that",
    "[1:35] I'll fix the Instagram link tonight", '[2:10] Can you send me the screenshot?'].join('\n'));
});

test('an empty meeting still makes sensible notes', () => {
  const M = MC.newMeeting(START);
  const { notes, follow, transcript } = MC.buildNotes(M, PLAN, START + 10000);
  assert.match(notes, /· 1 min\n/, 'never 0 min');
  assert.match(notes, /Disclosure given: no/);
  assert.match(notes, /DECISIONS \(auto-picked — check\)\n- \(none picked up\)/);
  assert.match(notes, /ACTIONS \/ PROMISES \(auto-picked — check owners\)\n- \(none picked up\)/);
  assert.match(notes, /OBJECTIONS THAT CAME UP\n- none$/);
  assert.match(follow, /agreed:\n- \[add\]\n/);
  assert.equal(transcript, '');
});

test('decision and promise phrases that get picked up', () => {
  const said = t => MC.buildNotes(Object.assign(MC.newMeeting(START), { chunks: [{ t: 0, text: t }] }), PLAN, START).notes;
  for (const t of ['Yep, agreed', 'that works for me', 'go ahead with it', "that's right"]) assert.match(said(t), new RegExp(`DECISIONS[^\\n]*\\n- ${t}`), t);
  assert.match(said("I'm going to call Google"), /\[Me\?\] I'm going to call Google/);
  assert.match(said('We will update the site'), /\[Me\?\] We will update the site/);
  assert.match(said("you'll get a text"), /\[Them\?\] you'll get a text/);
  assert.match(said('the weather is nice'), /ACTIONS[^\n]*\n- \(none picked up\)/);
});

test('follow-up: "$" in what was said is kept as typed (no replace() surprises)', () => {
  const M = Object.assign(MC.newMeeting(START), { chunks: [{ t: 0, text: "Agreed, $& and $1 it's $299" }] });
  const plan = { ...PLAN, followUp: 'Recap:\n{decisions}\n{decisions}' };
  assert.equal(MC.buildNotes(M, plan, START).follow, "Recap:\n- Agreed, $& and $1 it's $299\n- Agreed, $& and $1 it's $299");
});

test('a plan without a follow-up template gives an empty draft', () => {
  assert.equal(MC.buildNotes(demoMeeting(), { ...PLAN, followUp: '' }).follow, '');
});

test('coverage: counts ✓ and ✗ lines in saved notes', () => {
  const { notes } = MC.buildNotes(demoMeeting(), PLAN);
  assert.deepEqual(MC.coverage(notes), { ok: 2, all: 5 });
  assert.deepEqual(MC.coverage(''), { ok: 0, all: 0 });
  assert.deepEqual(MC.coverage(undefined), { ok: 0, all: 0 });
});

test('copy for Claude: the prompt, watch-outs, then notes, follow-up and transcript', () => {
  const text = MC.fullText('N', 'F', 'T');
  assert.equal(text, 'N\n\nFOLLOW-UP DRAFT\nF\n\nTRANSCRIPT (auto, no speaker labels)\nT');
  const p = MC.claudePrompt(PLAN.watchouts, text);
  assert.match(p, /^Below are my auto-notes/);
  assert.match(p, /Australian English/);
  assert.match(p, /Don't invent anything/);
  assert.ok(p.includes('Watch-outs: ' + PLAN.watchouts[0] + '\n'));
  assert.ok(p.endsWith('\n\n' + text));
  assert.ok(!MC.claudePrompt([], text).includes('Watch-outs'));
});

/* ---------- the notes as cards ---------- */
test('parseNotes: header line becomes meta, each section a card with a count', () => {
  const { notes } = MC.buildNotes(demoMeeting(), PLAN);
  const { meta, cards } = MC.parseNotes(notes);
  assert.equal(spaces(meta), 'Fri, 18 Dec 2026 · 2:30 pm · 31 min · Disclosure given');
  assert.deepEqual(cards.map(c => [c.name, c.hint, c.icon, c.count, c.lines.length]), [
    ['MUST-COVER', '', 'i-check', '2 of 5', 5],
    ['CONFIRMED IN THE ROOM', '', 'i-help', '1 of 3', 3],
    ['DECISIONS', 'auto-picked — check', 'i-flag', '', 1],
    ['ACTIONS / PROMISES', 'auto-picked — check owners', 'i-list', '', 2],
    ['OBJECTIONS THAT CAME UP', '', 'i-shield', '', 1]
  ]);
});

test('parseNotes: Luke\'s own edits still show (extra sections, lines with no heading)', () => {
  const { meta, cards } = MC.parseNotes('TITLE\nThu · 5 min\n\nMY OWN HEADING\n- one\n\njust a loose line\n\n\n');
  assert.equal(meta, 'Thu · 5 min');
  assert.deepEqual(cards.map(c => [c.head, c.icon, c.lines]), [['MY OWN HEADING', 'i-info', ['- one']], ['', 'i-info', ['just a loose line']]]);
  assert.equal(MC.parseNotes('A\nB\nC\nD\nE').meta, '', 'a first block over 4 lines is content, not the header');
  assert.equal(MC.parseNotes('TITLE\nMUST-COVER\n✓ x').meta, '', 'a header block never holds a section heading');
  assert.deepEqual(MC.parseNotes('').cards, []);
  assert.equal(MC.parseNotes('TITLE\nDisclosure given: no — ""').meta, 'No disclosure');
});

test('noteLineHtml: ticks, flags, owner tags and times, always escaped', () => {
  assert.equal(MC.noteLineHtml('✓ Confirm address (heard)'), '<li class=""><span class="mk ok"></span><span>Confirm address <span class="soft">· heard</span></span></li>');
  assert.equal(MC.noteLineHtml('✗ Agree next step'), '<li class="miss"><span class="mk no"></span><span>Agree next step</span></li>');
  assert.equal(MC.noteLineHtml('- Saturday: (not captured — check)'), '<li class=""><span class="mk dot"></span><span>Saturday: <span class="flag">not captured — check</span></span></li>');
  assert.equal(MC.noteLineHtml('- [Them?] Send a pic (2:10)'), '<li class=""><span class="mk dot"></span><span><span class="tag">Them?</span> Send a pic <span class="ts">2:10</span></span></li>');
  assert.equal(MC.noteLineHtml('- (none picked up)'), '<li class="none"><span class="mk dot"></span><span>(none picked up)</span></li>');
  assert.equal(MC.noteLineHtml('- <img src=x onerror=alert(1)>'), '<li class=""><span class="mk dot"></span><span>&lt;img src=x onerror=alert(1)&gt;</span></li>');
});

test('factParts: "Label: value" facts get a label and a fitting icon', () => {
  assert.deepEqual(MC.factParts('Phone: 0400 000 000'), { label: 'Phone', value: '0400 000 000', icon: 'i-phone' });
  assert.deepEqual(MC.factParts('Hours (Google): Tue–Fri 9am–7pm'), { label: 'Hours (Google)', value: 'Tue–Fri 9am–7pm', icon: 'i-clock' });
  assert.deepEqual(MC.factParts('Instagram: @democafe__'), { label: 'Instagram', value: '@democafe__', icon: 'i-camera' });
  assert.deepEqual(MC.factParts('Google: 4.8★, 27 reviews'), { label: 'Google', value: '4.8★, 27 reviews', icon: 'i-star' });
  assert.deepEqual(MC.factParts('Owner is lovely'), { label: '', value: 'Owner is lovely', icon: 'i-info' });
});

/* ---------- the backup of an unfinished meeting ---------- */
test('parseDraft: a good backup comes back as it was', () => {
  const m = demoMeeting(); m.end = 0;
  const d = MC.parseDraft(JSON.parse(JSON.stringify({ title: PLAN.title, ended: false, m })));
  assert.equal(d.title, PLAN.title);
  assert.equal(d.ended, false);
  assert.deepEqual(d.m.chunks, m.chunks);
  assert.deepEqual(d.m.done, m.done);
  assert.deepEqual(d.m.objHits, m.objHits);
  assert.equal(d.m.answers[0], "It's 12a");
  assert.equal(d.m.consent, true);
  assert.equal(d.m.end, 0, 'not ended: the clock keeps running');
});

test('parseDraft: an ended meeting keeps its end time', () => {
  const m = demoMeeting();
  assert.equal(MC.parseDraft({ title: 'x', ended: true, m }).m.end, m.end);
  assert.equal(MC.parseDraft({ title: 'x', ended: false, m }).m.end, 0);
});

test('parseDraft: mangled backups are refused or cleaned, never trusted', () => {
  for (const bad of [null, 'x', 5, {}, { m: null }, { m: { start: 'yesterday', chunks: [] } }, { m: { start: 1, chunks: 'nope' } }]) {
    assert.equal(MC.parseDraft(bad), null, JSON.stringify(bad));
  }
  const d = MC.parseDraft({ title: 42, m: { start: 1, chunks: [null, { text: 5 }, { text: 'ok', t: 'abc', src: { x: 1 } }, { text: 'y'.repeat(3000), t: 3, src: 'typed' }],
    answers: { 0: { evil: 1 }, 1: 'fine' }, prefill: { 0: 'yes', 1: true }, objHits: [null, { title: 5 }, { title: 'How much?', t: 2 }], interim: ['x'] } });
  assert.equal(d.title, '42');
  assert.deepEqual(d.m.chunks.map(c => [c.t, c.text.length, c.src]), [[0, 2, ''], [3, 2000, 'typed']]);
  assert.deepEqual(d.m.answers, { 0: '', 1: 'fine' });
  assert.deepEqual(d.m.prefill, { 1: true });
  assert.deepEqual(d.m.objHits, [{ title: 'How much?', t: 2 }]);
  assert.equal(d.m.interim, '');
  assert.equal(MC.parseDraft({ m: { start: 1, chunks: [] } }).title, 'Meeting');
});

test('Luke reading his own wrap-up prompt is not a decision, even half-heard in a noisy room', () => {
  const said = t => MC.buildNotes(Object.assign(MC.newMeeting(START), { chunks: [{ t: 296, text: t }] }), PLAN, START).notes;
  const garbled = "We we re we recapped on what we agreed and the confirm the next step and do all the rest of stuff and then cool sweet Ah that's fun okay";
  assert.match(said(garbled), /DECISIONS \(auto-picked — check\)\n- \(none picked up\)/);
  assert.match(said("Yep that works, let's go with the Friday screenshot"), /- Yep that works/, 'a real decision still counts');
});

test('echoes: most of a script line heard counts; a line sharing a few words does not', () => {
  assert.ok(MC.echoes(PLAN, 'recap what we agreed confirm the next step thanks'));
  assert.equal(MC.echoes(PLAN, 'we agreed on the price'), false);
});

test('"I\'ll keep it quick" is small talk, not an action', () => {
  const M = Object.assign(MC.newMeeting(1.7e12), { consent: true });
  M.chunks.push({ t: 4, text: "I'll keep it quick" }, { t: 90, text: "I'll send the drafts by Friday" });
  const n = MC.buildNotes(M, MC.cleanPlan(MC.SAMPLE), 1.7e12 + 120000);
  const text = n.notes || n;
  assert.ok(!/keep it quick/.test(text) && /send the drafts by Friday/.test(text), text);
});

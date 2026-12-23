// Natural conversation: questions in everyday wording find the right card; small talk pops nothing.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as MC from './mc.js';
import { SAMPLE } from '../../src/plan.js';
import { ASKS, CHAT } from './natural-cases.js';

const P = MC.cleanPlan(SAMPLE);
const top = t => { const r = MC.rankObjections(P, t); return r.length ? r[0].o.title : null; };

test('everyday wordings of a question find the right card (at least 9 in 10)', () => {
  const misses = ASKS.filter(([t, want]) => top(t) !== want).map(([t]) => t);
  assert.ok(misses.length <= Math.floor(ASKS.length / 10), 'missed: ' + misses.join(' | '));
});

test('small talk pops (almost) nothing', () => {
  const wrong = CHAT.filter(t => top(t)).map(t => `${t} -> ${top(t)}`);
  assert.ok(wrong.length <= 2, 'wrong cards: ' + wrong.join(' | '));
});

test('isQuestion: plain speech with no question mark', () => {
  for (const t of ['so is it free', 'can you email me', 'wait are you recording', 'what if it looks worse']) assert.ok(MC.isQuestion(t), t);
  for (const t of ['do that one first', 'okay do it now', 'we are closed on saturday', 'I think the reviews are good', 'yeah that sounds fine']) assert.ok(!MC.isQuestion(t), t);
});

test('isQuestion: starting like a question isn\'t enough', () => {
  for (const t of ["what I'd do is start with the phone", 'when we opened it was just me', "what, no, we're open Saturdays", 'should be fine by Friday', 'will do', 'could do Friday']) assert.ok(!MC.isQuestion(t), t);
  for (const t of ['where do you want it', 'okay and how do people book', 'is that your number', 'would you want me to do it', 'closed Sundays?', '']) assert.equal(MC.isQuestion(t), t !== '', t);
});

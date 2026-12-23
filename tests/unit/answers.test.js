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

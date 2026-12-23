// Which common question is this line? The answer comes from practice lines (training/), so the test that counts is on
// lines the app has never learned from: training/held-out.tsv. Don't tune to those by hand, or they stop being a test.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createHash } from 'node:crypto';
import * as MC from './mc.js';
import { MADE_FROM } from '../../src/kinds-data.js';

const read = f => fs.readFileSync(new URL('../../' + f, import.meta.url), 'utf8').replace(/\r/g, '');
const rows = f => read(f).split('\n').filter(l => l.includes('\t')).map(l => l.split('\t'));
const heard = t => { const s = MC.hearKinds(t), top = Math.max(...s); return top < MC.SURE ? null : MC.KINDS[s.indexOf(top)]; };

test('the learned weights were made from the practice lines and word lists as they are now', () => {
  const now = createHash('sha256').update(['training/questions.tsv', 'training/everyday.tsv', 'training/real.tsv', 'training/titles.tsv', 'src/subjects.js'].map(read).join('\0')).digest('hex').slice(0, 12);
  assert.equal(MADE_FROM, now, 'something changed since: npm run train');
});

test('the same question in plain words, in a roundabout way, and buried in a longer line', () => {
  for (const [t, kind] of [['how much is it', 'price'], ["what's this gonna sting me", 'price'], ["yeah no it sounds good but I'd have to run it past the missus first she does the books", 'partner'],
    ['are you recording this', 'recording'], ['do I need to sign anything', 'contract'], ["what happens if it breaks who do I ring", 'support'], ["I'm flat out like a lizard drinking today, can we do this another time", 'busy']])
    assert.equal(heard(t), kind, t);
});

test('everyday talk that uses the same words is none of them', () => {
  for (const t of ['the price of eggs has gone through the roof', 'we close at three on Saturdays', "there's no contract, you can stop any time", 'who answers the phone when you are busy',
    'she booked in for a colour at ten', 'I charge forty for a cut', "that'll be forty-two fifty thanks", '', '   ', '???'])
    assert.equal(heard(t), null, t);
});

// A plan has about eight cards. Ask each never-seen line of a few made-up plans: does the right card come up?
test('never-seen lines: sure ones are right, the rest light up, and everyday talk leaves the cards alone', () => {
  let seed = 5; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647, N = MC.KINDS.length;
  const tally = { asked: 0, right: 0, wrong: 0, lit: 0, talk: 0, popped: 0, glow: 0 };
  for (const [kind, line] of rows('training/held-out.tsv')) {
    const s = MC.hearKinds(line), want = MC.KINDS.indexOf(kind);
    for (let n = 0; n < 6; n++) {
      const plan = Array.from({ length: N }, (_, i) => [rnd(), i]).sort((a, b) => a[0] - b[0]).slice(0, 8).map(x => x[1]); if (want >= 0 && !plan.includes(want)) plan[0] = want;
      const best = plan.reduce((a, b) => s[b] > s[a] ? b : a), v = s[best];
      if (want < 0) { tally.talk++; tally.popped += v >= MC.SURE; tally.glow += v >= MC.MAYBE; }
      else { tally.asked++; tally.right += v >= MC.SURE && best === want; tally.wrong += v >= MC.SURE && best !== want; tally.lit += v >= MC.MAYBE && best === want; }
    }
  }
  const pct = (a, b) => 100 * a / b, said = JSON.stringify(tally);
  assert.ok(pct(tally.right, tally.asked) >= 40, 'right card pops: ' + said);
  assert.ok(pct(tally.wrong, tally.asked) <= 2.5, 'wrong card pops: ' + said);
  assert.ok(pct(tally.lit, tally.asked) >= 58, 'right card pops or lights up: ' + said);
  assert.ok(pct(tally.popped, tally.talk) <= 1, 'a card pops on everyday talk: ' + said);
  assert.ok(pct(tally.glow, tally.talk) <= 6, 'a button lights up on everyday talk: ' + said);
});

test('packed and unpacked, the weights come back the same', () => {
  const rows = [['shop', 1.2, [3, 0, -26]], ['the shop', 4, [26, -1, 0]], ['*', 1, [0, 0, 1]]];   // the last column is everyday talk
  const [a, b] = MC.hearer({ KINDS: ['a', 'b'], STEP: .5, TABLE: MC.pack(rows) })('the shop');
  const f = MC.features('the shop', n => ({ shop: 1.2, 'the shop': 4 })[n] || 0), shop = f.get('shop'), pair = f.get('the shop'), talk = shop * -13 + f.get('*') * .5;
  assert.ok(shop > 0 && pair > 0);
  assert.ok(Math.abs(a - (shop * 1.5 + pair * 13 - talk)) < 1e-9 && Math.abs(b - (pair * -.5 - talk)) < 1e-9, a + ' ' + b);
});

test('spelling: contractions, slang, numbers and endings come to the same thing', () => {
  const same = (a, b) => assert.deepEqual([...MC.features(a, () => 1)], [...MC.features(b, () => 1)], a + ' / ' + b);
  same("what's it gonna cost", 'what is it going to cost'); same("I can't afford it", 'i can not afford it'); same('it was $4,500', 'it was 20'); same('charges', 'charged');
});

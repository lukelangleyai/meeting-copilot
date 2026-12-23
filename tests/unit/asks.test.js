// Which thing to find out is this line about ("so when do you knock off" → closing)? Learned from training/asks.tsv.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createHash } from 'node:crypto';
import * as MC from './mc.js';
import { MADE_FROM } from '../../src/asks-data.js';

const read = f => fs.readFileSync(new URL('../../' + f, import.meta.url), 'utf8').replace(/\r/g, '');
const topic = t => { const about = MC.aboutTopics(t), top = Math.max(...about); return top > .1 ? MC.TOPICS[about.indexOf(top)] : null; };

test('the learned weights were made from the practice lines and word lists as they are now', () => {
  const now = createHash('sha256').update(['training/asks.tsv', 'training/questions.tsv', 'training/everyday.tsv', 'src/subjects.js'].map(read).join('\0')).digest('hex').slice(0, 12);
  assert.equal(MADE_FROM, now, 'something changed since: npm run train');
});

test('a box, a plain question, a roundabout one and an answer come to the same topic', () => {
  const same = {
    closing: ['Friday closing time', 'what time do you close', 'when do you knock off of a night', 'nah we knock off at four'],
    staff: ['How many staff', 'how many people work here', "how big's the crew these days", "we've got six staff now"],
    books: ['Who does the books', 'who does the invoicing', "who's the one stuck doing the receipts of a night", 'my wife does the books'],
    bookings: ['Which booking system', 'how do people book', 'what do people use to make a time with you', 'we use Fresha for bookings'],
    deposit: ['Deposit?', 'do you take a deposit', 'how much do they pay up front', 'we take twenty percent up front'],
  };
  for (const [want, lines] of Object.entries(same)) for (const t of lines) assert.equal(topic(t), want, t);
});

test('small talk is about none of them, and an empty line is safe', () => {
  for (const t of ['how was your weekend', 'thanks for making the time', 'did you find a park all right', "it's freezing out there today", 'did you see the footy', 'cheers mate', '', '???']) assert.equal(topic(t), null, t);
});

test('alike is a chance: 0 to 1, high for the same subject, near nothing for another', () => {
  const like = (a, b) => MC.sameTopic(MC.aboutTopics(a), MC.aboutTopics(b));
  assert.ok(like('Friday closing time', 'what time do you close on a Friday') > .5);
  assert.ok(like('Friday closing time', 'who does the books') < .02);
  assert.ok(like('Friday closing time', 'Friday closing time') <= 1);
});

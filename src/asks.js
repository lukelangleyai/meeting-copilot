// Which thing to find out is this line about ("so when do you knock off" → closing)? A box is a short note ("Friday
// closing time"), and nobody asks it word for word. So both are heard as one of sixty topics (training/asks.tsv), and a
// box takes notice when they match. Learned the same way as kinds.js, from the same word lists plus its own. Pure.
import { SUBJECTS, STANCES, FINDS } from './subjects.js?v=28';
import { reader, hearer } from './kinds.js?v=28';
import * as learned from './asks-data.js?v=28';
export const TOPICS = learned.KINDS;

// "half past eight", "8" and "eight" are all just a number here. Not "one": "which one", "no one".
const COUNTS = /\b(?:two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fifteen|sixteen|eighteen|twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety|hundred|thousand|dozen|half past|quarter (?:to|past))\b/gi;
const finds = Object.fromEntries(Object.entries(FINDS).map(([topic, words]) => ['find ' + topic, words]));   // some topics share a name with a list there
export const asksFeatures = reader({ ...SUBJECTS, ...finds }, STANCES, t => String(t).replace(COUNTS, '1'));
export const hearTopics = hearer(learned, asksFeatures);

// A line as the chance it's about each topic; what's left over is the chance it's about none of them. The newest lines
// are kept, because a line gets looked at for every box, and again as the next ones arrive.
const SHARP = .1, NEITHER = .1, KEEP = 300, kept = new Map();
export function aboutTopics(text) {
  let about = kept.get(text);
  if (!about) {
    const e = hearTopics(text).map(x => Math.exp((x - NEITHER) / SHARP)), all = e.reduce((a, x) => a + x, 1);
    if (kept.size >= KEEP) kept.delete(kept.keys().next().value);
    kept.set(text, about = e.map(x => x / all));
  }
  return about;
}
// The chance that two lines are about the same thing.
export const sameTopic = (a, b) => a.reduce((sum, x, i) => sum + x * b[i], 0);

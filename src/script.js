/* Your own lines from the plan: spotting when you're reading one out, so it isn't taken for something the client said.
   Speech has no speaker labels, so this is how the app tells your prompts from their replies. No DOM, no state. */
import { arr } from './util.js?v=28';
import { near, plainWords } from './match.js?v=28';

export const WRAP_UP = 'Recap what you agreed, check the next step, thank them.';   // the prompt once everything's covered
// Luke's own lines from the plan: the disclosure, the "say next" prompts, the card answers, the wrap-up prompt.
const scriptLines = (plan, says = true, answers = true) => [plan.disclosure, WRAP_UP, ...(says ? arr(plan.checklist).map(c => c.say) : []), ...(answers ? arr(plan.objections).filter(o => !o.watch).map(o => o.answer) : [])];
// Is this line Luke reading (or half-reading) one of his own lines? Looser than scripted(): most of a script line's words
// turn up, whatever else was said around them. Used to keep his prompts out of the auto-picked decisions and actions:
// reading "Recap what you agreed…" isn't a decision. (Reading out a card's "I'll send a summary tonight" is still a promise.)
export function echoes(plan, text, { says = true, answers = true } = {}) {
  const heard = plainWords(text); if (heard.length < 3) return false;
  return scriptLines(plan, says, answers).some(line => {
    const need = [...new Set(plainWords(line || ''))]; if (need.length < 4) return false;
    return need.filter(w => heard.some(h => near(h, w))).length / need.length >= .6;
  });
}
// Is this line Luke half-reading one of his prompts, even split in two or misheard ("nine till one" heard as "lying
// to one")? Checks each sentence of each script line, number words as digits. Used to keep his prompts out of the
// answer boxes; not for the actions, where reading a card's "I'll send a summary tonight" is still a promise.
export const NUM_WORD = { one: '1', two: '2', three: '3', four: '4', five: '5', six: '6', seven: '7', eight: '8', nine: '9', ten: '10',
  eleven: '11', twelve: '12', thirty: '30' };
const SHORT = { ave: 'avenu', st: 'street', rd: 'road', dr: 'driv', ct: 'court', pde: 'parad', cres: 'crescent', hwy: 'highway', blvd: 'boulevard', tce: 'terrac' };
export const expand = w => SHORT[w] || w;   // written "Ave", said "avenue"
const echoWords = s => plainWords(s).map(w => NUM_WORD[w] || expand(w));
export function promptItem(plan, text) {   // the topic whose prompt this is, or null
  const heard = echoWords(text); if (heard.length < 2) return null;
  return arr(plan.checklist).find(c => [c.say, ...String(c.say || '').split(/[.?!]\s+/)].some(line => {
    const need = [...new Set(echoWords(line || ''))];
    if (need.length < 4) return need.length > 1 && heard.length <= need.length + 2 && c.say !== c.label && need.every(w => heard.some(h => near(h, w)));   // "I'll send a recap": short, so all of it
    if (heard.length < 3) return false;
    return need.filter(w => heard.some(h => near(h, w))).length / need.length >= .6;
  })) || null;
}
export const readsPrompt = (plan, text) => !!promptItem(plan, text);
// A card's own question, give or take a word: an answer often starts by saying it back ("How long? About a week").
const asksCard = (plan, heard) => arr(plan.objections).some(o => !o.watch && [o.title, ...arr(o.triggers)].some(q => {
  const need = new Set(plainWords(q)); return need.size > 2 && heard.size <= need.size + 1 && [...need].every(w => heard.has(w));
}));
// Is this Luke reading one of his own lines from the plan (the disclosure, a "say next" prompt, a card's answer)?
// Most of the line's words and most of what was heard have to overlap, so a client line sharing a word or two isn't caught.
export function scripted(plan, text) {
  const heard = new Set(plainWords(text)); if (heard.size < 3 || asksCard(plan, heard)) return false;
  return scriptLines(plan).some(line => {
    const need = new Set(plainWords(line || '')); if (need.size < 3) return false;
    const both = [...need].filter(w => heard.has(w)).length;
    return both / need.size >= .6 && both / heard.size >= .6;
  });
}

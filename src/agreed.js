/* What was agreed, and who said they'd do what: picked out of the transcript for the notes. Speech has no speaker
   labels, and small talk is full of "I'll…", so these are a best guess to check: the review screen lets you drop one, or
   swap who it belongs to. No DOM, no state. */
import { isEveryday, plainWords, turns } from './match.js?v=28';
import { echoes } from './script.js?v=28';
import { NOT_NAMES } from './replies.js?v=28';

const low = t => String(t).toLowerCase().replace(/[’‘]/g, "'").replace(/\blets\b/g, "let's").replace(/\bgonna\b/g, 'going to').replace(/\bit is\b/g, 'it is').trim();
const DAYS = '(?:mon|tues|wednes|thurs|fri|satur|sun)day';
const MONTHS = 'january|february|march|april|june|july|august|september|october|november|december';
const WHEN = new RegExp(`\\b(?:tonight|today|tomorrow|this (?:arvo|afternoon|evening|morning|week|month)|next (?:week|month)|${DAYS}s?|weekend|fortnight|by lunch|` +
  `end of (?:the )?(?:day|week|month)|in (?:a|two|three|\\d+) (?:days?|weeks?|couple of)|before (?:i|we|you|she|he|they|the)|\\d+(?:st|nd|rd|th)|${MONTHS})\\b`);

/* ===================== decisions ===================== */
// The next time you'll meet: "Wednesday's good, come at half six", "same time next month works", "see you Thursday at ten".
const NUM = '(?:one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|\\d{1,2})';
const CLOCK = `(?:half (?:past )?${NUM}|quarter (?:past|to) ${NUM}|${NUM}(?:[:.]\\d\\d)? ?(?:o.?clock|am|pm|thirty|fifteen)|\\d{1,2}[:.]\\d\\d|at ${NUM}|midday|lunch ?time)`;
const DAY = `(?:${DAYS}|tomorrow|the \\d{1,2}(?:st|nd|rd|th)|(?:next|this) (?:week|month)|same time)`;
const MEET_AT = [`(?:${DAY}|${CLOCK})(?: (?:morning|afternoon|arvo|evening|night|week))?(?:.?s| is| would be| will be)? (?:good|fine|great|perfect|easy|ideal|best)(?=\\W*$|[,.!;]| for (?:me|us)| then| come| see you)`,
  `see you (?:(?:all|both|guys|again|back here|then|on|at|next|in) )*(?:${DAY}|${CLOCK}|\\d)`, 'same time (?:next|this|on|tomorrow)\\b'].join('|');
const LET = "let's (?:(?:just|maybe|also|definitely|probably|all) )*(?:" + [
  'try', 'swap', 'switch', 'book', 'lock', 'drop', 'skip', 'park', 'add', 'use', 'stick', 'aim', 'plan', 'cancel', 'update', 'remove', 'fix', 'sort', 'trial',
  'do(?! this\\W*$)', 'go (?:with|ahead|for(?! a\\b))', 'make(?! (?:a start|sure))', 'put(?! it (?:this|that|like))', 'change(?! the (?:subject|topic))', 'move(?! (?:on|along|past|to the next))',
  `(?:catch up|meet(?: up)?|chat|talk)(?= (?:(?:again|back here|on|at|around) )*(?:${DAY}|${CLOCK}))`,
  'get (?:started|going|cracking|onto)(?= (?:on|with) )', 'get onto', 'set', 'keep(?! (?:it )?(?:quick|short|brief|moving|going|rolling))', 'turn(?! (?:back )?to)', 'pick(?! (?:up|a (?:day|date|time))\\b)', 'stop(?! (?:there|here|for))', 'push(?! (?:on|through))',
  'give (?:it|that|this|them)', 'take(?! (?:a|your|it (?:slow|easy|from|one)|that as)\\b)', 'leave(?! (?:it (?:there|at that)|you)\\b)',
  'start(?! (?:by|off|with (?:what|where|how|your|you|the basics))\\b)', 'get (?:it|that|this|them|those) (?:done|sorted|fixed|going|set up|started|live|up|moving|booked)',
  `say (?=(?:next |this |the |on |first )*(?:${DAYS}|\\d|week|month|first|second|third|${MONTHS}))`].join('|') + ')\\b';
const NOT_ORDERED = "(?<!\\b(?:i|we|you|they|he|she|to|can|could|would|will|ll|don.t|always|usually|who|that|what) )";   // "we do that first" describes; "do that one first" decides
const YES_TO = [
  MEET_AT, `${NOT_ORDERED}do (?:it|that|this|those|them|both)(?: one)? (?:now|first|today)\\b`, `${NOT_ORDERED}leave (?:the (?:rest|others?)|everything else)\\b`,
  LET, "we(?:'ll| will) (?:just )?(?:go (?:with|ahead|for)|stick with|start(?! (?:by|off))|change|switch|swap|drop|skip|leave(?! you)|make it)\\b",
  "i(?:'ll| will) (?:just )?(?:go (?:with|ahead|for it)|stick with)\\b", '(?:go with (?:that|it|this|the|those)|go ahead|go for it)\\b',
  "(?<!\\b(?:we|as|i|had|they|you|he|she|already|what was) )agreed\\b", "(?:i'm|we're) in(?=\\W*$|[,.!]| let's| for (?:the|a) (?:\\w+ ){0,2}(?:trial|pilot|month|year)\\b)", "you're on\\W*$", '^(?:\\W*(?:ok|okay|alright|yeah|yep|yes|done|right|righto))*\\W*deal\\W*$',
  '(?:lock|book|pencil) (?:it|that|this|me|us|them) in\\b', '(?:sign|count) (?:me|us) (?:up|in)\\b', '(?:works|suits)(?: for)? (?:me|us)\\b', 'that works(?=\\W*$| then| perfectly| fine|[,.!])', `${DAYS}[^.?!]{0,25} (?:works|suits)\\b`,
  '(?:happy|keen) (?:with that|with it|to (?:start|go|do|try|give|move|switch|change))\\b', "(?:we|i)(?:'ll| will) give (?:\\w+ ){1,5}a (?:crack|go|try|shot|whirl|run)\\b", 'happy for you to (?:change|start|set|do|go|update|fix|turn|put|add|use|take|swap|switch|run|try)\\b',
  "(?:want|like|love) to (?:start with|go ahead|go with|get started)\\b", 'might as well\\b',
  'yes please(?=\\W+\\w+\\W+\\w+)', '(?:^|[,.!] )(?:(?:ok|okay|yeah|yes|yep|alright|right|righto|just|go on)\\W+)+do (?:it|that|them|both)\\b',
  `(?:^|\\b(?:ok|okay|right|alright|great|cool|perfect|done|so)\\W+)(?:the |next |this )?(?!what|how|who|where|that|this|there|so\\b|as\\b|like\\b|whatever|if\\b|because)[\\w']+ it is\\W*$`,
  `(?:${DAYS}|${MONTHS}|\\d+(?:st|nd|rd|th|am|pm)?)(?: \\w+){0,3} it is\\W*$`
].join('|');
const DECIDES = new RegExp(`(?:\\b|^)(?:${YES_TO})`);
const UNSURE = /\b(?:not|n't|never|if|unless|before|until|till|when|whether|once|ready to|supposed to)\b(?:\W+\w+){0,3}\W*$/;   // "if we go ahead", "I'm not happy with that"
// Does this bit of talk settle something? "Let's start with the quotes", "yep, that works for me". Not "sounds good" or "that's right".
export function decides(text) {
  const t = low(text), m = t.match(DECIDES);
  return !!m && !UNSURE.test(t.slice(0, m.index).split(/[,.!;]/).pop() || '');
}
const COMMIT = new Set("reckon worth doing park agre deal lock book pencil sign count work suit happy keen go start try giv give crack shot whirl let do mak make sound pleas please righto alright cool perfect awesom done yep yeah".split(' '));
const about = text => plainWords(text).filter(w => !isEveryday(w) && !COMMIT.has(w));   // the words that say what it's about
const THEIRS = /^\W*(?:(?:oh|um|well|so|and|look)\W+)*(?:yeah|yep|yes|yup|no|okay|ok|alright|i|we)\b/i;   // "yeah, I'm happy to start with…" answers the prompt; it isn't you reading it
const GO = /\bgo (?:for it|ahead)\b(?! with\b)/i, NOTES = /\b(?:notes?|record(?:s|ing)?|app|phone)\b/i;   // "go for it": to what? Not to taking notes,
// or a chair, a coffee, or both talking at once. Only to something that was put to them.
const PUT_TO = /\b(?:shall|should|can|could|may) (?:we|i)\b|\b(?:want|like|happy for|okay for|ok for) (?:me|us) to\b|\b(?:do you|you|d'you|did you) (?:want|wanna|like)\b|\bmind if\b|\b(?:i|we)(?:'d| could| can|'ll)\b|\b(?:how|what) about\b/;
const MANNERS = /\b(?:sit|seat|chair|coffee|tea|water|drink|loo|toilet|bathroom|sorry|ask you|ask a|question|interrupt|jump in|come in|through here|park|grab (?:that|this)|get (?:that|this)|take (?:that|this|the) (?:call|one)|after you|door)\b/;
// a quick look before the careful one: most lines of a long meeting have none of these words
const HINT = /\b(?:let.?s|(?:we|i).?ll|will|go|agreed|i.?m in|you.?re on|deal|in|works?|suits|happy|keen|want|like|love|well|please|it is|do|leave|good|fine|great|perfect|easy|ideal|best|see you|same time)\b/i, HINT2 = /\b(?:(?:i|we|you).?ll|will|gonna|going to|you)\b/i;
const BACK = 25;   // seconds: how far back "let's lock that in" can point
// A line that's nothing but a day and a time ("okay so Thursday the 28th half one"), while you're working out when to meet.
// Anywhere else it's as likely to be their opening hours.
const ORDER = 'first|second|third|fourth|fifth|sixth|seventh|eighth|ninth|tenth|eleventh|twelfth|thirteenth|fourteenth|fifteenth|sixteenth|seventeenth|eighteenth|nineteenth|twentieth|thirtieth';
const JUST_TIME = new Set((`${ORDER.replace(/\|/g, ' ')} monday tuesday wednesday thursday friday saturday sunday ${MONTHS.replace(/\|/g, ' ')} may jan feb mar apr jun jul aug sep sept oct nov dec one two three four five six seven eight nine ten eleven twelve half past ` +
  'quarter to oclock am pm thirty fifteen midday lunchtime the of at on about around week next this morning afternoon arvo evening tomorrow again then that thats it its is same time lets say ' +
  'ok okay so yeah yep yes alright right righto great perfect lovely beauty beautiful cool done good sounds sweet no worries well').split(' '));
const HAS_DAY = new RegExp(`\\b(?:${DAYS}|tomorrow|\\d{1,2}(?:st|nd|rd|th))\\b`), HAS_CLOCK = new RegExp(`\\b${CLOCK}\\b`), SPAN = new RegExp(`\\b(?:till?|until)\\b|\\b(?<!quarter |${DAYS} )${NUM}(?:am|pm)? to ${NUM}`);
const MEETING_UP = /\b(?:catch(?:ing)? up|(?:come|coming|pop|popping|drop|dropping|swing|call|calling|be) (?:back|in|by|past|round|around|over|out)|meet(?:ing)?|see (?:you|each other)|next (?:step|one|visit|chat|catch-?up|call|time)|suits?|works for|diary|calendar|check-?in|(?:call|ring) you|same (?:sort of )?time|we(?:'d| would|'ll) start)\b/;
const setsTime = (M, i) => {
  const t = low(M.chunks[i].text); if (!HAS_DAY.test(t) || !HAS_CLOCK.test(t) || SPAN.test(t)) return false;
  if (!t.replace(/'s\b/g, '').replace(/'/g, '').split(/[^a-z0-9]+/).every(w => !w || JUST_TIME.has(w) || /^\d{1,2}(?:st|nd|rd|th|am|pm)?$/.test(w))) return false;
  return M.chunks.slice(Math.max(0, i - 10), i).some(c => M.chunks[i].t - c.t <= 60 && MEETING_UP.test(low(c.text)));
};
// "How about I swing past Wednesday at seven" "yep perfect" / "make it half past, see you then".
const OFFERS = /\b(?:(?:how|what) about|(?:shall|can|could|should) (?:i|we)|want me to|(?:would|does|is|are)\b.{0,30}\b(?:work|suit|okay|ok|good)|i (?:can|could))\b/;
const TAKES = /^\W*(?:(?:oh|yeah|yep|yes|yup|ok|okay|alright|righto|sure|cool)\W+)*(?:yeah|yep|yes|yup|sure|perfect|great|lovely|beautiful|beauty|done|deal|easy|too easy|sounds good|works|that works|that suits|that'd be (?:good|great)|no (?:worries|problem|dramas)|see you then|good)\b/;
const MAKE_IT = new RegExp(`\\bmake (?:it|that) (?:at )?${CLOCK}`), SAYS_NO = /\b(?:no(?! (?:worries|problem|dramas))|nah|not|can't|won't|but|instead|away|busy)\b/;
const timeTaken = (M, i) => {
  const c = M.chunks[i], b = M.chunks[i - 1], t = low(c.text); if (!b || c.t - b.t > BACK || HAS_DAY.test(t)) return false;
  const was = low(b.text); return HAS_DAY.test(was) && OFFERS.test(was) && MEETING_UP.test(was) && (MAKE_IT.test(t) || (HAS_CLOCK.test(was) && TAKES.test(t) && !SAYS_NO.test(t)));
};
const whole = t => HAS_DAY.test(low(t)) && HAS_CLOCK.test(low(t));   // both the day and the time
const MEETS = new RegExp(`\\b(?:${MEET_AT})`);
// "No Tuesday doesn't work, let's say Thursday at two" → "Thursday at two". '' when the line says more than that.
const A_TIME = new RegExp(`\\b(?:(?:next|this) )?(?:${DAYS})(?: week)?(?:,? (?:the )?\\d{1,2}(?:st|nd|rd|th)?)?,? (?:(?:at|around|about) )*${CLOCK}|\\b${CLOCK}(?: on)?,? (?:(?:next|this) )?(?:${DAYS})(?:,? (?:the )?(?:\\d{1,2}(?:st|nd|rd|th)|${ORDER}))?\\b`, 'gi');
export function justTime(text) {
  const [first, then = ''] = String(text).split(' — '), moved = low(then).match(MAKE_IT);
  const all = first.match(A_TIME); if (!all || !(then || decides(text))) return '';
  const rest = about(low(text).replace(new RegExp(MEETING_UP, 'g'), ' ').replace(new RegExp(DAYS, 'g'), ' ')).filter(w => !JUST_TIME.has(w) && !/^\d/.test(w) && !/^(?:doesn|won|isn|can|catch|meet|come|back|see|book|lock|say|pencil)$/.test(w)); if (rest.length) return '';
  let at = all[all.length - 1].trim(); if (moved) at = at.replace(new RegExp(`(?:(?:at|around|about) )*${CLOCK}$`, 'i'), 'at ' + moved[0].replace(/^make (?:it|that) (?:at )?/, ''));
  return at[0].toUpperCase() + at.slice(1);
}
const SEE_YOU = /\bsee you\b/, dayIn = t => (low(t).match(new RegExp(DAYS)) || [])[0];

/* People change their mind. "Forget the deposits, let's just do the missed calls": what was agreed about deposits is off,
   and the line that says so takes its place. */
const TAKES_BACK = new RegExp("(?:^|[,.!;]|\\b(?:actually|alright|okay|ok|yeah|nah|no|look|just|so|and|but|let's|we'll|we can|can we|maybe|you know what|thoughts?)\\b)\\W*(?:(?:let's|we'll|we can|can we|just|maybe|actually|probably) )*" +
  "(?:forget|scrap|ditch|bin|never ?mind|cancel|leave|park|skip|drop|hold off(?: on)?|don't (?:worry about|bother with|do))\\b(?: about)? (.+)");
const ENDS = /[,.!;?]|\b(?:let's|and|but|because|cause|so|we|i|i'll|then|until|till)\b/, DATES = new RegExp(`${DAYS}|${MONTHS}`, 'g');
// What a line calls off, as the words that name it. [] if it doesn't, or only points ("park that one").
const NOT_THAT = /\blet's not (?:do|go with|bother with|start with|use|have) (.+)/;
const takenBack = text => { const t = low(text), m = t.match(TAKES_BACK) || t.match(NOT_THAT); return m ? about(m[1].split(ENDS)[0].replace(DATES, ' ').replace(/\b(?:just )?(?:yet|now)\b.*/, ' ')) : []; };
const one = w => w.replace(/s$/, ''), covers = (words, text) => { const has = about(text).map(one); return words.length > 0 && words.every(w => has.includes(one(w))); };
// "Not Wednesday, I'm at the tip": that day's off, once there's another one.
const dayOff = (M, p) => {
  const day = dayIn(p.text); if (!day) return false;
  const no = new RegExp(`\\b(?:not|can't (?:do|make)|cannot (?:do|make))\\b(?: \\w+)? ${day}\\b|\\b${day}(?:'s| is|s are)? (?:no good|out|won't work|doesn't work)\\b`), after = M.chunks.slice(p.i + 1, p.i + 5).filter(c => c.t - p.t <= 60);
  const k = after.findIndex(c => no.test(low(c.text))); if (k < 0) return false;
  return M.chunks.slice(p.i + 1 + k, p.i + 6 + k).some(c => { const other = low(c.text).replace(no, ' ').match(new RegExp(DAYS)); return other && other[0] !== day; });
};
// "Actually no, let's not": off, but it doesn't say what. Most likely whatever was picked up just before it, so that one
// gets a mark (shaky) for you to check, and stays out of the message to the client.
const NEVER_MIND = new RegExp("^\\W*(?:(?:oh|hmm|wait|hang on|sorry|yeah|nah|no)\\W+)*actually,? no\\W*$|\\blet's not(?: (?:do|go with) (?:it|that|this))?\\W*(?:$|[,.;])|(?<!n't |not )\\bchanged my mind\\b|" +
  "\\bhold (?:off|fire) on (?:it|that|this)\\b|\\b(?:won't|not going to|don't (?:want to|think we'll)) (?:go ahead|go with (?:it|that)|do (?:it|that|this))\\b|\\b(?:scrap|scratch|cancel) (?:it|that|this)(?: one)?\\b");
// …or a change of tune ("actually", "wait", "nah") and then a no: "wait, don't do that yet", "oh actually I can't".
const TURNS = /^\W*(?:(?:oh|hmm+|um+|ah|nah|no|wait|sorry|actually|hang on|hold on|you know what|on second thoughts?|look|well|geez)\b\W*)+/, TURNED = /\b(?:nah|no|wait|sorry|actually|hang on|you know what|second thoughts?)\b/;
const THEN_NO = new RegExp("^(?:(?:let's|we'll|maybe|just|probably|can we|i think) )*(?:(?:leave|park|forget|skip|drop|scrap|scratch|bin|cancel) (?:it|that|this|those|them)\\b(?! (?:to|with) (?:me|us))|hold off|maybe not|not (?:yet|now|today)|don't (?:do|send|change|touch|start|book|update|bother|worry about) (?:it|that|this|those|them|anything)\\b)|" +
  "^(?:i|we)(?:'d| would) rather not\\b|^(?:i|we) (?:shouldn't|better not)\\b|^(?:i|we) (?:can't|won't)(?=\\W*$|[,.;]| (?:do (?:it|that|this)|be able to|make (?:it|that)|commit|sorry|now|yet|any ?more)\\b)|" +
  "^(?:i|we) don't (?:want (?:to|it|that)|think (?:so|(?:i|we) (?:should|will|can|need)|i'm|we're|it's|that's))\\b|^(?:no|nah)\\W*$|^(?:can|could) (?:we|you|i) not\\W*$|^(?:maybe|perhaps) (?:next|later|another|in a)\\b|" +
  "^(?:let me|i (?:need|want|have|'ll have|should|better)(?: to)?|we (?:need|should|better)(?: to)?|i'd better) (?:think (?:about|on)|sleep on|ask|check with|talk to|run (?:it|that|this) (?:by|past))\\b");
const callsOff = text => { const t = low(text), cue = (t.match(TURNS) || [''])[0]; return NEVER_MIND.test(t) || ON_ICE.test(t) || (TURNED.test(cue) && THEN_NO.test(t.slice(cue.length))); };
const ON_ICE = /\bsecond thoughts?,? (?:no|nah|maybe not)\W*$|\b(?:put|keep) (?:it|that|this|them|those) on (?:ice|hold|the back ?burner)\b/;
const FORGET_DAY = new RegExp(`\\b(?:forget|scrap|scratch|cancel|not) (?:about )?(${DAYS})\\b`), MOVES_ON = new RegExp(`^.{0,30}\\b(?:forget|scrap|scratch|cancel) (?:about )?(?:${DAYS})\\b[\\s,.–—-]+(?=\\w+(?:['’]\\w+)? \\w)`, 'i');
export const moveOn = text => String(text).replace(MOVES_ON, '');   // "actually forget Monday, I'll call you": only the last bit is news to a client
const SOON = 60;   // seconds
// others: lines picked for the other list. "I can't" after a promise is about the promise, not the decision before it.
const markShaky = (M, picks, others = []) => {
  M.chunks.forEach((c, i) => {
    if (/\?\s*$/.test(c.text)) return;
    const near = picks.filter(p => p.i < i && c.t - p.t <= SOON && i - p.i <= 6), day = (low(c.text).match(FORGET_DAY) || [])[1];
    if (day) for (const p of near) if (dayIn(p.text) === day) p.shaky = true;
    const last = near[near.length - 1]; if (last && callsOff(c.text) && !others.some(k => k > last.i && k < i)) last.shaky = true;
    const off = takenBack(c.text); if (!off.length) return;   // by a name that was only said on the way to agreeing
    const led = [...picks.map(p => p.i), ...others].filter(k => k < i).sort((a, b) => a - b).find(k => covers(off, M.chunks.slice(Math.max(0, k - 4), k + 1).map(x => x.text).join(' ')));
    for (const p of picks) if (p.i === led) p.shaky = true;
  });
  return picks;
};
const stillOn = (M, picks, others) => markShaky(M, picks.filter(p => !dayOff(M, p) && !M.chunks.slice(p.i + 1).some(c => covers(takenBack(c.text), p.text))), others);
// Settled already, in other words? Not when it adds a day, a time or a subject, or says the opposite.
const HOLDS_OFF = /\b(?:leave|park|skip|drop|ditch|scrap|cancel|hold off|stop|forget|not|never|\w+n't|instead|without|off)\b/, gist = t => low(t).replace(TAKES_BACK, m => (m.match(/\blet's.*$/) || [''])[0].replace(TAKES_BACK, ' '));
const saysAgain = (text, had) => { const t = gist(text), h = gist(had); return covers(about(t), h) && HOLDS_OFF.test(t) === HOLDS_OFF.test(h) && !(HAS_DAY.test(t) && !HAS_DAY.test(h)) && !(HAS_CLOCK.test(t) && !HAS_CLOCK.test(h)); };
// [{ i, t, text }]: the lines that settle something. One that only points back ("let's lock that in") brings the line it's
// about with it; if that's in the list already, it adds nothing and is left out.
export function decisions(M, plan) {
  const out = [], promised = [];
  M.chunks.forEach((c, i) => {
    const off = takenBack(c.text);
    if (off.length && [...out, ...promised].some(d => covers(off, d.text))) return out.push({ i, t: c.t, text: c.text });
    if (promises(c.text)) promised.push(c);
    if (timeTaken(M, i) && !out.some(d => d.i === i - 1)) return out.push({ i, t: c.t, text: M.chunks[i - 1].text + ' — ' + c.text });
    if (setsTime(M, i)) {   // said twice, once each: one line will do
      const last = out[out.length - 1]; if (last && whole(last.text) && c.t - last.t <= BACK) return;
      return out.push({ i, t: c.t, text: c.text });
    }
    if (!HINT.test(c.text) || (echoes(plan, c.text, { answers: false }) && !THEIRS.test(c.text))) return;
    const said = turns(c.text).filter(p => !p.asks && decides(p.text)); if (!said.length) return;
    const okay = said.every(p => GO.test(p.text)), day = dayIn(c.text);
    if (okay && (NOTES.test(c.text) || MANNERS.test(low(c.text)))) return;
    if (day && said.every(p => SEE_YOU.test(low(p.text))) && M.chunks.slice(0, i).some((x, j) => dayIn(x.text) === day && (out.some(d => d.i === j) || promises(x.text)))) return;   // goodbye: the day's already down
    const meets = said.some(p => MEETS.test(low(p.text)));   // a time stands by itself, unless the hour was in the line before: "Tuesday or Wednesday at ten?" "Wednesday's good"
    if (meets ? /same time/i.test(c.text) || HAS_CLOCK.test(low(c.text)) || !(i && HAS_CLOCK.test(low(M.chunks[i - 1].text))) : !okay && about(c.text).length) return out.push({ i, t: c.t, text: c.text });
    let k = i - 1; while (!meets && k >= i - 2 && k >= 0 && !about(M.chunks[k].text).length) k--;
    const from = k >= i - 2 && k >= 0 && c.t - M.chunks[k].t <= BACK ? M.chunks[k] : null;
    if (from && (out.some(d => d.i === k) || (okay && NOTES.test(from.text)))) return;
    if (okay && !(from ? PUT_TO.test(low(from.text)) && !MANNERS.test(low(from.text)) : about(c.text).length)) return;
    out.push({ i, t: c.t, text: from ? from.text + ' — ' + c.text : c.text });
  });
  return stillOn(M, out, M.chunks.flatMap((c, i) => promises(c.text) ? [i] : [])).filter((d, k, all) => !all.slice(0, k).some(x => saysAgain(d.text, x.text)));
}

/* ===================== promises ===================== */
const WILL = /\b(?:i'll|i will|i'm going to|i am going to|we'll|we will|we're going to|we are going to)\s+(.+)/, YOULL = /\b(?:you'll|you will|you're going to|you are going to)\s+(.+)/;
const PAD = /^(?:(?:just|probably|also|definitely|then|actually|still|quickly|go and|try (?:to|and)|have to|need to|be sure to|make sure (?:to|i|we|you|that))\s+)+/;
const HAND = 'send|e-?mail|text|shoot|flick|forward|share|bring|give|pop|drop|add|grab|check|find|ask|ring|call|invite|tell|get';
// "I'll …" that nobody will hold you to, unless a day or a time comes with it ("I'll have a look tonight").
const IDLE = new RegExp('^(?:' + [
  'have (?:two|three|some|mine|my|whatever)', 'grab us', 'be(?! (?:in touch|sending|doing|bringing|fixing)\\b)', 'see', 'have (?:a|an|another|some|the|one|it|that)', 'let (?!(?:you|them|him|her|everyone) know)', 'think', 'say', 'admit', 'bet', 'guess', 'pass', 'stop', 'wait', 'manage', 'survive', 'cope',
  'know', 'remember', 'forget', 'miss', 'love', 'hate', 'want', 'like', 'worry', 'regret', 'believe', 'need', 'lose', 'die', 'kill', 'end up', 'move on', 'park', 'leave (?:you to|it|that)', 'start', 'explain', 'cover', 'touch on', 'come (?:to|back to) (?:that|it)',
  'tell you', 'ask you', 'show (?:you|myself)', '(?:run|walk|talk|take) you through', 'go through', 'go (?:over|back)', 'talk about', 'look at', 'look into it', 'give you (?:that|a (?:tip|hint|minute|sec)|an (?:idea|example))',
  'grab (?:a|my|the|another|us|you)', 'get (?:a|an|some|another|out|going|off|there|over|used|to|back to (?!you|them|him|her)|in trouble|into|on with)', 'do my best', 'do what', 'take (?!care|the photos|some photos)', 'keep (?!you|them|an eye)', 'find (?!out)', 'work (?:it|something|that) out', 'pay'
].join('|') + ')\\b');
const NEVER = /^(?:never|always|not|probably never)\b/;
const REPORTED = /(?:\b(?:i|he|she|they|you|we|and) (?:go|goes|went|said|says|say|was like|were like)|\bi mean|\bor|\botherwise|\b(?:worried|scared|afraid|nervous|doubt|hope|hoping|bet|thought)(?: that)?)\W*$|\b(?:every (?:week|time|day|month|night)|usually|sometimes|half the time|most (?:days|weeks|nights))\b/;   // "every week I go I'll do it Sunday"
function willDo(text) {
  const t = low(text), m = t.match(WILL); if (!m) return false;
  if (REPORTED.test(t.slice(0, m.index)) || NEVER.test(m[1])) return false;
  if (/\bgoing to\s+$/.test(t.slice(0, t.length - m[1].length)) && (/^(?:the|a|an|my|our)\b/.test(m[1]) || /\bgoing to\s+\p{Lu}/u.test(text))) return false;   // off to Noosa
  return !IDLE.test(m[1].replace(PAD, '')) || (WHEN.test(m[1]) && !/^(?:be honest|see (?!you)|think|say|bet|know|need(?! to))\b/.test(m[1]));
}
const YOUR_JOB = new RegExp('^(?:send|e-?mail|text|forward|share|bring|give|drop|add|check|ask|ring|call|invite|tell|let me|redo|update|change|record|sign|approve|take|write|get (?:me|us|her|him|them|it to me))\\b');
const youDo = text => { const m = low(text).match(YOULL); return !!m && !NEVER.test(m[1]) && YOUR_JOB.test(m[1].replace(PAD, '')); };   // not "you'll get a text", "you'll find…"
const ASKS_FOR = new RegExp(`\\b(?:(?:can|could|would|will) you|if you (?:can|could)|if you wouldn't mind|do you mind) (?:(?:just|please|maybe|possibly|also|quickly|perhaps) )*(?:${HAND})(?:ing)?\\b(?= (?:me|us|it|that|this|those|them|him|her|your|all|through|over|a|an|the)\\b)`);
const NOT_A_JOB = /\b(?:tell me|(?:a|one) (?:sec|second|minute|moment|hand|rough)|an? (?:idea|example)|ring a bell|find (?:it|that) (?:hard|easy))\b/;
const requests = text => { const t = low(text); return ASKS_FOR.test(t) && !NOT_A_JOB.test(t); };
// Somebody's own life: "I'll pick the kids up at three". Unless the plan's about it (a vet, a school), or they'll ask one of
// them about the business ("I'll ask my mum, she does the books").
const HOME = /\b(?:my|our|the) (?:\w+ )?(?:dogs?|cats?|pupp(?:y|ies)|kids?|bubs?|baby|mum|dad|nan|pop|mother|father)\b|\b(?:school (?:run|pick.?up)|from (?:school|daycare|footy|the airport)|groceries|dinner|bbq|barbie|vet|dentist|physio|gym|footy|lawns?)\b/;
const PET = /\b(?:him|her|it|them)\b/, planWords = new WeakMap();
const planSays = (plan, w) => { if (!planWords.has(plan)) planWords.set(plan, new Set(plainWords(JSON.stringify(plan)))); return planWords.get(plan).has(w); };
function atHome(M, plan, i) {
  const t = low(M.chunks[i].text), before = i ? low(M.chunks[i - 1].text) : ''; if (/\byou(?:r|rs)?\b/.test(t) || STAFF.test(M.chunks[i].text)) return false;
  const m = t.match(HOME) || (PET.test(t) && !about(t).length && before.match(HOME)); return !!m && !plainWords(m[0]).some(w => !/^(?:my|our|the)$/.test(w) && planSays(plan, w));
}
export const promises = text => willDo(text) || youDo(text);
export const hasWhen = text => WHEN.test(low(text));

// Whose job is it? A guess: "I'll" is most often you, but it's the client who asks their own people ("I'll get Jas to…"),
// adds you to things, or talks about "our" insurance. A request is the client's to do, unless it's for something you'd send.
const STAFF = /\b(?:ask|tell|get|remind|check with|talk to|speak (?:to|with)|chat (?:to|with)|run it (?:past|by)) (?:(?:my|our|her|him|mum|dad|the (?:girls|boys|team|boss|office|missus))\b|(\p{Lu}\p{Ll}+))/u;
const OURS = /\b(?:add|make|give) you (?:on|to|as|an? (?:admin|manager|owner)|access|the login)\b|\bmy (?:wife|husband|partner|daughter|son|boss|accountant|bookkeeper)\b|\bour (?!next|call|chat|meeting|trial)\w+/i;
const YOURS = /\b(?:in (?:an )?e-?mail|in writing|something|some info|the (?:info|details)|a (?:quote|summary|proposal|copy of (?:that|this)|one.?pager)|(?:me|us) (?:that|this|it|all)|(?:that|this|it) (?:all )?(?:through|over|to me))\b/i;
function whose(text, asked) {
  if (asked) return YOURS.test(text) && !/\byour\b/i.test(text) ? 'Me' : 'Them';
  if (YOULL.test(low(text)) && !WILL.test(low(text))) return 'Them';
  const m = text.match(STAFF); return OURS.test(text) || (m && !(m[1] && NOT_NAMES.has(m[1].toLowerCase()))) ? 'Them' : 'Me';
}
const YES = /^\W*(?:(?:oh|um|well|ok|okay)\W+)*(?:yes|yeah|yep|yup|sure|no (?:worries|problem|dramas)|of course|can do|will do|i can|happy to)\b/i, NO = /^\W*(?:(?:oh|um|well)\W+)*(?:no(?! (?:worries|problem|dramas))|nah|not really|i can't|i'd rather not)\b/i;
// [{ i, t, text, who: 'Me' | 'Them' }]. Something asked for ("can you send me a screenshot?") counts when nobody turned it
// down, unless the reply is a promise of its own ("yep, I'll send it tonight"): then that's the line to keep.
export function actions(M, plan, decided = decisions(M, plan)) {
  const out = [], settled = new Set(decided.map(d => d.i));
  M.chunks.forEach((c, i) => {
    if (!HINT2.test(c.text) || echoes(plan, c.text, { answers: false, says: false }) || atHome(M, plan, i)) return;
    const said = turns(c.text).filter(p => promises(p.text) && !(settled.has(i) && decides(p.text)));
    if (said.length) {   // "could you send me some photos" "yep, I'll send them tonight": whoever was asked
      const asked = willDo(c.text) && M.chunks.slice(Math.max(0, i - 2), i).filter((x, k, near) => c.t - x.t <= BACK && requests(x.text) && !YES.test(x.text.split('?').pop()) && !near.slice(k + 1).some(y => YES.test(y.text))).pop();   // …unless that was answered already
      return out.push({ i, t: c.t, text: c.text, who: asked ? whose(asked.text, true) : whose(c.text) });
    }
    if (!requests(c.text)) return;
    const next = M.chunks.slice(i + 1, i + 3).filter(x => x.t - c.t <= BACK);
    if (next.some(x => turns(x.text).some(p => promises(p.text))) || (next[0] && NO.test(next[0].text))) return;
    const yes = next.find(x => YES.test(x.text) && hasWhen(x.text));
    out.push({ i, t: c.t, text: yes ? c.text + ' — ' + yes.text : c.text, who: whose(c.text, true) });
  });
  return stillOn(M, out, [...settled]);
}

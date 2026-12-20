/* Common objections, in the many ways people actually say them. No DOM, no state.
   A plan's card usually lists only a few ways to say it ("Q: How much is it?  Also: what does it cost"). Real people
   say "what's the damage", "what's this going to set me back" or "money's a bit tight". So each card is matched to
   the common objection it answers, by its title and its own phrases, and then also listens for that objection's
   everyday wordings below. The card's own phrases still come first; these only add to them. */
import { arr } from './util.js?v=27';

// Each family: `card` spots a card that answers it (its title and phrases); `hear` spots the objection in what's said,
// whatever the wording: what it's about (money, a password, no time) in the shapes people use. Lines are lower case
// with contractions spelled out ("what's" → "what is", "can't" → "can not"). Keep patterns specific: small talk
// ("the shop's been busy lately", "how much rain did you get") must not match.
const P = (...parts) => new RegExp('\\b(?:' + parts.join('|') + ')\\b');
export const FAMILIES = [
  { id: 'price',
    card: /\b(how much|cost|costs|price|pricing|fee|fees|charge|pay|afford|expensive|free)\b/,
    hear: P('(?:worried|concerned|nervous|unsure) about (?:the )?(?:price|cost|money|fees?)', 'is (?:it|this|that) (?:a )?paid', 'paid thing', 'what (?:does|do|would|will|is) (?:(?!monthly|ongoing|per|after|a month)\\w+ ){0,4}(?:normally |usually |typically |generally )?cost(?! (?:per|a|each|every) month| after)', 'how much(?= (?:is|are|would|will|does|do|for|money|roughly|altogether|all up|in total|we talking|are we)\\b|$)',
      'what (?:sort|kind) of (?:money|price|cost)', 'how much money', 'money ?wise', 'cost ?wise', 'price ?wise',
      '(?:cost|costs|costing|charge|charging) (?:me|us|anything|much|a lot|for (?:it|this|that))',
      'what (?:is|are|does|do|would|will) (?:it|this|that|the|your|you)? ?(?:cost|costs|price|fee|fees|rates|charge)',
      'how much do you charge', 'what do you charge for', '(?:too|very|bit|quite|really|so) (?:expensive|pricey|dear)', 'expensive', 'afford',
      '(?:tight|small|limited|no) budget', 'budget is (?:tight|small)', 'on a budget', 'out of (?:my|our) budget', 'money is (?:a bit )?tight',
      'set (?:me|us) back', 'run (?:me|us)(?: |$)', 'arm and a leg', 'the damage',
      '(?:do|would|will|did) (?:i|we) (?:have to |need to )?pay', 'pay(?:ing)? anything', 'pay for (?:it|this|that)',
      'is (?:it|this|that|there) (?:free|a fee|a charge|a cost|any cost)', 'any (?:cost|costs|fees|charges?)', 'ballpark',
      'what do (?:i|we) owe', 'what is (?:the|your) (?:fee|price|rate)') },
  { id: 'ongoing', over: ['price'],   // "what's the cost after the pilot" is about later, not now
    card: /\b(tiers?|packages?|monthly|per month|ongoing|after the (pilot|free|trial)|plans|subscription|retainer)\b/,
    hear: P('(?:cost|costs|price|pay|charge|fee)s? (?:after|once)', 'after the (?:pilot|free|trial|first month)', '(?:per|a|each|every) month', 'monthly', 'ongoing',
      '(?:what|which) (?:packages|plans|tiers|options)', 'what are (?:my|the) options', 'subscription', 'what happens after') },
  { id: 'contract',
    card: /\b(contract|lock.?in|locked in|commit|commitment|cancel|sign up|sign anything|minimum term|tie me)\b/,
    hear: P('(?:i|we) can (?:stop|cancel|leave|pull out|quit) (?:whenever|any ?time|at any time)', 'contract', 'lock (?:in|into)', 'locked (?:in|into)', 'sign(?:ing|ed)? (?:anything|up|on)', '(?:anything|something) long ?term', 'long ?term (?:contract|commitment|deal|agreement)', 'minimum (?:term|period)',
      '(?:can|could) (?:i|we) (?:cancel|pull out|stop|get out|opt out|leave)', 'what if (?:i|we) (?:want to )?(?:cancel|stop|pull out|leave)',
      'how (?:do|would) (?:i|we) (?:cancel|stop|get out)', 'how long (?:is|are) (?:the|your) (?:contract|term)', 'commit(?:ment)?',
      'tied (?:in|into|down)', 'how long (?:do|am|would) (?:i|we) (?:have to commit|need to commit|be locked|be tied|locked|tied)', '(?:twelve|12|six|6|three|3) months?', 'notice period') },
  { id: 'access',
    card: /\b(password|passwords|login|log in|logins|access|account|admin|sign in|owner)\b/,
    hear: P('(?:get|got|getting|go) into (?:my|our) (?:google|account|profile|page|business)', 'who (?:would have|has|gets|keeps) (?:the )?(?:log ?in|password|access)', 'passwords?', 'passcode', 'logins?', 'log ?in(?: details)?', 'log into', 'sign in details', 'credentials', 'admin access',
      'access to (?:my|our)', '(?:my|our) (?:google )?account', 'take over (?:my|our)', 'hand(?:ing)? over (?:my|our)') },
  { id: 'control',
    card: /\b(change things|without asking|approv|my say|in control|mess (up|with)|stuff (it )?up|break|worse)\b/,
    hear: P('without (?:asking|telling|checking with) (?:me|us)', 'without (?:me|us) knowing', 'without (?:my|our) (?:ok|okay|permission|say)',
      '(?:mess|stuff|screw|muck|bugger) (?:it |something |anything |things |my \\w+ )?up', 'mess with',
      '(?:change|touch|delete) (?:anything|things|stuff) without', 'anything changed', 'make (?:it|things) worse',
      '(?:approve|sign off|see|check) (?:it|them|things|changes|everything)? ?(?:first|before)', 'change (?:it|them) back',
      'go back to how it was', 'undo it', 'break (?:something|anything|it|my)', 'do (?:i|we) (?:get|have) (?:a|the|any) (?:say|final say)') },
  { id: 'busy',
    card: /\b(not now|not today|busy|bad time|another time|another day|later|flat out|good time|no time|swamped|come back)\b/,
    hear: P('(?:i am|we are) (?:really |so |too |very |pretty |absolutely |a bit |bit |just )?(?:busy|flat out|slammed|swamped|run off|snowed under)',
      'flat out', 'slammed', 'swamped', 'run off (?:my|our) feet', 'too busy', 'not (?:a |the )?(?:good|great|best|ideal) time',
      '(?:now|today|this week) is not (?:great|good|ideal|a good time)', 'bad time', '(?:another|a different|a better) (?:time|day)',
      'come back (?:later|another|next|tomorrow|after|some)', 'maybe later', 'not (?:right )?now', 'later on',
      '(?:got|have got|have) (?:a|another) (?:client|customer|booking|delivery|appointment|lady) (?:in|coming|due|any|at|soon|waiting)',
      'any minute', 'in (?:five|5|ten|10|two|2) (?:minutes|mins)', '(?:after|in) (?:christmas|the new year|the holidays)',
      'do not (?:really )?have (?:the )?time', 'no time') },
  { id: 'think',
    card: /\b(think|sleep on|run it past|talk to (him|her|my)|check with|partner|husband|wife|get back to you|not sure)\b/,
    hear: P('think (?:about it|it over|it through|on it|about that|about this)', '(?:have|need|give me|take) (?:a )?(?:think|few days|some time|bit of time|time to think)',
      '(?:a )?(?:few|couple of) days', 'sleep on it', 'mull (?:it|that|this) over', '(?:run|bounce) (?:it|this|that) (?:past|by)',
      '(?:talk|chat|speak|discuss|go|run) (?:it |this |that |things )?(?:over |through )?(?:to|with|by) (?:my|the) (?:partner|husband|wife|hubby|boss|business partner|other half|accountant|team|manager|family)',
      'check with (?:my|the)', 'ask (?:my|the) (?:partner|husband|wife|hubby|boss|other half)',
      '(?:decide|decision) (?:on my own|by myself|alone)', '(?:can not|not ready to) (?:decide|make a decision)', 'get back to you', 'let you know',
      'not sure (?:yet|about it|about this|about that)') },
  { id: 'writing',
    card: /\b(writing|email|send (it|me|that|through)|text me|brochure|something to read)\b/,
    hear: P('e ?mail (?:\\w+ ){0,3}(?:to me|to us)', '(?:anything|something) (?:written|in writing)', 'written down', 'e ?mail (?:me|it|that|this|them|over|through|to me)', 'in (?:an |the )?e ?mail', 'in writing',
      '(?:send|flick|shoot|pop|drop) (?:me |it |that |this |them )?(?:over|through|across|to me|an e ?mail|a message)',
      'send (?:me |us )?(?:it|that|this|them|something|some info|the info|info|the details|details|more|a summary|a quote|a proposal|an e ?mail)(?! (?:screenshot|photo|picture|pic))', 'text me', 'something (?:i can|to) read', 'brochure', 'flyer', 'one pager', 'info sheet') },
  { id: 'recording',
    card: /\b(record|recording|listening|tape|taping|app|ai|notes)\b/,
    hear: P('record(?:ing|ed)?', 'tap(?:e|ing) (?:this|it|me|us)', 'listening', 'on your phone', '(?:that|this|what) app', 'is (?:that|it) ai',
      'an ai', 'typing', 'writing (?:all )?(?:this|that|it) down', 'taking notes') },
  { id: 'proof',
    card: /\b(guarantee|does not work|will it work|prove|proof|difference|results)\b/,
    hear: P('if (?:it|this) (?:does not|do not|will not|did not) (?:help|work)', '(?:will|would|does) (?:it|this) (?:work|help) for', 'how (?:do|would|can) you know (?:it|this|that) (?:will|would|works|is going to)', 'guarantee[ds]?', '(?:does|did|do) not work', 'what if (?:it|nothing|this|that) (?:does not|do not|is not|changes|happens|fails|goes)',
      'what if nothing', '(?:be|are you) sure (?:it|this) works?', 'sure it will work', '(?:actually|really) (?:work|works|make a difference|help)',
      'make (?:a|any) difference', 'prove (?:it|that)', 'proof', '(?<!how )(?:does|will|would) (?:it|this) (?:actually |really )?(?:work|help)(?! for)',
      'if it does nothing') },
  { id: 'time',
    card: /\b(how long|time does it|take long|my time|results|when will i see|how quick|how soon)\b/,
    hear: P('how much (?:work|effort|of (?:my|your) time|time)', 'how long(?! (?:is|are) (?:the|your) (?:contract|term)| (?:do|am|would) (?:i|we) (?:have to commit|need to commit|be locked|be tied|locked|tied)| have you| ago)', 'how much (?:of (?:my|your) )?time', 'take (?:long|ages|a while)',
      'how (?:quick|quickly|fast|soon)', 'when (?:will|would|do|can|might) (?:i|we) (?:see|notice|get|start)',
      '(?:see|notice) (?:any )?(?:results|difference|anything)') },
  { id: 'trust',
    card: /\b(scam|trust|legit|catch|too good|why (is it |its )?free|for free|why (are|would) you|what is in it for you|how do i know)\b/,
    hear: P('catch', 'scam', 'legit', 'dodgy', 'shonky', 'too good to be true', '(?:why|how come) .{0,25}free', 'for (?:free|nothing)',
      'in it for you', 'nobody does anything for free', '(?:can|should) i trust', 'trust you', 'what do you get out of') },
  { id: 'burned',
    card: /\b(tried|before|burn|burnt|stung|last (guy|person|company)|did not work|waste)\b/,
    hear: P('(?:went|got|going) nowhere', '(?:wasted|spent|blew|lost) (?:a lot of |so much |heaps of |a heap of |lots of )?(?:money|time|cash)', '(?:tried|done|had) (?:this|that|it|something like this|something like that|something similar|someone|a guy|an agency|a company) (?:before|last year|ages ago|already)',
      'tried something like (?:this|that)', 'tried (?:this|that|it) before', '(?:stung|burnt|burned|ripped off) by (?:a |an |the )?\\w+(?: \\w+)?', 'burnt', 'burned', 'stung', 'ripped off',
      '(?:last|previous|old) (?:guy|company|agency|person|mob|bloke|lot|crowd)', 'bad experiences?',
      'got nothing', 'did nothing', 'nothing happened', 'useless', 'waste of (?:money|time)', 'never got (?:any )?results') },
  { id: 'someone',
    card: /\b(already (have|got|use)|(got|have) someone|someone (already|who|else)|nephew|web guy|agency|do it myself|my guy)\b/,
    hear: P('already (?:have|got|pay|use|using|has) (?:someone|somebody|a guy|a person|an agency|a company|a web|a marketing|a girl|a lady)',
      '(?:nephew|niece|son|daughter|son in law|daughter in law|brother|sister|cousin|mate|friend|guy|person|agency|bloke|lady|girl) (?:does|handles|looks after|manages|runs|takes care of) (?:our |my |the |all (?:of )?(?:that|the|our) )?(?:website|google|marketing|instagram|socials|social media|online|seo|ads|it|that|all that|stuff)',
      '(?:i|we) do (?:it|that|all that|all of that|it all) (?:myself|ourselves)', '(?:marketing|web|social media|seo) (?:person|guy|lady|girl|agency|company|team)',
      'someone (?:else |already )?(?:handles|does|looks after|manages) (?:it|that|our|my)', 'an agency', 'web guy') },
  { id: 'privacy',
    card: /\b(privacy|private|my data|my info|personal details|sell (my|it)|share my)\b/,
    hear: P('privacy', 'my (?:data|info|information|details)', 'sell (?:my|our|it)', 'share (?:my|our)', 'is (?:it|this) private', 'who sees') }
];
// Spoken lines → one spelling: lower case, contractions spelled out, no punctuation.
export const plainLine = t => plainText(t).replace(/\bgonna\b/g, 'going to').replace(/\bwanna\b/g, 'want to').replace(/\bya\b/g, 'you')
  .replace(/\bim\b/g, 'i am')
  .replace(/\bwhats\b/g, 'what is').replace(/\bits\b/g, 'it is').replace(/\bthats\b/g, 'that is').replace(/\bdont\b/g, 'do not')
  .replace(/\bcannot\b/g, 'can not').replace(/\s+\/\s+/g, ' zzlinebreakzz ').replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim().replace(/ ?zzlinebreakzz ?/g, ' / ');
const NEGS = /\b(no|not|never|without|nothing|nobody)\b/;
// Objections that are said in the negative ("I can't afford it", "I'm not handing over my login", "not sure yet"):
// a "no" before the match doesn't cancel them, unless it's said to "you" in a statement (Luke: "it won't cost you").
const SAID_NEG = new Set(['price', 'access', 'control', 'busy', 'think', 'someone', 'proof', 'burned']);
const ASKS = /^(?:(?:so|and|but|ok|okay|well|um|hang on|sorry|wait) )*(?:what|how|why|when|will|would|do(?! not)|does(?! not)|did(?! not)|is|are|can|could|should|am)\b|\bwhat if\b|\b(?:will|would|do|does|can|is|are) you$|\b(?:right|eh)$/;
const OFFER = /\b(?:i will|i can|ill|we will|we can|let me|happy to|i am going to|i would be happy to|i am|i)\b(?: \w+){0,3}? (?:send|e ?mail|text|flick|pop|drop|shoot|put|take|taking|record|recording|write|writing|use|using)\b/;
const OFFER_Q = /\b(?:want me to|like me to|shall i|should i|happy for me to|ok if i|okay if i|mind if i)\b/;   // "want me to email it?"
// Said to her, about her: "you"/"your" and no "my"/"our" ("it won't cost you anything", "you won't need to give me passwords").
// …unless she's setting terms: "as long as you don't…", "…without asking me".
const WORRY = /\b(?:as long as|so long as|(?:asking|telling|checking with|ask|tell|warning) (?:me|us))\b/;
const toYou = line => /\b(you|your)\b/.test(line) && !/\b(my|our)\b/.test(line);
// Luke reassuring her: a statement with a "no" in it, said to her. Pops no card, whatever words it shares with one.
export const reassures = text => { const line = plainLine(text).split(' / ').pop(); return NEGS.test(line) && !ASKS.test(line) && toYou(line) && !WORRY.test(line); };
// Does the line raise this objection? Not when it's Luke reassuring (a "no" before it in a statement: "there's no
// lock-in", "no password ever, you stay the owner"), or Luke offering or explaining ("I'll put it in writing",
// "I'm taking notes on my phone"). Returns the words it matched, or ''.
export function hearsFamily(f, text) {
  // text may be two heard lines joined by " / " (the line before, then this one): judge the line the match is in
  const parts = text.split(' / '), line = parts.reverse().find(p => f.hear.test(p)) || (f.hear.test(parts.join(' ')) ? parts.reverse().join(' ') : '');
  const m = line && line.match(f.hear); if (!m) return '';
  const before = line.slice(0, m.index).trim().split(' ').slice(-4).join(' ');
  const asks = ASKS.test(line), me = /\b(i|my|me|we|our|us)\b/.test(line);
  if (NEGS.test(before) && !NEGS.test(m[0]) && !asks && (!SAID_NEG.has(f.id) || !me || toYou(line))) return '';
  if ((f.id === 'writing' || f.id === 'recording') && ((!asks && OFFER.test(line)) || OFFER_Q.test(line))) return '';
  return m[0];
}
// "Doesn't" → "does not", "what's" → "what is", so the patterns above see one spelling.
const plainText = t => String(t || '').toLowerCase().replace(/[’‘]/g, "'").replace(/\bcan'?t\b/g, 'can not').replace(/\bwon'?t\b/g, 'will not')
  .replace(/n't\b/g, ' not').replace(/\b(do|does|did|is|are|was|were|have|has|would|could|should)nt\b/g, '$1 not').replace(/'s\b/g, ' is').replace(/'re\b/g, ' are').replace(/'ve\b/g, ' have').replace(/'ll\b/g, ' will').replace(/'/g, '');
// Which families each card answers: the card whose title names it wins (2), else one whose phrases do (1); one card per
// family, the first on a tie. A card can answer more than one ("How much? / Is it free?"). Watch-outs get none.
export function cardFamilies(plan) {
  const cards = arr(plan.objections).filter(o => !o.watch);
  const out = new Map(cards.map(o => [o, []]));
  for (const f of FAMILIES) {
    let bestCard = null, bestScore = 0;
    for (const o of cards) {
      const title = plainText(o.title), own = plainText(arr(o.triggers).join(' | '));
      const s = f.card.test(title) ? 2 : f.card.test(own) ? 1 : 0;
      if (s > bestScore) { bestCard = o; bestScore = s; }
    }
    if (bestCard) out.get(bestCard).push(f);
  }
  return out;
}
// How well a card's families hear this line: 0, or 1 + the words matched (more words = more specific), like a phrase.
// partial = speech still coming in: a short match at the very end ("how much…") waits for the next words, which may
// make it "how much time will it take".
// held = every family some card in the plan answers: a family another one overrides ("over") stands down when that
// one hears the line too.
export function familyFit(fams, text, partial = false, held = []) {
  const line = plainLine(text);
  const quiet = new Set(held.filter(f => f.over && hearsFamily(f, line)).flatMap(f => f.over));
  return Math.max(0, ...arr(fams).filter(f => !quiet.has(f.id)).map(f => {
    const n = hearsFamily(f, line); if (!n) return 0;
    if (partial && line.endsWith(n) && n.split(' ').length <= 2) return 0;
    return 1 + Math.min(n.split(' ').length, 5) + n.length / 1000;
  }));
}

/* Common objections, in the many ways people actually say them. No DOM, no state.
   A plan's card usually lists only a few ways to say it ("Q: How much is it?  Also: what does it cost"). Real people
   say "what's the damage", "what's this going to set me back" or "money's a bit tight". So each card is matched to
   the common objection it answers, by its title and its own phrases, and then also listens for that objection's
   everyday wordings below. The card's own phrases still come first; these only add to them. */
import { arr } from './util.js?v=28';

// Each family: `card` spots a card that answers it (its title and phrases); `hear` spots the objection in what's said,
// whatever the wording: what it's about (money, a password, no time) in the shapes people use. Lines are lower case
// with contractions spelled out ("what's" → "what is", "can't" → "can not"). Keep patterns specific: small talk
// ("the shop's been busy lately", "how much rain did you get", "cost me a night's sleep") must not match.
//   ask: only counts in a question or a what-if ("it takes ages to do the books" isn't "How long does it take?")
//   mine: about the client, so "are you flat out at the moment?" is Luke asking, not an objection
//   others: "they", "people" or "customers" straight before it makes it about somebody else ("people can't afford it")
//   weak: so general that any other card the line fits goes first
const P = (...parts) => new RegExp('\\b(?:' + parts.join('|') + ')\\b');
const g = n => `(?:(?!not |never |no )\\w+ ){0,${n}}`;   // up to n words in between, but never past a "not"
const PARTNER = '(?:partner|husband|wife|hubby|missus|other half|boss|business partner|accountant|bookkeeper|team|manager|family|mum|dad|brother|sister|son|daughter)';
const HELPER = '(?:nephew|niece|son|daughter|son in law|daughter in law|brother|sister|cousin|mate|friend|wife|husband|mum|dad|guy|girl|lady|bloke|fella|kid|person|agency|company|mob)';
const DETAILS = '(?:data|info|information|details|numbers|records|customer list|client list|database)';
export const FAMILIES = [
  { id: 'price', others: true,
    card: /\b(how much|cost|costs|price|pricing|fee|fees|charge|pay|afford|expensive|free)\b/,
    hear: P('(?:worried|concerned|nervous|unsure) about (?:the )?(?:price|cost|money|fees?)', 'is (?:it|this|that) (?:a )?paid', 'paid thing', 'what (?:does|do|would|will|is) (?:(?!monthly|ongoing|per|after|a month)\\w+ ){0,4}(?:normally |usually |typically |generally )?cost(?! (?:per|a|each|every) month| after)', 'how much(?= (?:is|are|would|will|does|do|for|money|roughly|altogether|all up|in total|we talking|are we)\\b|$)(?! (?:is|are|do|does|did|would|will) (?:he|she|they|people|your|you (?!charge|want|need|ask)))',
      'what (?:sort|kind) of (?:money|price|cost)', 'how much money', 'money ?wise', 'cost ?wise', 'price ?wise',
      `(?:will|would|does|might|could|going to|what is|is it|is this|is that|not) ${g(3)}(?:cost|costing|charge|charging) (?:me|us)`, `(?:it|this|that|they|these|those|will|does|do|would) ${g(3)}(?:cost|costs) (?:anything|much|a lot)`, '(?:cost|costs|charge) for (?:it|this|that)',
      'what (?:is|are|does|do|would|will) (?:it|this|that|the|your|you)? ?(?:cost|costs|price|fee|fees|rates|charge)', 'what (?:is|was) (?:the|your) (?:price|cost|fee|rate|charge)', 'the price was',
      'how much do you charge', 'what do you charge', `(?:it|this|that|sounds?|too|bit|quite|pretty) ${g(2)}(?:expensive|pricey|dear|exxy|steep)`, `(?:i|we) ${g(5)}afford`, 'afford (?:this|you)',
      '(?:tight|small|limited|no) budget', `budget is ${g(2)}(?:tight|small|limited)`, 'on a budget', 'out of (?:my|our) (?:budget|price range)', `money is ${g(3)}tight`, 'tight (?:with|for) money',
      'set (?:me|us) back', 'run (?:me|us)(?: \\w+)?$', 'arm and a leg', 'the damage', '(?:what|how much) (?:am|are|would|will|is) (?:i|we|this|it) (?:\\w+ ){0,3}(?:up|in) for', '(?:what|how much) (?:are|am) (?:i|we) looking at(?= (?:for|per|money|cost|price|roughly|all up|in total)|$)',
      '(?:do|would|will|did) (?:i|we) (?:have to |need to )?pay', 'pay(?:ing)? anything', 'pay for (?:it|this|that)',
      'is (?:it|this|that|there) (?:actually |really |all )?(?:free|a fee|a charge|a cost|any cost)', 'any (?:cost|costs|fees|charges?)', 'ballpark', `(?:give|get) (?:me|us) ${g(2)}(?:figure|price)`, '(?:just|only) a rough (?:figure|price|idea)',
      'what do (?:i|we) owe', '(?:plus|including|include) gst') },
  { id: 'ongoing', over: ['price'], ask: true,   // "what's the cost after the pilot" is about later, not now
    card: /\b(tiers?|packages?|monthly|per month|ongoing|after the (pilot|free|trial)|plans|subscription|retainer)\b/,
    hear: P('(?:cost|costs|price|pay|charge|fee)s? (?:after|once)', 'after the (?:pilot|free|trial|first month)', `(?:cost|costs|price|pay|paying|charge|fee|much|dollars|bucks|is it) ${g(4)}(?:per|a|each|every) month`,
      '(?:monthly|ongoing) (?:cost|costs|fee|fees|price|charge|charges|payment|thing|plan|bill)', 'is (?:it|this|that) (?:monthly|ongoing)',
      '(?:what|which) (?:packages|plans|tiers|options)', 'what are (?:my|the) options', 'subscription', 'what happens after') },
  { id: 'contract', others: true,
    card: /\b(contract|lock.?in|locked in|commit|commitment|cancel|sign up|sign anything|minimum term|tie me)\b/,
    hear: P('(?:i|we) can (?:just )?(?:stop|cancel|leave|pull out|quit) (?:whenever|any ?time|at any time)', '(?<=\\b(?:a|any|the|your|no|do|sign|in|out) )contracts?(?! (?:for|with|work|job|at|to))', 'lock (?:in|into)', 'locked (?:in|into)', 'sign(?:ing|ed)? (?:anything|up)', '(?:anything|something) long ?term', 'long ?term (?:contract|commitment|deal|agreement|thing)', 'minimum (?:term|period)',
      `(?:can|could) (?:i|we) ${g(2)}(?:cancel|pull out|stop(?! (?:there|here|for))|get out|opt out|leave(?! (?:it|that|this|the|a))|walk away|walk|bail|quit|ditch it|end it|back out)`, `(?:what if|say) (?:i|we) ${g(3)}(?:cancel|stop|pull out|leave|hate it|change (?:my mind|our minds))`,
      'how (?:do|would) (?:i|we) (?:cancel|stop|get out)', 'how long (?:is|are) (?:the|your) (?:contract|term)', 'commit(?:ment)?', 'stuck (?:with|in|on) (?:it|this|you|that)',
      `not ${g(2)}(?:want|like|love|keen|into) ${g(4)}(?:locked|tied|stuck|contracts?|commit)`,
      'tied (?:in|into|down)', 'how long (?:do|am|would) (?:i|we) (?:have to commit|need to commit|be locked|be tied|locked|tied)', `(?:is it|sign|signed|sign up|stuck|locked|minimum|tied) ${g(5)}(?:twelve|12|six|6|three|3) months?`, 'notice period') },
  { id: 'access', others: true,
    card: /\b(password|passwords|login|log in|logins|access|account|admin|sign in|owner)\b/,
    hear: P('(?:get|got|getting|go) into (?:my|our) (?:google|account|profile|page|business)', 'who (?:would have|has|gets|keeps) (?:the )?(?:log ?in|password|access)', 'passwords?', 'passcode', 'logins?', 'log ?in(?: details)?', 'log into', 'sign in details', 'credentials', 'admin access',
      'access to (?:my|our)', '(?:my|our) (?:google )?account', 'take over (?:my|our)', 'hand(?:ing)? over (?:my|our)') },
  { id: 'control',
    card: /\b(change things|without asking|approv|my say|in control|mess (up|with)|stuff (it )?up|break|worse)\b/,
    hear: P('without (?:asking|telling|checking with|running it past) (?:me|us)', 'without (?:me|us) knowing', 'without (?:my|our) (?:ok|okay|permission|say)',
      '(?:mess|stuff|screw|muck|bugger) (?:it |something |anything |things |my \\w+ )?up', 'mess with',
      '(?:change|touch|delete) (?:anything|things|stuff) without', 'anything changed', 'make (?:it|things) worse',
      '(?:approve|sign off|see|check) (?:it|them|things|changes|everything)? ?(?:first|before)', '(?:change|changed|put|switch|switched) (?:it |them |that )?back',
      'go back to how it was', 'undo it', 'break (?:something|anything|it(?! down)|my)', 'do (?:i|we) (?:get|have) (?:a|the|any) (?:say|final say)',
      `lose ${g(2)}(?:reviews|followers|photos|ranking)`) },
  { id: 'busy', mine: true, others: true,
    card: /\b(not now|not today|busy|bad time|another time|another day|(?:maybe|do it|do this|come back) later|flat out|good time|no time|swamped|come back|(?:not|never|no) (?:have |got |have the |got the |any )?time|spare time)\b/,
    hear: P(`(?:i am|we are) ${g(2)}(?:busy|flat out|slammed|swamped|run off|snowed under|back to back|chockers|chock a block|hammered|pushed for time)`,
      'flat out', 'flat strap', 'flat chat', 'slammed', 'swamped', 'run off (?:my|our) feet', 'under the pump', 'up to my (?:neck|eyeballs|ears)', 'too busy', 'not (?:a |the )?(?:good|great|best|ideal) time',
      '(?:now|today|this week) is not (?:great|good|ideal|a good time)', 'bad time', '(?:another|a different|a better) (?:time|day)',
      'come back (?:later|another|next|tomorrow|after|some)', 'maybe later', 'not (?:right )?now', `(?:come|call|ring|talk|chat|do it|do this|do that|leave it) ${g(2)}later on`, '^(?:\\w+ ){0,2}later on$',
      '(?:got|have got|have) (?:a|another) (?:client|customer|booking|delivery|appointment|lady|job|meeting) (?:in|coming|due|any|at|soon|waiting)',
      'any minute', `(?:got|have|here|due|coming|leave|go|head off|client|customer|appointment) ${g(4)}in (?:five|5|ten|10|two|2) (?:minutes|mins)`, `(?:maybe|until|till|better|back|it|this|again|wait|sometime) ${g(1)}(?:after|in) (?:christmas|the new year|the holidays)`,
      '(?:do|have) not (?:really |even |just )?(?:have |got )(?:the |a |any |much )?(?:time|spare|minute|second)', 'no time', `(?:when|where|how) (?:would|will|do|am) i ${g(3)}time`) },
  { id: 'think', mine: true,
    card: /\b(think|sleep on|run it past|talk to (him|her|my)|check with|partner|husband|wife|get back to you|not sure)\b/,
    hear: P('think (?:about it|it over|it through|on it|about that|about this)', '(?:have|need|give me|take) (?:a )?(?:think|few days|some time|bit of time|time to think)',
      `(?:give|need|take|want|leave) ${g(3)}(?:few|couple of) days`, 'sleep on it', 'mull (?:it|that|this) over', '(?:run|bounce) (?:it|this|that) (?:past|by)',
      `(?:talk|chat|speak|discuss|go|run) (?:it |this |that |things )?(?:over |through )?(?:to|with|by) (?:my|the) ${PARTNER}`,
      'check with (?:my|the)', `ask (?:my|the) ${PARTNER}`, `(?:need|needs|have|has|want|got to get) (?!you )${g(3)}(?:to )?(?:sign off on|agree to|be across|be happy with) (?:it|this|that)`,
      '(?:decide|decision) (?:on my own|by myself|alone)', '(?:can not|not ready to) (?:decide|make a decision)', `(?:my|the) ${PARTNER} ${g(2)}(?:has to|have to|needs to|need to|would want to|will want to|wants to|has got to) ${g(2)}(?:agree|approve|decide|see|know|say|sign|ok|okay|be)`, 'not (?:just |only |really )?(?:my|mine to) (?:call|decision|decide|make)', 'get back to you', 'let you know',
      'not sure (?:yet|about it|about this|about that)') },
  { id: 'writing', others: true,
    card: /\b(writing|email|send (it|me|that|through)|text me|brochure|something to read)\b/,
    hear: P('e ?mail (?:\\w+ ){0,3}(?:to me|to us)', '(?:anything|something) (?:written|in writing)', 'written down', 'e ?mail (?:me|it|that|this|them|over|through|to me)', 'in (?:an |the )?e ?mail', 'in writing',
      '(?:send|flick|shoot|pop|drop) (?:me |it |that |this |them )?(?:over|through|across|to me|an e ?mail|a message)',
      'send (?:me |us )?(?:it|that|this|them|something|some info|the info|info|the details|details|more|a summary|a quote|a proposal|an e ?mail)(?! (?:screenshot|photo|picture|pic))', 'text me', 'something (?:i can|to) read', 'brochure', 'flyer', 'one pager', 'info sheet') },
  { id: 'recording',
    card: /\b(record|recording|listening|tape|taping|(?:that|this|your|the) app|ai|(?:taking|writing) notes|notes)\b/,
    hear: P('record(?:ing)? (?:me|us|my|our|this|what|everything|it all|the (?:meeting|conversation|chat))', `(?:are|is|be|being|you|it|that|this|phone|thing|app|am|getting) ${g(1)}(?:record|recording|recorded|taping|taped|filming)`, 'tap(?:e|ing) (?:this|it|me|us)',
      `(?:are|is|be|you|it|that|this|phone|thing|app|still) ${g(1)}listening`, `(?:that|this|it|doing|got|typing|writing) ${g(1)}on your phone`, 'what app is (?:that|this|it)', '(?:that|this|the) app (?:is )?(?:doing|listening|for)', 'what is (?:that|this) app', 'is (?:that|it|this) (?:an )?ai',
      'an ai', '(?:you|what|that) (?:are )?typing', 'writing (?:all )?(?:this|that|it) down', '(?:you|it|that|phone|is|app) (?:\\w+ )?taking notes') },
  { id: 'proof',
    card: /\b(guarantee|does not work|will it work|prove|proof|difference|results|no good|not worth it|money back|does not bring)\b/,
    hear: P('if (?:it|this) (?:does not|do not|will not|did not) (?:help|work)', '(?:will|would|does) (?:it|this) (?:work|help) for', 'how (?:do|would|can) you know (?:it|this|that) (?:will|would|works|is going to)', 'guarantee[ds]?', '(?:if|say|what if|suppose|and) (?:it|this|that|nothing) (?:does|did|do|will|is) not (?:\\w+ )?(?:work|help|bring|make|get|change|do)', 'what if (?:it|nothing|this|that) (?:does not|do not|is not|changes|happens|fails|goes)',
      'what if nothing', '(?:be|are you) sure (?:it|this) works?', 'sure it will work', '(?:actually|really) (?:work|make a difference|help)',
      'make (?:a|any) difference', 'prove (?:it|that)', 'proof', '(?<!how )(?:does|will|would) (?:it|this) (?:actually |really )?(?:work|help)(?! for| with| in with)',
      `(?:if|say|suppose) ${g(5)}(?:a dud|no good|a flop|flops|rubbish|a waste|worse off)`, 'if it does nothing') },
  { id: 'time', ask: true,
    card: /\b(how long|time does it|take long|my time|results|when will i see|how quick|how soon|up and running|(?:when|how soon) (?:can|could|would|will) (?:you|we|it) (?:start|be))\b/,
    hear: P('how much (?:work|effort|of (?:my|your) time|time)(?! do (?:you|they) (?!need|want))', 'how long(?= (?:will|would|does|is it|is this|is that|until|till|til|before|to|for|it|this|that|all|roughly|about|are we|do (?:i|we|it|you need))\\b|$)(?! (?:do|am|would) (?:i|we) (?:have to commit|need to commit|be locked|be tied|locked|tied))(?! does (?:it|that) take you)', 'how much (?:of (?:my|your) )?time(?! do (?:you|they) (?!need|want))', '(?:take|taking) (?:long|ages|a while)',
      'how (?:quick|quickly|fast|soon)(?= (?:is it|is this|is that|will|would|can|could|does|do (?:i|we)|until|till|are we)\\b|$)', 'when (?:will|would|do|can|might) (?:i|we) (?:see|notice|get|start)', '(?:up and running|good to go|going live)',
      '(?:see|notice) (?:any )?(?:results|difference|anything|something)') },
  { id: 'trust',
    card: /\b(scam|trust|legit|catch|too good|why (is it |its )?free|for free|why (are|would) you|what is in it for you|how do i know)\b/,
    hear: P('(?:a|the|any|no) (?:\\w+ )?catch(?! up)', 'scam', 'legit', 'dodgy', 'shonky', 'too good', '(?:what is|where is|is there) (?:the|a) (?:trick|angle)', '(?:why|how come) .{0,25}free', '(?:why|how come|nobody|no one|you|what) (?:\\w+ ){0,8}for (?:free|nothing)',
      'in it for you', 'nobody does anything for free', '(?:can|should) i trust', 'trust you', 'what do you get out of') },
  { id: 'burned', mine: true,
    card: /\b(tried|(?:we|i|been) (?:(?!you\b)\w+ ){0,5}before|burn|burnt|burned|stung|ripped off|last (time|guy|person|company|mob|lot)|bad experience|never again|did not work|waste)\b/,
    hear: P('(?:went|got|going) nowhere', '(?:wasted|spent|blew|lost) (?:a lot of |so much |heaps of |a heap of |lots of )?(?:money|time|cash)', '(?:tried|done|had) (?:this|that|it|something like this|something like that|something similar|someone|a guy|an agency|a company) (?:before|last year|ages ago|already)',
      'tried something like (?:this|that)', 'tried (?:this|that|it) before', '(?:stung|burnt|burned|ripped off) by (?:a |an |the )?\\w+(?: \\w+)?', `(?:been|got|get|were|was|felt|are) ${g(1)}(?:burnt|burned|stung|ripped off|done over|screwed over)(?: by (?:a |an |the )?\\w+(?: \\w+)?)?`, 'taken for a ride',
      '(?:last|previous|old) (?:guy|company|agency|person|mob|bloke|lot|crowd)', '(?:other|another) (?:guy|company|agency|person|mob|bloke) (?:we|i) (?:had|used|tried|paid)', 'bad experiences?', `(?:paid|hired|had) (?:someone|somebody|a guy|a bloke|a girl|a lady|a mob|an agency|a company) ${g(8)}(?:nothing|never|useless|rubbish|terrible|gone|disappeared)`,
      'got nothing', 'did nothing', 'nothing happened', '(?<!i am )(?<!i am a bit )(?<!i am pretty )useless', 'waste of (?:money|time)', 'never got (?:any )?results', 'never again', '(?:absolute|total|complete) (?:disaster|nightmare)') },
  { id: 'someone', mine: true,
    card: new RegExp(`\\b(already (have|got|use)|(got|have) someone|someone (already|who|else)|nephew|web guy|agency|do it myself|my guy|(?:my|our) ${HELPER} (?:does|did|looks after|runs|handles|built))\\b`),
    hear: P('already (?:have|got|pay|use|using|has) (?:someone|somebody|a guy|a person|an agency|a company|a web|a marketing|a girl|a lady|a bloke|a mob)',
      `${HELPER} (?:does|handles|looks after|manages|runs|takes care of) (?:our |my |the |all (?:of )?(?:that|the|our) )?(?:website|google|marketing|instagram|facebook|socials|social media|online|seo|ads|it|that|all that|stuff)`,
      `(?:my|our) ${HELPER} (?:\\w+ )?(?:built|made|did|designed|updates) (?:it|that|our|my|the|all)`, `(?:got|have|pay) a ${g(2)}${HELPER} (?:who|that|to) (?:do|does|look|looks|handle|handles|run|runs|manage|manages)`,
      '(?:i|we) do (?:it|that|all that|all of that|it all) (?:myself|ourselves)', '(?:our|my|the|got|have|use|pay|with) (?:a |an )?(?:marketing|web|website|social media|seo) (?:person|guy|lady|girl|agency|company|team|mob|bloke)', '(?:an|our|the) (?:it|tech|computer) (?:person|guy|company|mob|bloke|crowd|team|people|support)',
      'someone (?:else |already )?(?:handles|does|looks after|manages) (?:it|that|our|my)', 'an agency', 'web guy') },
  { id: 'privacy',
    card: new RegExp(`\\b(privacy|private|(?:my|our|client|clients|customer|customers|patient) ${g(1)}${DETAILS}|personal details|sell (my|our|it)|share (my|our)|data)\\b`),
    hear: P('privacy', `(?:my|our) ${DETAILS}`, 'sell (?:my|our|it to|it on)', 'share (?:my|our)', 'is (?:it|this) private', 'who sees', `where ${g(6)}${DETAILS} ${g(3)}(?:go|goes|going|end up|ends up|kept|stored|live|lives|sit|sits)`,
      `${DETAILS} ${g(3)}(?:going anywhere|safe|private|secure|shared|sold|leaked|floating around|out there|getting out)`, `(?:safe|private|secure|share|sell|see|sees|hack|hacked|steal|leak) ${g(4)}${DETAILS}`) },
  { id: 'robot', mine: true,
    card: /\b(robot|robots|bot|automatic|automated|machine|fake|sound like (?:me|us)|ai)\b/,
    hear: P(`(?:sound|sounds|feel|feels|look|looks|come across|seem|seems) ${g(2)}(?:robot|bot|robotic|machine|automated|automatic|fake|canned|scripted|computer|impersonal|like spam)`,
      `(?:know|tell|notice|realise|pick) ${g(3)}(?:automated|automatic|not me|not us|a robot|a bot|a machine|a computer|ai)`, '(?:automatic|automated|auto|robot|fake) (?:reply|replies|message|messages|text|texts|response|responses|voice)', 'talking to a (?:robot|bot|machine|computer)',
      '(?:is|will|would) it (?:be |just be )?(?:automated|automatic|a robot|a bot)') },
  { id: 'annoy',
    card: /\b(annoy|annoying|hassle|hassling|spam|spamming|pester|bug|pushy|bother)\b/,
    hear: P(`(?:annoy|annoying|hassle|hassling|spam|spamming|pester|pestering|bug|bugging|bother|bothering|harass|harassing|nag|nagging) ${g(2)}(?:people|customers|clients|them|everyone|everybody|anyone|anybody|patients|regulars)`,
      `(?:too|bit|come across|seem|sound|sounds|being) (?:as )?pushy`, '(?:people|customers|clients|they) (?:\\w+ ){0,3}(?:annoyed|sick of it|fed up)') },
  { id: 'works', ask: true,
    card: /\b(?:it|this|that|they) (?:\w+ )?(?:work|talk|link|connect|fit|integrate|plug|hook|sync)s? (?:\w+ ){0,2}(?:with|into|to|up)\b|\bintegrat/,
    hear: P(`(?:it|this|that|your thing|yours|they) ${g(2)}(?:talk|link|connect|sync|plug|integrate|hook|tie|fit|play nice|work)s?(?: up| in| nicely)? (?:to|with|into|in)(?! (?:me|us|you|the shop|person)\\b)`) },
  { id: 'training', mine: true,
    card: /\b(train|training|staff|learn|teach|hard to use|easy to use|computers|tech savvy|technology|old school|complicated)\b/,
    hear: P('train(?:ing)? (?:\\w+ ){0,3}(?:staff|team|people|girls|boys|everyone|everybody|them)', '(?:for|any|the|much|lot of) training', `who (?:is|would|will) ${g(3)}(?:show|teach|train|explain)`, `(?:show|teach|showing|teaching) ${g(2)}how (?:it|to)`, `learn(?:ing)? ${g(2)}(?:whole )?(?:new|different)`,
      `(?:no|not) ${g(2)}good (?:with|at|on) ${g(3)}(?:computers?|technology|tech|phones|this stuff)`, `(?:hopeless|useless|shocking|terrible|bad|crap) (?:with|at|on) ${g(3)}(?:computers?|technology|tech|this stuff)`, 'tech ?savvy', 'old school', '(?:too|bit|sounds|is it|is this|it|that) (?:\\w+ )?complicated', '(?:hard|easy|difficult|tricky) to (?:use|learn|work|run|set up)', 'do not (?:\\w+ )?do (?:computers|technology|tech)') },
  { id: 'support', ask: true, weak: true,
    card: /\b(support|goes wrong|breaks|plays up|who (?:do|can) (?:i|we) (?:call|ring)|fix it|stops working)\b/,
    hear: P(`who ${g(4)}(?:call|ring|fix|fixes)(?: it| that)? (?:if|when)`, `(?:if|when) (?:it|something|anything|that|this) ${g(2)}(?:goes wrong|breaks|stops working|plays up|crashes|carks it|falls over|stuffs up)`, '(?:do|will|can) you (?:\\w+ )?fix it', 'any support', '(?:ring|call) you if') },
  { id: 'what', ask: true, weak: true,
    card: /\b(what (?:do|would|will) (?:i|we) (?:actually |really )?get|how (?:does|would|will) (?:it|this|that) (?:all )?work|what is (?:included|involved)|what do you (?:actually |exactly )?do|what does it (?:do|involve|include))\b/,
    hear: P('what (?:do|would|will) (?:i|we) (?:actually |really )?get(?! out of)', '(?:how|and how) (?:does|would|will|do) (?:it|this|that|it all|this all|that all|all this|all that|the whole thing) (?:\\w+ )?work', 'what (?:is|are) (?:included|involved|you offering)', 'what (?:does|would|will) (?:it|this|that) (?:actually |all )?(?:do|involve|include|look like)(?= |$)',
      'what (?:exactly |actually )?do you (?:actually |exactly |guys )?do(?= for (?:me|us)|$)', 'what exactly (?:is it|would you|are you)') },
  { id: 'others', ask: true, weak: true,
    card: /\b(who else|other (?:clients|businesses|customers)|references?|examples?|experience|done this (?:before|for)|how long have you been doing)\b/,
    hear: P('who else (?:have you|do you|are you|is|uses)', '(?:have you|you have|you) (?:ever )?done (?:this|it) (?:for|with|before)', `(?:worked|work|working) with (?:any )?other`, '(?:any|got|some|see) (?:\\w+ )?(?:references?|examples?|testimonials?)', 'how long have you been doing (?:this|it)') }
];
// Spoken lines → one spelling: lower case, contractions spelled out, no punctuation.
export const plainLine = t => plainText(t).replace(/\bgonna\b/g, 'going to').replace(/\bwanna\b/g, 'want to').replace(/\bgotta\b/g, 'got to').replace(/\bya\b/g, 'you').replace(/\bcos\b|\bcause\b/g, 'because')
  .replace(/\bim\b/g, 'i am').replace(/\bive\b/g, 'i have')
  .replace(/\bwhats\b/g, 'what is').replace(/\bits\b/g, 'it is').replace(/\bthats\b/g, 'that is').replace(/\bdont\b/g, 'do not').replace(/\bwhos\b/g, 'who is').replace(/\btheres\b/g, 'there is')
  .replace(/\bcannot\b/g, 'can not').replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim();
const NEGS = /\b(no|not|never|without|nothing|nobody)\b/;
// Objections that are said in the negative ("I can't afford it", "I'm not handing over my login", "not sure yet"):
// a "no" before the match doesn't cancel them, unless it's said to "you" in a statement (Luke: "it won't cost you").
const SAID_NEG = new Set(['price', 'access', 'control', 'think', 'someone', 'proof', 'burned', 'privacy', 'robot', 'annoy', 'training']);
const ASKS = /^(?:(?:so|and|but|ok|okay|well|um|hang on|sorry|wait|anyway|right|yeah|because) )*(?:what|how|why|when|who|where|will|would|do(?! not)|does(?! not)|did(?! not)|is|are|can|could|should|am)\b|\bwhat if\b|\b(?:will|would|do|does|can|is|are) you$|\b(?:right|eh)$/;
const IFFY = /\b(?:if|say|suppose|wonder|wondering|worried|depends)\b/;   // "say it doesn't bring anything in": a question without asking one
const OFFER = /\b(?:i will|i can|ill|we will|we can|let me|happy to|i am going to|i would be happy to|i am|i)\b(?: \w+){0,3}? (?:send|e ?mail|text|flick|pop|drop|shoot|put|take|taking|record|recording|write|writing|use|using)\b/;
const OFFER_Q = /\b(?:want me to|like me to|shall i|should i|happy for me to|ok if i|okay if i|mind if i)\b/;   // "want me to email it?"
const OFFER_BACK = /\b(?:i will|i can|i could|i would|shall i|should i|let me|happy to|if i|about i|want me to)\b(?: \w+){0,3}? (?:come|pop|drop|call|ring|be|swing|do|look|talk|chat)\b/;   // "I'll come back next Tuesday"
const THEY = /\b(?:they|people|customers|clients|patients|everyone|everybody|she|he|who)(?: (?:all|just|still|always|often|can|could|will|would|are|is|do|does|not|really|want to know|ask|say|email|ring|call))*$/;
// Said to her, about her: "you"/"your" and no "my"/"our" ("it won't cost you anything", "you won't need to give me passwords").
// …unless she's setting terms: "as long as you don't…", "…without asking me".
const WORRY = /\b(?:as long as|so long as|(?:asking|telling|checking with|ask|tell|warning) (?:me|us))\b/;
const toYou = line => /\b(you|your)\b/.test(line) && !/\b(my|our)\b/.test(line);
const aboutYou = line => /\b(you|your)\b/.test(line) && !/\b(i|me|my|mine|we|us|our)\b/.test(line);
// Luke reassuring her: a statement with a "no" in it, said to her. Pops no card, whatever words it shares with one.
export const reassures = text => { const line = plainLine(text); return NEGS.test(line) && !ASKS.test(line) && toYou(line) && !WORRY.test(line); };
// Does the line raise this objection? parts: the line's sentences in plain words, [{ line, asks }] (see heardParts in
// match.js). Not when it's Luke reassuring (a "no" before it in a statement: "there's no lock-in", "no password ever,
// you stay the owner"), Luke offering or explaining ("I'll put it in writing", "I'm taking notes on my phone"), Luke
// asking ("are you flat out at the moment?"), or somebody else ("people can't afford it"). Returns the words it matched, or ''.
export function hearsFamily(f, parts) {
  const whole = parts.map(p => p.line).join(' '), m = whole.match(f.hear); if (!m) return '';
  // judge it by the sentence it's in
  let at = 0; const p = parts.find(x => { at += x.line.length + 1; return m.index < at; }) || parts[parts.length - 1], line = p.line;
  const start = m.index - (at - line.length - 1), upTo = line.slice(0, Math.max(0, start)).trim(), before = upTo.split(' ').slice(-4).join(' ');
  const asks = p.asks || ASKS.test(line), me = /\b(i|my|me|we|our|us)\b/.test(line);
  if (f.ask && !asks && !IFFY.test(line)) return '';
  if (f.mine && asks && aboutYou(line) && !/^(?:come|call|ring)/.test(m[0])) return '';
  if (f.others && THEY.test(upTo)) return '';
  if (NEGS.test(before) && !NEGS.test(m[0]) && !asks && (!SAID_NEG.has(f.id) || !me || toYou(line))) return '';
  if ((f.id === 'writing' || f.id === 'recording') && ((!asks && OFFER.test(line)) || OFFER_Q.test(line))) return '';
  if (f.id === 'busy' && /^(?:come|call|ring|talk|chat|do|leave|maybe|until|till|better|back|it|this|again|wait|sometime|another|a) /.test(m[0]) && OFFER_BACK.test(line)) return '';
  return m[0];
}
// "Doesn't" → "does not", "what's" → "what is", so the patterns above see one spelling.
const plainText = t => String(t || '').toLowerCase().replace(/[’‘]/g, "'").replace(/\bcan'?t\b/g, 'can not').replace(/\bwon'?t\b/g, 'will not')
  .replace(/n't\b/g, ' not').replace(/\b(do|does|did|is|are|was|were|have|has|would|could|should)nt\b/g, '$1 not').replace(/'s\b/g, ' is').replace(/'re\b/g, ' are').replace(/'ve\b/g, ' have').replace(/'ll\b/g, ' will').replace(/'d\b/g, ' would').replace(/'m\b/g, ' am').replace(/'/g, '');
// Which families each card answers: best is a title that says it (3: "How long will it take?"), then a title that names
// it (2: "The price"), then one of its own phrases (1). One card per family, the first on a tie. A card can answer more
// than one ("We don't have time to train staff"), but a title that says one thing isn't linked to another by a stray
// word: "Do you guarantee results?" doesn't answer "how long until I see results". Watch-outs get none.
export function cardFamilies(plan) {
  const cards = arr(plan.objections).filter(o => !o.watch), out = new Map(cards.map(o => [o, []]));
  const says = (f, t) => !!hearsFamily(f, [{ line: plainLine(t), asks: true }]);
  const level = cards.map(o => {
    const title = plainLine(o.title), full = FAMILIES.map(f => says(f, o.title));
    return FAMILIES.map((f, i) => full[i] ? 3 : f.card.test(title) && !full.includes(true) ? 2 :
      arr(o.triggers).some(t => says(f, t) || (plainLine(t).split(' ').length < 3 && f.card.test(plainLine(t)))) ? 1 : 0);
  });
  FAMILIES.forEach((f, i) => {
    const top = Math.max(0, ...level.map(l => l[i])); if (top) out.get(cards[level.findIndex(l => l[i] === top)]).push(f);
  });
  return out;
}
// How well a card's families hear this line: 0, or 1 + the words matched (more words = more specific), like a phrase.
// partial = speech still coming in: a short match at the very end ("how much…") waits for the next words, which may
// make it "how much time will it take".
// held = every family some card in the plan answers: a family another one overrides ("over") stands down when that
// one hears the line too.
export function familyFit(fams, parts, partial = false, held = []) {
  const line = parts.map(p => p.line).join(' ');
  const quiet = new Set(held.filter(f => f.over && hearsFamily(f, parts)).flatMap(f => f.over));
  return Math.max(0, ...arr(fams).filter(f => !quiet.has(f.id)).map(f => {
    const n = hearsFamily(f, parts); if (!n) return 0;
    if (partial && line.endsWith(n) && n.split(' ').length <= 2) return 0;
    return 1 + (f.weak ? 0 : Math.min(n.split(' ').length, 5)) + n.length / 1000;
  }));
}

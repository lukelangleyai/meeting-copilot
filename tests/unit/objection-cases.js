// Objections as people really say them, against a short plan written the way an assistant sends one (a question, an
// answer, and one or two other wordings at most). The wordings here are deliberately NOT the card's own phrases:
// the card has to recognise the objection, not the sentence. Some are misheard the way speech-to-text mishears.
export const TERSE_PLAN = `With: Harbour Lash Studio — friendly check-in
Cover:
- Reassure first | Nothing changes without your OK. You stay in control.
- Confirm address | Is it 12A or 12 Example Ave?
- Close / park | No stress, we can park it.
Answers:
Q: How much is it?
A: Nothing to start. It's a free pilot; you only pay after it's proven.
Also: what does it cost
Q: Do you need my password?
A: No password, ever. Manager access later, only if you're happy. You stay the owner.
Also: login details
Q: Will you change things without asking?
A: Nothing changes without your OK.
Q: I'm too busy right now
A: No stress, we can park it. Two minutes now, the rest whenever suits.
Also: not a good time
Q: I need to think about it
A: Course. What would you want to see before you're comfortable?
Q: Is there a contract?
A: No lock-in. The pilot's free and you can stop any time.
Q: Can you send it in writing?
A: Happy to. I'll send a short recap tonight.
Q: Are you recording this?
A: No audio's saved. It turns speech into notes so I don't miss anything. Happy to switch it off.
Q: What if it doesn't work?
A: Then you've lost nothing. We compare the numbers in 30 days.
Q: How long does it take?
A: About 20 minutes of your time. The rest I do.
Q: Why is it free?
A: I want a before-and-after I can show other businesses.
Q: We've tried this before
A: Fair enough. What happened last time? This is small fixes you can see, not a big campaign.
Q: I already have someone for that
A: No worries. These are small fixes they might have missed. Happy to send them the list.
Confirm:
- Right address: 12A or 12 Example Ave?`;

export const OBJECTIONS = [
  // price
  ['so what are we looking at money wise', 'How much is it?'],
  ['how much is this going to set me back', 'How much is it?'],
  ["what's the damage", 'How much is it?'],
  ['and what do you charge for all that', 'How much is it?'],
  ["honestly I can't afford much at the moment", 'How much is it?'],
  ['is it expensive', 'How much is it?'],
  ['do I need to pay anything for this', 'How much is it?'],
  ['how much are we talking roughly', 'How much is it?'],
  ['what would that cost me', 'How much is it?'],
  ['so whats your fee', 'How much is it?'],
  // password / access
  ['would you need my log in', 'Do you need my password?'],
  ['do I have to give you my password', 'Do you need my password?'],
  ['will you need access to my google account', 'Do you need my password?'],
  ["I'm not handing over my login", 'Do you need my password?'],
  ['do you need my passwords for google', 'Do you need my password?'],
  ['would you have to log into my account', 'Do you need my password?'],
  ['so you would take over my google page', 'Do you need my password?'],
  // control
  ['you will not change anything without asking me right', 'Will you change things without asking?'],
  ["what if you mess something up", 'Will you change things without asking?'],
  ["I don't want anything changed without me knowing", 'Will you change things without asking?'],
  ['do I get to approve it first', 'Will you change things without asking?'],
  ["I'm worried you'll stuff up my page", 'Will you change things without asking?'],
  ['can it be changed back if I hate it', 'Will you change things without asking?'],
  // busy
  ["I'm flat out today", "I'm too busy right now"],
  ["sorry I've got a client in five minutes", "I'm too busy right now"],
  ["it's really not a great time", "I'm too busy right now"],
  ["can we do this another day", "I'm too busy right now"],
  ["we're absolutely slammed this week", "I'm too busy right now"],
  ["I don't really have time for this right now", "I'm too busy right now"],
  ['maybe after christmas', "I'm too busy right now"],
  ["I'm run off my feet", "I'm too busy right now"],
  // think
  ['let me have a think and get back to you', 'I need to think about it'],
  ['I need to talk to my husband first', 'I need to think about it'],
  ["I'll have to check with my business partner", 'I need to think about it'],
  ["I'm not sure yet", 'I need to think about it'],
  ['can I sleep on it', 'I need to think about it'],
  ['let me mull it over', 'I need to think about it'],
  ["I'll let you know", 'I need to think about it'],
  // contract
  ['am I locked into anything', 'Is there a contract?'],
  ['do I have to sign anything', 'Is there a contract?'],
  ['is there a lock in period', 'Is there a contract?'],
  ['what if I want to cancel', 'Is there a contract?'],
  ['how long do I have to commit for', 'Is there a contract?'],
  ['is there a minimum term', 'Is there a contract?'],
  // writing
  ['can you just email me something', 'Can you send it in writing?'],
  ['flick it through to me', 'Can you send it in writing?'],
  ['have you got something I can read', 'Can you send it in writing?'],
  ['could you put that in an email', 'Can you send it in writing?'],
  ['send me the details and I will look', 'Can you send it in writing?'],
  ['text me the info', 'Can you send it in writing?'],
  // recording
  ['is your phone recording us', 'Are you recording this?'],
  ['what is that app doing', 'Are you recording this?'],
  ['is that thing listening', 'Are you recording this?'],
  ['are you taping this', 'Are you recording this?'],
  ['is that AI', 'Are you recording this?'],
  ['what are you typing there', 'Are you recording this?'],
  // proof
  ["what happens if it doesn't make any difference", "What if it doesn't work?"],
  ['is there any guarantee', "What if it doesn't work?"],
  ['how do I know it will actually work', "What if it doesn't work?"],
  ['and if it does nothing', "What if it doesn't work?"],
  ['will it really make a difference', "What if it doesn't work?"],
  // time
  ['how long will all this take', 'How long does it take?'],
  ['how much of my time do you need', 'How long does it take?'],
  ['when would I see results', 'How long does it take?'],
  ['is it going to take long', 'How long does it take?'],
  ['how quick is it', 'How long does it take?'],
  // trust / why free
  ["what's the catch", 'Why is it free?'],
  ['why would you do it for nothing', 'Why is it free?'],
  ["sounds too good to be true", 'Why is it free?'],
  ["what's in it for you", 'Why is it free?'],
  ['is this some kind of scam', 'Why is it free?'],
  ['why is it free', 'Why is it free?'],
  // burned
  ['we had someone do this before and it did nothing', "We've tried this before"],
  ["we've been burnt before", "We've tried this before"],
  ['the last guy took our money and nothing happened', "We've tried this before"],
  ['we tried something like this last year', "We've tried this before"],
  ['we got stung by a marketing company', "We've tried this before"],
  // someone else
  ['my nephew looks after all that', 'I already have someone for that'],
  ['we already have a web guy', 'I already have someone for that'],
  ['someone already does our google stuff', 'I already have someone for that'],
  ['we use an agency for that', 'I already have someone for that'],
  ['I do all that myself', 'I already have someone for that']
];

// Things said in the meeting that pop no card: small talk, her answers to the topics, and Luke's own lines
// (there are no speaker labels, so his reassurance must not pop the card it answers).
export const QUIET = [
  'how was your weekend', 'yeah the shop has been really busy lately', 'we opened about three years ago',
  'my husband does the books', 'do you want a coffee', 'the parking out the front is terrible', 'it is 12a',
  'we are closed on saturdays', 'yes that is the right instagram', 'most of our clients come from instagram',
  'I think the reviews are mostly good', 'we tried facebook ads once ages ago', 'the cost of rent around here is crazy',
  'business has been good this year', 'I do lashes and brows mostly', 'sorry it is a bit noisy in here',
  'nothing changes without your okay', 'you stay in control the whole time', "it's a free pilot you only pay after it's proven",
  "I'll send you a short recap tonight", "no password ever you stay the owner", 'there is no lock in',
  'if you are busy no stress we can park it', 'we compare the numbers in 30 days', 'the google listing has the wrong hours',
  'screenshot first fixes second', 'the website says closed on saturday', 'I will make the fixes next week',
  'that sounds good', 'okay perfect thank you', 'my daughter set up our instagram', 'we are pretty flat on mondays',
  'I just need the screenshot of your google numbers', 'is it 12 or 12a', 'what time do you close today'
];

// A second plan with the cards titled differently, and wordings written after the first set was passing (not tuned
// against): the honest measure of how well an unseen objection is recognised.
export const OTHER_PLAN = `With: Harbour Cafe — follow-up
Cover:
- Confirm phone number | Still 0400 000 000?
- Agree next step
Answers:
Q: What's it cost?
A: Nothing up front. Free pilot.
Q: Is my login safe?
A: I never ask for passwords.
Q: Not today
A: All good. When suits?
Q: I'll talk to my partner
A: Of course. Want me to send a one-pager for them?
Q: Am I locked in?
A: No lock-in, stop any time.
Q: Email me
A: Will do, tonight.
Q: Is that recording?
A: No audio saved, just notes.
Q: Any guarantee?
A: If the numbers don't move, you've lost nothing.
Q: How long?
A: Twenty minutes of your time.
Q: Why free?
A: I want a case study.
Q: Been burnt before
A: Fair. What went wrong last time?
Q: Got someone already
A: Great, I can send them the list.`;

export const HOLDOUT = [
  ['what sort of money are we talking', "What's it cost?"],
  ['is this going to cost me an arm and a leg', "What's it cost?"],
  ['whats it going to run me', "What's it cost?"],
  ['we are on a pretty tight budget', "What's it cost?"],
  ['so how much', "What's it cost?"],
  ['do you want my google password', 'Is my login safe?'],
  ['you will not need my login details will you', 'Is my login safe?'],
  ['I would rather not give out my password', 'Is my login safe?'],
  ['can you do it without my log in', 'Is my login safe?'],
  ['now is not great', 'Not today'],
  ['sorry we are really busy at the moment', 'Not today'],
  ['could you come back next week', 'Not today'],
  ['I have got a delivery coming any minute', 'Not today'],
  ['I would need to run it by my wife', "I'll talk to my partner"],
  ['let me chat to my partner about it', "I'll talk to my partner"],
  ['I cannot decide that on my own', "I'll talk to my partner"],
  ['give me a few days to think', "I'll talk to my partner"],
  ['how long is the contract', 'Am I locked in?'],
  ['can I pull out whenever I want', 'Am I locked in?'],
  ['do I have to sign up for twelve months', 'Am I locked in?'],
  ['shoot me an email with it', 'Email me'],
  ['can you send that over', 'Email me'],
  ['pop it in an email for me', 'Email me'],
  ['is that thing recording', 'Is that recording?'],
  ['hang on are you recording me', 'Is that recording?'],
  ['what is that on your phone', 'Is that recording?'],
  ['what if nothing changes', 'Any guarantee?'],
  ['how can you be sure it works', 'Any guarantee?'],
  ['do you guarantee results', 'Any guarantee?'],
  ['how long is it going to take', 'How long?'],
  ['how much time will this take up', 'How long?'],
  ['when will we notice anything', 'How long?'],
  ['why on earth would you do it for free', 'Why free?'],
  ['so whats the catch here', 'Why free?'],
  ['nobody does anything for free', 'Why free?'],
  ['we paid a guy last year and got nothing', 'Been burnt before'],
  ['we have had bad experiences with this sort of thing', 'Been burnt before'],
  ['the last company we used was useless', 'Been burnt before'],
  ['my son in law does our website', 'Got someone already'],
  ['we already pay someone for that', 'Got someone already'],
  ['our marketing person handles google', 'Got someone already']
];

// A third set, written blind after the first two passed, with speech-to-text slips (no punctuation, odd words).
export const BLIND = [
  ['yeah but what does something like this normally cost', 'How much is it?'],
  ['im just worried about the price to be honest', 'How much is it?'],
  ['so is this a paid thing', 'How much is it?'],
  ['you would not need to get into my google would you', 'Do you need my password?'],
  ['i dont give my password to anyone', 'Do you need my password?'],
  ['so who would have the log in', 'Do you need my password?'],
  ['as long as you dont touch anything without telling me', 'Will you change things without asking?'],
  ['will i be able to see what you change', 'Will you change things without asking?'],
  ['look im pretty slammed right now', "I'm too busy right now"],
  ['can we pick this up another time', "I'm too busy right now"],
  ['ive got a lady coming in at three', "I'm too busy right now"],
  ['i will have to have a chat with my hubby', 'I need to think about it'],
  ['let me think on it', 'I need to think about it'],
  ['i would want to talk to my accountant first', 'I need to think about it'],
  ["I'd also want to talk it over with my husband", 'I need to think about it'],   // missed in the emulator run
  ['theres no contract or anything is there', 'Is there a contract?'],
  ['and i can stop whenever', 'Is there a contract?'],
  ['could you email all that to me', 'Can you send it in writing?'],
  ['have you got anything written down i can look at', 'Can you send it in writing?'],
  ['wait is that recording what we are saying', 'Are you recording this?'],
  ['is your phone listening to us', 'Are you recording this?'],
  ['and if it doesnt help', "What if it doesn't work?"],
  ['how do you know it will work for a salon', "What if it doesn't work?"],
  ['how long till we see something', 'How long does it take?'],
  ['how much work is it for me', 'How long does it take?'],
  ['there has to be a catch', 'Why is it free?'],
  ['why would you do this for free', 'Why is it free?'],
  ['we did the google thing with another company and it went nowhere', "We've tried this before"],
  ['we wasted a lot of money on that last time', "We've tried this before"],
  ['my cousin does our instagram and website', 'I already have someone for that'],
  ['we have got a marketing lady', 'I already have someone for that']
];

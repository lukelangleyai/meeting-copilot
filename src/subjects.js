// What people say when they bring something up, by subject: words and short phrases, in plain spelling ("do not", not
// "don't"; endings don't matter, so "charge" covers "charging"). kinds.js looks for these in a heard line, and the
// learned weights say what each one is worth, so a phrase can sit in more than one list. Add to them freely, then run
// "npm run train". Pure data.
export const SUBJECTS = {
  money:
    'price, pricing, cost, costly, pay, money, dollar, buck, quid, grand, fee, charge, rate, bill, expensive, dear, pricey, steep, ' +
    'budget, afford, affordable, damage, outlay, quote, ballpark, investment, cash, spend, spent, worth, sting, rough number, ' +
    'sort of number, kind of number, up for, set me back, set us back, out of pocket, how much, arm and a leg, price tag, looking at, ' +
    'coin, dosh, moolah, hundred, thousand, figure, value for money, cough up, fork out, hip pocket, hit me with, bottom line, cheap',
  tight:
    'tight, broke, skint, margin, cash flow, made of money, every dollar, justify, bit much, too rich, scrape, penny, pinch, slim, ' +
    'struggle, count every, lean, spare cash, run on the smell, shoestring, loan, overdraft, tighten, quiet month, slow month, ' +
    'tax time, bas, rent went up, cut back, cutting cost, in the red',
  every:
    'month, monthly, ongoing, weekly, yearly, annual, year, subscription, each month, a month, per month, every month, regular, ' +
    'keep paying, direct debit, forever, from then on, down the track, long term, renew, roll over',
  after:
    'after the trial, after that, after the free, once the free, once the trial, trial end, when the trial, free bit, free month, ' +
    'free week, free period, two weeks is up, runs out, week three, month two, when it is over, once it finish, then what, kick in, ' +
    'kicks in, first month, after the first, at the end of, once that is done, next month, trial, afterwards, thereafter, is up, ' +
    'are up, turn into, switch over, start paying, start charging, honeymoon',
  package:
    'package, plan, tier, option, basic, premium, upgrade, add on, extra, level, bundle, version, standard, deluxe, include, included, ' +
    'all up, everything, hidden, on top',
  locked:
    'locked, lock, contract, commit, commitment, tied, tie, stuck, minimum, term, notice, fine print, small print, paperwork, sign, ' +
    'signing, signature, dotted line, obligation, agreement, binding, twelve month, lifetime, life away, marry, gym, handcuff, ' +
    'penalty, exit fee, legal document, terms and conditions, on the hook, trap, bound',
  quit:
    'cancel, quit, stop, leave, pull the pin, pull out, get out, opt out, bail, ditch, drop, bin, dump, end it, walk away, back out, ' +
    'turn it off, switch it off, knock it on the head, call it quits, change my mind, change our mind, give it the flick, ' +
    'do not like it, does not suit, not happy, hate it, out of it, part ways, scrap',
  catch:
    'catch, scam, dodgy, too good, string, trick, rip, ripped, lunch, suspicious, shonky, con, conned, fishy, gimmick, hook, bait, ' +
    'sceptical, skeptical, cynical, sus, legit, legitimate, too easy, smell, angle, hidden agenda, for nothing, for free, why free, ' +
    'free, honest, in it for you, get out of it, make your money, what do you get, sucker, came down in the last shower, pyramid, ' +
    'telemarketer, spam',
  think:
    'think, sleep on it, mull, decide, decision, ponder, sit on it, sit with it, unsure, not sure, undecided, consider, chew, digest, ' +
    'percolate, few days, weekend, get back to you, come back to you, let you know, let it sink, sink in, no rush, take it all in, ' +
    'a lot to take in, weigh, on the spot, put on the spot, rush into, jump in, jump into, head around, on the fence, hesitant, ' +
    'not yet, maybe later, thought, leave it with me, big step, ready to',
  decider:
    'husband, wife, hubby, missus, partner, boss, owner, accountant, bookkeeper, head office, committee, board, director, investor, ' +
    'landlord, franchise, franchisor, franchisee, area manager, regional, practice manager, other half, better half, fiance, ' +
    'business partner, co-owner, principal, the team, the girls, the boys, the family, higher up, upstairs, corporate, the old man, ' +
    'silent partner, trustee, treasurer, lawyer, solicitor',
  family:
    'mum, dad, father, mother, brother, sister, son, daughter, nephew, niece, cousin, uncle, aunt, auntie, in law, brother in law, ' +
    'sister in law, father in law, son in law, daughter in law, kid, grandson, granddaughter, boyfriend, girlfriend, flatmate, ' +
    'sister boy, brother boy, husband, wife, missus, hubby, neighbour, mate, friend',
  checkwith:
    'run it past, run it by, run this by, run this past, check with, talk to, speak to, talk it over, speak with, ask, see what, ' +
    'say so, final say, has the say, sign off, sign it off, up to, okay from, ok from, the okay, the nod, approve, approval, ' +
    'get the go ahead, on board, loop in, in the loop, both have to, both agree, not my call, not my decision, my call, consult, ' +
    'discuss, have a chat with, chat to, the last word, holds the purse, purse string, veto, kill me, have my head, divorce, ' +
    'in trouble, bring in, wait for, wait till, wait until, get back',
  busy:
    'busy, flat out, flat chat, flat strap, snowed, slammed, chockers, chock, chockablock, swamp, swamped, under the pump, ' +
    'run off my feet, run off our feet, scratch myself, scratch ourselves, hectic, manic, crazy, mad, madness, frantic, peak, ' +
    'peak season, busy season, silly season, christmas, easter, mother day, valentine, school holiday, harvest, footy final, ' +
    'up to my neck, up to my eyeballs, drowning, stretched, no time, not got time, do not have time, five minutes, spare minute, ' +
    'spare time, bad time, bad timing, wrong time, not a good time, not now, not right now, another time, come back in, ' +
    'come back after, come back when, try me again, after the rush, when it quiet, quieten, settle, settle down, calm down, slow down, ' +
    'dies down, on top of me, plate, juggle, short staffed, head above water, breathe, breath, sit down, hands full, backed up, ' +
    'booked out, booked solid, booked up, weeks behind, behind, frazzled, exhausted, never stop, next month, next year, new year, ' +
    'february, march',
  burned:
    'burnt, burned, burn, bitten, last mob, last bloke, last guy, last crowd, last company, last person, last one, last lot, ' +
    'last fella, tried, tried that, tried this, tried it before, tried something, been there, been down this road, ' +
    'been down that road, before, waste, wasted, useless, never heard from, never saw, disappear, vanished, ghosted, ran off, ' +
    'took our money, took my money, took off, left us, stung, once bitten, twice shy, promised, promise the world, went nowhere, ' +
    'did nothing, never again, disaster, headache, nightmare, bad experience, cowboys, cowboy, got nothing, sore, still cranky, wary, ' +
    'gun shy, once shy, dropped the ball, let down, let us down, shocker, dud, lemon, big talk, all talk, another one of these, ' +
    'years ago, couple of years, signed up, paid for',
  someone:
    'does that for us, do that for us, does it for us, does all that, does all our, does our, does my, handle that, handles, handled, ' +
    'look after, looks after, looks after it, sorts, sort that out, take care, takes care, on it, guy, bloke, fella, lady, girl, ' +
    'woman, agency, marketing company, it company, it guy, web guy, web designer, computer guy, uni student, student, freelancer, ' +
    'contractor, in house, myself, do it myself, do it all myself, do that myself, manage it, runs it, runs all that, whiz, ' +
    'good with computers, good at that, clever, receptionist, apprentice, already got someone, got someone, got a guy, got a bloke, ' +
    'got a lady, built the website, made the website, set it all up, put out of joint, nose',
  already:
    'already, already have, already got, already do, already use, already does, already pay, already send, got that, got one, ' +
    'got a system, have a system, have a website, got a website, got an app, have an app, comes with, built in, same thing, ' +
    'does the same, isn\'t that, enough, different to, how is it different, how is this different, what is the difference, better than, ' +
    'on top of what, as well as, double up, doubling up, overlap, duplicate, why would i need, why do i need, another one, one more, ' +
    'yet another, does that now',
  tools:
    'system, software, program, app, booking, website, facebook, insta, instagram, page, google, calendar, diary, spreadsheet, excel, ' +
    'xero, myob, quickbooks, square, till, pos, eftpos, crm, database, outlook, gmail, whatsapp, messenger, platform, portal, plugin, ' +
    'wordpress, wix, shopify, reminder, answering machine, voicemail, message bank, online booking, mailchimp, newsletter, tiktok, ' +
    'linkedin, computer, laptop, ipad, tablet, printer',
  works:
    'work with, works with, talk to, talk to our, talk to my, hook up, hook into, link up, link in, link to, link with, plug in, ' +
    'plug into, connect, integrate, sync, compatible, play nice, play nicely, fit in with, fit with, tie in, tie into, run alongside, ' +
    'alongside, side by side, slot in, sit on top, go with, feed into, feed in, pull from, read our, clash, conflict, gel, speak to, ' +
    'bolt on, import, export, carry over, copy across, type it in twice, enter it twice, re-enter, retype, double entry, both places',
  proof:
    'guarantee, does not work, not work, if it does nothing, nothing happens, no result, result, prove, proof, evidence, show me, ' +
    'how do i know, how will i know, how do we know, how would i know, actually work, really work, make a difference, will it work, ' +
    'does it work, worth it, money back, refund, promise, any good, for a business like, for someone like, for a place like, ' +
    'in my trade, our trade, our industry, a small, too small, in a town, out here, success, success rate, track record, numbers, ' +
    'statistics, percentage, how many more, extra jobs, more jobs, more bookings, bring in, pay for itself, pays for itself, return, ' +
    'does it pay off, pay off, realistic, realistically, expect, flop, dud, fall flat, waste of time, pointless, measure, tell if, ' +
    'skeptical, doubt',
  time:
    'how long, how soon, how quick, how fast, how many days, how many weeks, up and running, up and going, set up, set it up, setup, ' +
    'get it going, get going, ready by, ready for, in place, turnaround, overnight, by the weekend, by friday, before christmas, ' +
    'before easter, before school, before the, by the time, time frame, timeframe, timeline, straight away, right away, instantly, ' +
    'wait, weeks, days, when will i, when would i, when do i start seeing, see a difference, notice, notice a difference, kick in, ' +
    'take effect, live, go live, install, take to, takes to, drag on, quickly',
  effort:
    'what do i have to do, do i have to do, do i need to do, my end, on my end, my part, my side, my job, homework, much work, ' +
    'lot of work, extra work, more work, much of my time, my time, hours, hour, involved, maintain, keep on top, keep up, ' +
    'keep updating, update, look after it, babysit, sit there, sitting there, chore, hassle, fiddly, fiddle, fuss, admin, learn, ' +
    'minute a day, every day, every night, after hours, hands on, hands off, set and forget, lift a finger, heavy lifting, ' +
    'need from me, need me to, expect me to, one more job, one more thing, another job, to do list, time consuming, chew up, eat up, ' +
    'take up, how much time, how much of my time, how much of our time, how much work, how much effort, how much do i have to do, ' +
    'how much do i need to do, much of my day, lot of time',
  password:
    'password, passwords, login, logins, log in, access, username, pin, pin number, code, credential, two factor, verification, admin, ' +
    'admin right, account, accounts, my account, get into, get in to, hand over, handing over, give you, give out, giving out, ' +
    'giving anyone, keys, keys to, keys to the castle, lock us out, locked out, inside my, poke around, poking around, hack, ' +
    'manager access, facebook password, google account, bank, private message, my inbox, my emails, read my, see my, see everything',
  control:
    'change, changing, without asking, without me, without telling, without my, behind my back, check it, check first, see it first, ' +
    'look at it first, have a look first, approve, my say, my say so, sign off, before it goes, before it go, go out, goes out, ' +
    'goes live, goes up, put up, put back, change it back, undo, reverse, revert, muck up, muck with, mess up, mess with, mess around, ' +
    'stuff up, stuff around, touch, tinker, fiddle, override, final say, my page, our page, my website, my listing, my photos, delete, ' +
    'wreck, break my, final word, proofread, veto, edit, tweak, wording, swear, my name on, run it past me, ask me first, let me know, ' +
    'tell me first, keep control, in charge, hands off my',
  wrong:
    'wrong, wrong thing, wrong price, mistake, make a mistake, make something up, makes something up, make stuff up, makes it up, lie, ' +
    'embarrass, embarrassing, rude, offend, offensive, stupid, silly, dumb, double book, double-book, wrong day, wrong time, ' +
    'wrong person, wrong name, wrong address, inaccurate, incorrect, not true, misunderstand, get it wrong, gets it wrong, ' +
    'got it wrong, stuffs up, stuffs it up, stuff it up, screw up, screws up, bugger, promise something, quote someone, ' +
    'quotes someone, says something, tell them, tells them, tells someone, tells people, tells a, says we, answer wrong, ' +
    'answers wrong, go rogue, goes haywire, haywire, off script, nonsense, rubbish, gibberish, misquote, liable, sue, sued, blame, ' +
    'apologise, look like idiots, look like an idiot, look bad, egg on my face, out of hand, hallucinate, error, glitch, accident, ' +
    'medical advice, bad advice, allergic, allergy',
  privacy:
    'private, privacy, confidential, safe, secure, security, data, details, information, personal information, records, medical, ' +
    'health, health information, client list, customer list, customers details, address, credit card, leak, leaked, breach, hacked, ' +
    'hacker, hack, stolen, steal, sell, sell it, sold, third party, overseas, china, india, server, cloud, stored, store, kept, ' +
    'keep it, where does it go, where is it, who sees, who can see, who gets to see, who looks, who has, legal, law, illegal, ' +
    'allowed to keep, consent, act, regulation, compliant, compliance, gdpr, privacy act, privacy law, optus, medibank, big brother, ' +
    'spy, snoop, sensitive, encrypted, delete, wipe, get out, fall into, wrong hands',
  recording:
    'record, recording, recorded, tape, taping, listen, listening, is that on, that thing on, your phone, on your phone, phone doing, ' +
    'screen, flashing, red dot, microphone, mic, transcribe, transcribing, transcript, writing down, typing by itself, taking notes, ' +
    'notes, note, that app, what app, bugged, bug, wire, evidence, hear us, hears, hearing us, picking up, pick up what, ' +
    'everything i say, everything we say, what i say, what i am saying, off the record, turn that off, audio, voice, siri, alexa, ' +
    'hey google, dictation, dictaphone, on the record, camera, filming',
  writing:
    'send me, send it, send us, send through, send that, email, email me, in writing, in an email, on paper, brochure, flyer, ' +
    'pamphlet, leaflet, one pager, website i can look, link, pdf, print, printed, read, read it, read up, read about, read through, ' +
    'look at later, look at tonight, look over, look at it, tonight, write it down, write that down, written, summary, dot points, ' +
    'bullet points, information, info, information sheet, business card, your card, leave me, leave something, shoot me, flick me, ' +
    'flick it, forward, put it in, text me, text it, post it, in the mail, details, black and white, show my, show the, ' +
    'something to show, dumb it down, visual learner, video, watch',
  robot:
    'robot, robotic, robots, bot, bots, automated, automatic, automation, automated message, machine, computer voice, fake, cold, ' +
    'canned, copy paste, copy and paste, generic, template, chatbot, sound like, sound like me, sounds like me, sound natural, ' +
    'sound human, natural, real person, tell it is, tell its, people can tell, people will know, will know it is, press one, press 1, ' +
    'call centre, telstra, ai, a i, chat gpt, chatgpt, artificial, corporate, stiff, wooden, my voice, our voice, my own words, ' +
    'the way i talk, how i talk, the way we talk, personality, warm, tone, impersonal, soulless, dear valued customer, ' +
    'valued customer, human, humans, alexa',
  personal:
    'personal, personal touch, face to face, talk to people, talking to people, talk to them, talking to them, chat, have a chat, ' +
    'have a yarn, yarn, chinwag, relationship, relationships, know them by name, by name, first name, know all my, know my customers, ' +
    'know everyone, old school, old fashioned, human touch, human, hear a voice, hear my voice, a voice, a real voice, real person, ' +
    'real people, pick up the phone, on the phone, ring them, ring them back, ring people, call them, call them back, call people, ' +
    'myself, in person, handshake, smile, connection, community, small town, local, locals, regulars, like family, prefer, i like to, ' +
    'we like to, i enjoy, i would rather, rather talk, rather ring, rather call, part of the job, the best part, why they come, ' +
    'what people like, look them in the eye, lose that, lose the',
  annoy:
    'annoy, annoyed, annoying, hassle, hassled, hassling, pester, pestering, bother, bothered, bug, bugging, bombard, bombarded, spam, ' +
    'spammy, spamming, pushy, push, nag, nagging, harass, too many, too much, sick of, fed up, over it, cranky, block, blocked, ' +
    'block me, block us, unsubscribe, opt out, stop getting, how often, how many times, how many text, how many message, ' +
    'every five minutes, constantly, blowing up, inundate, flood, drive them mad, drive people mad, drive them away, scare them, ' +
    'scare people, put people off, put them off, turn people off, turn them off, lose customers, complain, complaint, desperate, ' +
    'needy, salesy, in your face, junk, junk mail, telemarketers, in their pocket, leave me alone, get on their nerves, nerves, ' +
    'intrusive, at dinner, at night, middle of the night',
  older:
    'older, old, elderly, pensioner, pensioners, oldies, olds, senior, seniors, retired, retiree, retirees, nursing home, ' +
    'retirement village, seventies, eighties, sixties, nineties, seventy, eighty, ninety, nan, nanna, nana, grandma, grandad, pop, ' +
    'granny, landline, no mobile, do not have a mobile, does not have a mobile, got a mobile, own a mobile, smart phone, smartphone, ' +
    'flip phone, do not text, does not text, never text, read a text, read texts, reads texts, open a text, look at a text, ' +
    'not on facebook, on the internet, internet, do not use, does not use, would not know how, glasses, eyesight, hearing, deaf, ' +
    'cheque, cheques, cash only, generation, older crowd, older clientele, older crew, demographic, age group, that age, their age, ' +
    'my age, farmers, reception, no signal, old mate, war, bowls, bingo, probus',
  tech:
    'computer, computers, technology, tech, techy, technical, tech savvy, savvy, hopeless, useless with, no good with, not good with, ' +
    'not great with, bad with, terrible with, dinosaur, luddite, technophobe, illiterate, hard to use, easy to use, simple to use, ' +
    'simple enough, complicated, confusing, tricky, user friendly, figure it out, figure out, work it out, learn, learning, ' +
    'learn a new, learn another, teach, teach me, teach them, train, training, show me how, show us how, show the staff, ' +
    'show the girls, show them how, lesson, lessons, manual, instructions, idiot proof, foolproof, new system, another system, ' +
    'staff would never, staff will not, will not use it, never use it, get their head around, get my head around, head around it, ' +
    'barely, struggle, struggle with, turn it on, send an email, use my phone, buttons, button, press, stuff it up, break it, ' +
    'blow it up, too old for, wrong bloke, not my thing, not my strong, fat fingers, eyes glaze, start with a computer, apprentices, ' +
    'juniors, casuals',
  replace:
    'replace, replacing, replaced, out of a job, out of work, lose her job, lose his job, lose their job, lose their jobs, losing, ' +
    'job, jobs, sack, sacked, fire, let go, letting go, lay off, laid off, redundant, redundancy, get rid of, take over, taking over, ' +
    'takes over, take my job, take her job, taking jobs, instead of, still need, still need a, need her, need staff, cut hours, ' +
    'cutting hours, less hours, fewer hours, hours cut, front desk, front counter, receptionist, reception, admin girl, office girl, ' +
    'office lady, punt, push out, pushed out, edge out, threatened, worried about her job, upset, what about, twenty years, loyal, ' +
    'robots, ai, machines, machine, skynet, terminator, human beings',
  number:
    'change my number, change our number, same number, new number, keep my number, keep our number, keep the number, my number, ' +
    'our number, number, sim, sim card, new sim, new phone, second phone, another phone, two phones, carry two, port, porting, ' +
    'telstra, optus, vodafone, landline, mobile, handset, new email, change my email, same email, email address, new address, ' +
    'web address, domain, new website, new domain, the ute, the van, the truck, the sign, signage, business cards, cards printed, ' +
    'fridge magnet, fridge magnets, painted, printed, stickers, letterhead, uniform, embroidered, had it for, had that number, ' +
    'had the same, since, divert, diverted, forward, forwarding, transfer, switch provider, provider, carrier, lose my number, ' +
    'lose the number, lose our number',
  own:
    'own, owns, owner, ownership, who owns, belong, belongs, belong to, is it mine, is it ours, mine, ours, yours, my name, ' +
    'in my name, our name, take it with me, take it with us, take it with, keep it, keep everything, get to keep, hold it hostage, ' +
    'hostage, held to ransom, ransom, lose everything, lose it all, go with you, goes with you, disappear, go broke, goes broke, ' +
    'go bust, goes bust, go under, goes under, close down, close up shop, shut up shop, pack up, pack it in, retire, retires, move on, ' +
    'move away, moves away, hit by a bus, bus, fall under, drop dead, cark it, sell the business, sell up, sell the shop, new owner, ' +
    'hand over, handover, rights, copyright, intellectual, rent, renting, leasing, what happens to it, what happens to my, ' +
    'what happens to all, left with nothing, left high and dry, high and dry, left stranded, still have it, still be mine',
  support:
    'break, breaks, breaks down, broken, stop working, stops working, conk, conks out, goes down, go down, crash, crashes, falls over, ' +
    'plays up, playing up, pear shaped, who do i call, who do i ring, who do we call, who do we ring, who do i talk to, ring you, ' +
    'call you, get hold of you, get a hold of, on the end of the phone, help, help desk, support, tech support, call centre, fix, ' +
    'fix it, fixes it, sort it out, something goes wrong, goes wrong, problem, problems, issue, issues, trouble, internet goes, ' +
    'internet drops, internet, wifi, wi-fi, nbn, power, power goes, power cut, blackout, outage, storm, cyclone, flood, no reception, ' +
    'on a sunday, on a weekend, two in the morning, middle of the night, public holiday, after hours, respond, response time, ' +
    'how fast do you, maintain, maintenance, look after it, look after us, keep an eye, on your own, on my own, backup, back up plan, ' +
    'plan b, warranty, updates, update breaks',
  others:
    'who else, anyone else, anybody else, someone else, others, other businesses, other clients, other customers, other salons, ' +
    'other tradies, other shops, other cafes, other places, other people, who have you done, done this for, done it for, ' +
    'done this before, done any, done one, done many, worked with, work with any, set up for, using it, use it, uses it, uses this, ' +
    'got this, any other, in town, around here, down the road, up the road, local, locally, reference, references, referee, ' +
    'testimonial, testimonials, talk to one, speak to one, ring one, call one, give them a call, guinea pig, first one, ' +
    'first customer, your first, test dummy, crash dummy, experiment, how long have you, how many years, been doing this, ' +
    'been doing it, been at this, been in business, experience, example, examples, portfolio, case study, how many clients, ' +
    'how many customers, name a, names, competitor, competition, my competitors, same industry, like ours, like mine, same trade',
  what:
    'what is it, what it is, what is it exactly, what do i get, what do i actually, what am i getting, what am i actually, ' +
    'what would i get, what do you do, what is it you do, what do you actually, what exactly, how does it work, how it works, ' +
    'how does this work, how does that work, how does it all work, explain, explain it, explain that, run me through, run that by me, ' +
    'run it by me again, walk me through, talk me through, take me through, in plain english, plain english, layman, simple terms, ' +
    'dumb it down, lost me, lost you, confused, do not get it, not following, do not follow, do not understand, what does it do, ' +
    'what does it actually, what does that mean, what that mean, meaning, nutshell, short version, start from the start, from the top, ' +
    'from scratch, again, so it is, so is it, so it just, basically, picture, paint me, give me an example, day to day, looks like, ' +
    'look like, end product, included, involve, what is involved',
  need:
    'do not need, do not really need, not need, no need, need more, need any more, enough work, enough customers, enough business, ' +
    'more work than, more work, any more work, more customers, more business, turn people away, turning away, turning people away, ' +
    'turn work away, word of mouth, mouth, referral, referrals, repeat business, repeat, regulars, full, booked out, booked up, ' +
    'waiting list, wait list, fully booked, always done, done it this way, done it that way, the way we do, been doing it, ' +
    'thirty years, twenty years, forty years, thirty odd, since, going fine, doing fine, doing alright, doing okay, getting by, ' +
    'get by, survived, managed, works for us, works fine, working fine, fine as we are, fine as it is, happy as we are, happy with, ' +
    'happy how, not broken, ain\'t broke, if it is not broke, broke, fix, not looking, not looking to, grow, bigger, expand, growing, ' +
    'comfortable, wind down, winding down, retiring, retire, retirement, not interested, no interest, not for us, not for me, ' +
    'do not see the point, see the point, what is the point, cope, plenty, content',
  compare:
    'why you, why would i go with you, why should i, go with you, choose you, pick you, over the, what makes you, makes you different, ' +
    'make you any, different, difference, better, better than, anyone else, the big, big company, big companies, big mob, big mobs, ' +
    'big boys, big fella, big players, bloke down the road, guy down the road, cheaper, half the price, less than, for less, undercut, ' +
    'beat, beat it, match, match it, match that, price match, other quote, another quote, quoted me, quotes, two other quotes, ' +
    'shop around, shopping around, shopped around, get around, compare, compared, comparison, competitor, competitors, my mate, ' +
    'mate can, mate reckons, could do it, can do it for, do it for free, online for, saw one online, saw an ad, ad on, yellow pages, ' +
    'sensis, telstra, godaddy, fiverr, offered, offering, offered me, same thing, alternatives, what about',
  reviews:
    'review, reviews, star, stars, one star, five star, five stars, rate us, rate me, rating, ratings, feedback, testimonial, ' +
    'google review, bad review, bad reviews, negative, nasty, allowed to ask, allowed to, allowed, against the rules, rule, rules, ' +
    'ask people, asking people, ask for, asking for, ask customers, beg, begging, cheeky, awkward, grubby, embarrassed, uncomfortable, ' +
    'fake review, fake reviews, made up, paid reviews, buy reviews, real reviews, write one, write something, leave one, leave a, ' +
    'trolls, troll, angry customer, unhappy, cranky customer, whinger, whingers, get slammed, take it down, take them down, remove, ' +
    'removed, reputation, say something nice, bribe, ahpra, medical board, delete a',
  replies:
    'reply, replies, text back, texts back, write back, writes back, message back, messages back, respond, responds, answer back, ' +
    'answers, answer them, answer it, who answers, who gets, who reads, where does it go, where do they go, where does that go, ' +
    'where that go, come to me, comes to me, come through to, comes through, land, lands, pop up, after hours, at night, ten at night, ' +
    'midnight, two in the morning, weekend, weekends, on a sunday, sundays, saturday night, when we are closed, when we are shut, ' +
    'when i am asleep, asleep, in bed, holidays, on holiday, away, conversation, keep going, back and forth, ask a question, ' +
    'asks a question, asks something, follow up question, question it, does not know, cannot answer, wants to talk, want to talk, ' +
    'wants to change, want to cancel, running late, my phone, main phone, shop phone, whose phone, which phone, inbox, notification, ' +
    'alert',
  languages:
    'language, languages, english, speak, speaks, translate, translates, translation, translator, interpreter, bilingual, ' +
    'multilingual, accent, broken english, second language, mandarin, cantonese, chinese, vietnamese, arabic, greek, italian, hindi, ' +
    'punjabi, urdu, nepali, tamil, korean, japanese, thai, tagalog, filipino, spanish, portuguese, french, german, polish, russian, ' +
    'ukrainian, croatian, serbian, macedonian, turkish, persian, farsi, dari, pashto, afghan, indonesian, malay, samoan, tongan, ' +
    'maori, fijian, khmer, cambodian, burmese, lao, bengali, sinhalese, sri lankan, somali, swahili, dutch, hungarian, romanian, ' +
    'auslan, aboriginal, islander, backpacker, backpackers, tourist, tourists, overseas, migrant, migrants, refugee, native, tongue, ' +
    'mother tongue, spanish speaking, write it in, say it in, dialect, nonna, yiayia',
  paying:
    'invoice, invoices, bill me, bill us, gst, plus gst, including gst, up front, upfront, deposit, in advance, pay you, pay it off, ' +
    'pay in, instalment, instalments, afterpay, payment plan, direct debit, credit card, card, bank transfer, transfer, bsb, eft, ' +
    'cash, cheque, tax deductible, tax, claim, claim it, write it off, receipt, terms, thirty days, seven days, end of month, ' +
    'first payment, when do i pay, when do you want, how do i pay, how do you want, want the money, want paying, take card, take cash, ' +
    'lump sum, one hit, all at once, in bits, bit at a time, split, spread, spread it, halves, half now, abn, account details, ' +
    'on account, monthly payment, automatically come out, come out of, statement',
  start:
    'start, starting, get started, kick off, kick it off, crack on, cracking, get cracking, get going, get it going, begin, next step, ' +
    'next steps, what is next, what next, happens next, happens now, happens from here, from here, where to from here, what now, ' +
    'now what, need from me, need from us, want from me, what do you need, need off me, need off us, sign me up, sign us up, ' +
    'count me in, i am in, let us do it, let us go, go ahead, how do we do this, how do we get, when can you, how soon can you, ' +
    'can you start, today, tomorrow, this week, monday, next week, first thing, book you in, lock it in, lock you in, come back, ' +
    'come out, ready to go, ready when you are, good to go, what is the process, process, the first step, forms, fill out, photos, ' +
    'logo',
  also:
    'as well, too, also, while you are at it, while you are here, on top, on the side, other stuff, what else, anything else, ' +
    'other thing, else do you do, the lot, one stop, at the same time, one more thing, another thing, look at our, look at my, ' +
    'fix our, fix my, fix up, redo, do up, do over, tidy up, refresh, new website, new page, new logo',
  making:
    'website, site, web page, logo, flyer, flyers, menu, menus, sign, signs, signage, business card, business cards, brochure, poster, ' +
    'banner, sticker, photo, photos, photographer, picture, video, videos, reel, reels, ad, ads, advert, advertising, facebook, ' +
    'instagram, insta, tiktok, post, posts, posting, socials, social media, online shop, online store, shopfront, design, graphics, ' +
    'newsletter, letterbox drop, uniform, van wrap',
  ranking:
    'top of google, on google, first page, page one, page two, come up, comes up, coming up, show up, shows up, showing up, pop up, ' +
    'pops up, number one, search, searches, searching, seo, rank, ranks, ranking, higher up, further up, bump us up, find us, find me, ' +
    'can not find, be found, get found, near me, map, maps, above us, ahead of us, ahead of me, more customers, more work, ' +
    'more business, more bookings, more jobs, more people, more calls, phone ring, phone ringing, through the door, bring in, ' +
    'new customers, new clients, get my name out, get our name out',
  found:
    'find us, found us, find me, found me, find out about us, hear about us, heard about us, hear about me, heard of us, ' +
    'come across us, came across us, stumble, who sent you, sent you, who told you, told you about, who gave you, give you my, ' +
    'gave you my, get my number, got my number, get my name, got my name, how did you get, why us, why me, why here, why my, why our, ' +
    'pick us, picked us, pick me, picked me, choose us, chose us, single us out, out of everyone, out of all, what made you, ' +
    'what brings you, brings you, walk in, walked in, knock, door knocking, cold call, going around, doing the rounds, whole street, ' +
    'every shop, everyone on the street, just us, us in particular, recommend, know someone, know my'
};
// How it's said, whatever it's about: asking, worrying, telling a story, or the seller explaining.
export const STANCES = {
  ask_you:
    'do you, can you, will you, are you, have you, would you, could you, you got, you guys, did you, you reckon, are your, is your',
  ask_it:
    'does it, will it, is it, can it, would it, is that, is this, does that, does this, will that, will this, would that, would this, ' +
    'is there, are there, are they, do they, will they, would they, can they, could it, has it',
  ask_me:
    'do i, can i, will i, am i, would i, should i, could i, may i, have i, do we, can we, are we, will we, would we, should we, ' +
    'could we',
  what_if:
    'what if, what happens, what happen, what about, how about, say i, say we, say it, say someone, suppose, let us say, if it, if i, ' +
    'if we, if you, if they, if someone, if somebody, when it, when they, when someone, when you',
  must:
    'have to, need to, got to, has to, needs to, i would have, would need, would want, must, supposed to, better',
  not_keen:
    'do not want, not want, do not like, not like, rather not, hate, not keen, not a fan, no interest, no thanks, no way, not having, ' +
    'not going to, will not be, can not be, can not have, can not see, i am not, we are not, not into, not for, not my',
  worry:
    'worry, worried, scared, nervous, afraid, concern, concerned, frightened, terrified, funny about, bit iffy, iffy, not comfortable, ' +
    'uneasy, paranoid, careful, burnt, trust, freak, stress, panic',
  me:
    'i, me, my, we, us, our, mine, ours',
  you:
    'you, your, yours',
  them:
    'they, them, their, he, she, him, her, people, customer, client, patient, guest, member, tenant, parent, student, punter, folk',
  past:
    'was, were, had, did, used to, last week, last month, last year, yesterday, the other day, this morning, years ago, back then, ' +
    'when i started, went, came, got, took, told, said, rang, bought, left, been',
  seller:
    'i will send, i will email, i will text, i will ring, i will call, i will set, i will show, i will do, i will write, i will put, ' +
    'i will get, i will come, i can send, i can show, i can set, i can do, i set it up, i do all, we can, you can, you will, ' +
    'you would, you keep, you still, you just, you stay, you do not, you will not, no contract, nothing to, up to you, no pressure, ' +
    'no worries, for you, to you, your phone, your number, your customer, your page, your website, your business',
  how_many:
    'how many, how often, how long have you, how do you, how are you, how is, what do you, where do you, who does, who do, ' +
    'when do you, what time, which, what sort, what kind, tell me, talk me, do you get, do you have, do you do, do you use, ' +
    'do you find, do you ever'
};

// The same for things to find out in a meeting ("What time do they close?"), for hearing when one comes up: a list for
// each of the topics in training/asks.tsv. asks.js looks for these.
export const FINDS = {
  hours:
    'open, opening, open up, opening time, open from, first client, first appointment, first job, first one, first ' +
    'patient, kick off, early, get in, before work, doors open, unlock, get going, from what time, trading hour, ' +
    'hour, opening hour, in the morning, start the day',
  closing:
    'close, closing, shut, shut up shop, knock off, finish, finish up, lock up, last client, last appointment, last ' +
    'job, last one, last booking, done for the day, out of here, head home, call it a day, wrap up for the day, end ' +
    'of the day, until, till, stay open, open late, late night, clock off, down tools, go till, sun goes down',
  days:
    'monday, tuesday, wednesday, thursday, friday, saturday, sunday, weekend, weekday, public holiday, day off, days ' +
    'off, five day, six day, seven day, which day, what day, every day, week day, day of the week, all week',
  holidays:
    'christmas, holiday, break, new year, easter, boxing day, shut down, shutdown, close down, time off, go away, ' +
    'school holiday, annual leave, long weekend, january, closed for, back from, reopen, over summer, festive, have a ' +
    'break',
  staff:
    'staff, team, crew, girl, girls, boys, guys, lads, employ, employee, worker, hand, hands, work for you, work ' +
    'here, work with you, how many of you, apprentice, junior, casual, full time, part time, full timer, part timer, ' +
    'headcount, just you, only you, by yourself, on your own, one man band, on deck, on the floor, on a shift, on the ' +
    'tools, staff wise',
  decider:
    'decide, decision, decision maker, call the shots, sign off, say yes, final say, last word, run it past, run it ' +
    'by, own, owner, partner, business partner, co own, wife, husband, other half, approve, the one who, make the ' +
    'call, tick off, green light, director, shareholder, whose name, bank account, who else',
  manager:
    'manage, manager, run the place, run things, run the shop, day to day, in charge, deal with, contact person, ' +
    'point of contact, who should i, talk to, speak to, liaise, look after the place, second in charge, supervisor, ' +
    'who do i, main contact, organise, work with',
  books:
    'book, books, bookkeeper, bookkeeping, accountant, payroll, wage, pay the staff, invoice, invoicing, receipt, ' +
    'paperwork, bas, tax, super, account, reconcile, money side, number side, admin, bill, pay run, ledger, lodge, ' +
    'tax time, number, finance',
  webperson:
    'website, site, web page, web, update, login, log in, password, access, domain, hosting, editor, google page, ' +
    'google listing, profile, change the, edit, upload, who built, who made, who set up, who looks after, web person, ' +
    'web guy, online stuff, the back end, get into, looks after, manage the',
  socialperson:
    'post, posting, social, social media, facebook, instagram, insta, tiktok, reel, story, stories, content, hashtag, ' +
    'caption, photo, page, follower, handle, account, feed, schedule the post, put up, who does the post, content ' +
    'person',
  phoneperson:
    'phone, call, ring, ringing, answer, pick up, message, voicemail, text, return, reception, receptionist, front ' +
    'desk, ring back, get back, reply, who answers, who picks up, who gets, take the call, on the phone, handle the ' +
    'message, inbox, check the message',
  phone:
    'number, mobile, mobile number, landline, best number, phone number, reach you, ring you, call you, text you, ' +
    'digit, contact number, number for you, number for the, after hours number, put your number, save your number, ' +
    'what number, number to call, number to text',
  email:
    'email, e mail, email address, gmail, inbox, dot com, send it to, send to, forward, hotmail, outlook, bigpond, ' +
    'info at, which email, best email, type it in, spell the email, flick it to, send the report, email you, send you',
  contactway:
    'reach, get hold of, get a hold, best way, prefer, contact you, catch you, text or call, call or text, best time, ' +
    'good time, in the morning, between client, on the tools, shoot me, flick me, message you, reply quickest, ' +
    'quickest way, chase you, when can i, easiest way, get back to me',
  address:
    'address, street, road, based, where are you, located, location, shop, suburb, near, corner, unit, opposite, next ' +
    'to, find you, visit, come past, second shop, second location, other shop, two shops, branch, another spot, out ' +
    'of, work from, from home, base, where is, where about, whereabout, the shop is, couriers',
  tradename:
    'name, spell, spelt, spelling, called, registered, trading as, trading name, business name, the exact, capital, ' +
    'one word, two words, proper name, legal name, pty, known as, on the sign, how do you spell, with a k, with an e, ' +
    'on google, official name, write it, correct name',
  years:
    'year, how long, been going, been open, started, opened, took over, bought, since, founded, going for, ' +
    'established, first, decade, when did you, how old, how long has, in business, been around, been doing this, the ' +
    'first day, when you started, half a year, lockdown',
  goal:
    'goal, main, headache, biggest, fix, want, wish, problem, struggle, frustrate, driving you mad, wand, magic wand, ' +
    'change, improve, priority, number one, first thing, focus, hope, get out of, keep you up, pain, annoying, worry, ' +
    'drive you nuts, one thing, get rid of, headache is, goes wrong, pear shaped, dream',
  bookings:
    'book, booking, book in, appointment, book online, online booking, booking system, booking thing, calendar, ' +
    'diary, reserve, reservation, make a time, lock in a time, schedule, paper diary, ring up, book them in, book ' +
    'people in, people book, take booking, get a time, book a spot, booking software, booking app, online, system',
  till:
    'till, eftpos, card machine, register, point of sale, pos, terminal, tap, ring up, checkout, take card, card ' +
    'reader, counter, machine, portable, square, scan, on the counter, cash register, pay at the, tap and go, take ' +
    'payment',
  accounts:
    'xero, myob, quickbook, accounting, accounting software, accounting system, invoice, invoicing, software, ' +
    'spreadsheet, excel, book, receipt app, file, do the books on, bas, reckon, what do you use for the books, ' +
    'bookkeeping, accounts, money side, software for the books',
  software:
    'app, software, system, program, tool, spreadsheet, use for, run on, run it on, roster, rostering, job ' +
    'management, customer list, crm, database, track, keep track, on paper, whiteboard, google calendar, run ' +
    'everything, dashboard, what do you use, use to, log, job app, tradie app, run the whole thing',
  provider:
    'marketing company, agency, web guy, web company, web people, marketing, marketer, contract, lock in, locked in, ' +
    'month to month, month by month, sign, signed, deal, run out, notice, finish with, who does your, leave them, ' +
    'pull the pin, how long left, look after your, paying someone, current one, ad agency, still with, tied in, walk ' +
    'away, paying a company, stuck with, the current mob',
  enquiries:
    'enquiry, enquiries, inquiry, inquiries, message, call, lead, a week, per week, a day, a month, coming in, phone ' +
    'ring, phone ringing, ping, dm, web form, form, come through, how many call, how many message, how many people ' +
    'ring, get a week, enquiries a week, how many lead, people message, hits, contact form',
  sources:
    'find you, hear about you, heard about, word of mouth, referral, refer, recommend, come from, come in from, walk ' +
    'past, drive past, find out about, how do people, who sent, repeat, first found, where are they from, how did ' +
    'they, how did you find, where do most, find us, found us, found you, how do new, where your, people find, hear ' +
    'about us, sent by, new customer',
  missed:
    'miss, missed, missed call, voicemail, do not answer, nobody picks up, no one picks up, no answer, ring out, ' +
    'rings out, go to voicemail, call back, cannot answer, hands full, on a job, with a client, after hours, let it ' +
    'ring, unanswered, ring off, do not pick up, cannot pick up, miss a call, missed a call, calls missed, hang up',
  replytime:
    'reply, get back, respond, answer, how quick, how quickly, how fast, same day, straight away, within the hour, ' +
    'next day, few hours, take you, till you, before you, hear back, message, respond to, response time, write back, ' +
    'take you to, turnaround on message, reply to message, get around to',
  quotes:
    'quote, quoting, estimate, ballpark, price up, write up, price it, follow up, chase, strike rate, win, accept, ' +
    'how many quotes, proposal, measure up, come out and look, quote on, quote for, send a quote, quote out, quote ' +
    'take, quote win, written quote, turn a quote',
  noshows:
    'no show, no shows, not turn up, do not turn up, did not turn up, does not turn up, show up, not come, forget, ' +
    'ghost, stand up, stood up, cancel, last minute, empty chair, blow off, skip, bail, drop out, empty spot, miss ' +
    'their, never show, do not come, not show, turn up, do not show',
  reminders:
    'remind, reminder, text, sms, the day before, confirm, confirmation, automatic, auto, by hand, nudge, email, ' +
    'remember, before their, goes out, send out, heads up, two days out, morning of, ping, reminder text, send a ' +
    'reminder, day before',
  reviews:
    'review, star, rating, google review, feedback, five star, rate, rated, leave a, reply to, respond to, ' +
    'testimonial, ask for, ask them, write, average, recommend, bad one, how many stars, ask for a review, bad ' +
    'review, good review, online feedback',
  socials:
    'facebook, instagram, insta, tiktok, linkedin, post, how often, every week, page, follower, social, social media, ' +
    'reel, handle, account, keep up with, platform, be on, youtube, story, which social, posting, on the socials, at ' +
    'us',
  website:
    'website, site, web page, web, dot com, domain, online, wix, squarespace, wordpress, built, old, update, page, do ' +
    'you have, have a, address, up and running, live, the link, got a site, have a site, online presence, dot com dot ' +
    'au',
  google:
    'google, google page, google listing, map, maps, google maps, profile, google business, listing, claim, claimed, ' +
    'verify, verified, correct, wrong, show up, come up, search, pin, photo, code, postcard, google says, google ' +
    'hours, hours on google, look you up, the listing',
  adspend:
    'spend, spending, ad, ads, advertising, advertise, marketing, budget, google ad, facebook ad, boost, put in, put ' +
    'into, a month, pay for, paying for, flyer, sponsor, money on, get the word out, paid ad, run an ad, radio, ad ' +
    'spend, ad money, on ads, boosted',
  customers:
    'customer, client, member, patient, regular, repeat, loyal, how many, database, active, mailing list, membership, ' +
    'sign up, signed up, base, list, returning, on the list, how many clients, client list, customer list, how many ' +
    'members',
  price:
    'charge, how much, cost, price, worth, for a, set me back, set back, set you back, sting, go for, do a, quote me, ' +
    'what is a, basic, standard, start at, per person, package, price list, per head, how much is a, cost for a, ' +
    'price of a, for the full, prices start, wash and cut',
  rate:
    'hourly, an hour, per hour, hourly rate, call out, call out fee, callout, minimum, minimum charge, delivery, ' +
    'delivery fee, deliver, charge, fee, rate, travel, trip, weekend rate, after hours rate, day rate, base rate, ' +
    'labour, first hour, call out charge, for the first hour, cost to come out',
  deposit:
    'deposit, up front, upfront, holding, put down, down payment, secure, lock in, half, percent, hang onto, ' +
    'refundable, when they book, to confirm, take a deposit, before you start, to hold, pay first, money down, hold ' +
    'the spot, to lock it in, holding fee',
  payment:
    'pay, payment, cash, card, eftpos, surcharge, afterpay, zip, pay plan, payment plan, instalment, bank transfer, ' +
    'direct debit, pay off, chip away, credit card, amex, pay later, invoice, transfer, how do people pay, link, tap, ' +
    'on the spot, pay in, pay by, pay with, card only, cash only, how can people pay, pay over time',
  gst:
    'gst, including, include, including gst, plus gst, inclusive, tax, excluding, on top, registered, with gst, tax ' +
    'invoice, plus tax, tax on top, add gst, gst in',
  cancelfee:
    'cancel, cancelling, late, late cancel, no show fee, cancellation, cancellation fee, refund, refunded, money ' +
    'back, charge them, charge for, fee, notice, twenty four hours, turn up, reschedule, forfeit, lose the deposit, ' +
    'policy, skip, miss, give the money back, cancel last minute, still charge',
  jobvalue:
    'average, worth, typical, usual, average job, average sale, worth to you, per job, per customer, a job, a sale, ' +
    'basket, ticket, land, usually come to, come to, on the bottom, bring in, a normal, a typical, value, order, ' +
    'usual figure, typical job, worth on average, average spend, average ticket',
  jobs:
    'a day, a week, per day, per week, how many, job, client, visit, get through, customer, appointment, car, dog, on ' +
    'a busy day, fit in, do in a week, average day, a typical day, in a day, how many jobs, do in a day, a good day, ' +
    'how many do you do, normal day, per shift',
  leadtime:
    'how far, ahead, booked, booked out, wait, waiting, waitlist, wait list, next available, next free, full, when ' +
    'could, when can, soonest, earliest, squeeze in, fit me in, spot, gap, slot, opening, week out, backlog, ' +
    'calendar, first available, next opening, how far ahead, how deep, wait time, next spot, wait for a',
  duration:
    'how long, long, take, minute, hour, half hour, an hour, quick, start to finish, all day, in and out, per ' +
    'session, session, class, class go, go for, run for, last, turnaround, how many hours, time does it take, take ' +
    'you, how long does, how long is a, how long do',
  capacity:
    'chair, table, room, bay, spot, seat, how many, fit, capacity, class size, max, maximum, limit, at once, same ' +
    'time, hoist, bed, station, court, lane, at a time, full, can you have, squeeze, sit down, bums on seats, how ' +
    'many chairs, how many people fit, how many tables',
  vehicles:
    'van, ute, truck, vehicle, car, fleet, on the road, trailer, wheels, work van, sign written, wrap, driver, out on ' +
    'the road, rig, how many vans, how many trucks, one van, two utes, on the road',
  area:
    'area, cover, suburb, travel, how far, drive, radius, patch, northside, southside, gold coast, go out to, ' +
    'service, out to, come out, far, kilometre, km, local, as far as, north, south, service area, work in, which ' +
    'suburbs, limit, how far out, too far, far away, anywhere on',
  mobile:
    'mobile, come to, go to, house call, home visit, deliver, delivery, drop off, on site, to them, to their, at ' +
    'home, come out, travel to, out to, visit, door, pick up, pickup, house, mobile service, come to me, come to you, ' +
    'workplace, go out, do you come out, home delivery, come to the',
  walkins:
    'walk in, walk ins, without booking, no booking, without an appointment, just turn up, rock up, turn up, off the ' +
    'street, pop in, drop in, book first, need to book, have to book, appointment only, by appointment, squeeze, ' +
    'popped in, ring first, without ringing, just show up, just walk in, any time, no appointment, pop my head in',
  afterhours:
    'emergency, after hours, urgent, middle of the night, weekend, call out, on call, late at night, night, burst ' +
    'pipe, at night, out of hours, sunday, drop everything, jump on, same day, come out, at midnight, always on, ' +
    'public holiday, two in the morning, in the middle of, burst, urgent job, christmas night',
  serves:
    'do you do, do you offer, offer, do you have, do you sell, do you take, do you see, can you do, can you, is there ' +
    'a, have you got, do you stock, gift voucher, voucher, bulk bill, kid, kids, wedding, cat, dog, vegan, ' +
    'vegetarian, gluten free, do weddings, special, do you also, do you still do, you do, you guys do, any chance',
  busy:
    'busy, busiest, quiet, quietest, slow, flat out, peak, rush, crazy, slammed, dead, time of year, season, which ' +
    'day, what day, time of day, summer, winter, school holiday, morning, arvo, lunchtime, pumping, chockers, when ' +
    'are you, hectic, busiest day, quietest day, going nuts, when is it, nuts',
  stock:
    'stock, order, delivery, supplier, deliver, arrive, comes in, come in, who orders, reorder, run out, order from, ' +
    'get it from, source, wholesaler, truck, rep, coffee, order in, restock, who supplies, turn up, drop off, who ' +
    'does the order, delivery day, stock day, who gets the',
  parking:
    'park, parking, car park, carpark, out the front, spot, street, out the back, meter, driveway, off street, ' +
    'disabled, get a park, where do people park, space, loading zone, trailer, leave the car, leave mine, parking ' +
    'spot',
  lease:
    'lease, rent, landlord, building, move, moving, renovate, renovation, refit, refurb, new place, bigger place, ' +
    'expand, shift, sign, run out, end of the lease, year on the lease, locked in, renew, new shop, fit out, space, ' +
    'relocate, premises, lease up, outgrow, new site, staying put',
  papers:
    'abn, licence, license, licensed, insured, insurance, public liability, liability, covered, number, qualified, ' +
    'certified, certificate, registered, indemnity, paperwork, permit, legit, qbcc, licence number, police check, ' +
    'blue card, on the quote, prove, legal',
  startdate:
    'start, start date, go live, live, kick off, begin, get going, when do you want, when would you, by when, how ' +
    'soon, next month, timeline, ready, launch, deadline, first of, up and running, done by, want it done, after ' +
    'christmas, how quick, when could we start, when should we start, happen, how soon do you want, want this',
  nextvisit:
    'next, catch up, meet, meeting, come back, see you, again, what day, what time suits, suit, suits you, next week, ' +
    'same time, call next, follow up, chat again, next visit, come by, pop in, when suits, go through it, time works, ' +
    'work for you, talk again, sit down, next chat, when can we, go over, another chat, when are you free, free next',
};

# Changelog

Each release's notes come from its section here (the release workflow reads `## <version>`).

## Unreleased

A full check of the whole app: every screen, every button, whole meetings from start to finish, and what happens when things go wrong.

**Your notes are safer**
- **"Saved" now means saved.** Before, a crash or a flat battery soon after could still lose the notes, or the last part of a meeting. Now everything is written through to the phone's storage as it happens, in two places.
- **Android: nothing said is lost when the screen is closed.** If Android shuts the page mid-meeting, the app comes back to the meeting with every line. Swiping the app away stops the mic, and Home offers the meeting back.
- **Fixed: a failed save could write over another meeting's notes.** Two windows open at once can't undo each other either, and finishing one meeting's notes never touches another's.
- **Undo** after deleting notes, a plan or a line. The last few plans you used are kept.
- The notes say when it wasn't listening, and for how long.
- **Web version:** if part of the page doesn't load, it tries again by itself, then says so. Before, it looked ready but no button worked.
- A new plan waits while notes aren't saved yet, and an update waits until the meeting's over.
- **Keep listening** long after a meeting ended tells everyone again before the mic goes on.

**It says what the mic is really doing**
- *Starting*, *Listening*, *Paused*, *No internet*, *Mic in use* (a phone call, say) and *Mic blocked*, with what to do about each. It carries on by itself once it can.
- **Pause** button. **Mark** for a moment worth coming back to.

**It hears more**
- **Answer cards** learned from thousands of made-up lines, so more ways of asking are caught and small talk sets off fewer. If it isn't sure, the button lights up instead of the card popping.
- **Answer boxes** know the question by its subject, take a correction ("sorry, it's 12A"), and stay empty more often instead of guessing wrong. If the answer changed during the meeting, the notes show both.
- **Notes:** decisions and promises are picked better, including the next meeting's day and time. Whatever was taken back is left out, or marked to check when it isn't clear, and never goes in the message. A coffee, a chair or the kids' pick-up isn't an agreement. "That's a bit steep" is noted in their words, even with no card for it. The follow-up reads like a message.
- **Nothing goes to a client on a guess.** *Send follow-up* first lists what was picked up by ear. Tick what's right; the rest is left out.
- A correction it can't work out ("no wait, last bit is 157") is shown beside the answer.

**Easier to use**
- **Built for bigger screens too:** laptop, split screen and ultrawide layouts, keyboard shortcuts, and pages that hold up when you zoom in.
- **Paste a plan** is at the top of the plan screen. If something's missing or can't be read, it says what, in plain words. A plan someone sent can be read right through before you load it.
- Answers open right under the buttons. *Look over the plan* before you start. Search in saved notes. Take a wrong line out of the notes, or swap whose job it is, with a tap. A clean printout.
- Clearer contrast, and it works with a screen reader and by keyboard.

## 0.3.13

Tested on three new two-voice meetings played through the Android speech service. 15 of 15 objections popped the right card on her line, and nothing popped on your own lines. Also checked against 150+ everyday wordings, including a set written blind.

- **Hears common objections in everyday words.** A card now recognises the objection it answers, not just the phrases in the plan. "How much is it?" also pops for "what's this going to set me back", "what am I up for cost-wise" or "money's a bit tight". "Do you need my password?" also pops for "would you need to log into my Google account". The same goes for being too busy, needing to talk to a partner, contracts and lock-in, "send it in writing", recording, "what if it doesn't work", how long it takes, "what's the catch", "we've been burnt before", "we already have someone" and privacy. It works with short plans that list a question and an answer with no other wordings.
- **The right card for the line.** When two cards could fit, the more specific wins: "how much of my time" pops "How long does it take?", not the price card; "what's the cost after the pilot" pops the tiers card. Half-heard speech waits a moment: "so how much…" might turn into "how much time".
- **Your own lines pop nothing.** Reassurance ("there's no lock-in", "no password ever, you stay the owner", "it won't cost you anything"), offers ("want me to email it?", "I'll put it in writing") and asking her for something ("could you send me a screenshot?") don't pop her cards. A card pops on her line, not a line later while you're answering.
- **Fixed: "Saturday closed" wasn't caught** when "closed" was one of the topic's own words.
- **Fixed: one "Yes" filled two boxes.** One reply now fills one box, so a parked screenshot stays empty.
- **Fixed: topics ticking early on another topic's words.** A topic no longer listens for words from another topic's prompt (like "screenshots" or "Google"), so it waits for its own question and gets its own reply.

## 0.3.12

Tested with real speech: three recorded two-person conversations (Australian voices, topics out of order, misheard names) played through the Android speech service. All topics tick, every answer box gets the right reply, and every FAQ card pops.

- **A heard reply goes in the right box.** One reply fills one question: the one it answers. A "yes" no longer lands in an "A or B?" question, a line about another topic ("Google says Saturday…") isn't taken as the address reply, and your own short prompts ("and Saturdays", "and the address Google has 12A, is that right?") aren't taken as her answers. Her words are kept as said.
- **Misheard questions still count.** If your question comes out garbled, the reply that names one of its answers ("12 karawa Avenue" for "12 Kurrawa Ave", "6 30" for "6:30") still covers the topic and fills its box. Street abbreviations (Ave, St, Rd…) and sound-alike names are understood.
- **Topics tick on what you say, not just their name.** A topic like "Reassure first" or "Close / park" also listens for the main words of its prompt ("…you stay in control", "I'll send a recap"). Common words like "time" no longer tick topics by accident ("thanks for making time").
- **The last topic counts.** A topic covered in the very last line of the meeting is ticked in the notes.
- **More questions recognised:** "Want me to…", "Happy for us to…", "Shall I…". More ways to say yes: "great", "perfect", "sounds good".
- **Plans with topics on one line.** `Cover: Reassure first; Confirm address; Close` gives three topics. Same for Confirm and the other lists. A heading like "Weekdays:" inside a question is read properly.
- **Notes:** "I'll keep it quick" is no longer listed as a promise.

## 0.3.11

- **Hears the plan's names better (Android 13+, where the phone supports it).** When the meeting starts, the app gives the phone's speech service a short list of words from the plan to listen out for: names, street names and house numbers ("31a", "Example Ave", the business name), plus the answers to tap and the words that tick topics off. Speech services that don't use such a list just ignore it. Nothing else is sent.
- **Fixed:** a question with its choice in brackets, like "The right address (12 or 12A)", now shows **12** and **12A** as buttons, not "The right address (12" and "12A)".

## 0.3.10

- **Answers to tap.** Each "still to confirm" question now shows its answers as big buttons, on the topic it belongs to and in the confirm list: "Right address: 31a or 31?" gives **31a** and **31**, "…correct?" gives **Yes** and **No**. One tap fills the answer and, once the topic's questions are answered, moves the meeting on. **Other…** opens the box to type. Speech can miss a reply; a tap never does. Agents can set the buttons themselves after ` | `, e.g. `Right address | 31 Example Ave / 31a Example Ave`.

## 0.3.9

- **The mic stays on for the whole meeting (Android 13+).** Android's speech service stops after every pause or quiet spell, so the mic kept switching off and on (with a sound) and words could be lost while it restarted. The app now holds the mic itself and passes the sound to the speech service, which can restart behind the scenes without touching the mic. Words said during a restart are kept. Sound only passes through memory; nothing is recorded. Phones whose speech service won't take it carry on as before.

## 0.3.8

- **"Update ready" shows up sooner.** The app now checks for a new version every time you open it (and when you come back to it, at most every 15 minutes). Before, it waited 6 hours after a check, so a release made soon after you installed didn't show.
- **Plans sent as a message keep handles intact.** "@harbourcafe__" was losing its underscores; now only bold markers around words are removed.
- **There's always a follow-up draft to edit.** A plan with no "Follow-up:" section (most plans from an assistant) left the box empty.

## 0.3.7

- **Answer boxes fill themselves for plans sent as a message.** Plans from an assistant often have no "words that tick it off", so topics never ticked by voice and heard answers never reached the "Still to confirm" boxes. Topics now get those words from their own name ("Confirm address" → address), so the reply lands in the box.
- **"Done, next" catches the answer too.** If you tap it, the answer just said (or said next) still goes in the box. It never grabs the previous topic's answer.
- A question that starts "so which…" or "and what…" is no longer mistaken for an answer.
- **Follows a natural conversation.** Topics tick when they come up, in any order, not only the current one. A topic further ahead needs a question or an answer, not a passing mention.
- **Every "still to confirm" question fills in**, including ones that belong to no topic (say, "Instagram handle correct?"): when it comes up, the reply goes in its box.
- **Answer cards for questions in any wording.** "Is there a charge?", "are you taping this?", "will you need my google login?" now find the right card. A spoken question with no question mark also matches a card by a word only that card uses. Small talk still pops nothing (checked against 38 everyday lines).
- Fixed: "change it back" was read as a price question.

## 0.3.6

- **Fewer wrong cards.** Short phrases like "have a think" or "what would you do" now need their words in order, so "I think the reviews are good" or "what time do you finish" no longer pop a card.
- **Cleaner notes.** Reading your own prompts out loud (like the wrap-up line) no longer shows up as a "decision" or "action", even when it's half-heard in a noisy room.

## 0.3.5

- **Notes out in one tap.** "Send to Claude" opens Android's share sheet with your notes and the instructions for Claude, so no more copy, switch apps, paste. Pick Claude, Muse or anything else.
- **Send follow-up.** A button under the follow-up message opens the share sheet with just that message, ready for Messages, WhatsApp or email. You still pick who gets it and send it yourself.

## 0.3.4

- **Cards pop in noisy rooms.** A misheard word ("packeges", "instagrem") or one word lost to background noise no longer stops the answer card or the checklist tick. Short phrases and anything with "not" still need every word, so cards don't pop by mistake.
- **"If they ask" buttons.** Every prepared answer is one tap away on the meeting screen, for when listening misses the question. Tapped answers go in the notes too.
- **"Done, next" button.** One tap on the question card moves to the next question when the answer wasn't picked up.

## 0.3.3

- **Plan links can open the app straight away** once the site confirms the app (one file on GitHub Pages; until then, press and hold the link → Share → Meeting Copilot, which the web page now says too).
- **Plans from any assistant, as a plain message.** Your assistant writes the plan as an ordinary message ("With: … / Cover: …"). In the message, tap Share, then Meeting Copilot, check it and tap Load plan. Pasting the message in works too. No code or special links needed. Layout: docs/plan-text.md.

## 0.3.2

- **Back button works.** Android's back button now steps back inside the app instead of closing it. It won't leave a meeting by accident (End does that), and it asks before throwing away plan changes.
- **No lost plan edits.** Cancel asks before throwing away changes you haven't saved.
- **Updating takes one less step.** After you allow installs from Meeting Copilot, the update carries on by itself when you come back.
- **Steadier mic.** One hiccup no longer switches off the steady listening mode, and if the phone's recogniser keeps giving up instantly the app backs off instead of flicking the mic on and off.
- The download shows its progress properly, the last update's download is cleaned up, and "mic blocked" says where to fix it in Android's settings.

## 0.3.1

- **The mic stays on.** On Android 13 and newer it keeps one listening session going instead of restarting after every phrase, so the mic no longer switches off and on every few seconds.
- **The meeting plan is a plain form.** Edit meeting plan now has boxes to fill in: who it's with, the topics to cover, your answers to the usual questions, and notes. No code. Plans from an assistant still arrive as a one-tap link.

## 0.3.0

First signed release of the Android app.

- **Keeps listening when you switch apps or lock the screen.** A quiet "Notes running" notification has a Stop button; tap the status to listen again.
- **One-tap plan links.** An agent sends a link; tap it, check the plan, tap Load plan. See docs/plan-links.md.
- **Updates in the app.** When a new version is out, Home shows "Update ready". One tap downloads it; Android asks before installing.
- Resuming an unfinished meeting uses the plan it started with, even if the plan changed since.
- Internet is used only to check GitHub for updates. Speech runs on the phone where it can; notes never leave it.

Install: download the `.apk` below on your Android phone (Android 12+), open it, allow installs from your browser, and tap Install. Coming from a test build? Uninstall it first (copy any notes you want to keep).

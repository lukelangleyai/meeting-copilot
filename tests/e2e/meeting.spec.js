// The whole meeting, end to end, with fake speech: home → consent → live prompts → notes → saved.
import { test, expect, startMeeting, say, listening, endMeeting, type, yes, no, on } from './helpers.js';

test.beforeEach(async ({ page }) => { await page.goto('./'); });

test('home shows the loaded sample plan', async ({ page }) => {
  await expect(page.locator('.hero-title')).toHaveText('Demo Café');
  await expect(page.locator('.hero-kind')).toHaveText('Walkthrough');
  await expect(page.locator('#planStats')).toContainText('5to cover');
  await expect(page.locator('#planStats')).toContainText('8answers ready');
  await expect(page.locator('#planStats')).toContainText('3to confirm');
  await expect(page.locator('#savedCard')).toBeHidden();
  await expect(page.locator('#resumeCard')).toBeHidden();
});

test('consent screen shows the disclosure line, and cancel goes home', async ({ page }) => {
  await page.getByRole('button', { name: 'Start meeting' }).click();
  await expect(page.locator('#consentLine')).toHaveText('“I take AI notes — alright?”');
  await page.locator('#btnConsentNo').click();
  await expect(page.locator('#home')).toHaveClass(/\bon\b/);
});

test('live screen starts listening in en-AU and shows the first item', async ({ page }) => {
  await startMeeting(page);
  await listening(page);
  await expect(page.locator('#lvMic')).toHaveText('Listening');
  expect(await page.evaluate(() => { const r = window.__speech.instances.at(-1); return [r.lang, r.continuous, r.interimResults]; }))
    .toEqual(['en-AU', true, true]);
  await expect(page.locator('#lvNow')).toHaveText('Confirm address (12 or 12A?)');
  await expect(page.locator('#lvStep')).toHaveText('1 of 5');
  await expect(page.locator('#lvSay')).toContainText('Is it 12 or 12A Example St?');
  await expect(page.locator('#lvConfirm li')).toHaveCount(3);
});

test('speech missed it: one tap on "If they ask" shows the answer, and it goes in the notes', async ({ page }) => {
  await startMeeting(page); await listening(page);
  await page.locator('#lvQuick').getByRole('button', { name: 'How much?' }).click();
  await expect(page.locator('#objCard')).toHaveClass(/\bon\b/);
  await expect(page.locator('#objTitle')).toHaveText('How much?');
  await expect(page.locator('#objAnswer')).toContainText('check-up is free');
  await expect(page.locator('#lvQuick')).not.toContainText(/watch-?out/i);
  await endMeeting(page);
  await expect(page.locator('#rvCards')).toContainText('How much?');
});

test('"Done, next" moves on when speech missed it, and goes away once all are covered', async ({ page }) => {
  await startMeeting(page); await listening(page);
  await page.locator('#lvNext').click();
  await expect(page.locator('#lvStep')).toHaveText('2 of 5');
  await expect(page.locator('#lvNow')).toHaveText('Confirm Saturday hours');
  for (let i = 0; i < 4; i++) await page.locator('#lvNext').click();
  await expect(page.locator('#lvNow')).toHaveText('All covered — wrap up');
  await expect(page.locator('#lvNext')).toBeHidden();
});

test('a client question pops the right answer card', async ({ page }) => {
  await startMeeting(page); await listening(page);
  await say(page, "So how much is it going to cost me?");
  await expect(page.locator('#objCard')).toHaveClass(/\bon\b/);
  await expect(page.locator('#objTitle')).toHaveText('How much?');
  await expect(page.locator('#objAnswer')).toContainText('check-up is free');
});

test('partial (interim) speech is enough to pop a card', async ({ page }) => {
  await startMeeting(page); await listening(page);
  await say(page, "what's the monthly cost after the pilot", false);
  await expect(page.locator('#objTitle')).toHaveText('What are the tiers?');
  await expect(page.locator('#objPoints li')).toHaveCount(3);
  await expect(page.locator('#lvTail .interim')).toHaveText("what's the monthly cost after the pilot");
});

test('a watch-out card beats a loose price match, and is styled as a warning', async ({ page }) => {
  await startMeeting(page); await listening(page);
  await say(page, 'Should I put prices on the website?');
  await expect(page.locator('#objTitle')).toHaveText('Watch-out: prices');
  await expect(page.locator('#objCard')).toHaveClass(/\bwatch\b/);
});

test('the answer card hides on tap', async ({ page }) => {
  await startMeeting(page); await listening(page);
  await say(page, 'can you put it in writing');
  await expect(page.locator('#objCard')).toHaveClass(/\bon\b/);
  await page.locator('#objClose').click();
  await expect(page.locator('#objCard')).not.toHaveClass(/\bon\b/);
});

test('checklist ticks itself after the question AND a reply, and pre-fills the answer box', async ({ page }) => {
  await startMeeting(page); await listening(page);
  await say(page, 'Is it 12 or 12A Example St? Google and your website differ.');
  // asking the question alone mustn't tick it
  await expect(page.locator('#checklist li[data-id="address"]')).not.toHaveClass(/done/);
  await say(page, "Oh it's 12a, the website's wrong");
  await expect(page.locator('#checklist li[data-id="address"]')).toHaveClass(/done auto/);
  await expect(page.locator('#lvNow')).toHaveText('Confirm Saturday hours');
  await expect(page.locator('#lvStep')).toHaveText('2 of 5');
  const box = page.locator('#lvConfirm [data-i="0"]');
  await expect(box).toHaveValue("It's 12a, the website's wrong");
  await expect(page.locator('#lvConfirm li').first()).toHaveClass(/heard/);
  await expect(box).toBeVisible();   // and stays in the list to be checked
});

test("Luke's own words pop no card and don't fill the answer box; the client's do", async ({ page }) => {
  await startMeeting(page); await listening(page);
  await say(page, 'Is it 12 or 12A Example St? Google and your website differ.');
  await say(page, "I'll send it through tonight");               // Luke's promise: not the reply, not the client asking
  await expect(page.locator('#objCard')).not.toHaveClass(/\bon\b/);
  await expect(page.locator('#lvConfirm [data-i="0"]')).toHaveValue('');
  await say(page, "It's 12a");
  await expect(page.locator('#lvConfirm [data-i="0"]')).toHaveValue("It's 12a");
  await say(page, 'can you send it through?');                   // the client asking does pop it
  await expect(page.locator('#objTitle')).toHaveText('Send it in writing');
});

test('tapping a checklist item ticks it by hand, and tapping again unticks it', async ({ page }) => {
  await startMeeting(page);
  const item = page.locator('#checklist li[data-id="address"]');
  await item.click();
  await expect(item).toHaveClass(/done/);
  await expect(item).not.toHaveClass(/auto/);
  await expect(page.locator('#lvNow')).toHaveText('Confirm Saturday hours');
  await item.click();
  await expect(item).not.toHaveClass(/done/);
});

test('answer boxes go one at a time, and a waiting one opens on tap', async ({ page }) => {
  await startMeeting(page);
  const li = page.locator('#lvConfirm li');
  await expect(li.nth(0)).toHaveClass(/\bcur\b/);
  await expect(li.nth(1)).toHaveClass(/upcoming/);
  await li.nth(0).locator('textarea').fill('12a');
  await li.nth(0).locator('textarea').press('Enter');
  await expect(page.locator('#confirmCount')).toHaveText('1 of 3');
  await expect(li.nth(0)).toHaveClass(/answered/);
  await expect(li.nth(1)).toHaveClass(/\bcur\b/);
  // answer the third out of order
  await li.nth(2).click();
  await li.nth(2).locator('textarea').fill('Done, screenshot taken');
  await li.nth(2).locator('textarea').press('Enter');
  await expect(page.locator('#confirmCount')).toHaveText('2 of 3');
});

test('Chrome stopping after silence restarts the recogniser', async ({ page }) => {
  await startMeeting(page); await listening(page);
  const before = await page.evaluate(() => window.__speech.starts);
  await page.evaluate(() => window.__speech.silence());
  await expect.poll(() => page.evaluate(() => window.__speech.starts)).toBeGreaterThan(before);
  await listening(page);
  await say(page, 'still here');
  await expect(page.locator('#lvTail')).toContainText('still here');
});

test('a resent phrase with more words replaces the line instead of doubling it', async ({ page }) => {
  await startMeeting(page); await listening(page);
  // Android Chrome sometimes resends the last phrase with more words as a new final result
  await page.evaluate(() => {
    const r = window.__speech.instances.at(-1);
    const fin = t => Object.assign([{ transcript: t }], { isFinal: true });
    r.onresult({ results: [fin('we can do the fixes')] });
    r.onresult({ results: [fin('we can do the fixes'), fin('we can do the fixes next week')] });
  });
  await expect(page.locator('#lvTail')).toHaveText('we can do the fixes next week');
});

test('full meeting → notes → saved → still there after reload', async ({ page }) => {
  await startMeeting(page); await listening(page);
  await say(page, 'Is it 12 or 12A Example St?');
  await say(page, "It's 12a");
  await say(page, 'how much is it');
  await say(page, "Sounds good, let's do that");
  await say(page, "I'll send you the summary tonight");
  await page.locator('#checklist li[data-id="next"]').click();
  await endMeeting(page);

  await expect(page.locator('#rvTitle')).toHaveText('Demo Café — walkthrough');
  const notes = await page.locator('#rvNotes').inputValue();
  expect(notes).toContain('DEMO CAFÉ — WALKTHROUGH');
  expect(notes).toContain('✓ Confirm address (12 or 12A?) (heard)');
  expect(notes).toContain('✗ Confirm Saturday hours');
  expect(notes).toContain('✓ Agree next step');
  expect(notes).toContain("- The right address (12 or 12A): It's 12a (heard — check)");
  expect(notes).toContain('- Saturday hours: (not captured — check)');
  expect(notes).toMatch(/- It's 12a — Sounds good, let's do that \(0:\d\d\)/);   // "that" is the line before
  expect(notes).toMatch(/- \[Me\?\] I'll send you the summary tonight \(0:\d\d\)/);
  expect(notes).toMatch(/- How much\? \(0:\d\d\)/);
  expect(await page.locator('#rvFollow').inputValue()).toContain("- It's 12a — Sounds good, let's do that\n");
  expect(await page.locator('#rvTranscript').inputValue()).toMatch(/^\[0:\d\d\] Is it 12 or 12A Example St\?/);
  // the notes also show as cards
  await expect(page.locator('#rvCards .tile')).toHaveCount(5);
  await expect(page.locator('#rvCards .tile').first()).toContainText('2 of 5');
  await expect(page.locator('#rvMeta')).toContainText('Disclosure given');

  await expect(page.locator('#rvSaved')).toHaveText('Saved on this phone');   // by itself, before any tap
  await page.locator('#btnDone').click();
  await expect(page.locator('#home')).toHaveClass(/\bon\b/);
  await expect(page.locator('#toastText')).toHaveText('Notes saved');
  await expect(page.locator('#savedList li')).toHaveCount(1);
  await expect(page.locator('#savedList')).toContainText('2/5 covered');
  await expect(page.locator('#resumeCard')).toBeHidden();

  await page.reload();
  await expect(page.locator('#savedList li')).toHaveCount(1);
  await page.locator('#savedList [data-open]').click();
  await expect(page.locator('#review')).toHaveClass(/\bon\b/);
  expect(await page.locator('#rvNotes').inputValue()).toBe(notes);
});

test('saved notes can be deleted, after asking by name, and brought back', async ({ page }) => {
  await startMeeting(page);
  await type(page, 'hello');
  await endMeeting(page);
  await page.locator('#btnDone').click();
  const row = page.locator('#savedList li'), del = page.getByRole('button', { name: /Delete notes: Demo Café/ });
  await expect(row).toHaveCount(1);
  await del.click();
  await expect(page.locator('#askText')).toContainText('Demo Café');
  await no(page);
  await expect(row).toHaveCount(1);
  await del.click(); await yes(page);
  await expect(page.locator('#savedCard')).toBeHidden();
  await page.getByRole('button', { name: 'Undo' }).click();
  await expect(row).toHaveCount(1);
  await row.locator('[data-open]').click();
  expect(await page.locator('#rvTranscript').inputValue()).toContain('hello');
});

test('a closed tab mid-meeting can be resumed with its transcript', async ({ page }) => {
  await startMeeting(page); await listening(page);
  await say(page, 'first line of the meeting');
  await page.locator('#checklist li[data-id="address"]').click();
  await page.reload();
  await expect(page.locator('#resumeCard')).toBeVisible();
  await expect(page.locator('#resumeSub')).toContainText('1 line');
  await page.locator('#btnResume').click();
  await expect(page.locator('#live')).toHaveClass(/\bon\b/);
  await expect(page.locator('#lvTail')).toContainText('first line of the meeting');
  await expect(page.locator('#checklist li[data-id="address"]')).toHaveClass(/done/);
  await listening(page);
});

test('resume uses the plan the meeting started with, even if the plan was changed since', async ({ page }) => {
  await startMeeting(page); await listening(page);
  await say(page, 'first line of the meeting');
  await say(page, 'second line');
  await page.locator('#checklist li[data-id="address"]').click();
  await page.reload();
  await page.locator('#btnEditPlan').click();
  await page.locator('summary', { hasText: 'Paste a plan from a message' }).click();
  await page.locator('#planText').fill(JSON.stringify({ title: 'Other Place — call', checklist: [{ id: 'x', label: 'Something else' }] }));
  await page.locator('#btnUseText').click();
  await page.locator('#btnSavePlan').click();
  await expect(page.locator('.hero-title')).toHaveText('Other Place');
  await page.reload();
  await expect(page.locator('#resumeTitle')).toContainText('Demo Café');
  await page.locator('#btnResume').click();
  await expect(page.locator('#checklist li[data-id="address"]')).toHaveClass(/done/);
  await expect(page.locator('#checklist li[data-id="x"]')).toHaveCount(0);
  await endMeeting(page);
  await expect(page.locator('#rvTitle')).toContainText('Demo Café');
});

test('an ended meeting whose notes were never saved opens its notes', async ({ page }) => {
  // from an older version, or a phone that ran out of space: the backup is all there is
  await page.evaluate(() => { const plan = { title: 'Demo Café — call', checklist: [{ id: 'a', label: 'A' }] }, start = Date.now() - 6e5;
    localStorage.setItem('smc.live.v1', JSON.stringify({ title: plan.title, ended: true, plan, m: { start, end: start + 3e5, chunks: [{ t: 5, text: 'a line before ending', src: 'speech' }], done: {}, answers: {} } })); });
  await page.reload();
  await expect(page.locator('#resumeSub')).toContainText('Ended, notes not saved');
  await expect(page.locator('#btnResume')).toBeHidden();
  await page.getByRole('button', { name: 'Open notes' }).click();
  await expect(page.locator('#review')).toHaveClass(on);
  expect(await page.locator('#rvTranscript').inputValue()).toContain('a line before ending');
  await expect(page.locator('#rvSaved')).toHaveText('Saved on this phone');
  await page.locator('#btnDone').click();
  await expect(page.locator('#resumeCard')).toBeHidden();
  await expect(page.locator('#savedList li')).toHaveCount(1);
});

test('deleting the notes straight after a meeting leaves nothing behind', async ({ page }) => {
  await startMeeting(page);
  await type(page, 'something');
  await endMeeting(page);
  await page.locator('#btnDiscard').click(); await yes(page);
  await expect(page.locator('#home')).toHaveClass(on);
  await expect(page.locator('#resumeCard')).toBeHidden();
  await expect(page.locator('#savedCard')).toBeHidden();
});

test('notes and the follow-up go out through the share sheet in one tap', async ({ page }) => {
  await page.addInitScript(() => { window.__shared = []; navigator.share = async d => { window.__shared.push(d.text); }; });
  await page.goto('./');
  await startMeeting(page); await listening(page);
  await say(page, 'So how much is it going to cost me?');
  await endMeeting(page);
  await page.locator('#rvFollow').fill('Thanks for today, chat soon.');
  await page.locator('#btnShareFollow').click();
  await page.getByRole('button', { name: 'Send to Claude' }).click();
  const shared = await page.evaluate(() => window.__shared);
  expect(shared[0]).toBe('Thanks for today, chat soon.');
  expect(shared[1]).toContain('3-line summary');
  expect(shared[1]).toContain('how much is it going to cost me');
});

test('no share sheet: falls back to copying', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.addInitScript(() => { delete Navigator.prototype.share; });
  await page.goto('./');
  await startMeeting(page); await listening(page);
  await endMeeting(page);
  await page.locator('#rvFollow').fill('See you Friday.');
  await page.locator('#btnShareFollow').click();
  await expect(page.locator('#toastText')).toHaveText('Follow-up copied. Paste it into your message.');
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe('See you Friday.');
});

// Editing the meeting plan: a plain form anyone can fill in. No code to type.
import { test, expect, startMeeting, say, listening, yes } from './helpers.js';

const topics = page => page.locator('[data-kind="topic"]');
const answers = page => page.locator('[data-kind="answer"]');

test.beforeEach(async ({ page }) => {
  await page.goto('./');
  await page.getByRole('button', { name: 'Edit meeting plan' }).click();
  await expect(page.locator('#editor')).toHaveClass(/\bon\b/);
});

test('opens with the current plan in plain boxes, no code showing', async ({ page }) => {
  await expect(page.getByLabel("Who it's with")).toHaveValue('Demo Café — walkthrough');
  await expect(topics(page)).toHaveCount(5);
  await expect(topics(page).first().getByLabel('Topic')).toHaveValue('Confirm address (12 or 12A?)');
  await expect(topics(page).first().locator('.pf-num')).toHaveText('Topic 1');
  await expect(answers(page)).toHaveCount(8);
  await expect(page.locator('#planText')).toBeHidden();
  await expect(page.locator('#editor')).not.toContainText('"title"');
});

test('a new plan from scratch: fill in, add a topic, save, and it drives the meeting', async ({ page }) => {
  await page.getByRole('button', { name: 'Start a new plan' }).click();
  await expect(topics(page)).toHaveCount(1);
  await expect(answers(page).first().getByLabel('When they say…')).toHaveValue('How much is it?');
  await page.getByLabel("Who it's with").fill('Harbour Cafe — first visit');
  await page.getByLabel("What it's for").fill('Show the audit');
  await topics(page).first().getByLabel('Topic').fill('Check the menu link');
  await topics(page).first().getByLabel('What to say or ask').fill('Is the menu link on Google right?');
  await topics(page).first().getByLabel('Words that tick it off (optional)').fill('menu, menu link');
  await page.getByRole('button', { name: '+ Add a topic' }).click();
  await topics(page).nth(1).getByLabel('Topic').fill('Agree next step');
  await answers(page).first().getByLabel('Your answer').fill('It pays for itself.');
  await answers(page).first().getByLabel('Other ways they might say it (optional)').fill('how much, too expensive');
  await page.locator('#btnSavePlan').click();

  await expect(page.locator('#home')).toHaveClass(/\bon\b/);
  await expect(page.locator('.hero-title')).toHaveText('Harbour Cafe');
  await page.reload();
  await expect(page.locator('#planStats')).toContainText('2to cover');
  await expect(page.locator('#planStats')).toContainText('1answer ready');   // the 3 starter questions with no answer are left out

  await startMeeting(page); await listening(page);
  await say(page, "honestly that's a bit too expensive for us");
  await expect(page.locator('#objTitle')).toHaveText('How much is it?');
  await say(page, 'yes the menu link is wrong');
  await say(page, 'okay good to know');   // a topic ticks one line after its words are heard
  await expect(page.locator('#checklist li').first()).toHaveClass(/done/);
});

test('missing name or topics gets a plain message, not a save', async ({ page }) => {
  await page.getByRole('button', { name: 'Start a new plan' }).click();
  await page.locator('#btnSavePlan').click();
  await expect(page.locator('#planErr')).toHaveText('Fill in who the meeting is with.');
  await expect(page.locator('#planErr')).toBeInViewport(); await expect(page.getByLabel("Who it's with")).toBeFocused(); await expect(page.getByLabel("Who it's with")).toBeInViewport();
  await page.getByLabel("Who it's with").fill('Somewhere — chat');
  await page.locator('#btnSavePlan').click();
  await expect(page.locator('#planErr')).toHaveText('Add at least one topic to cover.');
  await expect(page.locator('#editor')).toHaveClass(/\bon\b/);
});

test('remove, move up, and the reminder tick box', async ({ page }) => {
  await topics(page).nth(1).getByRole('button', { name: 'Move up' }).click();
  await expect(topics(page).first().getByLabel('Topic')).toHaveValue('Confirm Saturday hours');
  await topics(page).nth(4).getByRole('button', { name: 'Remove' }).click();
  await expect(topics(page)).toHaveCount(4);
  const card = answers(page).first();
  await card.getByLabel('Just a reminder for me — not something to say out loud').check();
  await page.locator('#btnSavePlan').click();
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('smc.plan.v1')));
  expect(saved.checklist.map(c => c.id)).toEqual(['saturday', 'address', 'fixes', 'numbers']);
  expect(saved.objections[0].watch).toBe(true);
  expect(saved.objections[1].watch).toBe(false);
});

test('cancel keeps the old plan', async ({ page }) => {
  await page.getByLabel("Who it's with").fill('Changed — nope');
  await page.locator('#btnCancelPlan').click(); await yes(page);
  await expect(page.locator('.hero-title')).toHaveText('Demo Café');
});

test('an assistant\'s plan pasted as text fills the form; broken text gets a message', async ({ page }) => {
  await page.locator('summary', { hasText: 'Paste a plan from a message' }).click();
  await page.locator('#planText').fill('{ "title": ');
  await page.locator('#btnUseText').click();
  await expect(page.locator('#planTextErr')).toContainText("isn't a plan the app can read");
  await page.locator('#planText').fill(JSON.stringify({ title: 'Pasted — plan', checklist: [{ label: 'One thing' }], junk: 1 }));
  await page.locator('#btnUseText').click();
  await expect(page.getByLabel("Who it's with")).toHaveValue('Pasted — plan');
  await expect(topics(page)).toHaveCount(1);
});

test('a plan sent as an ordinary message (no code) pasted in fills the form', async ({ page }) => {
  await page.locator('summary', { hasText: 'Paste a plan from a message' }).click();
  await page.locator('#planText').fill(`Here's your plan:

**With:** Harbour Cafe — first visit
**When:** Tue 10am
**Cover:**
- Confirm the address | Is it 12 or 12A?
- Agree next step
**Answers:**
Q: How much is it?
A: It pays for itself.
**Confirm:**
- Saturday hours`);
  await page.locator('#btnUseText').click();
  await expect(page.locator('#planTextErr')).toHaveText('');
  await expect(page.getByLabel("Who it's with")).toHaveValue('Harbour Cafe — first visit');
  await expect(page.getByLabel('When', { exact: true })).toHaveValue('Tue 10am');
  await expect(topics(page)).toHaveCount(2);
  await expect(topics(page).first().getByLabel('What to say or ask')).toHaveValue('Is it 12 or 12A?');
  await expect(answers(page).first().getByLabel('Your answer')).toHaveValue('It pays for itself.');
});

test('a plan sent as a message: hearing the question and reply ticks the topic and fills the answer box', async ({ page }) => {
  await page.locator('summary', { hasText: 'Paste a plan from a message' }).click();
  await page.locator('#planText').fill(`With: Harbour Cafe — check-in
Cover:
- Confirm address | Is it 12a or 12 Example St?
- Confirm Saturday hours | Are you open Saturdays?
Confirm:
- Right address: 12a or 12?
- Saturday hours: which is right?`);
  await page.locator('#btnUseText').click();
  await page.locator('#btnSavePlan').click();
  await startMeeting(page); await listening(page);
  await say(page, 'Quick one, is your address 12a or just 12?');
  await say(page, "It's 12a");
  await expect(page.locator('#lvConfirm [data-i="0"]')).toHaveValue("It's 12a");
  await expect(page.locator('#lvNow')).toHaveText('Confirm Saturday hours');
  await say(page, 'and Saturday, are you open?');
  await page.locator('#lvNext').click();
  await say(page, "No, we're closed Saturdays");
  await expect(page.locator('#lvConfirm [data-i="1"]')).toHaveValue("No, we're closed Saturdays");
});

test('HTML in a plan is shown as text, never run', async ({ page }) => {
  await page.getByLabel("Who it's with").fill('<img src=x onerror="window.__pwned=1"> — test');
  await topics(page).first().getByLabel('Topic').fill('<b>bold</b>');
  await page.locator('#btnSavePlan').click();
  await expect(page.locator('.hero-title')).toHaveText('<img src=x onerror="window.__pwned=1">');
  await page.getByRole('button', { name: 'Edit meeting plan' }).click();
  expect(await page.evaluate(() => window.__pwned)).toBeUndefined();
});

test('a box stops at what can be saved, so nothing typed is cut off later', async ({ page }) => {
  await page.getByLabel("What it's for").fill('');
  await page.getByLabel("What it's for").pressSequentially('x'.repeat(205));
  const typed = await page.getByLabel("What it's for").inputValue(); expect(typed).toHaveLength(200);
  await page.locator('#btnSavePlan').click(); await expect(page.locator('#home')).toHaveClass(/\bon\b/);
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('smc.plan.v1')).purpose)).toBe(typed);
});
test('pasting a plan is at the top on a phone, where it is easy to find', async ({ page }) => {
  await expect(page.locator('summary', { hasText: 'Paste a plan from a message' })).toBeInViewport();
});

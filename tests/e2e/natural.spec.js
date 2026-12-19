// A natural conversation: topics come up out of order, questions are worded any way, answers fill the boxes.
import { test, expect, startMeeting, say, listening, endMeeting } from './helpers.js';

const PLAN = `With: Harbour Cafe — check-in
Cover:
- Confirm address | Is it 12a or 12 Example St?
- Baseline screenshot | Can we screenshot your Google numbers today?
- Agree next step
Answers:
Q: Do you need my password?
A: Never. You add me as a manager later and stay the owner.
Also: login details
Q: How much?
A: Nothing for the pilot.
Also: what does it cost
Confirm:
- Right address: 12a or 12?
- Instagram @harbourcafe__ correct?`;

test.beforeEach(async ({ page }) => {
  await page.goto('./');
  await page.getByRole('button', { name: 'Edit meeting plan' }).click();
  await page.locator('summary', { hasText: 'Paste a plan from a message' }).click();
  await page.locator('#planText').fill(PLAN);
  await page.locator('#btnUseText').click();
  await page.locator('#btnSavePlan').click();
  await startMeeting(page); await listening(page);
});

test('a topic raised out of order still ticks, and the current one stays put', async ({ page }) => {
  await say(page, 'before I forget, can we grab a screenshot of your google numbers');
  await say(page, 'yeah sure go for it');
  await expect(page.locator('#lvNow')).toHaveText('Confirm address');
  await expect(page.locator('#lvDots i.done')).toHaveCount(1);
  await expect(page.locator('#lvDots i').nth(1)).toHaveClass('done');
});

test('a question in plain speech, no question mark, pops the card', async ({ page }) => {
  await say(page, 'will you need my google login');
  await expect(page.locator('#objTitle')).toHaveText('Do you need my password?');
});

test('a "still to confirm" question with no topic fills from the reply', async ({ page }) => {
  await say(page, 'and your instagram, is it harbourcafe with two underscores');
  await say(page, "yep that's the one");
  await expect(page.locator('#lvConfirm input[data-i="1"]')).toHaveValue("yep that's the one");
});

test('handles keep their underscores, and the notes have a follow-up draft to edit', async ({ page }) => {
  await expect(page.locator('#lvConfirm')).toContainText('Instagram @harbourcafe__ correct?');
  await endMeeting(page);
  await expect(page.locator('#rvFollow')).toHaveValue(/thanks for your time today/);
});

test('answers to tap: one tap fills the box, ticks the topic and moves on; Other… opens the box', async ({ page }) => {
  const choices = page.locator('#lvChoices');
  await expect(choices).toContainText('Right address: 12a or 12?');
  await choices.getByRole('button', { name: '12a', exact: true }).click();
  await expect(page.locator('#lvConfirm input[data-i="0"]')).toHaveValue('12a');
  await expect(page.locator('#lvNow')).toHaveText('Baseline screenshot');
  await expect(choices).toBeEmpty();
  // the Instagram question has no topic: its Yes / No sit in the confirm list
  await page.locator('#lvConfirm li').nth(1).getByRole('button', { name: 'Yes' }).click();
  await expect(page.locator('#lvConfirm input[data-i="1"]')).toHaveValue('Yes');
  await expect(page.locator('#confirmCount')).toHaveText('2 of 2');
});

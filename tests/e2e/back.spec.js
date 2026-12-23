// Android's back button asks the page first (window.mcBack, called by MainActivity). true = handled in the app.
import { test, expect, startMeeting, say, listening, endMeeting, yes, on } from './helpers.js';

const back = page => page.evaluate(() => window.mcBack());

test('on Home, back is left to Android (leaves the app)', async ({ page }) => {
  await page.goto('./');
  expect(await back(page)).toBe(false);
});

test('back from the plan editor goes Home; with changes it asks first', async ({ page }) => {
  await page.goto('./');
  await page.getByRole('button', { name: 'Edit meeting plan' }).click();
  expect(await back(page)).toBe(true);
  await expect(page.locator('#home')).toHaveClass(on);

  await page.getByRole('button', { name: 'Edit meeting plan' }).click();
  await page.getByLabel("Who it's with").fill('Changed — but not saved');
  expect(await back(page)).toBe(true);
  await expect(page.locator('#askTitle')).toHaveText('Leave without saving?');
  expect(await back(page)).toBe(true);                                  // back again closes the question: stay
  await expect(page.locator('#ask')).toBeHidden();
  await expect(page.locator('#editor')).toHaveClass(on);
  await expect(page.getByLabel("Who it's with")).toHaveValue('Changed — but not saved');
  await page.locator('#btnCancelPlan').click();                         // Cancel asks too
  await expect(page.locator('#askTitle')).toHaveText('Leave without saving?');
  await yes(page);
  await expect(page.locator('#home')).toHaveClass(on);
});

test('back during a meeting stays in the meeting', async ({ page }) => {
  await page.goto('./');
  await startMeeting(page);
  expect(await back(page)).toBe(true);
  expect(await back(page)).toBe(true);
  await expect(page.locator('#live')).toHaveClass(on);
  await expect(page.locator('#toastText')).toContainText("The meeting's still going");
});

test('back from the consent screen goes Home', async ({ page }) => {
  await page.goto('./');
  await page.getByRole('button', { name: 'Start meeting' }).click();
  expect(await back(page)).toBe(true);
  await expect(page.locator('#home')).toHaveClass(on);
});

test('back from the notes goes Home, with what you changed saved', async ({ page }) => {
  await page.goto('./');
  await startMeeting(page); await listening(page);
  await say(page, 'is it 12 or 12a');
  await endMeeting(page);
  await page.locator('#rvFollow').fill('Edited just before going back');
  expect(await back(page)).toBe(true);
  await expect(page.locator('#home')).toHaveClass(on);
  await expect(page.locator('#toastText')).toHaveText('Notes saved');
  await expect(page.locator('#resumeCard')).toBeHidden();
  await page.locator('#savedList [data-open]').click();
  await expect(page.locator('#rvFollow')).toHaveValue('Edited just before going back');
});

test("the browser's own Back button does the same on the web version, and never leaves a running meeting", async ({ page }) => {
  await page.goto('about:blank'); await page.goto('./');
  await page.getByRole('button', { name: 'Edit meeting plan' }).click();
  await page.goBack();
  await expect(page.locator('#home')).toHaveClass(on);
  await startMeeting(page); await listening(page);
  for (let i = 0; i < 3; i++) await page.evaluate(() => history.back());
  await page.waitForTimeout(300);
  await expect(page.locator('#live')).toHaveClass(on);
  await listening(page);
  await endMeeting(page);
  await page.goBack();
  await expect(page.locator('#home')).toHaveClass(on);
  await page.goBack();                                                  // on Home it leaves, as anyone would expect
  expect(page.url()).toBe('about:blank');
});

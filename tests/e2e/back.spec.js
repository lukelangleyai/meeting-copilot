// Android's back button asks the page first (window.mcBack, called by MainActivity). true = handled in the app.
import { test, expect, startMeeting } from './helpers.js';

const on = /\bon\b/;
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
  const asked = [];
  page.removeAllListeners('dialog');
  page.on('dialog', d => { asked.push(d.message()); d.dismiss(); });   // "stay"
  expect(await back(page)).toBe(true);
  await expect(page.locator('#editor')).toHaveClass(on);
  expect(asked).toEqual(['Leave without saving your changes?']);
  await expect(page.getByLabel("Who it's with")).toHaveValue('Changed — but not saved');
  await page.locator('#btnCancelPlan').click();                         // Cancel asks too
  expect(asked).toHaveLength(2);
  await expect(page.locator('#editor')).toHaveClass(on);
});

test('back during a meeting stays in the meeting', async ({ page }) => {
  await page.goto('./');
  await startMeeting(page);
  expect(await back(page)).toBe(true);
  expect(await back(page)).toBe(true);
  await expect(page.locator('#live')).toHaveClass(on);
});

test('back from the consent screen goes Home', async ({ page }) => {
  await page.goto('./');
  await page.getByRole('button', { name: 'Start meeting' }).click();
  expect(await back(page)).toBe(true);
  await expect(page.locator('#home')).toHaveClass(on);
});

test('back from unsaved notes goes Home, where they can be opened again', async ({ page }) => {
  await page.goto('./');
  await startMeeting(page);
  await page.evaluate(() => window.__speech.say('is it 12 or 12a'));
  await page.locator('#btnEnd').click();
  await expect(page.locator('#review')).toHaveClass(on);
  expect(await back(page)).toBe(true);
  await expect(page.locator('#home')).toHaveClass(on);
  await expect(page.locator('#homeMsg')).toHaveText('Notes kept: tap Open notes to finish them');
  await expect(page.locator('#btnResume')).toHaveText('Open notes');
});

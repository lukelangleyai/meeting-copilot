// When speech isn't available or is blocked, the type box takes over.
import { test, expect, startMeeting, listening, say } from './helpers.js';

test('no speech recognition: says so and opens the type box', { annotation: { type: 'no-speech' } }, async ({ page }) => {
  // the real API would crash headless Chromium: remove it so the app takes its no-speech path
  await page.addInitScript(() => { delete window.SpeechRecognition; delete window.webkitSpeechRecognition; });
  await page.goto('./');
  await startMeeting(page);
  await expect(page.locator('#lvMic')).toHaveText("Can't listen here");
  await expect(page.locator('#btnPause')).toBeHidden();
  await expect(page.locator('#typeRow')).toHaveClass(/\bon\b/);
  await page.locator('#typeIn').fill('how much do you charge');
  await page.locator('#typeIn').press('Enter');
  await expect(page.locator('#objTitle')).toHaveText('How much?');
  await expect(page.locator('#lvTail')).toContainText('how much do you charge');
});

test('mic blocked: explains how to fix it and opens the type box', async ({ page }) => {
  await page.goto('./');
  await startMeeting(page); await listening(page);
  await page.evaluate(() => window.__speech.error('not-allowed'));
  await expect(page.locator('#lvMic')).toHaveText('Mic blocked');
  await expect(page.locator('#lvHelp')).toContainText('Allow the microphone');
  await expect(page.locator('#typeRow')).toHaveClass(/\bon\b/);
  // blocked means stop: no restart loop
  const starts = await page.evaluate(() => window.__speech.starts);
  await page.waitForTimeout(1500);
  expect(await page.evaluate(() => window.__speech.starts)).toBe(starts);
  // allowed again in settings: one tap carries on, no need to end the meeting
  await page.getByRole('button', { name: 'Try again' }).click();
  await listening(page);
  await expect(page.locator('#lvMic')).toHaveText('Listening');
});

test('no internet: says so without flickering, and recovers by itself', async ({ page }) => {
  await page.goto('./');
  await startMeeting(page); await listening(page);
  await page.evaluate(() => window.__speech.error('network'));
  await expect(page.locator('#lvMic')).toHaveText('No internet');
  await listening(page);                                                 // it's trying again underneath
  await expect(page.locator('#lvMic')).toHaveText('No internet');        // but doesn't say "Listening" until it's true
  await say(page, 'back again');
  await expect(page.locator('#lvMic')).toHaveText('Listening');
  await expect(page.locator('#lvTail')).toContainText('back again');
});

test('the keyboard button toggles the type box', async ({ page }) => {
  await page.goto('./');
  await startMeeting(page);
  await page.locator('#btnType').click();
  await expect(page.locator('#typeRow')).toHaveClass(/\bon\b/);
  await expect(page.locator('#btnType')).toHaveAttribute('aria-pressed', 'true');
  await page.locator('#btnType').click();
  await expect(page.locator('#typeRow')).not.toHaveClass(/\bon\b/);
});

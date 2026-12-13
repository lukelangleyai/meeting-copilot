// Smoke test from issue #1: the app works end to end with no speech recognition at all (type box only).
import { test, expect, startMeeting, endMeeting } from './helpers.js';

test('type-box meeting: home → consent → live → card → notes', { annotation: { type: 'no-speech' } }, async ({ page }) => {
  await page.addInitScript(() => { delete window.SpeechRecognition; delete window.webkitSpeechRecognition; });
  await page.goto('./');
  await expect(page.locator('.hero-title')).toHaveText('The Lash Spot');
  await startMeeting(page);
  await page.locator('#typeIn').fill('how much is it');
  await page.locator('#typeGo').click();
  await expect(page.locator('#objTitle')).toHaveText('How much?');
  await endMeeting(page);
  expect(await page.locator('#rvNotes').inputValue()).toContain('MUST-COVER');
});

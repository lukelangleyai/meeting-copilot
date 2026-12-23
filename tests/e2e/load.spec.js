// A file of the page that doesn't arrive (weak signal). Without it no button works, so it can't just sit there looking ready.
import { test as base, expect } from '@playwright/test';
import { FAKE_SPEECH } from './helpers.js';
const test = base.extend({ page: async ({ page }, use) => { await page.addInitScript({ path: FAKE_SPEECH }); await use(page); } });   // a failed file is the point here

test('one file fails once: it tries again by itself, and works', async ({ page }) => {
  let failed = 0; await page.route('**/src/notes.js*', r => failed++ ? r.continue() : r.abort());
  await page.goto('./'); await expect(page.locator('#planSummary .hero-title')).toHaveText('Demo Café');
  await page.getByRole('button', { name: 'Start meeting' }).click(); await expect(page.locator('#consent')).toHaveClass(/\bon\b/); await expect(page.locator('#toast')).not.toHaveClass(/\bon\b/);
});
test('it keeps failing: says so in plain words, with a button, and doesn\'t go round in circles', async ({ page }) => {
  let loads = 0; page.on('framenavigated', () => loads++); await page.route('**/src/notes.js*', r => r.abort());
  await page.goto('./'); await expect(page.locator('#toast')).toHaveClass(/\bon\b/); await expect(page.locator('#toastText')).toHaveText('Meeting Copilot didn\'t load properly. Check your internet, then try again.');
  await page.waitForTimeout(700); expect(loads).toBe(2);
  await page.unroute('**/src/notes.js*'); await page.locator('#toastAct').click(); await expect(page.locator('#planSummary .hero-title')).toHaveText('Demo Café');
});

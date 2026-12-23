// Shared setup for the browser tests.
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { test as base, expect } from '@playwright/test';

export const FAKE_SPEECH = path.join(path.dirname(fileURLToPath(import.meta.url)), 'fake-speech.js');

export const test = base.extend({
  // Every page: fake speech, "Leave site?" accepted, and any console error, page error or CSP violation fails the test.
  page: async ({ page }, use, testInfo) => {
    const problems = [];
    page.on('pageerror', e => problems.push('pageerror: ' + e.message));
    page.on('console', m => { if (m.type() === 'error') problems.push('console: ' + m.text()); });
    page.on('dialog', d => d.accept());
    if (!testInfo.annotations.some(a => a.type === 'no-speech')) await page.addInitScript({ path: FAKE_SPEECH });
    await use(page);
    expect(problems, 'browser errors').toEqual([]);
  }
});

// Home → consent → live screen, listening.
export async function startMeeting(page) {
  await page.getByRole('button', { name: 'Start meeting' }).click();
  await page.locator('#btnConsentYes').click();
  await expect(page.locator('#live')).toHaveClass(/\bon\b/);
}
export const say = (page, text, final = true) => page.evaluate(([t, f]) => window.__speech.say(t, { final: f }), [text, final]);
export const listening = page => expect.poll(() => page.evaluate(() => window.__speech.listening())).toBe(true);
// The app's own questions ("Delete these notes?"): the button that does it, and the one that doesn't.
export const yes = page => page.locator('dialog[open] .btn-go').click();
export const no = page => page.locator('dialog[open] #askNo').click();
export const on = /\bon\b/;
export async function endMeeting(page) {
  await page.locator('#btnEnd').click(); await yes(page);
  await expect(page.locator('#review')).toHaveClass(/\bon\b/);
}
// Type a line into the meeting, for tests that don't need speech.
export async function type(page, text) {
  if (!await page.locator('#typeIn').isVisible()) await page.locator('#btnType').click();
  await page.locator('#typeIn').fill(text); await page.locator('#typeIn').press('Enter');
}

export { expect };

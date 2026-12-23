// Plan links: an agent sends a link, one tap shows the plan, Load makes it the meeting plan.
import { test, expect, startMeeting, say, listening, endMeeting } from './helpers.js';
import { planToLink } from '../../src/planlink.js';

const HARBOUR = {
  title: 'Harbour Cafe — audit walkthrough', when: 'Thu 10:00am', where: '5 Wharf Rd',
  checklist: [{ id: 'menu', label: 'Check the menu link', keywords: ['menu'] }, { id: 'hours', label: 'Confirm hours' }],
  objections: [{ title: 'Too dear', triggers: ['too expensive'], answer: 'It pays for itself.' }],
  toConfirm: ['Owner name']
};
const hashOf = async p => (await planToLink(p, 'http://x/')).slice('http://x/'.length);

test('opening a plan link shows the plan first, and Load makes it the plan', async ({ page }) => {
  await page.goto('./' + await hashOf(HARBOUR));
  await expect(page.locator('#receive')).toHaveClass(/\bon\b/);
  await expect(page.locator('#rcSummary .hero-title')).toHaveText('Harbour Cafe');
  await expect(page.locator('#rcSummary')).toContainText('Thu 10:00am');
  await expect(page.locator('#rcCount')).toHaveText('2 to cover · 1 answer ready · 1 to confirm');
  await expect(page.locator('#rcNote')).toHaveText(/^Load plan makes it your next meeting\. Got the Android app\?/);
  expect(page.url()).not.toContain('#plan=');   // cleared, so a reload doesn't offer it again
  await page.locator('#btnLoadPlan').click();
  await expect(page.locator('#home')).toHaveClass(/\bon\b/);
  await expect(page.locator('#planSummary .hero-title')).toHaveText('Harbour Cafe');
  await expect(page.locator('#toastText')).toHaveText('Plan loaded: Harbour Cafe');
  await page.reload();
  await expect(page.locator('#home')).toHaveClass(/\bon\b/);
  await expect(page.locator('#planSummary .hero-title')).toHaveText('Harbour Cafe');
  await startMeeting(page); await listening(page);
  await say(page, "that's too expensive for us");
  await expect(page.locator('#objTitle')).toHaveText('Too dear');
});

test('Not now keeps the current plan', async ({ page }) => {
  await page.goto('./' + await hashOf(HARBOUR));
  await page.locator('#btnSkipPlan').click();
  await expect(page.locator('#planSummary .hero-title')).toHaveText('Demo Café');
});

test('a broken link says so and loads nothing', async ({ page }) => {
  const h = await hashOf(HARBOUR);
  await page.goto('./' + h.slice(0, h.length - 30));
  await expect(page.locator('#receive')).toHaveClass(/\bon\b/);
  await expect(page.locator('#rcErr')).toContainText('broken');
  await expect(page.locator('#btnLoadPlan')).toBeHidden();
  await page.locator('#btnSkipPlan').click();
  await expect(page.locator('#planSummary .hero-title')).toHaveText('Demo Café');
});

test('HTML in a linked plan is shown as text, never run', async ({ page }) => {
  await page.goto('./' + await hashOf({ title: '<img src=x onerror="window.__pwned=1"> — x', checklist: [{ label: 'a' }] }));
  await expect(page.locator('#rcSummary .hero-title')).toHaveText('<img src=x onerror="window.__pwned=1">');
  expect(await page.evaluate(() => window.__pwned)).toBeUndefined();
});

test('a link that arrives mid-meeting waits until the meeting ends', async ({ page }) => {
  await page.goto('./');
  await startMeeting(page); await listening(page);
  await say(page, 'a line so there are notes');
  await page.evaluate(h => { location.hash = h; }, await hashOf(HARBOUR));
  await page.waitForTimeout(300);
  await expect(page.locator('#live')).toHaveClass(/\bon\b/);   // not interrupted
  await endMeeting(page);
  await page.locator('#btnDone').click();
  await expect(page.locator('#receive')).toHaveClass(/\bon\b/);
  await expect(page.locator('#rcSummary .hero-title')).toHaveText('Harbour Cafe');
});
test('the whole plan can be read before it is loaded, watch-outs included', async ({ page }) => {
  await page.goto('./' + await hashOf({ ...HARBOUR, watchouts: ['Say they agreed to pay today'] }));
  await page.locator('#rcLook summary').click();
  await expect(page.locator('#rcLook')).toContainText('Say they agreed to pay today'); await expect(page.locator('#rcLook')).toContainText('It pays for itself.');
});

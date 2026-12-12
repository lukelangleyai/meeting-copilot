// Editing the meeting plan: bad pastes are refused, good ones are cleaned and used.
const { test, expect, startMeeting, say, listening } = require('./helpers');

test.beforeEach(async ({ page }) => {
  await page.goto('./');
  await page.getByRole('button', { name: 'Edit meeting plan' }).click();
  await expect(page.locator('#editor')).toHaveClass(/\bon\b/);
});

test('opens with the current plan as JSON', async ({ page }) => {
  const plan = JSON.parse(await page.locator('#planText').inputValue());
  expect(plan.title).toBe('The Lash Spot — walkthrough');
  expect(plan.checklist).toHaveLength(5);
});

test('broken JSON is refused with a message', async ({ page }) => {
  await page.locator('#planText').fill('{ "title": ');
  await page.locator('#btnSavePlan').click();
  await expect(page.locator('#planErr')).toContainText("Can't save");
  await expect(page.locator('#editor')).toHaveClass(/\bon\b/);
});

test('a plan without a checklist is refused', async ({ page }) => {
  await page.locator('#planText').fill(JSON.stringify({ title: 'X', checklist: [] }));
  await page.locator('#btnSavePlan').click();
  await expect(page.locator('#planErr')).toContainText('at least one "checklist" item');
});

test('the blank template loads, and cancel keeps the old plan', async ({ page }) => {
  await page.locator('#btnBlank').click();
  expect(JSON.parse(await page.locator('#planText').inputValue()).title).toBe('[Business] — [meeting type]');
  await page.locator('#btnCancelPlan').click();
  await expect(page.locator('.hero-title')).toHaveText('The Lash Spot');
});

test('a new plan saves, survives reload, and drives the meeting', async ({ page }) => {
  const plan = {
    title: 'Canvas Palm Beach — audit',
    purpose: 'Show the $199 audit',
    checklist: [{ id: 'menu', label: 'Check the menu link', keywords: ['menu'], say: 'Is the menu link on Google right?' }],
    objections: [{ title: 'Too dear', triggers: ['too expensive'], answer: 'It pays for itself.' }],
    junk: '<script>alert(1)</script>'
  };
  await page.locator('#planText').fill(JSON.stringify(plan));
  await page.locator('#btnSavePlan').click();
  await expect(page.locator('#home')).toHaveClass(/\bon\b/);
  await expect(page.locator('.hero-title')).toHaveText('Canvas Palm Beach');
  await page.reload();
  await expect(page.locator('.hero-title')).toHaveText('Canvas Palm Beach');
  await expect(page.locator('#planStats')).toContainText('1to cover');

  await startMeeting(page); await listening(page);
  await expect(page.locator('#confirmCard')).toBeHidden();   // no toConfirm in this plan
  await say(page, "honestly that's a bit too expensive for us");
  await expect(page.locator('#objTitle')).toHaveText('Too dear');
});

test('HTML in a plan is shown as text, never run', async ({ page }) => {
  await page.locator('#planText').fill(JSON.stringify({ title: '<img src=x onerror="window.__pwned=1"> — test', checklist: [{ label: '<b>bold</b>' }] }));
  await page.locator('#btnSavePlan').click();
  await expect(page.locator('.hero-title')).toHaveText('<img src=x onerror="window.__pwned=1">');
  expect(await page.evaluate(() => window.__pwned)).toBeUndefined();
});

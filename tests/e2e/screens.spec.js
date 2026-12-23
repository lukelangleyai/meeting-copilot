// The same app on a laptop, half a screen and an ultrawide, driven from the keyboard, and with a finger already moving.
import { test, expect, startMeeting, listening, say, endMeeting, yes, on } from './helpers.js';

const LONG = 'The Extraordinarily Long-Named Harbourside Cafe, Bakery and Function Centre of Upper Sampletown — first visit and walkthrough';
const plan = {
  title: LONG, when: 'Thursday 14 January at 10 in the morning', where: 'Upstairs, Unit 14, 128-136 Example Street, Upper Sampletown', who: 'Sam and Alexandria, the owners', purpose: 'Find where the bookings leak and agree on one thing to fix this month',
  checklist: ['Missed calls', 'Google page', 'Old website', 'Function bookings', 'Reviews', 'What to fix first'].map((label, i) => ({ id: 't' + i, label, say: `What happens at the moment with ${label.toLowerCase()}, and who looks after it?` })),
  objections: ['What does it cost?', 'Am I locked in?', 'Do you need my password?', 'We tried this before'].map((title, i) => ({ title, triggers: [['how much', 'locked in', 'password', 'tried this before'][i]], answer: 'Nothing for the pilot.', points: ['One point', 'Another point'] })),
  toConfirm: ['Saturday hours?', 'Best mobile?', 'Who does the books?'], facts: ['Google: 4.6 stars'], mismatches: ['Hours: Google says 8, the door says 7'], watchouts: ['Don\'t promise first place on Google'] };
const seed = page => page.addInitScript(p => localStorage.setItem('smc.plan.v1', JSON.stringify(p)), plan);
const noSideways = async (page, where) => expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), where + ': nothing runs off the side').toBeLessThanOrEqual(0);
const box = (page, sel) => page.locator(sel).boundingBox();

// One pass through every screen at each size.
for (const [name, width, height] of [['small phone', 360, 640], ['half a laptop', 683, 768], ['tablet', 820, 1180], ['laptop', 1366, 768], ['desktop', 1920, 1080], ['ultrawide', 3440, 1440], ['laptop at 150% zoom', 910, 512]]) {
  test.describe(name, () => {
    test.use({ viewport: { width, height }, isMobile: false, hasTouch: false, deviceScaleFactor: 1 });
    test('every screen fits, with the buttons that matter in view', async ({ page }) => {
      await seed(page); await page.goto('./');
      await noSideways(page, 'Home'); await expect(page.locator('#btnStart')).toBeInViewport({ ratio: 1 });
      await page.locator('#btnEditPlan').click(); await noSideways(page, 'the plan editor'); await expect(page.locator('#btnSavePlan')).toBeInViewport();
      await page.locator('#btnCancelPlan').click();
      await page.locator('#btnStart').click(); await noSideways(page, 'the consent screen'); await expect(page.locator('#btnConsentYes')).toBeInViewport();
      await page.locator('#btnConsentYes').click(); await listening(page);
      for (const id of ['#lvMic', '#lvTimer', '#lvNow', '#btnPause', '#btnEnd']) await expect(page.locator(id), id).toBeInViewport();
      await say(page, 'so what are we looking at how much is it');
      await expect(page.locator('#objCard')).toHaveClass(on); await expect(page.locator('#objAnswer')).toBeInViewport();
      await noSideways(page, 'the meeting');
      await page.locator('#objClose').click(); await endMeeting(page); await noSideways(page, 'the notes');
      await expect(page.locator('#btnDone')).toBeInViewport();
      await page.locator('#btnDone').click(); await noSideways(page, 'Home with saved notes');
    });
  });
}

test.describe('on a desktop', () => {
  test.use({ viewport: { width: 1920, height: 1080 }, isMobile: false, hasTouch: false, deviceScaleFactor: 1 });

  test('the room is used: what to say, what\'s left and what\'s being heard sit side by side', async ({ page }) => {
    await seed(page); await page.goto('./'); await startMeeting(page); await listening(page);
    const [a, b, c] = [await box(page, '.now'), await box(page, '#checklist'), await box(page, '#heardCard')];
    expect(a.x + a.width).toBeLessThanOrEqual(b.x); expect(b.x + b.width).toBeLessThanOrEqual(c.x);
    expect(Math.abs(a.y - b.y)).toBeLessThan(40);
  });

  test('an answer comes up right under what you\'re reading, not at the bottom of the screen', async ({ page }) => {
    await seed(page); await page.goto('./'); await startMeeting(page); await listening(page);
    await say(page, 'so how much is it'); await expect(page.locator('#objCard')).toHaveClass(on); await page.waitForTimeout(350);
    const [q, card] = [await box(page, '#lvQuick'), await box(page, '#objCard')];
    expect(card.y).toBeGreaterThanOrEqual(q.y + q.height); expect(card.y - q.y - q.height).toBeLessThan(40);
  });

  test('the whole meeting runs from the keyboard', async ({ page }) => {
    await seed(page); await page.goto('./'); await startMeeting(page); await listening(page);
    await expect(page.locator('#lvNow')).toHaveText('Missed calls');
    await page.keyboard.press('n'); await expect(page.locator('#lvNow')).toHaveText('Google page');
    await page.keyboard.press('2'); await expect(page.locator('#objTitle')).toHaveText('Am I locked in?');
    await page.keyboard.press('Escape'); await expect(page.locator('#objCard')).not.toHaveClass(on);
    await page.keyboard.press('m'); await expect(page.locator('#toast')).toContainText('Marked at');
    await page.keyboard.press('t'); await page.keyboard.type('n is just a letter in here'); await page.keyboard.press('Enter');
    await expect(page.locator('#lvTail')).toContainText('n is just a letter in here'); await expect(page.locator('#lvNow')).toHaveText('Google page');
    await page.keyboard.press('Escape'); await expect(page.locator('#live')).toBeFocused();   // out of the box, so the shortcuts work again
    await page.keyboard.press('p'); await expect(page.locator('#lvMic')).toHaveText('Paused');
    await page.keyboard.press('?'); await expect(page.locator('#keysBox')).toBeVisible();
    await page.keyboard.press('n'); await expect(page.locator('#lvNow')).toHaveText('Google page');   // not while the help is open
    await page.locator('#keysOn').uncheck(); await page.locator('#keysClose').click();
    await page.keyboard.press('n'); await expect(page.locator('#lvNow')).toHaveText('Google page');   // switched off
  });

  test('focus: every screen starts at its top, a question traps it, and what\'s focused is visible', async ({ page }) => {
    await seed(page); await page.goto('./');
    await page.locator('#btnStart').focus(); await page.keyboard.press('Enter');
    await expect(page.locator('#consent')).toBeFocused(); await page.keyboard.press('Tab');
    await expect(page.locator('#btnConsentYes')).toBeFocused();
    expect(await page.locator('#btnConsentYes').evaluate(e => getComputedStyle(e).outlineStyle)).not.toBe('none');
    await page.keyboard.press('Enter'); await listening(page);
    await page.locator('#btnEnd').click();
    for (let i = 0; i < 4; i++) { await page.keyboard.press('Tab'); expect(await page.evaluate(() => { const a = document.activeElement; return a === document.body || !!a.closest('#ask'); })).toBe(true); }
    await page.keyboard.press('Escape'); await expect(page.locator('#live')).toHaveClass(on);
    await page.locator('#btnEnd').click(); await yes(page); await expect(page.locator('#review')).toBeFocused();
  });
});

test('a tap already on its way when the question changes by itself doesn\'t answer the new one', async ({ page }) => {
  const p = { ...plan, checklist: [{ id: 'addr', label: 'Address', say: 'Is it 12a or 14 Example St?' }, { id: 'pay', label: 'Deposit', say: 'Is the deposit 20% or 50%?' }], toConfirm: ['Address: 12a or 14?', 'Deposit: 20% or 50%?'] };
  await page.addInitScript(x => localStorage.setItem('smc.plan.v1', JSON.stringify(x)), p);
  await page.goto('./'); await startMeeting(page); await listening(page);
  const spot = await page.locator('#lvChoices [data-pick]').first().boundingBox();
  await say(page, 'is it 12a or 14 example street'); await say(page, 'it\'s 14');
  await expect(page.locator('#lvNow')).toHaveText('Deposit');
  await page.mouse.click(spot.x + spot.width / 2, spot.y + spot.height / 2);
  await page.waitForTimeout(100);
  await expect(page.locator('#lvConfirm textarea').nth(1)).toHaveValue('');
  await page.waitForTimeout(600);                                           // and a moment later taps count again
  await page.locator('#lvChoices [data-pick]').first().click();
  await expect(page.locator('#lvConfirm textarea').nth(1)).toHaveValue('20%');
});

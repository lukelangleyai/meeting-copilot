// After the meeting: putting right what it picked up, without opening the notes text.
import { test, expect, startMeeting, endMeeting, type } from './helpers.js';

const card = (page, name) => page.locator('#rvCards .tile', { has: page.getByRole('heading', { name }) });
async function meeting(page) {
  await page.goto('./'); await startMeeting(page);
  for (const l of ['Sounds good, let\'s do that', 'I\'ll fix the Instagram link tonight', 'I\'ll send you the recap tomorrow', 'Can you send me the screenshot?']) await type(page, l);
  await endMeeting(page);
}

test('a wrong pick goes with one tap and comes back with another; the follow-up keeps up', async ({ page }) => {
  await meeting(page);
  const jobs = card(page, /Actions/), follow = page.locator('#rvFollow'), text = page.locator('#rvNotes');
  await expect(jobs.locator('li')).toHaveCount(3); await expect(follow).toHaveValue(/- I'll fix the Instagram link tonight\n- I'll send you the recap/);
  const was = [await text.inputValue(), await follow.inputValue()];
  await jobs.getByRole('button', { name: /Take out: I'll fix the Instagram/ }).click();
  await expect(jobs.locator('li')).toHaveCount(2); await expect(text).not.toHaveValue(/Instagram link/); await expect(follow).not.toHaveValue(/Instagram link/);
  await page.locator('#toast').getByRole('button', { name: 'Undo' }).click();
  await expect(jobs.locator('li')).toHaveCount(3); expect([await text.inputValue(), await follow.inputValue()]).toEqual(was);

  await jobs.getByRole('button', { name: 'Them? Change to me' }).click();
  await expect(jobs.getByRole('button', { name: 'Me. Change to them' })).toBeVisible(); await expect(follow).toHaveValue(/recap tomorrow\n- Can you send me the screenshot/);
  await expect(page.locator('#rvSaved')).toHaveText(/^Saved on this/);
  await page.reload(); await page.locator('#savedList [data-open]').first().click();
  await expect(jobs.getByRole('button', { name: 'Me. Change to them' })).toBeVisible(); await expect(follow).toHaveValue(/Can you send me the screenshot/);
  await jobs.getByRole('button', { name: 'Me. Change to them' }).click();
  await expect(follow).not.toHaveValue(/screenshot/);
});

test('by keyboard: focus stays in the list, and typing never loses to an old Undo', async ({ page }) => {
  await meeting(page);
  const jobs = card(page, /Actions/), cut = jobs.getByRole('button', { name: /^Take out/ });
  await cut.first().focus(); await page.keyboard.press('Enter');
  await expect(cut).toHaveCount(2); await expect(cut.first()).toBeFocused();
  await cut.last().focus(); await page.keyboard.press('Enter'); await expect(cut).toHaveCount(1); await expect(cut.first()).toBeFocused();
  await page.keyboard.press('Enter'); await expect(jobs.locator('li')).toHaveText(['none']);
  await jobs.locator('li').click(); await expect(page.locator('#toast')).toContainText('Undo');
  await page.locator('#rvFollow').fill('My own words.'); await expect(page.locator('#toast')).not.toHaveClass(/\bon\b/);
  await expect(page.locator('#rvFollow')).toHaveValue('My own words.');
});

test('easy to hit: the buttons are big enough and don\'t overlap', async ({ page }) => {
  await meeting(page);
  const boxes = await card(page, /Actions/).locator('.cut').evaluateAll(els => els.map(e => { const r = e.getBoundingClientRect(); return [r.width, r.height, r.top, r.bottom]; }));
  for (const [w, h] of boxes) { expect(w).toBeGreaterThanOrEqual(40); expect(h).toBeGreaterThanOrEqual(34); }
  for (let i = 1; i < boxes.length; i++) expect(boxes[i][2]).toBeGreaterThanOrEqual(boxes[i - 1][3] - 1);
});

test.describe('on a laptop', () => {
  test.use({ viewport: { width: 1366, height: 768 }, isMobile: false, hasTouch: false, deviceScaleFactor: 1 });
  test('the Undo message doesn\'t sit on a button', async ({ page }) => {
    await meeting(page); await page.locator('.cut').first().click(); await expect(page.locator('#toast')).toContainText('Undo');
    const hits = await page.evaluate(() => {
      const t = document.querySelector('#toast').getBoundingClientRect(), out = new Set();
      for (let y = 0; y <= document.documentElement.scrollHeight; y += 40) {
        scrollTo(0, y);
        for (const b of document.querySelectorAll('#review button')) { const r = b.getBoundingClientRect(); if (r.width && r.left < t.right && r.right > t.left && r.top < t.bottom && r.bottom > t.top) out.add(b.id || b.getAttribute('aria-label')); }
      }
      return [...out];
    });
    expect(hits).toEqual([]);
  });
});

test('printed (or saved as a PDF): black on white, the notes and the follow-up, none of the buttons', async ({ page }) => {
  await meeting(page); await page.emulateMedia({ media: 'print' });
  for (const id of ['#btnDone', '#btnCopyClaude', '#btnRename', '#btnShareFollow', '#btnDiscard', '#rvLede', '#rvSaved']) await expect(page.locator(id), id).toBeHidden();
  await expect(page.locator('.cut').first()).toBeHidden();
  await expect(page.locator('#rvTitle')).toBeVisible(); await expect(page.locator('#rvCards')).toContainText('I\'ll fix the Instagram link tonight'); await expect(page.locator('#rvFollow')).toBeVisible();
  await expect(page.locator('#rvCards .tag').first()).toBeVisible();   // whose job it is
  const [bg, inks] = await page.evaluate(() => [getComputedStyle(document.body).backgroundColor, [...document.querySelectorAll('#rvTitle, #rvCards li, #rvCards .tag, #rvFollow')].map(e => getComputedStyle(e).color.match(/\d+/g).map(Number))]);
  expect(bg).toBe('rgb(255, 255, 255)'); for (const c of inks) expect(Math.max(...c)).toBeLessThanOrEqual(85);
});

// "If they ask": when a line might be asking for a card, but not surely (or its card was up a moment ago), its button
// lights up where it is, for Luke to tap. Nothing pops, moves or is read out.
import { test, expect, startMeeting, say, listening, on } from './helpers.js';

const CARDS = ['How much is it?', 'What happens after the trial?', 'Is there a contract?', 'Do you need my password?', 'How long does it take?',
  'I need to think about it', 'We already have someone', 'Can you send it in writing?', 'Is it a robot?', 'Are you recording this?'];
const manyCards = async page => {
  await page.addInitScript(titles => localStorage.setItem('smc.plan.v1', JSON.stringify({ title: 'Harbour Lash Studio — first chat', client: 'Harbour Lash Studio', checklist: [{ id: 'a', label: 'Say hello', say: 'Hi there.' }],
    objections: titles.map(title => ({ title, answer: 'The answer to ' + title, triggers: [] })) })), CARDS);
  await page.goto('./'); await startMeeting(page); await listening(page);
};
const button = (page, title) => page.locator('#lvQuick button', { hasText: title });
async function askTwice(page, line, title) {   // the first time its card pops; the second time it's resting
  await say(page, line);
  await expect(page.locator('#objTitle')).toHaveText(title); await expect(page.locator('#objCard')).toHaveClass(on);
  await page.locator('#objClose').click();
  await say(page, 'sorry, ' + line);
}

test('its button lights up without moving, and a tap opens the answer and puts it out', async ({ page }) => {
  await manyCards(page);
  const b = button(page, 'How much is it?'), before = await b.boundingBox();
  await expect(b).not.toHaveClass(/lit/);
  await askTwice(page, 'so how much is it', 'How much is it?');
  await expect(b).toHaveClass(/lit/);
  await expect(page.locator('#objCard')).not.toHaveClass(on);
  expect(await b.boundingBox()).toEqual(before);
  await b.click();
  await expect(page.locator('#objAnswer')).toHaveText('The answer to How much is it?');
  await expect(b).not.toHaveClass(/lit/);
});

test('on a phone, one tucked behind "more" comes out next to it, and stays out', async ({ page }) => {
  await manyCards(page);
  await expect(page.locator('#lvQuick button')).toHaveCount(7); await expect(page.locator('#lvQuick .more')).toHaveText('4 more');
  await expect(button(page, 'Are you recording this?')).toHaveCount(0);
  await askTwice(page, 'are you recording this', 'Are you recording this?');
  await expect(button(page, 'Are you recording this?')).toHaveClass(/lit/);
  await expect(page.locator('#lvQuick .more')).toHaveText('3 more');
  await say(page, 'and how much is it');   // another card pops: the light goes out, the button stays where it is
  await expect(page.locator('#objTitle')).toHaveText('How much is it?');
  await expect(button(page, 'Are you recording this?')).not.toHaveClass(/lit/); await expect(button(page, 'Are you recording this?')).toHaveCount(1);
  await page.locator('#objClose').click(); await button(page, 'Are you recording this?').click();
  await expect(page.locator('#objAnswer')).toHaveText('The answer to Are you recording this?');
});

test('it goes out by itself when nobody needs it', async ({ page }) => {
  await page.clock.install(); await manyCards(page);
  await askTwice(page, 'so how much is it', 'How much is it?');
  await expect(button(page, 'How much is it?')).toHaveClass(/lit/);
  await page.clock.fastForward(26000);
  await expect(button(page, 'How much is it?')).not.toHaveClass(/lit/);
});

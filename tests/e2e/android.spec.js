// The Android app, with a stand-in for the phone: the page can be reloaded or closed while the service keeps listening.
import { test, expect, startMeeting, endMeeting, on } from './helpers.js';
import { Phone } from './fake-phone.js';

const pill = page => page.locator('#lvMic');
const heardLines = page => page.evaluate(() => JSON.parse(localStorage.getItem('smc.live.v1')).m.chunks.map(c => c.text));

test('first time: says Android will ask, waits for the answer, and only says Listening once it is', async ({ page }) => {
  const phone = await Phone.on(page); phone.mic = 'prompt'; phone.ready = false; let allow; phone.hold = new Promise(r => { allow = r; });
  await page.goto('./'); await page.getByRole('button', { name: 'Start meeting' }).click();
  await expect(page.locator('#chkMic')).toContainText('Android will ask');
  await page.locator('#btnConsentYes').click();
  await expect(pill(page)).toContainText('Waiting for the mic');
  expect(phone.running).toBe(false);
  allow(); await expect.poll(() => phone.running).toBe(true);
  await expect(pill(page)).toContainText('Starting');
  await page.waitForTimeout(400); await expect(pill(page)).toContainText('Starting');   // asked to listen isn't listening
  await phone.state('listening'); await expect(pill(page)).toContainText('Listening');
  expect(phone.asked).toBe(1);
});

test('not allowed: says how to fix it, and Try again works once it is', async ({ page }) => {
  const phone = await Phone.on(page); phone.mic = phone.answer = 'denied';
  await page.goto('./'); await startMeeting(page);
  await expect(pill(page)).toContainText('Mic blocked');
  await expect(page.locator('#lvHelpText')).toContainText('Settings › Apps › Meeting Copilot');
  await expect(page.locator('#typeIn')).toBeVisible();
  phone.mic = 'granted'; await page.locator('#btnRetry').click();
  await expect(pill(page)).toContainText('Listening');
});

test('Android restarts the page mid-meeting: straight back in, with what was said meanwhile, at the time it was said', async ({ page }) => {
  const phone = await Phone.on(page);
  await page.goto('./'); await startMeeting(page); await expect(pill(page)).toContainText('Listening');
  await phone.hear('we do most of our bookings by phone');
  await expect(page.locator('#lvTail')).toContainText('bookings by phone');
  await page.goto('about:blank');
  await phone.hear('she looks after the books on Mondays'); await phone.hear('and I do the rest');
  await page.goto('./');
  await expect(page.locator('#live')).toHaveClass(on); await expect(pill(page)).toContainText('Listening');
  await expect.poll(() => heardLines(page)).toEqual(['we do most of our bookings by phone', 'she looks after the books on Mondays', 'and I do the rest']);
  expect(phone.runs).toBe(1);   // the mic never went off
  await phone.hear('that is about it'); await expect(page.locator('#lvTail')).toContainText('that is about it');
  await endMeeting(page); expect(phone.running).toBe(false);
});

test('…even while Android is still closing the old page, which has the meeting too', async ({ page }) => {
  const phone = await Phone.on(page);
  await page.goto('./'); await startMeeting(page); await expect(pill(page)).toContainText('Listening');
  await phone.hear('one'); await expect(page.locator('#lvTail')).toContainText('one');
  const old = await page.context().newPage(); await old.goto('./');
  await page.goto('about:blank');
  await old.evaluate(() => new Promise(held => { navigator.locks.request('mc-meeting', () => { held(); return new Promise(() => {}); }); }));
  await page.goto('./');
  await expect(page.locator('#live')).toHaveClass(on); await expect(pill(page)).toContainText('Listening');
  await old.close();
});

test('stopped while the page was gone: Home offers the meeting, with every word in it', async ({ page }) => {
  const phone = await Phone.on(page);
  await page.goto('./'); await startMeeting(page); await expect(pill(page)).toContainText('Listening');
  await phone.hear('we do most of our bookings by phone'); await expect(page.locator('#lvTail')).toContainText('bookings by phone');
  await page.goto('about:blank');
  await phone.hear('she looks after the books on Mondays'); await phone.stop('notification');
  await page.goto('./');
  await expect(page.locator('#resumeSub')).toContainText('2 lines heard');
  expect(phone.running).toBe(false);
  await page.locator('#btnMakeNotes').click();
  await expect(page.locator('#rvTranscript')).toHaveValue(/looks after the books on Mondays/);
  await page.reload(); await page.locator('[data-open]').click();
  await expect(page.locator('#rvTranscript')).toHaveValue(/looks after the books on Mondays/);
});

test('the last meeting’s final words never turn up in the next one', async ({ page }) => {
  const phone = await Phone.on(page);
  await page.goto('./'); await startMeeting(page); await expect(pill(page)).toContainText('Listening');
  await phone.hear('the first client talking'); await expect(page.locator('#lvTail')).toContainText('first client');
  await endMeeting(page);
  phone.lines.push({ key: phone.key, run: phone.run, seq: ++phone.seq, text: 'said as it was ending', at: Date.now() });
  await page.locator('#btnDone').click(); await startMeeting(page); await expect(pill(page)).toContainText('Listening');
  await phone.hear('the second client talking'); await expect(page.locator('#lvTail')).toContainText('second client');
  expect(await heardLines(page)).toEqual(['the second client talking']);
});

test('nothing unfinished to go back to: a service left running is switched off', async ({ page }) => {
  const phone = await Phone.on(page); phone.running = true; phone.key = 'an old one';
  await page.goto('./'); await expect.poll(() => phone.running).toBe(false);
  await expect(page.locator('#home')).toHaveClass(on);
});

test('Stop in the notification pauses it; Listen again carries on in the same meeting', async ({ page }) => {
  const phone = await Phone.on(page);
  await page.goto('./'); await startMeeting(page); await expect(pill(page)).toContainText('Listening');
  await phone.hear('one'); await phone.stop('notification');
  await expect(pill(page)).toContainText('Paused'); await expect(page.locator('#lvHelpText')).toContainText('notification');
  await page.waitForTimeout(1500); expect(phone.running).toBe(false);   // it stays off until asked
  await page.locator('#btnRetry').click(); await expect(pill(page)).toContainText('Listening');
  await phone.hear('two'); await expect.poll(() => heardLines(page)).toEqual(['one', 'two']);
});

test('the service dies: never claims to be listening while it is off, and gets going again by itself', async ({ page }) => {
  const phone = await Phone.on(page);
  await page.goto('./'); await startMeeting(page); await expect(pill(page)).toContainText('Listening');
  phone.ready = false; await phone.stop('');
  await expect(pill(page)).not.toContainText('Listening');
  await expect.poll(() => phone.running).toBe(true);
  await phone.state('listening'); await expect(pill(page)).toContainText('Listening');
});

test('a call takes the mic: says so, and says when it is back', async ({ page }) => {
  const phone = await Phone.on(page);
  await page.goto('./'); await startMeeting(page); await expect(pill(page)).toContainText('Listening');
  await phone.state('error', 'busy');
  await expect(pill(page)).toContainText('Mic in use'); await expect(page.locator('#lvHelpText')).toContainText('call or another app');
  await phone.state('listening'); await expect(pill(page)).toContainText('Listening');
});

test('no internet: said before the meeting starts, and named as the reason while it can’t hear', async ({ page, context }) => {
  const phone = await Phone.on(page); await page.goto('./'); await context.setOffline(true);
  await page.getByRole('button', { name: 'Start meeting' }).click();
  await expect(page.locator('#chkNet')).toContainText('offline speech pack');   // this phone may well hear without it
  await page.locator('#btnConsentYes').click(); await expect(pill(page)).toContainText('Listening');
  await phone.state('error', 'network'); await phone.state('error', 'language');   // Google's recogniser says both when it's offline
  await expect(pill(page)).toContainText('No internet'); await page.waitForTimeout(300); await expect(pill(page)).toContainText('No internet');
  await context.setOffline(false); await phone.state('error', 'language');
  await expect(pill(page)).toContainText('Not hearing');
  await phone.state('listening'); await expect(pill(page)).toContainText('Listening');
});

test('a plan shared to the app is shown first; one that is far too long says so', async ({ page }) => {
  const phone = await Phone.on(page);
  phone.shared = { text: 'MEETING PLAN\nWith: Harbour Cafe\nWhen: Thu 14 Jan, 10am\nCover:\n- Missed calls | Who picks up when you are flat out?' };
  await page.goto('./'); await expect(page.locator('#rcSummary')).toContainText('Harbour Cafe');
  await page.locator('#btnSkipPlan').click();
  phone.shared = { tooLong: true }; await phone.tell('Link', 'link', {});
  await expect(page.locator('#rcErr')).toContainText('too long');
});
test('Android closes the page before a word was heard: straight back in the meeting, with what was said since', async ({ page }) => {
  const phone = await Phone.on(page); await page.goto('./'); await startMeeting(page); await expect(pill(page)).toContainText('Listening');
  await page.goto('about:blank');
  await phone.hear('our budget is five hundred a month'); await phone.hear('we close at three on Fridays');
  await page.goto('./'); await expect(page.locator('#live')).toHaveClass(/\bon\b/); expect(phone.running).toBe(true);
  await expect(page.locator('#lvTail')).toContainText('five hundred'); await expect(page.locator('#lvTail')).toContainText('three on Fridays');
});

test('a meeting where nothing was ever heard leaves no unfinished meeting behind', async ({ page }) => {
  const phone = await Phone.on(page); await page.goto('./'); await startMeeting(page); await expect(pill(page)).toContainText('Listening');
  await phone.stop('notification'); await page.goto('about:blank'); await page.goto('./');
  await expect(page.locator('#home')).toHaveClass(/\bon\b/); await expect(page.locator('#resumeCard')).toBeHidden();
});

test('an update that finishes downloading during a meeting waits', async ({ page }) => {
  const phone = await Phone.on(page); phone.update = { available: true, current: '0.3.13', latest: '9.9.9', url: 'x' }; phone.install = { busy: true };
  await page.goto('./'); await expect(page.locator('#updateCard')).toBeVisible(); await page.locator('#btnUpdate').click();
  await expect(page.locator('#updSub')).toContainText('after your meeting'); await expect(page.locator('#btnUpdate')).toBeEnabled();
});

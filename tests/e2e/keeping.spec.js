// What the app says it keeps, kept: through a refresh, full storage, a second tab, tapping End too early, a change of mind.
import { test, expect, startMeeting, listening, say, endMeeting, type, yes, no, on, FAKE_SPEECH } from './helpers.js';

const plan = (title, more = {}) => ({
  title, when: 'Thu 14 Jan, 10am', where: '1 Example St', who: 'Sam, the owner', purpose: 'Find where the bookings leak',
  checklist: [{ id: 'phones', label: 'Missed calls', say: 'Who picks up when you are flat out?' }, { id: 'google', label: 'Google page', say: 'Can we look at your Google page?' }],
  objections: [{ title: 'What does it cost?', triggers: ['how much'], answer: 'Nothing for the pilot.', points: [] }],
  toConfirm: ['Saturday hours?'], facts: [], mismatches: [], watchouts: [], ...more });
const note = (n, title, at, said) => ({ id: 'n' + n, at, title, date: 'Mon 4 Jan, 10:00 am', notes: `${title.toUpperCase()}\n\nSummary`, follow: 'Hi Sam,', transcript: said, watchouts: [] });
// Into storage before the first load only: a refresh must find what the app itself left there.
const seed = (page, data) => page.addInitScript(d => {
  if (sessionStorage.getItem('seeded')) return; sessionStorage.setItem('seeded', '1');
  for (const [k, v] of Object.entries(d)) localStorage.setItem(k, JSON.stringify(v));
}, data);
const stored = (page, key) => page.evaluate(k => JSON.parse(localStorage.getItem(k)), key);

test.describe('storage', () => {
  test('localStorage full: the meeting carries on without a warning, and everything is there after a refresh', async ({ page }) => {
    await page.addInitScript(() => {
      const set = Storage.prototype.setItem;
      Storage.prototype.setItem = function (k, v) { if (this === localStorage && String(v).length > 20) throw new DOMException('full', 'QuotaExceededError'); set.call(this, k, v); };
    });
    await page.goto('./'); await startMeeting(page); await listening(page);
    await say(page, 'we close at three on Fridays'); await say(page, 'and Saturdays we are open till one');
    await page.waitForTimeout(300);
    await expect(page.locator('#lvWarn')).toBeHidden();
    await page.reload();
    await expect(page.locator('#resumeSub')).toContainText('2 lines heard');
    await page.locator('#btnMakeNotes').click();
    await expect(page.locator('#rvSaved')).toContainText('Saved on this phone');
    await page.reload();
    await page.locator('[data-open]').click();
    await expect(page.locator('#rvTranscript')).toHaveValue(/Saturdays we are open till one/);
  });

  test('nowhere to save at all: Home, the meeting and the notes each say so, and leaving the notes asks first', async ({ page }) => {
    await page.addInitScript(() => {
      Storage.prototype.setItem = () => { throw new DOMException('full', 'QuotaExceededError'); };
      Object.defineProperty(window, 'indexedDB', { get() { throw new Error('blocked'); } });
    });
    await page.goto('./');
    await expect(page.locator('#homeWarn')).toContainText('won\'t let the app save anything');
    await startMeeting(page); await listening(page); await say(page, 'we close at three on Fridays');
    await expect(page.locator('#lvWarn')).toContainText('isn\'t being backed up');
    await endMeeting(page);
    await expect(page.locator('#rvSaved')).toContainText('Not saved');
    await page.locator('#btnDone').click();
    await expect(page.locator('#askTitle')).toHaveText('These notes aren\'t saved');
    await no(page); await expect(page.locator('#review')).toHaveClass(on);
    await expect(page.locator('#rvTranscript')).toHaveValue(/we close at three/);
    await page.locator('#btnDone').click(); await yes(page);
    await expect(page.locator('#home')).toHaveClass(on);
  });

  test('damaged notes are put to one side, not written over', async ({ page }) => {
    await page.addInitScript(() => { if (!sessionStorage.seeded) { sessionStorage.seeded = '1'; localStorage.setItem('smc.notes.v1', '[{"title":"Harbour Cafe","transcript":"half a rec'); } });
    await page.goto('./'); await startMeeting(page); await listening(page); await say(page, 'hello there'); await endMeeting(page);
    await expect(page.locator('#rvSaved')).toContainText('Saved on this phone');
    expect(await page.evaluate(() => localStorage.getItem('smc.notes.v1.damaged'))).toContain('half a rec');
    expect((await stored(page, 'smc.notes.v1')).length).toBe(1);
  });
});

test.describe('notes', () => {
  test('corrections to the notes are kept, even if the page is refreshed straight after typing', async ({ page }) => {
    await page.goto('./'); await startMeeting(page); await listening(page); await say(page, 'we close at three on Fridays'); await endMeeting(page);
    await page.locator('summary', { hasText: 'Edit notes text' }).click();
    const box = page.locator('#rvNotes'), was = await box.inputValue();
    await box.fill(was + '\nRing Sam about the sign');
    await expect(page.locator('#rvSaved')).toHaveText('Saving…');
    await page.reload();
    await page.locator('[data-open]').click();
    await expect(box).toHaveValue(/Ring Sam about the sign/);
  });

  test('a sentence still being heard when you tap End is in the notes, once', async ({ page }) => {
    await page.goto('./'); await startMeeting(page); await listening(page);
    await say(page, 'thanks for coming in'); await say(page, 'my daughter does the socials', false);
    await endMeeting(page);
    await page.waitForTimeout(200);
    const text = await page.locator('#rvTranscript').inputValue();
    expect(text.match(/my daughter does the socials/g)).toHaveLength(1);
  });

  test('words that arrive after End never land in the next meeting', async ({ page }) => {
    await page.goto('./'); await startMeeting(page); await listening(page);
    await say(page, 'first client talking'); await say(page, 'and still going', false);
    await endMeeting(page); await page.locator('#btnDone').click();
    await startMeeting(page); await listening(page); await say(page, 'second client talking');
    await page.waitForTimeout(200);
    const heard = (await stored(page, 'smc.live.v1')).m.chunks.map(c => c.text);
    expect(heard).toEqual(['second client talking']);
  });

  test('ended too soon: Keep listening carries on, and it all goes in the same notes', async ({ page }) => {
    await page.goto('./'); await startMeeting(page); await listening(page); await say(page, 'we close at three on Fridays'); await endMeeting(page);
    await expect(page.locator('#rvSaved')).toContainText('Saved on this phone');
    await page.locator('#btnKeep').click(); await listening(page);
    await say(page, 'one more thing before you go'); await endMeeting(page);
    await expect(page.locator('#rvTranscript')).toHaveValue(/three on Fridays[\s\S]*one more thing/);
    await expect(page.locator('#rvSaved')).toContainText('Saved on this phone');
    expect((await stored(page, 'smc.notes.v1')).length).toBe(1);
  });

  test('finding old notes: by client or by something said, and all of them on request', async ({ page }) => {
    const day = 864e5, now = Date.parse('2026-01-20T02:00:00Z');
    await seed(page, { 'smc.notes.v1': ['Harbour Cafe — check-in', 'Demo Plumbing', 'Example Florist', 'Harbour Lash Studio', 'Demo Vet', 'Example Gym', 'Demo Bakery']
      .map((t, i) => note(i, t, now - i * day, i === 5 ? '[10:01] the showers are being redone in March' : '[10:01] hello')) });
    await page.goto('./');
    const rows = page.locator('#savedList li');
    await expect(rows).toHaveCount(5);
    await page.locator('#btnSavedAll').click(); await expect(rows).toHaveCount(7);
    await page.locator('#savedFind').fill('harbour'); await expect(rows).toHaveCount(2);
    await page.locator('#savedFind').fill('showers march'); await expect(rows).toHaveCount(1);
    await expect(rows.first()).toContainText('Example Gym'); await expect(rows.first()).toContainText('the showers are being redone in March');
    await page.locator('#savedFind').fill('zebra'); await expect(rows).toHaveCount(0);
    await expect(page.locator('#savedNone')).toContainText('Nothing saved with "zebra" in it');
  });
});

test.describe('an unfinished meeting', () => {
  test('starting another one turns it into saved notes', async ({ page }) => {
    await seed(page, { 'smc.plan.v1': plan('Harbour Cafe — check-in') });
    await page.goto('./'); await startMeeting(page); await listening(page); await say(page, 'we close at three on Fridays');
    await page.reload(); await expect(page.locator('#resumeCard')).toBeVisible();
    await startMeeting(page); await listening(page);
    await expect(page.locator('#toast')).toContainText('Harbour Cafe is in Saved notes');
    expect((await stored(page, 'smc.notes.v1'))[0].transcript).toContain('we close at three on Fridays');
    await expect(page.locator('#lvTail')).not.toContainText('three on Fridays');
  });

  test('from yesterday: the mic stays off until everyone has been told again, and the notes keep yesterday\'s date', async ({ page }) => {
    await page.goto('./'); await startMeeting(page); await listening(page); await say(page, 'we close at three on Fridays');
    await page.evaluate(() => {
      const d = JSON.parse(localStorage.getItem('smc.live.v1')), day = 26 * 3600e3;
      d.seen -= day; d.m.start -= day; for (const c of d.m.chunks) for (const k of Object.keys(c)) if (typeof c[k] === 'number' && c[k] > 1e12) c[k] -= day;
      localStorage.setItem('smc.live.v1', JSON.stringify(d)); window.addEventListener('pagehide', e => e.stopImmediatePropagation(), true);
    });
    const was = await page.evaluate(() => new Date(JSON.parse(localStorage.getItem('smc.live.v1')).m.start).toLocaleDateString('en-AU', { day: 'numeric', month: 'short' }));
    await page.evaluate(() => { window.__old = localStorage.getItem('smc.live.v1'); });
    const old = await page.evaluate(() => window.__old);
    await page.goto('about:blank');
    await page.addInitScript(d => { if (!sessionStorage.getItem('put')) { sessionStorage.setItem('put', '1'); localStorage.setItem('smc.live.v1', d); localStorage.setItem('smc.live.v1~', '9999'); } }, old);
    await page.goto('./');
    await page.locator('#btnResume').click();
    await expect(page.locator('#consent')).toHaveClass(on);
    expect(await page.evaluate(() => window.__speech.starts)).toBe(0);
    await page.locator('#btnConsentYes').click(); await listening(page);
    await expect(page.locator('#lvTail')).toContainText('three on Fridays');
    await say(page, 'back again today'); await endMeeting(page); await page.locator('#btnDone').click();
    await expect(page.locator('#savedList')).toContainText(was);
  });

  test('two tabs can\'t both run a meeting; closing the first frees it', async ({ page, context }) => {
    await page.goto('./'); await startMeeting(page); await listening(page); await say(page, 'we close at three on Fridays');
    const two = await context.newPage(); await two.addInitScript({ path: FAKE_SPEECH }); await two.goto('./');
    await expect(two.locator('#resumeSub')).toHaveText('Running in another tab'); await expect(two.locator('#resumeActs')).toBeHidden();
    await two.locator('#btnStart').click(); await two.locator('#btnConsentYes').click();
    await expect(two.locator('#askTitle')).toHaveText('A meeting is already running');
    await yes(two); expect(await two.evaluate(() => window.__speech.starts)).toBe(0);
    await page.close();
    await two.locator('#btnConsentYes').click(); await expect(two.locator('#live')).toHaveClass(on);
    expect((await stored(two, 'smc.notes.v1'))[0].transcript).toContain('three on Fridays');   // the first one's words are safe
  });
});

test.describe('finished notes next to somebody else\'s unfinished meeting', () => {
  async function both(page, context) {   // first client's notes open in one tab; the second client's meeting cut off in another
    await page.goto('./'); await startMeeting(page); await listening(page); await say(page, 'first client opens Saturdays'); await endMeeting(page);
    await expect(page.locator('#rvSaved')).toContainText('Saved');
    const two = await context.newPage(); await two.addInitScript({ path: FAKE_SPEECH }); await two.goto('./');
    await startMeeting(two); await listening(two); await say(two, 'second client closes Mondays'); await two.close();
    expect(JSON.stringify(await stored(page, 'smc.live.v1'))).toContain('second client');
  }
  test('correcting the finished notes leaves the other meeting alone', async ({ page, context }) => {
    await both(page, context);
    await page.locator('#rvFollow').fill('typo fixed'); await expect(page.locator('#rvSaved')).toContainText('Saved');
    await page.locator('#btnDone').click();
    await expect(page.locator('#resumeCard')).toBeVisible(); await expect(page.locator('#resumeSub')).toContainText('1 line');
  });
  test('Keep listening puts the other meeting in Saved notes first', async ({ page, context }) => {
    await both(page, context); await page.locator('#btnKeep').click(); await listening(page);
    expect((await stored(page, 'smc.notes.v1')).map(n => n.transcript).join()).toContain('second client closes Mondays');
    expect(JSON.stringify(await stored(page, 'smc.live.v1'))).not.toContain('second client');
  });
});

test('Keep listening long after: the mic waits until everyone has been told again', async ({ page }) => {
  await page.goto('./'); await startMeeting(page); await listening(page); await say(page, 'we close at three on Fridays');
  const old = await page.evaluate(() => { const d = JSON.parse(localStorage.getItem('smc.live.v1')); d.seen -= 3 * 864e5; d.m.start -= 3 * 864e5; return JSON.stringify(d); });
  await page.goto('about:blank');
  await page.addInitScript(d => { if (!sessionStorage.getItem('put')) { sessionStorage.setItem('put', '1'); localStorage.setItem('smc.live.v1', d); localStorage.setItem('smc.live.v1~', '9999'); } }, old);
  await page.goto('./'); await page.locator('#btnMakeNotes').click(); await page.locator('#btnKeep').click();
  await expect(page.locator('#consent')).toHaveClass(on); expect(await page.evaluate(() => window.__speech.starts)).toBe(0);
  await page.locator('#btnConsentYes').click(); await listening(page); await expect(page.locator('#lvTail')).toContainText('three on Fridays');
});

test('Keep listening: a double tap is one tap, and a new name for the notes stays', async ({ page }) => {
  await page.goto('./'); await startMeeting(page); await listening(page); await say(page, 'we close at three on Fridays'); await endMeeting(page);
  await page.locator('#btnRename').click(); await page.locator('#askIn').fill('Harbour Bakery'); await yes(page);
  await page.locator('#btnKeep').evaluate(b => { b.click(); b.click(); }); await listening(page); await page.waitForTimeout(150);
  await expect(page.locator('dialog[open]')).toHaveCount(0);
  await endMeeting(page); await expect(page.locator('#rvTitle')).toHaveText('Harbour Bakery'); await expect(page.locator('#rvNotes')).toHaveValue(/^HARBOUR BAKERY\n/);
});

test.describe('the microphone', () => {
  test('Pause really stops it, and nothing said meanwhile is written down', async ({ page }) => {
    await page.goto('./'); await startMeeting(page); await listening(page); await say(page, 'this is on the record');
    await page.locator('#btnPause').click();
    await expect(page.locator('#lvMic')).toHaveText('Paused');
    await expect(page.locator('#lvHelp')).toContainText('Nothing is being heard or written down');
    expect(await page.evaluate(() => window.__speech.listening())).toBe(false);
    await expect(page).toHaveTitle(/^Paused/);
    await page.locator('#btnPause').click(); await listening(page);
    await expect(page.locator('#lvMic')).toHaveText('Listening');
    await say(page, 'and so is this'); await endMeeting(page);
    expect(await page.evaluate(() => window.__speech.listening())).toBe(false);   // let go of at the end
  });

  test('it never starts before "They\'re fine with it"', async ({ page }) => {
    await page.goto('./'); await page.locator('#btnStart').click();
    await expect(page.locator('#consent')).toHaveClass(on); await page.waitForTimeout(300);
    expect(await page.evaluate(() => window.__speech.starts)).toBe(0);
    await page.locator('#btnConsentNo').click();
    await page.locator('#btnQuick').click(); await expect(page.locator('#consent')).toHaveClass(on);
    expect(await page.evaluate(() => window.__speech.starts)).toBe(0);
  });
});

test.describe('plans', () => {
  test('swapping plans keeps the other one; removing one can be undone', async ({ page }) => {
    await seed(page, { 'smc.plan.v1': plan('Harbour Cafe — check-in'), 'smc.recent.v1': [{ plan: plan('Demo Plumbing') }, { plan: plan('Example Florist') }] });
    await page.goto('./');
    const others = page.locator('#plansList .row-title');
    await expect(others).toHaveText(['Demo Plumbing', 'Example Florist']);
    await page.getByRole('button', { name: 'Use the plan for Demo Plumbing' }).click();
    await expect(page.locator('.hero-title')).toHaveText('Demo Plumbing');
    await expect(others).toHaveText(['Harbour Cafe', 'Example Florist']);
    await page.getByRole('button', { name: 'Remove the plan for Example Florist' }).click();
    await expect(others).toHaveText(['Harbour Cafe']);
    await page.locator('#toastAct').click();
    await expect(others).toHaveText(['Example Florist', 'Harbour Cafe']);
  });

  test('looking over the plan shows what to ask, what to find out and what to say', async ({ page }) => {
    await seed(page, { 'smc.plan.v1': plan('Harbour Cafe — check-in', { watchouts: ['Don\'t mention the old sign'] }) });
    await page.goto('./'); await page.locator('#lookBox summary').click();
    for (const words of ['Who picks up when you are flat out?', 'Saturday hours?', 'Nothing for the pilot.', 'Don\'t mention the old sign']) await expect(page.locator('#planLook')).toContainText(words);
  });

  test('half a plan typed in is still there after a refresh, and can be undone', async ({ page }) => {
    await seed(page, { 'smc.plan.v1': plan('Harbour Cafe — check-in') });
    await page.goto('./'); await page.locator('#btnEditPlan').click();
    await page.getByLabel('Where', { exact: false }).first().fill('Upstairs at 9 Example St');
    await page.waitForTimeout(700); await page.reload();
    await expect(page.locator('#btnEditPlan')).toHaveText('Finish editing the plan');
    await page.locator('#btnEditPlan').click();
    await expect(page.locator('#edKept')).toBeVisible();
    await expect(page.getByLabel('Where', { exact: false }).first()).toHaveValue('Upstairs at 9 Example St');
    await page.locator('#btnStartOver').click();
    await expect(page.getByLabel('Where', { exact: false }).first()).toHaveValue('1 Example St');
  });

  test('pasting a plan over changes you typed asks first', async ({ page }) => {
    await page.goto('./'); await page.locator('#btnEditPlan').click();
    await page.getByLabel('Where', { exact: false }).first().fill('Somewhere else');
    await page.locator('summary', { hasText: 'Paste a plan from a message' }).click();
    await page.locator('#planText').fill('With: Demo Bakery\nCover:\n- Ovens');
    await page.locator('#btnUseText').click();
    await expect(page.locator('#askTitle')).toHaveText('Replace what\'s in the form?');
    await no(page); await expect(page.getByLabel('Where', { exact: false }).first()).toHaveValue('Somewhere else');
    await page.locator('#btnUseText').click(); await yes(page);
    await expect(page.locator('#planForm input').first()).toHaveValue('Demo Bakery');
  });
});

test('typed lines work with the mic paused, and a long answer shows in full in its box', async ({ page }) => {
  await seed(page, { 'smc.plan.v1': plan('Harbour Cafe — check-in') });
  await page.goto('./'); await startMeeting(page); await listening(page); await page.locator('#btnPause').click();
  await type(page, 'they want the sign fixed first'); await expect(page.locator('#lvTail')).toContainText('the sign fixed first');
  const box = page.locator('#lvConfirm textarea').first();
  await box.fill('Open from seven until about two most Saturdays, but only until noon when there is a home game on at the oval');
  expect(await box.evaluate(e => e.scrollHeight - e.clientHeight)).toBeLessThanOrEqual(2);
});
test('Send follow-up: only what you tick goes to the client', async ({ page }) => {
  await page.addInitScript(() => { window.__shared = []; navigator.share = async d => { window.__shared.push(d.text); }; });
  await page.goto('./'); await startMeeting(page); await listening(page);
  await say(page, "let's start with the missed calls"); await say(page, "I'll send you the summary tonight"); await endMeeting(page);
  await page.locator('#btnShareFollow').click(); await expect(page.locator('#sendBox')).toBeVisible();
  await expect(page.locator('#sendList h3')).toHaveText(['Quick recap of what we agreed', "What I'm doing next"]);
  const lines = page.locator('#sendList label'); await expect(lines).toHaveCount(2); await expect(page.locator('#sendList input:checked')).toHaveCount(0);
  await lines.filter({ hasText: 'missed calls' }).click(); await page.locator('#sendYes').click();
  const fix = page.locator('#ask'); if (await fix.isVisible()) await no(page);   // "[Your name]" is still in it
  await expect.poll(() => page.evaluate(() => window.__shared.length)).toBe(1);
  const sent = await page.evaluate(() => window.__shared[0]); expect(sent).toContain('missed calls'); expect(sent).not.toContain('summary tonight');
  await expect(page.locator('#rvFollow')).toHaveValue(sent); await expect(page.locator('#rvNotes')).toHaveValue(/summary tonight/);
  await page.locator('#btnShareFollow').click(); await expect(page.locator('#sendBox')).toBeHidden();   // you've said so already
});
test('Send follow-up: closing the share sheet changes nothing, and a small edit by hand gets nothing past the ticks', async ({ page }) => {
  await page.addInitScript(() => { window.__shared = []; navigator.share = async d => { window.__shared.push(d.text); throw new DOMException('closed', 'AbortError'); }; });
  await page.goto('./'); await startMeeting(page); await listening(page); await say(page, "let's start with the missed calls"); await say(page, "I'll send you the summary tonight"); await endMeeting(page);
  const box = page.locator('#rvFollow'); await box.fill((await box.inputValue()).replace('summary tonight', 'summary tonight.').replace(/\[[^\]]+\]/g, 'Sam')); const before = await box.inputValue();
  await page.locator('#btnShareFollow').click(); await expect(page.locator('#sendList input')).toHaveCount(2); await page.locator('#sendYes').click();
  await expect.poll(() => page.evaluate(() => window.__shared.length)).toBe(1);
  const sent = await page.evaluate(() => window.__shared[0]); expect(sent).not.toContain('missed calls'); expect(sent).not.toContain('summary'); expect(sent).not.toContain('[add]');
  await expect(box).toHaveValue(before);
});

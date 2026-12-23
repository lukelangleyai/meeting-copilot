// Takes the README screenshots: the real app, phone-sized, running a made-up demo meeting.
//
//   npm run screenshots          → docs/screenshots/*.png
//
// The plan is docs/screenshots/demo-plan.json (a made-up barber shop, a fictional phone number),
// so no real client's details end up in the public repo. Speech is faked the same way the
// browser tests do it (tests/e2e/fake-speech.js), and the clock is frozen so the timer reads the same every run.
import { spawn } from 'node:child_process';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium, devices } from '@playwright/test';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, 'docs/screenshots');
const PORT = 8766;
const BASE = `http://127.0.0.1:${PORT}/`;

const demoPlan = await readFile(path.join(OUT, 'demo-plan.json'), 'utf8');
const fakeSpeech = path.join(ROOT, 'tests/e2e/fake-speech.js');

// Same little static server the tests use.
const server = spawn(process.execPath, [path.join(ROOT, 'tests/serve.js'), String(PORT)], { stdio: 'ignore' });
const stop = () => { try { server.kill(); } catch { /* already gone */ } };
process.on('exit', stop);

async function waitForServer() {
  for (let i = 0; i < 50; i++) {
    try { if ((await fetch(BASE)).ok) return; } catch { /* not up yet */ }
    await new Promise(r => setTimeout(r, 100));
  }
  throw new Error('test server did not start on ' + BASE);
}

const problems = [];
const shot = async (page, name) => {
  await page.evaluate(() => document.activeElement && document.activeElement.blur());
  await page.waitForTimeout(400);                    // let card / tick transitions settle
  await page.screenshot({ path: path.join(OUT, name + '.png') });
  console.log('  ✓', name + '.png');
};
const say = (page, text, final = true) => page.evaluate(([t, f]) => window.__speech.say(t, { final: f }), [text, final]);
const on = (page, sel) => page.locator(sel).and(page.locator('.on')).waitFor();

try {
  await waitForServer();
  const browser = await chromium.launch();
  const context = await browser.newContext({
    ...devices['Pixel 7'],                           // phone-sized Chrome on Android, like the S26 (and the tests)
    deviceScaleFactor: 2,
    locale: 'en-AU',
    timezoneId: 'Australia/Brisbane'
  });
  await context.addInitScript({ path: fakeSpeech });
  // Load the demo plan before the app reads storage. Only once, so the app's own saves aren't undone on reload.
  await context.addInitScript(plan => {
    if (!sessionStorage.getItem('demo-seeded')) {
      localStorage.clear();
      localStorage.setItem('smc.plan.v1', plan);
      sessionStorage.setItem('demo-seeded', '1');
    }
  }, demoPlan);

  const page = await context.newPage();
  page.on('pageerror', e => problems.push('pageerror: ' + e.message));
  page.on('console', m => { if (m.type() === 'error') problems.push('console: ' + m.text()); });
  await page.clock.install({ time: new Date('2026-12-03T10:00:00+10:00') });

  await page.goto(BASE);
  await page.locator('.hero-title').filter({ hasText: 'Harbourside Barbers' }).waitFor();
  await shot(page, '1-home');

  await page.getByRole('button', { name: 'Start meeting' }).click();
  await on(page, '#consent');
  await shot(page, '2-consent');

  await page.locator('#btnConsentYes').click();
  await on(page, '#live');
  await page.waitForFunction(() => window.__speech.listening());

  // Twelve minutes in: Sunday hours and the booking link have come up and been answered.
  await page.clock.fastForward('04:00');
  await say(page, 'Are you open Sundays? Facebook says 9 till 1, Google says closed.');
  await say(page, "Yeah we do Sundays now, 9 till 1, I just never changed Google");
  await page.locator('#checklist li[data-id="sunday"].done').waitFor();
  await page.clock.fastForward('05:00');
  await say(page, 'Which booking page do you use now? Instagram points to an old one.');
  await say(page, "It's all on Fresha now, the old one should go");
  await page.locator('#checklist li[data-id="booking"].done').waitFor();
  await page.clock.fastForward('03:00');
  await say(page, 'So the two fixes are pretty quick');
  await shot(page, '3-live');

  // The client asks about price: the right answer card pops up.
  await say(page, "and what's the monthly cost after the pilot?", false);
  await page.locator('#objTitle').filter({ hasText: 'What are the tiers?' }).waitFor();
  await shot(page, '4-answer-card');
  await page.locator('#objClose').click();

  // Facts and watch-outs, opened.
  const facts = page.locator('#live details.facts');
  await facts.locator('summary').click();
  await facts.locator('summary').evaluate(el => el.scrollIntoView({ block: 'start' }));
  await shot(page, '5-facts');
  await facts.locator('summary').click();

  // Wrap up, then the notes screen.
  await page.clock.fastForward('09:00');
  await say(page, "Can we screenshot your Google numbers today, as our 'before'?");
  await say(page, 'Yep no worries, here you go');
  await say(page, "Next step: I'll make the fixes this week and we recheck the numbers in a few weeks.");
  await say(page, 'Sounds good, same time next month works');
  await say(page, 'Perfect, I will send a summary tonight');
  await page.locator('#checklist li[data-id="next"].done').waitFor();
  await page.locator('#btnEnd').click();
  await page.locator('dialog[open] .btn-go').click();
  await on(page, '#review');
  await page.evaluate(() => window.scrollTo(0, 0));
  await shot(page, '6-notes');

  await browser.close();
} finally {
  stop();
}

if (problems.length) {
  console.error('Browser errors while taking screenshots:\n' + problems.join('\n'));
  process.exit(1);
}

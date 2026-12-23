// The browser dies without warning: flat battery, a crash, Android clearing memory. Everything the page called saved
// must still be there. These tests start a browser of their own, with its own profile folder, and kill only that one.
import { spawn, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { chromium } from '@playwright/test';
import { test, expect, startMeeting, listening, say, endMeeting } from './helpers.js';
import { fileURLToPath } from 'node:url';

const FAKE_SPEECH = path.join(path.dirname(fileURLToPath(import.meta.url)), 'fake-speech.js');

// The same browser Playwright runs headless: it sits beside the full one.
function headlessShell() {
  const root = path.resolve(chromium.executablePath(), '../../..');
  for (const dir of fs.readdirSync(root).filter(d => d.startsWith('chromium_headless_shell')).sort().reverse())
    for (const sub of fs.readdirSync(path.join(root, dir))) for (const exe of ['chrome-headless-shell.exe', 'chrome-headless-shell', 'headless_shell']) {
      const file = path.join(root, dir, sub, exe); if (fs.existsSync(file)) return file;
    }
  return chromium.executablePath();
}
// A real browser on this profile. crash() is the plug being pulled: no goodbye, no time to write anything down.
async function browserOn(profile, url) {
  const proc = spawn(headlessShell(), ['--headless', '--no-sandbox', '--no-first-run', '--remote-debugging-port=0', '--user-data-dir=' + profile, 'about:blank'],
    { detached: process.platform !== 'win32', stdio: ['ignore', 'ignore', 'pipe'] });
  const ws = await new Promise((res, rej) => {
    let said = ''; proc.stderr.on('data', d => { said += d; const m = said.match(/DevTools listening on (ws:\S+)/); if (m) res(m[1]); });
    proc.on('exit', () => rej(new Error('browser didn\'t start: ' + said)));
  });
  const browser = await chromium.connectOverCDP(ws), page = await browser.contexts()[0].newPage();
  await page.addInitScript({ path: FAKE_SPEECH });
  await page.goto(url);
  const crash = async () => {
    if (!running.delete(crash)) return;
    const gone = new Promise(r => proc.once('exit', r));
    if (process.platform === 'win32') spawnSync('taskkill', ['/F', '/T', '/PID', String(proc.pid)]); else process.kill(-proc.pid, 'SIGKILL');
    await gone; await browser.close().catch(() => {});
  };
  running.add(crash);
  return { page, crash };
}
const running = new Set(), profiles = [];
const newProfile = () => { const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'mc-crash-')); profiles.push(dir); return dir; };
test.afterEach(async () => { for (const crash of [...running]) await crash(); });
test.afterAll(() => { for (const dir of profiles) fs.rmSync(dir, { recursive: true, force: true, maxRetries: 10, retryDelay: 200 }); });

test('killed in the middle of a meeting: every line heard is still there', async ({ baseURL }) => {
  const profile = newProfile();
  let { page, crash } = await browserOn(profile, baseURL);
  await startMeeting(page); await listening(page);
  for (let i = 1; i <= 12; i++) await say(page, `this is line number ${i} of the meeting`);
  await page.waitForTimeout(400);
  await crash();
  ({ page, crash } = await browserOn(profile, baseURL));
  await expect(page.locator('#resumeCard')).toBeVisible();
  await expect(page.locator('#resumeSub')).toContainText('12 lines heard');
  await crash();
});

test('killed just after the notes said Saved: they are in Saved notes, and the meeting isn\'t left unfinished', async ({ baseURL }) => {
  const profile = newProfile();
  let { page, crash } = await browserOn(profile, baseURL);
  await startMeeting(page); await listening(page);
  await say(page, 'we close at three on Fridays');
  await endMeeting(page);
  await expect(page.locator('#rvSaved')).toContainText('Saved on this');
  await crash();
  ({ page, crash } = await browserOn(profile, baseURL));
  await expect(page.locator('[data-open]')).toHaveCount(1);
  await expect(page.locator('#resumeCard')).toBeHidden();
  await page.locator('[data-open]').click();
  await expect(page.locator('#rvTranscript')).toHaveValue(/we close at three on Fridays/);
  await crash();
});

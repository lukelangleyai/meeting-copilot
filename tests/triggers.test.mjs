// Trigger phrases and answer capture, run against the real app in headless Chromium.
// Run: node --test tests/*.test.mjs   (needs Playwright; no other dependencies)
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { join, extname, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const phrases = JSON.parse(await readFile(join(root, 'tests/fixtures/trigger-phrases.json'), 'utf8'));
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.png': 'image/png' };

let server, browser, page;
before(async () => {
  server = createServer(async (req, res) => {
    const path = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    try {
      const body = await readFile(join(root, path === '/' ? 'index.html' : path.slice(1)));
      res.writeHead(200, { 'content-type': TYPES[extname(path)] || 'text/html' }); res.end(body);
    } catch { res.writeHead(404); res.end(); }
  }).listen(0);
  browser = await chromium.launch();
  page = await browser.newPage();
  // headless Chromium crashes on real speech recognition; without it the app falls back to the type box
  await page.addInitScript(() => { delete window.webkitSpeechRecognition; delete window.SpeechRecognition; localStorage.clear(); });
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.goto(`http://localhost:${server.address().port}/`);
  assert.deepEqual(errors, []);
});
after(async () => { await browser?.close(); server?.close(); });

// Which card the app would pop up for one line, with a fresh meeting so the 45-second cooldown never hides a card.
const cardFor = text => page.evaluate(t => {
  M = newMeeting(); M.consent = true; renderConfirm(); let shown = null;
  const real = showObjection; showObjection = o => { shown = o.title; };
  try { addChunk(t, 'typed'); } finally { showObjection = real; }   // the same path a heard line takes
  return shown;
}, text);

for (const p of phrases.objections) {
  test(`card: "${p.text}" → ${p.card ?? 'no card'} (${p.why})`, async () => {
    assert.equal(await cardFor(p.text), p.card);
  });
}

for (const a of phrases.answers) {
  test(`answer: ${a.why}`, async () => {
    const answers = await page.evaluate(lines => {
      M = newMeeting(); M.consent = true; renderConfirm();
      for (const l of lines) addChunk(l, 'typed');
      return M.answers;
    }, a.heard);
    for (const [i, want] of Object.entries(a.expect)) assert.equal(answers[i] || '', want, `box ${i}`);
  });
}

test('a typed answer is never overwritten by a heard one', async () => {
  const answers = await page.evaluate(() => {
    M = newMeeting(); M.consent = true; renderConfirm();
    const box = document.querySelector('#lvConfirm input[data-i="0"]');
    box.value = '31'; box.dispatchEvent(new Event('input', { bubbles: true }));
    for (const l of ['Is it 31 or 31a Crombie?', 'yep 31a']) addChunk(l, 'typed');
    return M.answers;
  });
  assert.equal(answers[0], '31');
});

test('checklist still ticks when the reply is not an answer', async () => {
  const done = await page.evaluate(() => {
    M = newMeeting(); M.consent = true; renderConfirm();
    for (const l of ['Is it 31 or 31a Crombie?', 'I will send it through']) addChunk(l, 'typed');
    return { done: M.done.address, answer: M.answers[0] || '' };
  });
  assert.deepEqual(done, { done: 'auto', answer: '' });
});

test('checklist keywords still match loosely (guards are for objection cards only)', async () => {
  assert.equal(await page.evaluate(() => hits("I'm not sure about the address", ['address'])), true);
});

// Lines one after another, as in a meeting: which card each one pops up.
for (const sq of phrases.sequences) {
  test(`sequence: ${sq.why}`, async () => {
    const cards = await page.evaluate(lines => {
      M = newMeeting(); M.consent = true; renderConfirm(); const out = [];
      const real = showObjection; showObjection = o => { out[out.length - 1] = o.title; };
      try { for (const l of lines) { out.push(null); M.shown = {}; addChunk(l, 'typed'); } } finally { showObjection = real; }
      return out;
    }, sq.heard);
    assert.deepEqual(cards, sq.cards);
  });
}

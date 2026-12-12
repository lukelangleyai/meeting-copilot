// The page's wiring: scripts load in the right order with matching cache-busting versions, and the lock-down stays on.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '../..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');

test('scripts load plans.js → logic.js → app.js, at the end of the body', () => {
  const srcs = [...html.matchAll(/<script\b[^>]*\bsrc="([^"]+)"[^>]*><\/script>/g)].map(m => m[1].split('?')[0]);
  assert.deepEqual(srcs, ['plans.js', 'logic.js', 'app.js']);
  assert.ok(html.lastIndexOf('<script') > html.indexOf('id="consent"'), 'after the last screen, so the DOM exists');
});

test('all scripts share one ?v= so a phone never mixes old and new files after an update', () => {
  const versions = [...html.matchAll(/<script\b[^>]*\bsrc="[^"?]+\?v=(\d+)"/g)].map(m => m[1]);
  assert.equal(versions.length, 3, 'every script has a version');
  assert.equal(new Set(versions).size, 1, `versions differ: ${versions}`);
  assert.match(html, /<link rel="stylesheet" href="styles\.css\?v=\d+">/);
});

test('no inline scripts or inline event handlers (the CSP would block them anyway)', () => {
  assert.equal([...html.matchAll(/<script\b(?![^>]*\bsrc=)[^>]*>/g)].length, 0);
  assert.doesNotMatch(html, /\son[a-z]+\s*=\s*["']/i);
});

test('the content security policy still blocks the network and outside scripts', () => {
  const csp = (html.match(/http-equiv="Content-Security-Policy" content="([^"]+)"/) || [])[1];
  assert.ok(csp, 'CSP meta tag present');
  for (const rule of ["default-src 'none'", "script-src 'self'", "connect-src 'none'", "frame-src 'none'", "base-uri 'none'", "form-action 'none'"]) {
    assert.ok(csp.includes(rule), rule);
  }
  assert.doesNotMatch(csp, /unsafe-inline|unsafe-eval|https?:/);
});

test('every element id app.js looks up exists in the page', () => {
  const app = fs.readFileSync(path.join(root, 'app.js'), 'utf8');
  const ids = new Set([...html.matchAll(/\bid="([^"]+)"/g)].map(m => m[1]));
  const used = new Set([...app.matchAll(/\$\('#([A-Za-z][\w-]*)'\)/g)].map(m => m[1]));
  assert.ok(used.size > 30);
  for (const id of used) assert.ok(ids.has(id), `#${id} is used in app.js but missing from index.html`);
});

test('the app manifest is valid and its icons exist', () => {
  const m = JSON.parse(fs.readFileSync(path.join(root, 'manifest.webmanifest'), 'utf8'));
  assert.ok(m.name && m.start_url && m.display);
  for (const icon of m.icons) assert.ok(fs.existsSync(path.join(root, icon.src)), icon.src);
});

test('logic.js and plans.js work as plain browser scripts too (no require, no exports needed)', () => {
  const vm = require('vm');
  const sandbox = { window: {} };
  sandbox.globalThis = sandbox;
  vm.createContext(sandbox);
  for (const f of ['plans.js', 'logic.js']) vm.runInContext(fs.readFileSync(path.join(root, f), 'utf8'), sandbox, { filename: f });
  assert.equal(typeof sandbox.MC.buildNotes, 'function');
  assert.equal(sandbox.MC_PLANS.SAMPLE.title, 'The Lash Spot — walkthrough');
});

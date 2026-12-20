// The page's wiring: one module script, matching cache-busting versions everywhere, pure modules kept pure,
// and the lock-down (CSP) still on.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const read = f => fs.readFileSync(path.join(root, f), 'utf8');
const html = read('index.html');
const modules = fs.readdirSync(path.join(root, 'src')).filter(f => f.endsWith('.js'));
const PURE = ['objections.js', 'plantext.js', 'planlink.js', 'util.js', 'plan.js', 'match.js', 'meeting.js', 'notes.js'];

test('the page loads one module script, src/main.js, at the end of the body', () => {
  const scripts = [...html.matchAll(/<script\b([^>]*)><\/script>/g)].map(m => m[1].trim());
  assert.deepEqual(scripts, ['type="module" src="src/main.js?v=' + html.match(/main\.js\?v=(\d+)/)[1] + '"']);
  assert.ok(html.lastIndexOf('<script') > html.indexOf('id="consent"'), 'after the last screen');
});

test('one ?v= everywhere, so a phone never mixes old and new modules after an update', () => {
  const versions = new Set([html.match(/main\.js\?v=(\d+)/)[1]]);
  for (const f of modules) {
    const specs = [...read('src/' + f).matchAll(/^\s*(?:import|export)\b[^'"]*from\s+'([^']+)'/gm)].map(m => m[1]);
    for (const s of specs) {
      assert.match(s, /^\.\/[\w-]+\.js\?v=\d+$/, `src/${f} imports "${s}": local, with a ?v=`);
      versions.add(s.split('?v=')[1]);
    }
  }
  assert.equal(versions.size, 1, `versions differ: ${[...versions]}`);
  assert.match(html, /<link rel="stylesheet" href="styles\.css\?v=\d+">/);
});

test('pure modules never touch the page, storage or the network', () => {
  for (const f of PURE) {
    const src = read('src/' + f).replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, '').replace(/"(?:[^"\\\n]|\\.)*"/g, '""');   // comments and plan text may mention them
    assert.doesNotMatch(src, /\b(document|window|localStorage|sessionStorage|navigator|fetch|XMLHttpRequest|alert|confirm|setTimeout|setInterval)\b/, f);
  }
  assert.deepEqual(modules.sort(), [...PURE, 'main.js', 'storage.js', 'native-speech.js', 'plan-form.js'].sort(), 'a new module is listed here as pure or not');
});

test('the frame guard runs before any page work in main.js', () => {
  const main = read('src/main.js');
  const guard = main.indexOf('if (window.top !== window.self)');
  assert.ok(guard > 0);
  const body = main.slice(0, guard).replace(/^\s*import\b[^;]+;/gm, '').replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, '').trim();
  assert.equal(body, '', 'only imports (of pure modules, storage and the Android speech shim, which does nothing outside the app) come before it');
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

test('every element id main.js looks up exists in the page', () => {
  const ids = new Set([...html.matchAll(/\bid="([^"]+)"/g)].map(m => m[1]));
  const used = new Set([...read('src/main.js').matchAll(/\$\('#([A-Za-z][\w-]*)'\)/g)].map(m => m[1]));
  assert.ok(used.size > 30);
  for (const id of used) assert.ok(ids.has(id), `#${id} is used in main.js but missing from index.html`);
});

test('the app manifest is valid and its icons exist', () => {
  const m = JSON.parse(read('manifest.webmanifest'));
  assert.ok(m.name && m.start_url && m.display);
  for (const icon of m.icons) assert.ok(fs.existsSync(path.join(root, icon.src)), icon.src);
});

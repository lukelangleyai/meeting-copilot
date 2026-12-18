// Copies the web app into www/ for the Android build (Capacitor serves www/ inside the app).
// The web app itself has no build step: this only gathers the files.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, 'www');
const FILES = ['index.html', 'styles.css', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'icon-maskable-512.png', 'apple-touch-icon.png'];

fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT);
for (const f of FILES) fs.copyFileSync(path.join(ROOT, f), path.join(OUT, f));
fs.cpSync(path.join(ROOT, 'src'), path.join(OUT, 'src'), { recursive: true });
console.log('www/ ready:', fs.readdirSync(OUT).join(', '));

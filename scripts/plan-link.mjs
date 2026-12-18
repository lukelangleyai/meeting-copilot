#!/usr/bin/env node
// Turn a meeting plan (JSON file, or JSON on stdin) into a one-tap link for the app.
//   node scripts/plan-link.mjs plan.json
//   cat plan.json | node scripts/plan-link.mjs
// Prints the link on stdout; warnings go to stderr. Exit code 1 if the plan isn't usable. See docs/plan-links.md.
import fs from 'node:fs';
import { planToLink } from '../src/planlink.js';

const file = process.argv[2];
const text = file && file !== '-' ? fs.readFileSync(file, 'utf8') : fs.readFileSync(0, 'utf8');
try {
  const link = await planToLink(JSON.parse(text), process.env.PLAN_LINK_BASE || undefined);
  if (link.length > 4000) console.error(`Note: link is ${link.length} characters. Telegram cuts messages at 4096; WhatsApp, Signal and email are fine.`);
  console.log(link);
} catch (e) {
  console.error('No link made: ' + e.message);
  process.exit(1);
}

/* Plan links: a whole meeting plan packed into the part of a link after '#', so an agent can send it in any chat app
   and one tap loads it. That part of a link is never sent to a website, so the plan goes from the message to the app.
   Format: <base>#plan=1.<base64url of deflate-raw(JSON)>. No DOM; runs in browsers and Node 18+. */
import { cleanPlan, planCuts } from './plan.js?v=28';

export const LINK_BASE = 'https://lukelangleyai.github.io/meeting-copilot/';
export const MAX_LINK_DATA = 24000;    // characters after "plan=1." (chat apps cope; WhatsApp ~65k, Telegram 4096 per message)
const MAX_JSON = 120000;               // unpacked size cap, so a crafted link can't balloon in memory
const PREFIX = 'plan=1.';

const toB64url = bytes => {
  let s = ''; for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
};
const fromB64url = s => {
  const bin = atob(s.replace(/-/g, '+').replace(/_/g, '/'));
  const out = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
};
async function pipe(bytes, stream) {
  const reader = new Blob([bytes]).stream().pipeThrough(stream).getReader();
  const parts = []; let total = 0;
  for (;;) {
    const { done, value } = await reader.read(); if (done) break;
    total += value.length; if (total > MAX_JSON) { reader.cancel(); throw new Error('too big'); }
    parts.push(value);
  }
  const out = new Uint8Array(total); let at = 0; for (const p of parts) { out.set(p, at); at += p.length; }
  return out;
}

// A plan → a link. Throws if the plan isn't usable or the link would be too long for chat apps.
export async function planToLink(raw, base = LINK_BASE) {
  const plan = cleanPlan(raw);
  if (!plan) throw new Error('Not a usable plan: needs a "title" and at least one "checklist" item.');
  const packed = toB64url(await pipe(new TextEncoder().encode(JSON.stringify(plan)), new CompressionStream('deflate-raw')));
  if (packed.length > MAX_LINK_DATA) throw new Error(`Plan is too big for a link (${packed.length} characters packed). Send it as a file instead.`);
  return base.replace(/#.*$/, '') + '#' + PREFIX + packed;
}

// Does this link or "#…" part carry a plan? (Cheap check, no unpacking.)
export const hasPlan = s => typeof s === 'string' && s.slice(s.indexOf('#') + 1).startsWith(PREFIX);

// A link (or just its "#…" part) → { plan } or { error }. Never throws; never trusts the contents.
export async function linkToPlan(s) {
  if (!hasPlan(s)) return { error: 'This link has no plan in it.' };
  const data = s.slice(s.indexOf('#') + 1 + PREFIX.length);
  if (!data || data.length > MAX_LINK_DATA || !/^[A-Za-z0-9_-]+$/.test(data)) return { error: 'This plan link is broken or too long.' };
  let raw;
  try { raw = JSON.parse(new TextDecoder().decode(await pipe(fromB64url(data), new DecompressionStream('deflate-raw')))); }
  catch (e) { return { error: 'This plan link is broken — it may have been cut short. Ask for it to be sent again.' }; }
  const plan = cleanPlan(raw);
  return plan ? { plan, cuts: planCuts(raw) } : { error: 'The link opened, but the plan in it is missing a title or checklist.' };
}

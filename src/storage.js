/* Browser storage, this phone only. Every call survives storage being full or blocked (Chrome can throw on
   merely touching localStorage when site data is off): reads fall back, writes report false.
   Pass a Storage-like object as the last argument to use something other than localStorage (the tests do). */
import { SAMPLE, cleanPlan } from './plan.js?v=11';
import { hasContent, parseDraft } from './meeting.js?v=11';

export const KEYS = { plan: 'smc.plan.v1', notes: 'smc.notes.v1', live: 'smc.live.v1' };
const local = ls => ls || globalThis.localStorage;

export function readJSON(key, ls) { try { return JSON.parse(local(ls).getItem(key)); } catch { return null; } }
export function writeJSON(key, value, ls) { try { local(ls).setItem(key, JSON.stringify(value)); return true; } catch { return false; } }
export function remove(key, ls) { try { local(ls).removeItem(key); return true; } catch { return false; } }

// The saved plan, cleaned again on the way out (storage is not trusted), or the sample.
export const loadPlan = ls => cleanPlan(readJSON(KEYS.plan, ls)) || SAMPLE;
export const loadNotes = ls => { const v = readJSON(KEYS.notes, ls); return Array.isArray(v) ? v : []; };

/* Unfinished meeting: kept so a closed tab or a phone call doesn't lose it (text only, never audio). */
// Backs up only after consent and once there's something worth keeping. False if nothing was written.
export function saveDraft(M, title, ended, ls) {
  if (!M || !M.consent || !hasContent(M)) return false;
  return writeJSON(KEYS.live, { title, ended: !!ended, m: M }, ls);
}
export const loadDraft = ls => parseDraft(readJSON(KEYS.live, ls));
export const clearDraft = ls => remove(KEYS.live, ls);

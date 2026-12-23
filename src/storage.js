/* What's saved, this device only. Every call survives storage being full or blocked (Chrome can throw on
   merely touching localStorage when site data is off): reads fall back, writes report false.
   The page hands over a crash-proof store (disk.js) with useDisk. Pass a Storage-like object as the last argument to
   use something else (the tests do). */
import { arr } from './util.js?v=28';
import { SAMPLE, cleanPlan } from './plan.js?v=28';
import { hasContent, parseDraft } from './meeting.js?v=28';

export const KEYS = { plan: 'smc.plan.v1', notes: 'smc.notes.v1', live: 'smc.live.v1', recent: 'smc.recent.v1', form: 'smc.form.v1', prefs: 'smc.prefs.v1' };
let disk = null;
export const useDisk = d => { disk = d; };
const local = ls => ls || disk || globalThis.localStorage;
const str = v => (typeof v === 'string' ? v : '');

export function readJSON(key, ls) { try { return JSON.parse(local(ls).getItem(key)); } catch { return null; } }
export function writeJSON(key, value, ls) { try { local(ls).setItem(key, JSON.stringify(value)); return true; } catch { return false; } }
export function remove(key, ls) { try { local(ls).removeItem(key); return true; } catch { return false; } }

// Can anything be saved here at all? (Private windows and blocked site data say no.)
export const works = ls => (!ls && disk ? disk.works() : writeJSON('smc.test', 1, ls) && remove('smc.test', ls));
// Small choices the app remembers, like whether the facts were left open.
export const loadPrefs = ls => { const p = readJSON(KEYS.prefs, ls); return p && typeof p === 'object' && !Array.isArray(p) ? p : {}; };
export const setPref = (name, value, ls) => writeJSON(KEYS.prefs, { ...loadPrefs(ls), [name]: value }, ls);

/* ===================== the plan, and the ones before it ===================== */
// The saved plan, cleaned again on the way out (storage is not trusted), or the sample.
export const loadPlan = ls => cleanPlan(readJSON(KEYS.plan, ls)) || SAMPLE;
// The same meeting sent again (same name, same time) counts as one plan: the newer one replaces it.
export const planKey = p => [p.title, p.when].map(x => String(x || '').trim().toLowerCase()).join(' | ');
export const isSample = p => planKey(p) === planKey(SAMPLE);
const MAX_RECENT = 8;
export const loadRecent = ls => arr(readJSON(KEYS.recent, ls)).map(r => cleanPlan(r && r.plan)).filter(Boolean).slice(0, MAX_RECENT);
const writeRecent = (plans, ls) => writeJSON(KEYS.recent, plans.slice(0, MAX_RECENT).map(plan => ({ plan })), ls);
export const dropRecent = (key, ls) => writeRecent(loadRecent(ls).filter(p => planKey(p) !== key), ls);
// A plan for later today: into the list, without touching the one that's ready to go.
export const keepPlan = (p, ls) => writeRecent([p, ...loadRecent(ls).filter(r => planKey(r) !== planKey(p))], ls);
// Make p the plan. The one it replaces goes to the front of the recent list, so loading the afternoon's plan
// doesn't lose the morning's. False if it couldn't be saved (then nothing has changed).
export function usePlan(p, ls) {
  const old = loadPlan(ls), key = planKey(p);
  if (!writeJSON(KEYS.plan, p, ls)) return false;
  const rest = loadRecent(ls).filter(r => planKey(r) !== key && planKey(r) !== planKey(old));
  writeRecent(planKey(old) === key || isSample(old) ? rest : [old, ...rest], ls);
  return true;
}

/* ===================== saved notes ===================== */
// Notes saved before they had an id get one worked out from what's in them: the same notes always get the same one.
const fingerprint = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return (h >>> 0).toString(36); };
export function loadNotes(ls) {
  const seen = new Set();
  return arr(readJSON(KEYS.notes, ls)).filter(n => n && typeof n === 'object' && !Array.isArray(n)).map(n => {
    const note = { ...n, title: str(n.title) || 'Meeting', date: str(n.date), notes: str(n.notes), follow: str(n.follow),
      transcript: str(n.transcript), watchouts: arr(n.watchouts).filter(w => typeof w === 'string') };
    note.id = str(n.id) || 'old-' + fingerprint([note.title, note.date, note.transcript || note.notes].join('|'));
    while (seen.has(note.id)) note.id += '-2';
    seen.add(note.id);
    return note;
  });
}
function writeNotes(list, ls) {
  // a notes list that can't be read (damaged) is put to one side before anything is written over it
  try { const raw = local(ls).getItem(KEYS.notes); if (raw && !Array.isArray(readJSON(KEYS.notes, ls))) local(ls).setItem(KEYS.notes + '.damaged', raw); } catch {}
  return writeJSON(KEYS.notes, list, ls);
}
export const getNote = (id, ls) => loadNotes(ls).find(n => n.id === id) || null;
// Add these notes, or update them if they're already there. By id, in the list as it is right now, so a second tab
// can't overwrite the wrong ones.
export function putNote(note, ls) {
  const list = loadNotes(ls), i = list.findIndex(n => n.id === note.id);
  if (i >= 0) list[i] = { ...list[i], ...note }; else list.unshift(note);
  return writeNotes(list, ls);
}
// Take one out. Returns where it was, for undo, or -1 if it's gone already or couldn't be removed.
export function dropNote(id, ls) {
  const list = loadNotes(ls), i = list.findIndex(n => n.id === id); if (i < 0) return -1;
  list.splice(i, 1);
  return writeNotes(list, ls) ? i : -1;
}
export function restoreNote(note, at, ls) {
  const list = loadNotes(ls); if (list.some(n => n.id === note.id)) return true;
  list.splice(Math.max(0, at), 0, note);
  return writeNotes(list, ls);
}

/* ===================== the meeting that's running =====================
   Kept so a closed tab or a phone call doesn't lose it (text only, never audio). */
// true = backed up. false = couldn't (storage full or blocked): the page says so. null = nothing worth keeping yet.
// empty: keep it even before a word is heard. The Android app does, so it can find its way back if the page is closed.
export function saveDraft(M, plan, ended, ls, now = Date.now(), empty = false) {
  if (!M || !M.consent || !(empty || hasContent(M))) return null;
  return writeJSON(KEYS.live, { title: plan.title, ended: !!ended, seen: now, plan, m: M }, ls);
}
// The plan copy is cleaned like any stored plan; a backup without one (or with a broken one) gets plan: null.
export function loadDraft(ls, empty = false) {
  const raw = readJSON(KEYS.live, ls), d = parseDraft(raw);
  if (!d || !(empty || hasContent(d.m))) return null;
  d.plan = cleanPlan(raw.plan);
  if (d.plan) d.title = d.plan.title;
  return d;
}
// id: only if it's that meeting's. Another tab may have left somebody else's here.
const backupIs = (id, ls) => { const d = loadDraft(ls, true); return !d || d.m.id === id; };
export const clearDraft = (ls, id) => (id === undefined || backupIs(id, ls)) && remove(KEYS.live, ls);
// The meeting's over: its notes go in with the rest and its backup goes. On a nearly full phone the backup itself can
// be what's in the way, so move it aside for a second try; if that fails too it goes back, and nothing is lost.
export function fileNote(note, ls) {
  let ok = putNote(note, ls); const own = backupIs(note.id, ls);
  if (!ok && own) {
    let raw = null; try { raw = local(ls).getItem(KEYS.live); } catch {}
    if (raw) { clearDraft(ls); ok = putNote(note, ls); if (!ok) try { local(ls).setItem(KEYS.live, raw); } catch {} }
  }
  if (ok && own) clearDraft(ls);
  return ok;
}

// Phone storage: survives full or blocked storage, and never trusts what it reads back.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as storage from '../../src/storage.js';
import { SAMPLE } from '../../src/plan.js';
import { newMeeting } from '../../src/meeting.js';

function fakeStorage({ full = false } = {}) {
  const m = new Map();
  return {
    fill() { full = true; },
    getItem: k => (m.has(k) ? m.get(k) : null),
    setItem: (k, v) => { if (full) throw new DOMException('quota', 'QuotaExceededError'); m.set(k, String(v)); },
    removeItem: k => m.delete(k),
    raw: m
  };
}
const blocked = { getItem() { throw new Error('blocked'); }, setItem() { throw new Error('blocked'); }, removeItem() { throw new Error('blocked'); } };

test('keys are unchanged, so existing saved notes and plans still load after the update', () => {
  const { plan, notes, live } = storage.KEYS;
  assert.deepEqual({ plan, notes, live }, { plan: 'smc.plan.v1', notes: 'smc.notes.v1', live: 'smc.live.v1' });
});

test('plan: falls back to the sample when missing, mangled or invalid', () => {
  const ls = fakeStorage();
  assert.deepEqual(storage.loadPlan(ls), SAMPLE);
  ls.setItem(storage.KEYS.plan, '{not json');
  assert.deepEqual(storage.loadPlan(ls), SAMPLE);
  ls.setItem(storage.KEYS.plan, JSON.stringify({ title: 'No checklist' }));
  assert.deepEqual(storage.loadPlan(ls), SAMPLE);
  assert.deepEqual(storage.loadPlan(blocked), SAMPLE);
});

test('plan: a saved plan is cleaned again on the way out', () => {
  const ls = fakeStorage();
  assert.equal(storage.writeJSON(storage.KEYS.plan, { title: 'Mine', checklist: [{ label: 'a' }], junk: 1 }, ls), true);
  const p = storage.loadPlan(ls);
  assert.equal(p.title, 'Mine');
  assert.equal('junk' in p, false);
});

test('notes: always a list of whole notes, whatever is stored', () => {
  const ls = fakeStorage();
  assert.deepEqual(storage.loadNotes(ls), []);
  ls.setItem(storage.KEYS.notes, '{"not":"a list"}');
  assert.deepEqual(storage.loadNotes(ls), []);
  ls.setItem(storage.KEYS.notes, '[null, 5, "x", [1], {"title":"x", "notes": 7, "watchouts": ["a", 1]}]');   // one bad entry used to break the home screen
  const [n, ...more] = storage.loadNotes(ls);
  assert.equal(more.length, 0);
  assert.deepEqual({ ...n, id: '' }, { title: 'x', date: '', notes: '', follow: '', transcript: '', watchouts: ['a'], id: '' });
  assert.deepEqual(storage.loadNotes(blocked), []);
});

const OLD = [   // saved by 0.3.13 and earlier: no id
  { title: 'Harbour Cafe — first visit', date: 'Fri, 18 Dec, 2:31 pm', notes: 'N1', follow: 'F1', transcript: 'T1', watchouts: [] },
  { title: 'Demo Café — walkthrough', date: 'Thu, 17 Dec, 9:00 am', notes: 'N2', follow: 'F2', transcript: 'T2', watchouts: ['w'] },
  { title: 'Demo Café — walkthrough', date: 'Thu, 17 Dec, 9:00 am', notes: 'N2', follow: 'F2', transcript: 'T2', watchouts: ['w'] }];

test('notes from before ids: each gets one, the same every time, even for twins', () => {
  const ls = fakeStorage(); ls.setItem(storage.KEYS.notes, JSON.stringify(OLD));
  const a = storage.loadNotes(ls), b = storage.loadNotes(ls);
  assert.deepEqual(a.map(n => n.id), b.map(n => n.id));
  assert.equal(new Set(a.map(n => n.id)).size, 3);
  assert.deepEqual(a.map(n => ({ ...n, id: undefined })), OLD.map(n => ({ ...n, id: undefined })), 'nothing else about them changes');
});

test('saving edits to old notes keeps their date and place, and touches no other notes', () => {
  const ls = fakeStorage(); ls.setItem(storage.KEYS.notes, JSON.stringify(OLD));
  const id = storage.loadNotes(ls)[1].id;
  assert.equal(storage.putNote({ id, notes: 'N2 edited' }, ls), true);
  const after = storage.loadNotes(ls);
  assert.deepEqual(after.map(n => n.notes), ['N1', 'N2 edited', 'N2']);
  assert.equal(after[1].date, 'Thu, 17 Dec, 9:00 am');
  assert.equal(after[1].id, id);
});

test('two tabs: saving goes by id, so notes added in the other tab are not overwritten', () => {
  const ls = fakeStorage(); ls.setItem(storage.KEYS.notes, JSON.stringify(OLD.slice(0, 1)));
  const open = storage.loadNotes(ls)[0];                                    // open in this tab
  storage.putNote({ id: 'other', title: 'From the other tab', notes: 'x' }, ls);   // goes in at the top
  storage.putNote({ ...open, notes: 'edited here' }, ls);
  assert.deepEqual(storage.loadNotes(ls).map(n => [n.title, n.notes]), [['From the other tab', 'x'], ['Harbour Cafe — first visit', 'edited here']]);
});

test('deleting notes can be undone, back in the same place', () => {
  const ls = fakeStorage(); ls.setItem(storage.KEYS.notes, JSON.stringify(OLD));
  const gone = storage.loadNotes(ls)[1];
  const at = storage.dropNote(gone.id, ls);
  assert.equal(at, 1); assert.equal(storage.loadNotes(ls).length, 2);
  assert.equal(storage.dropNote(gone.id, ls), -1, 'already gone');
  assert.equal(storage.restoreNote(gone, at, ls), true);
  assert.equal(storage.restoreNote(gone, at, ls), true, 'twice does nothing');
  assert.deepEqual(storage.loadNotes(ls).map(n => n.id)[1], gone.id);
  assert.equal(storage.loadNotes(ls).length, 3);
});

test('a damaged notes list is put aside, not silently written over', () => {
  const ls = fakeStorage(); ls.setItem(storage.KEYS.notes, '[{"title":"cut off half way');
  assert.equal(storage.putNote({ id: 'n', title: 'New' }, ls), true);
  assert.deepEqual(storage.loadNotes(ls).map(n => n.title), ['New']);
  assert.equal(ls.getItem(storage.KEYS.notes + '.damaged'), '[{"title":"cut off half way');
});

test('a full phone: saving notes reports false and leaves the old ones alone', () => {
  const ls = fakeStorage(); ls.setItem(storage.KEYS.notes, JSON.stringify(OLD)); ls.fill();
  assert.equal(storage.putNote({ id: 'n', title: 'New' }, ls), false);
  assert.equal(storage.dropNote(storage.loadNotes(ls)[0].id, ls), -1, 'not deleted: say so rather than pretend');
  assert.equal(storage.loadNotes(ls).length, 3);
});

/* ---------- plans ---------- */
const P = (title, when = '') => ({ title, when, checklist: [{ label: 'a' }] });
test('loading a plan keeps the one it replaces, newest first, and the example is not kept', () => {
  const ls = fakeStorage();
  assert.equal(storage.usePlan(P('Morning', '9am'), ls), true);
  assert.deepEqual(storage.loadRecent(ls), [], 'the example is always one tap away already');
  storage.usePlan(P('Midday', '12pm'), ls); storage.usePlan(P('Arvo', '3pm'), ls);
  assert.deepEqual(storage.loadRecent(ls).map(p => p.title), ['Midday', 'Morning']);
  storage.usePlan(P('Morning', '9am'), ls);                                  // switch back
  assert.equal(storage.loadPlan(ls).title, 'Morning');
  assert.deepEqual(storage.loadRecent(ls).map(p => p.title), ['Arvo', 'Midday']);
});
test('the same meeting sent again replaces it; at most eight are kept; one can be removed', () => {
  const ls = fakeStorage();
  storage.usePlan(P('Same', '9am'), ls); storage.usePlan({ ...P('same ', '9AM'), purpose: 'updated' }, ls);
  assert.deepEqual(storage.loadRecent(ls), []);
  for (let i = 0; i < 12; i++) storage.usePlan(P('Plan ' + i), ls);
  assert.equal(storage.loadRecent(ls).length, 8);
  storage.dropRecent(storage.planKey(P('Plan 10')), ls);
  assert.ok(!storage.loadRecent(ls).some(p => p.title === 'Plan 10'));
  ls.setItem(storage.KEYS.recent, '[{"plan":{"title":"no topics"}},7,null]');
  assert.deepEqual(storage.loadRecent(ls), []);
});
test('a full phone: the plan stays as it was, and it says so', () => {
  const ls = fakeStorage(); storage.usePlan(P('Kept'), ls); ls.fill();
  assert.equal(storage.usePlan(P('New'), ls), false);
  assert.equal(storage.loadPlan(ls).title, 'Kept');
});

test('writes report false when storage is full or blocked, and never throw', () => {
  assert.equal(storage.writeJSON('k', 1, fakeStorage({ full: true })), false);
  assert.equal(storage.writeJSON('k', 1, blocked), false);
  assert.equal(storage.remove('k', blocked), false);
  assert.equal(storage.clearDraft(blocked), false);
});

test('draft: backed up only after consent and once something happened, then read back', () => {
  const ls = fakeStorage();
  const M = newMeeting(1000);
  assert.equal(storage.saveDraft(M, { title: 'T' }, false, ls), null, 'no consent yet');
  M.consent = true;
  assert.equal(storage.saveDraft(M, { title: 'T' }, false, ls), null, 'nothing said yet');
  M.chunks.push({ t: 3, text: 'hello', src: 'speech' });
  assert.equal(storage.saveDraft(M, { title: 'T' }, true, ls), true);
  const d = storage.loadDraft(ls);
  assert.equal(d.title, 'T');
  assert.equal(d.plan, null, 'a plan with no checklist is not a usable copy');
  assert.equal(d.ended, true);
  assert.deepEqual(d.m.chunks, M.chunks);
  assert.equal(storage.saveDraft(null, { title: 'T' }, false, ls), null);
  assert.equal(storage.saveDraft(M, { title: 'T' }, true, fakeStorage({ full: true })), false, 'could not back up: the screen says so');
  storage.clearDraft(ls);
  assert.equal(storage.loadDraft(ls), null);
  assert.equal(storage.loadDraft(blocked), null);
});

test('draft keeps its own copy of the plan, cleaned on the way back in', () => {
  const ls = fakeStorage();
  const M = newMeeting(1000); M.consent = true; M.chunks.push({ t: 1, text: 'hi', src: 'typed' });
  assert.equal(storage.saveDraft(M, SAMPLE, false, ls), true);
  ls.setItem(storage.KEYS.plan, JSON.stringify({ title: 'Changed — later', checklist: [{ label: 'Other' }] }));   // plan edited afterwards
  const d = storage.loadDraft(ls);
  assert.equal(d.plan.title, SAMPLE.title);
  assert.deepEqual(d.plan.checklist.map(c => c.id), SAMPLE.checklist.map(c => c.id));
  assert.equal(d.title, SAMPLE.title);
});

test('draft from before plan copies (or with a mangled one) still loads, with plan: null', () => {
  const ls = fakeStorage();
  const M = newMeeting(1000); M.consent = true; M.chunks.push({ t: 1, text: 'hi', src: 'typed' });
  ls.setItem(storage.KEYS.live, JSON.stringify({ title: 'Old one', ended: false, m: M }));
  let d = storage.loadDraft(ls);
  assert.equal(d.plan, null); assert.equal(d.title, 'Old one'); assert.equal(d.m.chunks.length, 1);
  ls.setItem(storage.KEYS.live, JSON.stringify({ title: 'Old one', ended: false, plan: 'nonsense', m: M }));
  d = storage.loadDraft(ls);
  assert.equal(d.plan, null); assert.equal(d.title, 'Old one');
});

test('filing the notes on a nearly full phone: the meeting\'s own backup makes way, and goes back if that isn\'t enough', () => {
  const sized = max => { const m = new Map(), used = () => [...m.values()].reduce((n, v) => n + v.length, 0);
    return { getItem: k => m.get(k) ?? null, removeItem: k => m.delete(k), setItem: (k, v) => { if (used() - (m.get(k) || '').length + String(v).length > max) throw new DOMException('quota', 'QuotaExceededError'); m.set(k, String(v)); }, raw: m }; };
  const M = Object.assign(newMeeting(1.8e12), { consent: true }); M.chunks.push({ t: 5, text: 'x'.repeat(4000), src: 'speech' });
  M.id = 'n1'; const note = { id: 'n1', title: 'Demo', notes: 'y'.repeat(4000), at: 1.8e12 };
  const roomy = sized(1e6); storage.saveDraft(M, SAMPLE, true, roomy); const backup = [...roomy.raw.values()].join('').length;
  const tight = sized(backup + 1000); assert.equal(storage.saveDraft(M, SAMPLE, true, tight), true); assert.equal(storage.putNote(note, tight), false, 'no room for both');
  assert.equal(storage.fileNote(note, tight), true); assert.equal(storage.getNote('n1', tight).notes, note.notes); assert.equal(storage.loadDraft(tight), null, 'the backup has done its job');
  const tiny = sized(backup + 1000); storage.saveDraft(M, SAMPLE, true, tiny); const big = { ...note, notes: 'y'.repeat(backup + 2000) };
  assert.equal(storage.fileNote(big, tiny), false); assert.ok(storage.loadDraft(tiny), 'still there to try again'); assert.equal(storage.getNote('n1', tiny), null);
});
test('settings: rubbish in storage is no settings, and changing one keeps the rest', () => {
  const ls = fakeStorage(); assert.deepEqual(storage.loadPrefs(ls), {});
  for (const bad of ['[1]', '"x"', 'null', '{oops']) { ls.setItem(storage.KEYS.prefs, bad); assert.deepEqual(storage.loadPrefs(ls), {}, bad); }
  storage.setPref('facts', true, ls); storage.setPref('keys', false, ls); assert.deepEqual(storage.loadPrefs(ls), { facts: true, keys: false });
});
test('filing notes clears that meeting\'s backup, never somebody else\'s', () => {
  const ls = fakeStorage(), M = newMeeting(); M.consent = true; M.chunks.push({ t: 1, text: 'second client', src: 'speech' }); storage.saveDraft(M, SAMPLE, false, ls);
  assert.equal(storage.fileNote({ id: 'another', title: 'First', notes: 'n', follow: '', transcript: '' }, ls), true);
  assert.equal(storage.loadDraft(ls).m.id, M.id); storage.clearDraft(ls, 'another'); assert.ok(storage.loadDraft(ls));
  storage.fileNote({ id: M.id, title: 'Second', notes: 'n', follow: '', transcript: '' }, ls); assert.equal(storage.loadDraft(ls), null);
});
test('a meeting that has only just started can be kept too, but isn\'t offered as unfinished', () => {
  const ls = fakeStorage(), M = newMeeting(); M.consent = true;
  assert.equal(storage.saveDraft(M, SAMPLE, false, ls, Date.now(), true), true);
  assert.equal(storage.loadDraft(ls), null); assert.equal(storage.loadDraft(ls, true).m.id, M.id);
});

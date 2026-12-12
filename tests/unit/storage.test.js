// Phone storage: survives full or blocked storage, and never trusts what it reads back.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as storage from '../../src/storage.js';
import { SAMPLE } from '../../src/plan.js';
import { newMeeting } from '../../src/meeting.js';

function fakeStorage({ full = false } = {}) {
  const m = new Map();
  return {
    getItem: k => (m.has(k) ? m.get(k) : null),
    setItem: (k, v) => { if (full) throw new DOMException('quota', 'QuotaExceededError'); m.set(k, String(v)); },
    removeItem: k => m.delete(k),
    raw: m
  };
}
const blocked = { getItem() { throw new Error('blocked'); }, setItem() { throw new Error('blocked'); }, removeItem() { throw new Error('blocked'); } };

test('keys are unchanged, so existing saved notes and plans still load after the update', () => {
  assert.deepEqual(storage.KEYS, { plan: 'smc.plan.v1', notes: 'smc.notes.v1', live: 'smc.live.v1' });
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

test('notes: always a list', () => {
  const ls = fakeStorage();
  assert.deepEqual(storage.loadNotes(ls), []);
  ls.setItem(storage.KEYS.notes, '{"not":"a list"}');
  assert.deepEqual(storage.loadNotes(ls), []);
  ls.setItem(storage.KEYS.notes, '[{"title":"x"}]');
  assert.deepEqual(storage.loadNotes(ls), [{ title: 'x' }]);
  assert.deepEqual(storage.loadNotes(blocked), []);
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
  assert.equal(storage.saveDraft(M, 'T', false, ls), false, 'no consent yet');
  M.consent = true;
  assert.equal(storage.saveDraft(M, 'T', false, ls), false, 'nothing said yet');
  M.chunks.push({ t: 3, text: 'hello', src: 'speech' });
  assert.equal(storage.saveDraft(M, 'T', true, ls), true);
  const d = storage.loadDraft(ls);
  assert.equal(d.title, 'T');
  assert.equal(d.ended, true);
  assert.deepEqual(d.m.chunks, M.chunks);
  assert.equal(storage.saveDraft(null, 'T', false, ls), false);
  storage.clearDraft(ls);
  assert.equal(storage.loadDraft(ls), null);
  assert.equal(storage.loadDraft(blocked), null);
});

// The second, durable copy of everything saved. localStorage is quick but Chrome writes it to the disk some seconds
// later, so a crash or a flat battery loses what was "saved". These run the real module against a small pretend phone.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { openDisk } from '../../src/disk.js';

// A phone: what localStorage has shown the page, what of it has reached the disk, and an IndexedDB beside it.
function phone({ room = Infinity } = {}) {
  let onDisk = {};                     // localStorage as the disk has it
  const db = new Map(), log = { writes: 0, opens: 0 };
  const it = {
    log, db, idbDown: false, silent: false, room,
    boot() {                           // the app starts: a fresh page, with what the disk had
      const mem = { ...onDisk };
      const ls = {
        getItem: k => (Object.hasOwn(mem, k) ? mem[k] : null),
        setItem(k, v) {
          const used = Object.entries(mem).reduce((n, [a, b]) => n + (a === k ? 0 : a.length + b.length), 0);
          if (used + k.length + String(v).length > it.room) throw new DOMException('full', 'QuotaExceededError');
          mem[k] = String(v);
        },
        removeItem(k) { delete mem[k]; },
      };
      it.ls = ls; it.flush = () => { onDisk = { ...mem }; };   // Chrome gets round to writing it down
      return openDisk(ls, it.idb, ['plan', 'notes', 'live']);
    },
    idb: {
      open() {
        log.opens++;
        const q = {}; let shut = false;
        if (it.silent) return q;           // never answers: seen in real browsers after a crash
        const conn = {
          objectStoreNames: { contains: () => true }, createObjectStore() {}, close() { shut = true; },
          transaction(name, mode, opts) {
            if (shut || it.idbDown) throw new DOMException('closed', 'InvalidStateError');
            if (mode === 'readwrite') { log.writes++; log.durability = opts && opts.durability; }
            const tx = {}, puts = []; let waiting = 0;
            const later = fn => { waiting++; setImmediate(() => { fn(); if (--waiting === 0) setImmediate(() => { if (waiting) return; if (it.idbDown) { tx.error = new Error('disk'); tx.onabort && tx.onabort(); return; } puts.forEach(r => db.set(r.k, r)); tx.oncomplete && tx.oncomplete(); if (mode === 'readwrite' && it.onwritten) it.onwritten(); }); }); };
            tx.objectStore = () => ({
              get(k) { const r = {}; later(() => { r.result = db.get(k); r.onsuccess && r.onsuccess(); }); return r; },
              getAll() { const r = {}; later(() => { r.result = [...db.values()]; r.onsuccess && r.onsuccess(); }); return r; },
              put(rec) { puts.push(structuredClone(rec)); },
            });
            return tx;
          },
        };
        it.conn = conn; it.dropConnection = () => { shut = true; };
        setImmediate(() => { if (it.idbDown) { q.error = new Error('blocked'); q.onerror && q.onerror(); return; } q.result = conn; q.onsuccess && q.onsuccess(); });
        return q;
      },
    },
  };
  return it;
}

test('a change can be read back at once, and is on the disk once settled() says so', async () => {
  const p = phone(), d = p.boot(); await d.restore();
  d.setItem('notes', 'one');
  assert.equal(d.getItem('notes'), 'one');
  assert.equal(p.ls.getItem('notes'), 'one', 'localStorage too: other tabs and older versions read it');
  assert.equal(await d.settled(), true);
  assert.equal(p.db.get('notes').v, 'one');
  assert.equal(p.log.durability, 'strict', 'told to write through, not just to hand it over');
});

test('killed before Chrome wrote localStorage down: everything is back after a restart', async () => {
  const p = phone(); let d = p.boot(); await d.restore();
  d.setItem('notes', 'old'); p.flush(); await d.settled();
  d.setItem('notes', 'new'); await d.settled();
  d = p.boot();                                             // never flushed: this is the crash
  assert.equal(d.getItem('notes'), 'old', 'what 0.3.13 would have shown');
  assert.equal(await d.restore(), true, 'says something came back, so the page redraws');
  assert.equal(d.getItem('notes'), 'new');
  assert.equal(p.ls.getItem('notes'), 'new');
});

test('a removal survives a crash too: a finished meeting doesn\'t come back as unfinished', async () => {
  const p = phone(); let d = p.boot(); await d.restore();
  d.setItem('live', 'meeting'); p.flush(); await d.settled();
  d.setItem('notes', 'meeting notes'); d.removeItem('live'); await d.settled();
  d = p.boot(); await d.restore();
  assert.equal(d.getItem('live'), null);
  assert.equal(d.getItem('notes'), 'meeting notes');
});

test('changes made together reach the disk together, so a crash can\'t keep one and lose the other', async () => {
  const p = phone(), d = p.boot(); await d.restore(); await d.settled();
  const before = p.log.writes;
  d.removeItem('live'); d.setItem('notes', 'x');
  await d.settled();
  assert.equal(p.log.writes - before, 1);
});

test('nothing newer on the disk: restore() leaves everything alone and says no', async () => {
  const p = phone(); let d = p.boot(); await d.restore();
  d.setItem('plan', 'mine'); p.flush(); await d.settled();
  d = p.boot();
  assert.equal(await d.restore(), false);
  assert.equal(d.getItem('plan'), 'mine');
});

test('the first start after updating the app copies what was already saved', async () => {
  const p = phone(); p.boot(); p.ls.setItem('notes', 'from 0.3.13'); p.flush();
  const d = p.boot();
  assert.equal(await d.restore(), false);
  assert.equal(await d.settled(), true);
  assert.equal(p.db.get('notes').v, 'from 0.3.13');
});

test('changes keep counting up after a crash, so the next one isn\'t mistaken for an old one', async () => {
  const p = phone(); let d = p.boot(); await d.restore();
  for (const v of ['a', 'b', 'c']) { d.setItem('notes', v); await d.settled(); }
  d = p.boot(); await d.restore(); d.setItem('notes', 'd'); await d.settled();
  d = p.boot(); await d.restore();
  assert.equal(d.getItem('notes'), 'd');
});

test('something changed before the disk had been read wins over the older copy on it', async () => {
  const p = phone(); let d = p.boot(); await d.restore();
  for (const v of ['a', 'b', 'c']) { d.setItem('notes', v); await d.settled(); }
  d = p.boot();
  const back = d.restore(); d.setItem('notes', 'just typed'); await back; await d.settled();
  assert.equal(d.getItem('notes'), 'just typed');
  d = p.boot(); await d.restore();
  assert.equal(d.getItem('notes'), 'just typed');
});

test('localStorage full: the value is kept all the same, now and after a restart', async () => {
  const p = phone({ room: 60 }); let d = p.boot(); await d.restore();
  d.setItem('notes', 'short'); p.flush(); await d.settled();
  const long = 'x'.repeat(200);
  d.setItem('notes', long);
  assert.equal(d.getItem('notes'), long);
  assert.equal(await d.settled(), true);
  d = p.boot(); await d.restore();
  assert.equal(d.getItem('notes'), long, 'not the short one localStorage still has');
  p.room = Infinity; d.setItem('notes', long + 'y'); await d.settled();
  assert.equal(p.ls.getItem('notes'), long + 'y', 'back to normal once there\'s room');
});

test('localStorage full and a value removed: it stays removed', async () => {
  const p = phone({ room: 60 }); const d = p.boot(); await d.restore();
  d.setItem('live', 'y'.repeat(300)); d.removeItem('live');
  assert.equal(d.getItem('live'), null);
  await d.settled();
  assert.equal(p.db.get('live').v, null);
});

test('no IndexedDB: works like plain localStorage did, and says so honestly when that\'s full', async () => {
  const p = phone({ room: 60 }); p.idbDown = true;
  const d = p.boot(); assert.equal(await d.restore(), false);
  d.setItem('notes', 'fits'); assert.equal(await d.settled(), true, 'saved, as well as this browser can');
  assert.throws(() => d.setItem('notes', 'z'.repeat(200)), /full/);
  assert.equal(d.getItem('notes'), 'fits');
});

test('full before we know whether IndexedDB works: accepted, then owned up to if it can\'t be kept', async () => {
  const p = phone({ room: 60 }); p.idbDown = true;
  const d = p.boot();
  d.setItem('notes', 'z'.repeat(200));
  assert.equal(await d.settled(), false);
});

test('IndexedDB fails for a while: the change is written when it works again', async () => {
  const p = phone(), d = p.boot(); await d.restore(); await d.settled();
  p.idbDown = true; d.setItem('notes', 'one'); assert.equal(await d.settled(), true, 'localStorage has it');
  p.idbDown = false; d.setItem('plan', 'two'); assert.equal(await d.settled(), true);
  assert.equal(p.db.get('notes').v, 'one'); assert.equal(p.db.get('plan').v, 'two');
});

test('the browser closed the connection: opened again, nothing lost', async () => {
  const p = phone(), d = p.boot(); await d.restore(); await d.settled();
  p.dropConnection(); d.setItem('notes', 'after'); assert.equal(await d.settled(), true);
  assert.equal(p.db.get('notes').v, 'after');
});

test('two tabs: a late write of an older change never replaces a newer one', async () => {
  const p = phone(), a = p.boot(); await a.restore(); const ls = p.ls;
  const b = openDisk(ls, p.idb, ['plan', 'notes', 'live']); await b.restore();
  a.setItem('notes', 'older'); b.setItem('notes', 'newer');
  await b.settled(); await a.settled();
  assert.equal(p.db.get('notes').v, 'newer');
});

test('no localStorage at all (blocked): IndexedDB carries everything', async () => {
  const p = phone(); p.boot();
  let d = openDisk(null, p.idb, ['notes']); await d.restore();
  d.setItem('notes', 'kept'); assert.equal(d.getItem('notes'), 'kept'); assert.equal(await d.settled(), true);
  d = openDisk(null, p.idb, ['notes']); assert.equal(await d.restore(), true); assert.equal(d.getItem('notes'), 'kept');
});

test('works(): yes if either copy can be written, no if neither can', async () => {
  const ok = phone().boot(); await ok.restore(); assert.equal(ok.works(), true);
  const full = phone({ room: 0 }), d = full.boot(); await d.restore(); assert.equal(d.works(), true, 'IndexedDB has room');
  const dead = phone({ room: 0 }); dead.idbDown = true; const e = dead.boot(); await e.restore(); assert.equal(e.works(), false);
});

test('a change made in the very moment a write finishes isn\'t left waiting for the next one', async () => {
  for (let depth = 1; depth <= 12; depth++) {
    const p = phone(), d = p.boot(); await d.restore(); await d.settled();
    p.onwritten = () => { p.onwritten = null; let step = Promise.resolve(); for (let i = 0; i < depth; i++) step = step.then(() => {}); step.then(() => d.setItem('plan', 'squeezed in')); };
    d.setItem('notes', 'x');
    for (let i = 0; i < 20; i++) await new Promise(setImmediate);
    assert.equal((p.db.get('plan') || {}).v, 'squeezed in', `${depth} steps later`);
  }
});

test('IndexedDB never answers: nobody waits for it forever', async () => {
  const p = phone(); p.silent = true; p.boot();
  const d = openDisk(p.ls, p.idb, ['notes'], 20);
  assert.equal(await d.restore(), false);
  d.setItem('notes', 'x'); assert.equal(await d.settled(), true, 'localStorage has it');
});

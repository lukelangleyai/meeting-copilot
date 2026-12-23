/* Storage that survives a crash. Chrome writes localStorage to the disk some seconds after the page is told "saved",
   so a flat battery, a crash or Android clearing memory loses the latest notes. IndexedDB can be told to write through
   before it says done. So localStorage stays the quick copy the app reads, and every change goes to IndexedDB as well.
   Both copies carry a count of changes for each key (localStorage under key + '~'): at the next start, the higher count
   is the newer copy. It also means a full localStorage isn't the end of saving.
   Looks like localStorage (getItem, setItem, removeItem), plus restore(), settled() and works(). */
const NAME = 'smc', STORE = 'kept', COUNT = '~';

export function openDisk(ls, idb, keys, patience = 5000) {
  const counts = new Map();   // key → its newest count this page knows of
  const over = new Map();     // key → a value localStorage has no room for
  const due = new Map();      // key → the change still to be written to IndexedDB
  let noDb = false;           // IndexedDB has been tried and can't be used

  /* ---------- localStorage, which may be full, or blocked altogether ---------- */
  const read = k => { try { return ls.getItem(k); } catch { return null; } };
  const countOf = k => Math.max(counts.get(k) || 0, +read(k + COUNT) || 0);
  function write(k, v, count) {   // the value first: a count without its value would hide the newer copy
    if (v === null) { ls.removeItem(k); over.delete(k); } else { ls.setItem(k, v); over.delete(k); }
    try { ls.setItem(k + COUNT, count); } catch {}
  }
  function change(k, v) {
    const count = countOf(k) + 1;
    try { write(k, v, count); } catch (e) { if (noDb) throw e; over.set(k, v); }
    counts.set(k, count);
    due.set(k, { k, rev: count, v }); start();
  }

  /* ---------- IndexedDB ---------- */
  let opening = null;
  const open = () => opening || (opening = new Promise((res, rej) => {
    const q = idb.open(NAME, 1);
    q.onupgradeneeded = () => q.result.createObjectStore(STORE, { keyPath: 'k' });
    q.onsuccess = () => { const db = q.result; db.onclose = () => { opening = null; }; db.onversionchange = () => { opening = null; db.close(); }; res(db); };
    q.onerror = () => rej(q.error);
  }));
  // A browser can leave IndexedDB unanswered after a crash: don't wait for it for ever.
  const inTime = job => { let timer; return Promise.race([job, new Promise((res, rej) => { timer = setTimeout(() => rej(new Error('no answer')), patience); })]).finally(() => clearTimeout(timer)); };
  // It may also have closed the connection meanwhile: one fresh go.
  async function tryTwice(work) {
    const go = () => inTime(open().then(work));
    try { return await go(); } catch { opening = null; }
    return go();
  }
  const readAll = db => new Promise((res, rej) => {
    const tx = db.transaction(STORE, 'readonly'), q = tx.objectStore(STORE).getAll();
    q.onsuccess = () => res(q.result); tx.onabort = () => rej(tx.error);
  });
  const writeAll = rows => db => new Promise((res, rej) => {
    const tx = db.transaction(STORE, 'readwrite', { durability: 'strict' }), store = tx.objectStore(STORE);
    for (const row of rows) { const q = store.get(row.k); q.onsuccess = () => { if (!q.result || q.result.rev < row.rev) store.put(row); }; }   // another tab may have written a newer one
    tx.oncomplete = () => res(); tx.onabort = () => rej(tx.error);
  });

  // One write at a time, always the latest of each key. Changes made in the same moment go together.
  let writing = null;
  function start() { if (!writing) writing = Promise.resolve().then(writeDue); return writing; }
  async function writeDue() {
    while (due.size) {
      const rows = [...due.values()]; due.clear();
      try { await tryTwice(writeAll(rows)); noDb = false; }
      catch { noDb = true; for (const r of rows) if (!due.has(r.k)) due.set(r.k, r); break; }   // tried again with the next change
    }
    writing = null;   // straight after the last look at what's due, so nothing slips in between
  }

  /* ---------- at the start ---------- */
  // Put back whatever is newer on the disk than in localStorage. True if that changed anything.
  async function restore() {
    let rows; try { rows = await tryTwice(readAll); } catch { noDb = true; return false; }
    const kept = new Map(rows.map(r => [r.k, r])); let changed = false;
    for (const { k, rev, v } of rows) {
      if (rev <= countOf(k)) continue;
      const here = counts.has(k) ? due.get(k) || { v: getItem(k) } : null;
      counts.set(k, rev);
      if (here) change(k, here.v);   // changed since this page opened: that's the one to keep
      else { try { write(k, v, rev); } catch { over.set(k, v); } changed = true; }
    }
    for (const k of keys) {          // newer here, or never copied (the first start after an update)
      const v = getItem(k), rev = countOf(k), old = kept.get(k);
      if (!due.has(k) && (old ? old.rev < rev : v !== null)) due.set(k, { k, rev, v });
    }
    if (due.size) start();
    return changed;
  }

  function getItem(k) { return over.has(k) ? over.get(k) : read(k); }
  return {
    getItem, restore,
    setItem: (k, v) => change(k, String(v)),
    removeItem: k => change(k, null),
    // Resolves when everything so far is written. False only if a value is in neither copy.
    async settled() { await start(); return ![...due.keys()].some(k => over.has(k)); },
    works() { if (!noDb) return true; try { ls.setItem('smc.test', '1'); ls.removeItem('smc.test'); return true; } catch { return false; } },
  };
}

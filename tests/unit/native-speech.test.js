// Android app: the native listening service, seen through the Chrome-shaped speech shim.
import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';

// Just enough browser for the shim
const docListeners = {};
globalThis.window = { addEventListener() {} };
globalThis.document = { visibilityState: 'visible', addEventListener: (t, f) => { docListeners[t] = f; } };

const { makeNativeSpeech, isNative } = await import('../../src/native-speech.js');
const tick = () => new Promise(r => setTimeout(r, 5));

function fakeBridge() {
  const listeners = {}, calls = [], store = [];
  return {
    calls, store, listeners,
    emit: (ev, d) => listeners[ev](d),
    addListener: (plugin, ev, cb) => { assert.equal(plugin, 'Speech'); listeners[ev] = cb; },
    nativePromise: async (plugin, method, opts) => {
      calls.push([method, opts]);
      if (method === 'since') return { run: bridgeRun, lines: store.filter(l => l.seq > (opts.run === bridgeRun ? opts.seq : 0)), running: true };
      if (method === 'start' && bridgeDenies) { const e = new Error('not-allowed'); e.code = 'not-allowed'; throw e; }
      return {};
    }
  };
}
let bridgeDenies = false, bridgeRun = 'r1';
beforeEach(() => { bridgeDenies = false; bridgeRun = 'r1'; });
function memStore() { const m = new Map(); return { getItem: k => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)) }; }

function finals(e) { return Array.from(e.results).filter(r => r.isFinal).map(r => r[0].transcript); }

test('does nothing in a normal browser', () => {
  assert.equal(isNative, false);
});

test('start → onstart, lines arrive as Chrome-style final results, partials as interim', async () => {
  const b = fakeBridge(); const SR = makeNativeSpeech(b, memStore()); const r = new SR();
  const events = []; let started = 0;
  r.onstart = () => started++; r.onresult = e => events.push(e);
  r.lang = 'en-AU'; r.start(); await tick();
  assert.equal(started, 1);
  assert.deepEqual(b.calls[0], ['start', { lang: 'en-AU' }]);
  b.emit('partial', { text: 'how much' });
  assert.equal(events.at(-1).results.length, 1);
  assert.equal(events.at(-1).results[0].isFinal, false);
  b.emit('line', { run: 'r1', seq: 1, text: 'how much is it' });
  b.emit('line', { run: 'r1', seq: 2, text: 'and what do I get' });
  assert.deepEqual(finals(events.at(-1)), ['how much is it', 'and what do I get']);
  assert.equal(events.at(-1).results.length, 2, 'partial cleared once the line is final');
});

test('a starting twice throws, like Chrome', async () => {
  const SR = makeNativeSpeech(fakeBridge(), memStore()); const r = new SR();
  r.start(); assert.throws(() => r.start());
});

test('the same line twice is only used once', async () => {
  const b = fakeBridge(); const SR = makeNativeSpeech(b, memStore()); const r = new SR(); const events = [];
  r.onresult = e => events.push(e); r.start(); await tick();
  b.emit('line', { run: 'r1', seq: 1, text: 'one' }); b.emit('line', { run: 'r1', seq: 1, text: 'one' });
  assert.deepEqual(finals(events.at(-1)), ['one']);
  assert.equal(events.length, 1);
});

test('lines missed while the page was paused are fetched when it comes back', async () => {
  const b = fakeBridge(); const SR = makeNativeSpeech(b, memStore()); const r = new SR(); const events = [];
  r.onresult = e => events.push(e); r.start(); await tick();
  b.emit('line', { run: 'r1', seq: 1, text: 'first' });
  b.store.push({ seq: 1, text: 'first' }, { seq: 2, text: 'said in the background' }, { seq: 3, text: 'also missed' });
  docListeners.visibilitychange(); await tick();
  assert.deepEqual(finals(events.at(-1)), ['first', 'said in the background', 'also missed']);
});

test('a gap in line numbers triggers a catch-up, in order', async () => {
  const b = fakeBridge(); const SR = makeNativeSpeech(b, memStore()); const r = new SR(); const events = [];
  r.onresult = e => events.push(e); r.start(); await tick();
  b.store.push({ seq: 1, text: 'a' }, { seq: 2, text: 'b' }, { seq: 3, text: 'c' });
  b.emit('line', { run: 'r1', seq: 3, text: 'c' }); await tick();
  assert.deepEqual(finals(events.at(-1)), ['a', 'b', 'c']);
});

test('stop() stops the service and ends the recogniser', async () => {
  const b = fakeBridge(); const SR = makeNativeSpeech(b, memStore()); const r = new SR(); let ended = 0;
  r.onend = () => ended++; r.start(); await tick();
  r.stop(); await tick();
  assert.equal(ended, 1);
  assert.ok(b.calls.some(c => c[0] === 'stop'));
  r.stop(); assert.equal(ended, 1, 'second stop does nothing');
});

test('mic refused → not-allowed error, then end', async () => {
  bridgeDenies = true;
  const SR = makeNativeSpeech(fakeBridge(), memStore()); const r = new SR(); const errs = []; let ended = 0;
  r.onerror = e => errs.push(e.error); r.onend = () => ended++;
  r.start(); await tick();
  assert.deepEqual(errs, ['not-allowed']); assert.equal(ended, 1);
});

test('Stop pressed in the notification → "stopped" error and end, without restarting the service', async () => {
  const b = fakeBridge(); const SR = makeNativeSpeech(b, memStore()); const r = new SR(); const errs = []; let ended = 0;
  r.onerror = e => errs.push(e.error); r.onend = () => ended++; r.start(); await tick();
  b.emit('state', { state: 'stopped', detail: 'notification' });
  assert.deepEqual(errs, ['stopped']); assert.equal(ended, 1);
  assert.equal(b.calls.filter(c => c[0] === 'stop').length, 0);
});

test('network trouble is reported the way Chrome reports it', async () => {
  const b = fakeBridge(); const SR = makeNativeSpeech(b, memStore()); const r = new SR(); const errs = [];
  r.onerror = e => errs.push(e.error); r.start(); await tick();
  b.emit('state', { state: 'error', detail: 'network' });
  assert.deepEqual(errs, ['network']);
});

test('the service recovering by itself is passed on, and a call taking the mic says so', async () => {
  const b = fakeBridge(); const SR = makeNativeSpeech(b, memStore()); const r = new SR(); const errs = []; let back = 0;
  r.onerror = e => errs.push(e.error); r.onback = () => back++; r.start(); await tick();
  b.emit('state', { state: 'error', detail: 'busy' });
  b.emit('state', { state: 'error', detail: 'something new' });
  b.emit('state', { state: 'listening' });
  assert.deepEqual(errs, ['busy', 'audio-capture']); assert.equal(back, 1);
});

test('lines fetched later keep the time they were said', async () => {
  const b = fakeBridge(); const SR = makeNativeSpeech(b, memStore()); const r = new SR(); const events = [];
  r.onresult = e => events.push(e); r.start(); await tick();
  b.store.push({ seq: 1, text: 'said earlier', at: 1234 });
  docListeners.visibilitychange(); await tick();
  assert.equal(events.at(-1).results[0].saidAt, 1234);
});

test('reopening the app mid-meeting picks up only lines it has not had', async () => {
  const store = memStore();
  const b1 = fakeBridge(); const SR1 = makeNativeSpeech(b1, store); const r1 = new SR1(); const e1 = [];
  r1.onresult = e => e1.push(e); r1.start(); await tick();
  b1.emit('line', { run: 'r1', seq: 1, text: 'before the swipe' });
  // app swiped away; the service kept listening and heard two more lines
  const b2 = fakeBridge(); b2.store.push({ seq: 1, text: 'before the swipe' }, { seq: 2, text: 'while away' }, { seq: 3, text: 'still away' });
  const SR2 = makeNativeSpeech(b2, store); const r2 = new SR2(); const e2 = [];
  r2.onresult = e => e2.push(e); r2.start(); await tick();
  assert.deepEqual(finals(e2.at(-1)), ['while away', 'still away']);
});

test('a new listening run starts its numbering again', async () => {
  const store = memStore();
  const b = fakeBridge(); const SR = makeNativeSpeech(b, store); const r = new SR(); const ev = [];
  r.onresult = e => ev.push(e); r.start(); await tick();
  b.emit('line', { run: 'r1', seq: 5, text: 'old meeting' });
  r.stop(); await tick();
  bridgeRun = 'r2'; b.store.length = 0; b.store.push({ seq: 6, text: 'new meeting' });
  const r2 = new SR(); const ev2 = []; r2.onresult = e => ev2.push(e); r2.start(); await tick();
  b.emit('line', { run: 'r2', seq: 6, text: 'new meeting' }); await tick();
  assert.deepEqual(finals(ev2.at(-1)), ['new meeting']);
});

test('hints from the plan go to the service with start; none set, none sent', async () => {
  const b = fakeBridge(); const SR = makeNativeSpeech(b, memStore());
  const r = new SR(); r.hints = ['31a', '12 Example St']; r.start(); await tick();
  assert.deepEqual(b.calls[0], ['start', { lang: 'en-AU', hints: ['31a', '12 Example St'] }]);
  r.stop(); await tick();
  const r2 = new SR(); r2.start(); await tick();
  assert.deepEqual(b.calls.filter(c => c[0] === 'start')[1], ['start', { lang: 'en-AU' }]);
});

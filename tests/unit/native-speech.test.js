// Android app: the native listening service, seen through the Chrome-shaped speech shim.
import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';

// Just enough browser for the shim
const docListeners = {};
const winListeners = {};
globalThis.window = { addEventListener: (t, f) => { winListeners[t] = f; } };
globalThis.document = { visibilityState: 'visible', addEventListener: (t, f) => { docListeners[t] = f; } };

const { makeNativeSpeech, isNative } = await import('../../src/native-speech.js');
const tick = () => new Promise(r => setTimeout(r, 5));

// Stands in for the listening service: one meeting (key), one run of it, its numbered lines, and a stop that can take a while.
function fakeBridge() {
  const listeners = {}, calls = [], store = [];
  const b = {
    calls, store, listeners, key: null, running: true, stopping: null,
    said: method => calls.filter(c => c[0] === method),
    emit: (ev, d) => listeners[ev](d),
    addListener: (plugin, ev, cb) => { assert.equal(plugin, 'Speech'); listeners[ev] = cb; },
    nativePromise: async (plugin, method, opts) => {
      calls.push([method, opts]);
      if (method === 'since') {
        const mine = b.key === null || opts.key === b.key;
        return { run: mine ? bridgeRun : '', mine, running: b.running, lines: mine ? store.filter(l => l.seq > (opts.run === bridgeRun ? opts.seq : 0)) : [] };
      }
      if (method === 'start' && bridgeDenies) { const e = new Error(bridgeDenies); e.code = bridgeDenies; throw e; }
      if (method === 'stop' && b.stopping) await b.stopping;
      return {};
    }
  };
  return b;
}
let bridgeDenies = '', bridgeRun = 'r1';
beforeEach(() => { bridgeDenies = ''; bridgeRun = 'r1'; });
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
  assert.deepEqual(b.calls[0], ['start', { lang: 'en-AU', key: '' }]);
  b.emit('state', { state: 'listening' });
  assert.equal(started, 1);
  b.emit('partial', { text: 'how much' });
  assert.equal(events.at(-1).results.length, 1);
  assert.equal(events.at(-1).results[0].isFinal, false);
  b.emit('line', { run: 'r1', seq: 1, text: 'how much is it' });
  b.emit('line', { run: 'r1', seq: 2, text: 'and what do I get' });
  assert.deepEqual(finals(events.at(-1)), ['how much is it', 'and what do I get']);
  assert.equal(events.at(-1).results.length, 2, 'partial cleared once the line is final');
});

test('asked to listen is not listening: "started" waits until the phone says so, or a word proves it', async () => {
  const b = fakeBridge(); const SR = makeNativeSpeech(b, memStore()); const r = new SR(); const log = [];
  r.onstart = () => log.push('start'); r.onback = () => log.push('back'); r.onresult = () => log.push('words'); r.start(); await tick();
  assert.deepEqual(log, []);
  b.emit('state', { state: 'listening' }); b.emit('state', { state: 'listening' });   // the second: it got going again by itself
  assert.deepEqual(log, ['start', 'back']);
  r.stop(); await tick(); log.length = 0; r.start(); await tick();
  b.emit('partial', { text: 'so how' });
  assert.deepEqual(log, ['start', 'words']);
});

test('no internet: a recogniser that needs it says it is ready, but isn’t believed until it hears something', async () => {
  const b = fakeBridge(); const SR = makeNativeSpeech(b, memStore()); const r = new SR(); const log = [];
  r.onstart = () => log.push('start'); r.onback = () => log.push('back'); r.onerror = e => log.push(e.error);
  Object.defineProperty(globalThis.navigator, 'onLine', { value: false, configurable: true });
  try {
    r.start(); await tick();
    b.emit('state', { state: 'listening', detail: 'online' }); assert.deepEqual(log, []);
    b.emit('state', { state: 'error', detail: 'language' }); b.emit('state', { state: 'listening', detail: 'online' });
    assert.deepEqual(log, ['network']);
    b.emit('partial', { text: 'so how' }); assert.deepEqual(log, ['network', 'start'], 'this phone can hear without it');
    b.emit('state', { state: 'error', detail: 'network' }); b.emit('state', { state: 'listening', detail: 'online' });
    assert.deepEqual(log, ['network', 'start', 'network']);
    Object.defineProperty(globalThis.navigator, 'onLine', { value: true, configurable: true }); winListeners.online();
    assert.deepEqual(log, ['network', 'start', 'network', 'back'], 'the internet is back, and it was ready all along');
    winListeners.online(); assert.equal(log.length, 4, 'once');
    b.emit('state', { state: 'error', detail: 'network' }); winListeners.online(); assert.equal(log.length, 5, 'not ready: wait for it to say so');
    Object.defineProperty(globalThis.navigator, 'onLine', { value: false, configurable: true });
    r.stop(); await tick(); log.length = 0; r.start(); await tick();
    b.emit('state', { state: 'listening', detail: '' }); assert.deepEqual(log, ['start'], 'nor does the phone’s own recogniser need it');
  } finally { delete globalThis.navigator.onLine; }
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
  assert.equal(b.said('stop').length, 1);
  r.stop(); assert.equal(ended, 1, 'second stop does nothing');
});

test('mic refused → not-allowed error, then end', async () => {
  bridgeDenies = 'not-allowed';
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
  assert.equal(b.said('stop').length, 0);
});

test('the service dying by itself → end, so it can be started again; and it says so', async () => {
  const b = fakeBridge(); const SR = makeNativeSpeech(b, memStore()); const r = new SR(); const log = [];
  r.onerror = e => log.push(e.error); r.onend = () => log.push('end'); r.start(); await tick(); b.emit('state', { state: 'listening' });
  b.emit('state', { state: 'stopped', detail: '' });
  assert.deepEqual(log, ['service', 'end']); r.start(); await tick();
  assert.equal(b.said('start').length, 2);
});

test('a new start waits until the last one has let go of the mic, and is not ended by it', async () => {
  const b = fakeBridge(); const SR = makeNativeSpeech(b, memStore()); let gone; const log = [];
  const r1 = new SR(); r1.start(); await tick(); b.emit('state', { state: 'listening' });
  b.stopping = new Promise(res => { gone = res; });
  r1.abort(); const r2 = new SR(); r2.onend = () => log.push('end'); r2.onstart = () => log.push('start'); r2.onresult = () => log.push('words'); r2.start(); await tick();
  assert.equal(b.said('start').length, 1, 'still shutting down');
  b.emit('partial', { text: 'the tail of the last one' }); b.emit('state', { state: 'listening' }); b.emit('state', { state: 'stopped', detail: '' });
  assert.deepEqual(log, []);
  gone(); await tick();
  assert.equal(b.said('start').length, 2);
  b.emit('state', { state: 'listening' }); assert.deepEqual(log, ['start']);
});

test('stopped again before it got going: the mic never comes on', async () => {
  const b = fakeBridge(); const SR = makeNativeSpeech(b, memStore()); let gone;
  const r1 = new SR(); r1.start(); await tick(); b.stopping = new Promise(res => { gone = res; });
  r1.stop(); const r2 = new SR(); r2.start(); r2.stop(); gone(); await tick();
  assert.equal(b.said('start').length, 1);
});

test('Android will not turn the mic on from the background: says it is not hearing, and ends', async () => {
  bridgeDenies = 'background';
  const SR = makeNativeSpeech(fakeBridge(), memStore()); const r = new SR(); const errs = []; let ended = 0;
  r.onerror = e => errs.push(e.error); r.onend = () => ended++; r.start(); await tick();
  assert.deepEqual([errs, ended], [['service'], 1]);
});

test('a line heard before the page was back in its meeting is fetched, not lost', async () => {
  const store = memStore(); store.setItem('smc.native.v1', '{"run":"r1","seq":0}');   // the same run as before the page went
  const b = fakeBridge(); const SR = makeNativeSpeech(b, store); const line = { run: 'r1', seq: 1, text: 'said while it loaded' };
  b.store.push(line); b.emit('line', line);   // nothing is attached yet
  const r = new SR(); const events = []; r.onresult = e => events.push(e); r.start(); await tick();
  assert.deepEqual(finals(events.at(-1)), ['said while it loaded']);
});

test('what was heard in one meeting never turns up in the next', async () => {
  const b = fakeBridge(); const SR = makeNativeSpeech(b, memStore()); b.key = 'm1';
  const r1 = new SR(); r1.key = 'm1'; r1.start(); await tick();
  b.emit('line', { key: 'm1', run: 'r1', seq: 1, text: 'first client' }); r1.stop(); await tick();
  b.store.push({ seq: 1, text: 'first client' }, { seq: 2, text: 'their last words' });   // came in just after End
  const r2 = new SR(); const events = []; r2.key = 'm2'; r2.onresult = e => events.push(e); r2.start(); await tick();
  assert.equal(b.said('start')[1][1].key, 'm2'); assert.ok(b.said('since').at(-1)[1].key === 'm2');
  b.emit('line', { key: 'm1', run: 'r1', seq: 2, text: 'their last words' });
  assert.deepEqual(events, []);
  b.key = 'm2'; bridgeRun = 'r2'; b.store.length = 0; b.store.push({ seq: 3, text: 'second client' });
  b.emit('line', { key: 'm2', run: 'r2', seq: 3, text: 'second client' }); await tick();
  assert.deepEqual(finals(events.at(-1)), ['second client']);
});

test('opening the app: what the service heard while the page was gone comes back once, for that meeting only', async () => {
  const b = fakeBridge(); const SR = makeNativeSpeech(b, memStore()); b.key = 'm1'; b.running = false;
  b.store.push({ seq: 1, text: 'one', at: 111 }, { seq: 2, text: 'two', at: 222 });
  assert.deepEqual(await SR.unheard('m2'), { running: false, mine: false, lines: [] });
  assert.deepEqual(await SR.unheard('m1'), { running: false, mine: true, lines: [{ text: 'one', at: 111 }, { text: 'two', at: 222 }] });
  assert.deepEqual((await SR.unheard('m1')).lines, []);
});

test('…but while it is still listening they are left for the meeting to pick up as it carries on', async () => {
  const b = fakeBridge(); const SR = makeNativeSpeech(b, memStore()); b.key = 'm1'; b.store.push({ seq: 1, text: 'one' });
  assert.deepEqual(await SR.unheard('m2'), { running: true, mine: false, lines: [] });
  assert.deepEqual(await SR.unheard('m1'), { running: true, mine: true, lines: [] });
  const r = new SR(); const events = []; r.key = 'm1'; r.onresult = e => events.push(e); r.start(); await tick();
  assert.deepEqual(finals(events.at(-1)), ['one']);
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
  b.emit('state', { state: 'error', detail: 'something new' });   // not "check it's plugged in": this is a phone
  b.emit('state', { state: 'listening' }); b.emit('state', { state: 'listening' });
  assert.deepEqual(errs, ['busy', 'service']); assert.equal(back, 1);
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
  assert.deepEqual(b.calls[0], ['start', { lang: 'en-AU', key: '', hints: ['31a', '12 Example St'] }]);
  r.stop(); await tick();
  const r2 = new SR(); r2.start(); await tick();
  assert.deepEqual(b.said('start')[1], ['start', { lang: 'en-AU', key: '' }]);
});

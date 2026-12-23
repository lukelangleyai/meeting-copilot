// The listener: one recogniser at a time, restarts by itself, and never lets an old one speak.
import { test, mock } from 'node:test';
import assert from 'node:assert/strict';
import { makeListener } from '../../src/listen.js';

mock.timers.enable({ apis: ['setTimeout', 'setInterval', 'Date'], now: 1e12 });
const flush = async () => { for (let i = 0; i < 12; i++) await Promise.resolve(); };
// Small steps: Node's fake clock jumps to the end of a tick before running what was due inside it.
const tick = async ms => { for (let left = ms; left > 0; left -= 250) { mock.timers.tick(Math.min(250, left)); await flush(); } };

function setup({ native = false, stuck = false, perm = '', askMic } = {}) {
  const made = [], log = [], lines = [], partials = [];
  class SR {
    constructor() { this.running = false; this.starts = 0; made.push(this); }
    start() { if (this.running) throw new Error('InvalidStateError'); this.running = true; this.starts++; if (!stuck) setTimeout(() => this.onstart && this.onstart({}), 0); }
    stop() { this.running = false; this.stopped = true; }
    abort() { this.running = false; this.aborted = true; }
    end() { this.running = false; this.onend && this.onend({}); }
    fail(error) { this.onerror && this.onerror({ error }); }
    hear(...rs) { this.onresult({ results: rs.map(([t, f, at]) => Object.assign([{ transcript: t }], { isFinal: f, at })) }); }
  }
  SR.native = native;
  const l = makeListener({ SR, onLine: (t, o) => lines.push([t, o.lastFinal, o.at]), onPartial: t => partials.push(t), onState: s => log.push(s), askState: async () => perm, askMic });
  return { l, made, log, lines, partials, SR };
}

test('start → starting, on; lines come once each, partials as they change', async () => {
  const { l, made, log, lines, partials } = setup();
  l.start({ hints: ['x'] }); await flush(); await tick(1);
  assert.deepEqual(log, ['starting', 'on']);
  const r = made[0];
  r.hear(['how mu', false]); r.hear(['how much is it', true]);
  r.hear(['how much is it', true], ['and', false]);   // Chrome sends the old one again
  assert.deepEqual(lines, [['how much is it', '', undefined]]);
  assert.deepEqual(partials, ['how mu', '', 'and']);
  l.stop();
});

test('a result that lands after stop() is ignored', async () => {
  const { l, made, lines, partials, log } = setup();
  l.start(); await flush(); await tick(1);
  const r = made[0], late = r.onresult, end = r.onend, err = r.onerror;
  l.stop(); const n = log.length;
  late({ results: [Object.assign([{ transcript: 'too late' }], { isFinal: true })] }); end({}); err({ error: 'network' });
  await tick(10000);
  assert.deepEqual([lines, partials, log.length - n, made.length], [[], [], 0, 1]);
});

test('stops after a quiet spell: starts again, still "on", same recogniser', async () => {
  const { l, made, log } = setup();
  l.start(); await flush(); await tick(3000);
  made[0].fail('no-speech'); made[0].end(); await tick(260);
  assert.equal(made[0].starts, 2); assert.equal(made.length, 1);
  assert.deepEqual([...new Set(log)], ['starting', 'on']);
  l.stop();
});

test('no internet: backs off, no flicker to "on", and recovers when it hears something', async () => {
  const { l, made, log } = setup();
  l.start(); await flush(); await tick(3000);
  for (let i = 0; i < 4; i++) { made[0].fail('network'); made[0].end(); await tick(3001); }   // each restart "starts", then fails
  const after = log.slice(log.indexOf('offline'));
  assert.ok(after.every(s => s === 'offline'), after.join());
  assert.ok(made[0].starts <= 5, 'not hammering: ' + made[0].starts);
  made[0].hear(['hello', true]);
  assert.equal(log.at(-1), 'on');
  l.stop();
});

test('back for good without a word said: "on" after a couple of seconds', async () => {
  const { l, made, log } = setup();
  l.start(); await flush(); await tick(3000);
  made[0].fail('network'); made[0].end(); await tick(1001);
  assert.equal(log.at(-1), 'offline'); await tick(2600);
  assert.equal(log.at(-1), 'on'); l.stop();
});

test('a recogniser that never starts is thrown away for a new one, for as long as it takes', async () => {
  const { l, made, log } = setup({ stuck: true });
  l.start(); await flush();
  for (let i = 0; i < 5; i++) await tick(9100);
  assert.ok(made.length >= 4, 'fresh ones: ' + made.length);
  assert.equal(log.at(-1), 'retry');
  assert.equal(made.filter(r => r.running).length <= 1, true, 'never two at once');
  l.stop();
});

test('waiting for "allow the mic?" is not a failure', async () => {
  const { l, made, log } = setup({ stuck: true, perm: 'prompt' });
  l.start(); await flush(); await tick(30000);
  assert.equal(made.length, 1); assert.deepEqual(log, ['starting', 'asking']);
  made[0].onstart({}); assert.equal(log.at(-1), 'on'); l.stop();
});

test('the app asks Android for the mic first, however long that takes, and only then turns it on', async () => {
  let answer; const { l, made, log } = setup({ native: true, perm: 'prompt', askMic: () => new Promise(r => { answer = r; }) });
  l.start(); await flush(); await tick(600000);
  assert.deepEqual([made.length, made[0].starts, log.at(-1)], [1, 0, 'asking']);
  answer('granted'); await flush(); await tick(1);
  assert.equal(made[0].starts, 1); assert.deepEqual(log, ['starting', 'asking', 'starting', 'on']); l.stop();
});

test('…says no: blocked, and it never starts; ended while asking: nor then', async () => {
  const no = setup({ native: true, perm: 'denied', askMic: async () => 'denied' });
  no.l.start(); await flush(); await tick(20000);
  assert.deepEqual([no.log.at(-1), no.l.wanted, no.made[0].starts], ['blocked', false, 0]);
  let answer; const late = setup({ native: true, perm: 'prompt', askMic: () => new Promise(r => { answer = r; }) });
  late.l.start(); await flush(); late.l.stop(); answer('granted'); await flush(); await tick(20000);
  assert.equal(late.made[0].starts, 0);
});

test('already allowed: the app doesn\'t ask again', async () => {
  let asked = 0; const { l, log } = setup({ native: true, perm: 'granted', askMic: async () => { asked++; return 'granted'; } });
  l.start(); await flush(); await tick(1);
  assert.deepEqual([asked, log], [0, ['starting', 'on']]); l.stop();
});

test('the app\'s service keeps trying by itself: no flicker to "on" between tries, and "on" once it lasts', async () => {
  const { l, made, log } = setup({ native: true });
  l.start(); await flush(); await tick(3000);
  for (let i = 0; i < 4; i++) { made[0].fail('network'); await tick(1000); made[0].onback(); await tick(800); }   // ready again, then the same trouble
  assert.deepEqual(log.slice(2), Array(4).fill('offline'));
  await tick(2000); assert.equal(log.at(-1), 'on'); assert.equal(made.length, 1); l.stop();
});

test('the app\'s recogniser gets longer to start than a browser\'s', async () => {
  const { l, made } = setup({ native: true, stuck: true });
  l.start(); await flush(); await tick(14000); assert.equal(made.length, 1);
  await tick(3000); assert.equal(made.length, 2); l.stop();
});

test('blocked: says so, stops trying, and start() tries again', async () => {
  const { l, made, log } = setup();
  l.start(); await flush(); await tick(1);
  made[0].fail('not-allowed'); made[0].end(); await tick(20000);
  assert.equal(log.at(-1), 'blocked'); assert.equal(l.wanted, false); assert.equal(made.length, 1);
  l.start(); await flush(); await tick(1);
  assert.equal(log.at(-1), 'on'); l.stop();
});

test('quiet for a minute and a half in a browser: a fresh start; never in the Android app', async () => {
  const web = setup(); web.l.start(); await flush(); await tick(110000);
  assert.ok(web.made.length >= 2); web.l.stop();
  const app = setup({ native: true }); app.l.start(); await flush(); await tick(600000);
  assert.equal(app.made.length, 1); app.l.stop();
});

test('no speech recognition at all', async () => {
  const log = []; makeListener({ SR: undefined, onState: s => log.push(s) }).start();
  assert.deepEqual(log, ['none']);
});

test('stop leaves no timers behind', async () => {
  const { l, made } = setup(); l.start(); await flush(); await tick(1); l.stop();
  await tick(300000); assert.equal(made.length, 1); assert.equal(made[0].starts, 1);
});

test('the app: once the service has said what is wrong, it is left to try again by itself (no mic off and on)', async () => {
  const { l, made, log } = setup({ native: true, stuck: true });
  l.start(); await flush(); await tick(3000);
  made[0].fail('network'); await tick(120000);
  assert.deepEqual([made.length, made[0].aborted, log.at(-1)], [1, undefined, 'offline']);
  made[0].onback({}); await tick(3000); assert.equal(log.at(-1), 'on');
  l.stop();
});

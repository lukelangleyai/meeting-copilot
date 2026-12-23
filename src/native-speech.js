/* In the Android app, listening runs in a native background service, so it carries on while another app is
   in front or the screen is off. This file makes that service look like Chrome's SpeechRecognition, so the
   rest of the app works the same in Chrome and in the Android app. In Chrome it does nothing.

   The service numbers its lines and knows which meeting (key) they were heard in. If the page was paused, reloaded or
   closed and missed some, they're fetched when it comes back: each once, and only ever into their own meeting. */

const cap = typeof window !== 'undefined' ? window.Capacitor : undefined;
export const isNative = !!(cap && typeof cap.isNativePlatform === 'function' && cap.isNativePlatform());

function result(text, isFinal, saidAt) {
  const alt = { transcript: text, confidence: 1 };
  return Object.assign([alt], { isFinal, saidAt });   // saidAt: for lines fetched later (not "at": arrays have one of those)
}

const STOP_WAIT = 3000;   // the service answers once the mic is off; don't wait for ever
// Why it can't hear, in the words listen.js knows. Anything else is "it's trying again". Google's recogniser says it
// doesn't know the language when what it's missing is the internet.
const why = detail => ['not-allowed', 'network', 'busy'].includes(detail) ? detail : detail === 'language' && navigator.onLine === false ? 'network' : 'service';

export function makeNativeSpeech(bridge, store = globalThis.localStorage) {
  let current = null;                 // the recogniser that's running, if any
  let stopping = Promise.resolve();   // the service letting go of the mic. The next start waits for it
  // Where the page is up to in the service's numbered lines. Kept across app restarts, so reopening the app
  // mid-meeting (the service kept listening) picks up only lines it hasn't had. A new run starts from 0.
  const KEY = 'smc.native.v1';
  let pos = { run: '', seq: 0 };
  try { const p = JSON.parse(store.getItem(KEY)); if (p && typeof p.run === 'string' && Number.isFinite(p.seq)) pos = p; } catch (e) {}
  const keep = () => { try { store.setItem(KEY, JSON.stringify(pos)); } catch (e) {} };

  const call = (method, opts = {}) => bridge.nativePromise('Speech', method, opts);
  const since = key => call('since', { key, run: pos.run, seq: pos.seq });

  function take(run, lines) {   // [{ seq, text, at }] from a run → the ones not had yet, in order
    if (run !== pos.run) pos = { run, seq: 0 };
    const fresh = [];
    for (const l of lines.slice().sort((a, b) => a.seq - b.seq)) if (l.seq > pos.seq) { pos.seq = l.seq; fresh.push(l); }
    keep(); return fresh;
  }
  function hand(run, lines) {
    const fresh = take(run, lines); if (!fresh.length) return;
    current._finals.push(...fresh.map(l => result(String(l.text), true, l.at))); current._partial = '';
    current._sure(); current._emit();
  }
  async function catchUp() {
    const mine = current; if (!mine) return;
    try { const r = await since(mine.key); if (current === mine) hand(String(r.run || ''), r.lines || []); } catch (e) {}
  }

  // What the service says only counts once this recogniser has been started: before that it's the last one, shutting down.
  const mine = f => d => { if (current && current._asked) f(d || {}); };
  bridge.addListener('Speech', 'line', mine(d => {
    if (d.key !== undefined && d.key !== current.key) return;   // another meeting's last words
    if (d.run !== pos.run || d.seq > pos.seq + 1) catchUp();    // a new run, or a gap: fetch what was missed
    else hand(d.run, [d]);
  }));
  bridge.addListener('Speech', 'partial', mine(d => { if (d.text) current._sure(); current._partial = String(d.text || ''); current._emit(); }));
  let held = false;   // it says it's ready, but it needs the internet and there isn't any. A word would prove it
  const ready = () => { held = false; if (!current._sure() && current.onback) current.onback(); };   // or it got going again by itself
  window.addEventListener('online', () => { if (held && current) ready(); });
  bridge.addListener('Speech', 'state', mine(d => {
    if (d.state === 'listening') { if (d.detail === 'online' && navigator.onLine === false) held = true; else ready(); }
    if (d.state === 'error') { held = false; current._error(why(d.detail)); }
    if (d.state === 'stopped') {   // Stop was tapped in the notification, or Android shut it down
      const r = current; r._error(d.detail === 'notification' ? 'stopped' : 'service'); r._end(false);
    }
  }));
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') catchUp(); });

  return class NativeSpeechRecognition {
    static native = true;
    // The app has just opened: is the service still listening, and is it to this meeting (mine)? If it has stopped, here's
    // what it heard that the page never got. If not, those lines come when the meeting carries on (start).
    static async unheard(key) {
      const r = await since(key), lines = r.running || !r.mine ? [] : take(String(r.run || ''), r.lines || []);
      return { running: !!r.running, mine: !!r.mine, lines: lines.map(l => ({ text: String(l.text), at: +l.at || Date.now() })) };
    }
    constructor() {
      this.lang = 'en-AU'; this.continuous = true; this.interimResults = true;
      this.key = '';     // which meeting this is
      this.hints = [];   // words to listen out for (names, house numbers): passed to Android's recogniser
      this.onstart = this.onresult = this.onerror = this.onend = this.onback = null;
      this._on = this._asked = this._heard = false; this._finals = []; this._partial = '';
    }
    start() {
      if (this._on) throw new Error('InvalidStateError: already started');   // same as Chrome
      this._on = true; this._asked = this._heard = false; this._finals = []; this._partial = '';
      current = this; held = false;
      const opts = { lang: this.lang, key: this.key, ...(this.hints && this.hints.length ? { hints: this.hints.slice(0, 40).map(String) } : {}) };
      stopping.then(async () => {
        if (current !== this) return;   // stopped again before it got going
        this._asked = true; await call('start', opts);
        if (current === this) catchUp();
      }).catch(e => {
        if (current !== this) return;
        this._error(/not-allowed/.test(String(e && (e.code || e.message))) ? 'not-allowed' : 'service'); this._end(false);
      });
    }
    stop() { this._end(true); }
    abort() { this._end(true); }
    // Asked to listen isn't listening. It counts from when the phone says so, or a word comes in. True the first time.
    _sure() { if (this._heard) return false; this._heard = true; if (this.onstart) this.onstart(); return true; }
    _emit() {
      if (!this.onresult) return;
      const results = this._finals.slice();
      if (this._partial) results.push(result(this._partial, false));
      this.onresult({ results });
    }
    _error(error) { this.onerror && this.onerror({ error }); }
    _end(stopService) {
      if (!this._on) return;
      this._on = false;
      if (current === this) current = null;
      if (stopService && this._asked) stopping = new Promise(done => {
        const t = setTimeout(done, STOP_WAIT); call('stop').catch(() => {}).then(() => { clearTimeout(t); done(); });
      });
      this.onend && this.onend();
    }
  };
}

if (isNative) window.SpeechRecognition = makeNativeSpeech(cap);
// Android's own question about the microphone (and the "Notes running" notification). → 'granted', 'prompt' or 'denied'.
const answer = r => { const m = r && r.microphone; return m === 'granted' || m === 'denied' ? m : 'prompt'; };
export const micAllowed = () => cap.nativePromise('Speech', 'checkPermissions', {}).then(answer);
export const askForMic = () => cap.nativePromise('Speech', 'requestPermissions', { permissions: ['microphone', 'notifications'] }).then(answer);
export const stopNative = () => cap.nativePromise('Speech', 'stop', {}).catch(() => {});

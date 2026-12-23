/* In the Android app, listening runs in a native background service, so it carries on while another app is
   in front or the screen is off. This file makes that service look like Chrome's SpeechRecognition, so the
   rest of the app works the same in Chrome and in the Android app. In Chrome it does nothing.

   Lines are numbered by the service. If the page was paused in the background and missed some, they're
   fetched again when it comes back, and duplicates are dropped by number. */

const cap = typeof window !== 'undefined' ? window.Capacitor : undefined;
export const isNative = !!(cap && typeof cap.isNativePlatform === 'function' && cap.isNativePlatform());

function result(text, isFinal, saidAt) {
  const alt = { transcript: text, confidence: 1 };
  return Object.assign([alt], { isFinal, saidAt });   // saidAt: for lines fetched later (not "at": arrays have one of those)
}

export function makeNativeSpeech(bridge, store = globalThis.localStorage) {
  let current = null;   // the recogniser that's running, if any
  // Where the page is up to in the service's numbered lines. Kept across app restarts, so reopening the app
  // mid-meeting (the service kept listening) picks up only lines it hasn't had. A new run starts from 0.
  const KEY = 'smc.native.v1';
  let pos = { run: '', seq: 0 };
  try { const p = JSON.parse(store.getItem(KEY)); if (p && typeof p.run === 'string' && Number.isFinite(p.seq)) pos = p; } catch (e) {}
  const keep = () => { try { store.setItem(KEY, JSON.stringify(pos)); } catch (e) {} };

  const call = (method, opts = {}) => bridge.nativePromise('Speech', method, opts);

  function take(run, lines) {   // [{ seq, text, at }] from run → new finals, in order, each once
    if (run !== pos.run) pos = { run, seq: 0 };
    let added = false;
    for (const l of lines.slice().sort((a, b) => a.seq - b.seq)) {
      if (l.seq <= pos.seq) continue;
      pos.seq = l.seq;
      if (current) { current._finals.push(result(String(l.text), true, l.at)); added = true; }
    }
    keep();
    if (added) { current._partial = ''; current._emit(); }
  }

  async function catchUp() {
    if (!current) return;
    try { const r = await call('since', { run: pos.run, seq: pos.seq }); take(String(r.run || ''), r.lines || []); } catch (e) {}
  }

  bridge.addListener('Speech', 'line', d => {
    if (d.run !== pos.run || d.seq > pos.seq + 1) catchUp();   // a new run, or a gap: fetch what was missed
    else take(d.run, [d]);
  });
  bridge.addListener('Speech', 'partial', d => { if (current) { current._partial = String(d.text || ''); current._emit(); } });
  bridge.addListener('Speech', 'state', d => {
    if (!current) return;
    if (d.state === 'listening' && current.onback) current.onback();   // the service got going again by itself
    if (d.state === 'error') current._error(['not-allowed', 'network', 'busy'].includes(d.detail) ? d.detail : 'audio-capture');
    if (d.state === 'stopped' && d.detail === 'notification') { current._error('stopped'); current._end(false); }
  });
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') catchUp(); });

  return class NativeSpeechRecognition {
    static native = true;
    constructor() {
      this.lang = 'en-AU'; this.continuous = true; this.interimResults = true;
      this.hints = [];   // words to listen out for (names, house numbers): passed to Android's recogniser
      this.onstart = this.onresult = this.onerror = this.onend = this.onback = null;
      this._on = false; this._finals = []; this._partial = '';
    }
    start() {
      if (this._on) throw new Error('InvalidStateError: already started');   // same as Chrome
      this._on = true; this._finals = []; this._partial = '';
      current = this;
      // Say "started" straight away: the first run shows Android's mic permission prompt, which can take longer
      // than the app's 6-second "did it start?" check. A refusal still arrives as an error below.
      setTimeout(() => { if (current === this && this.onstart) this.onstart(); }, 0);
      call('start', this.hints && this.hints.length ? { lang: this.lang, hints: this.hints.slice(0, 40).map(String) } : { lang: this.lang }).then(
        () => { if (current === this) catchUp(); },
        e => { this._error(/not-allowed/.test(String(e && (e.code || e.message))) ? 'not-allowed' : 'audio-capture'); this._end(false); });
    }
    stop() { this._end(true); }
    abort() { this._end(true); }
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
      if (stopService) call('stop').catch(() => {});
      this.onend && this.onend();
    }
  };
}

if (isNative) window.SpeechRecognition = makeNativeSpeech(cap);
// Is the service listening right now? (It can outlive the page.) And: turn it off.
export const nativeRunning = () => cap.nativePromise('Speech', 'since', { run: '', seq: 0 }).then(r => !!(r && r.running)).catch(() => false);
export const stopNative = () => cap.nativePromise('Speech', 'stop', {}).catch(() => {});

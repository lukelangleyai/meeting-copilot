// Fake Web Speech API, injected before the page loads (page.addInitScript).
// Headless Chromium crashes on the real SpeechRecognition, and a test can't talk into a mic anyway.
// It behaves like Chrome's continuous recogniser: one results list per session, interim results replaced by their final,
// and a half-heard phrase still arrives as a final result a moment after stop().
//
// Drive it from a test with:
//   window.__speech.say('how much is it')            final result
//   window.__speech.say('how much', { final: false }) interim (partial) result
//   window.__speech.error('not-allowed')              recogniser error
//   window.__speech.silence()                         Chrome stopping after silence (the app should restart it)
(() => {
  const ctl = { instances: [], starts: 0, mode: 'fake' };
  class FakeSpeechRecognition {
    constructor() {
      this.lang = ''; this.continuous = false; this.interimResults = false;
      this.onstart = this.onresult = this.onerror = this.onend = null;
      this.running = false; this.results = [];
      ctl.instances.push(this);
    }
    start() {
      if (this.running) throw new DOMException('already started', 'InvalidStateError');
      this.running = true; this.results = []; ctl.starts++;
      setTimeout(() => this.onstart && this.onstart(new Event('start')), 0);
    }
    stop() {
      const last = this.results[this.results.length - 1];
      if (this.running && last && !last.isFinal) setTimeout(() => this._push(last[0].transcript, true), 0);
      this._end();
    }
    abort() { this._end(); }
    _end() {
      if (!this.running) return;
      this.running = false;
      setTimeout(() => this.onend && this.onend(new Event('end')), 0);
    }
    _push(text, final) {
      const last = this.results[this.results.length - 1];
      const r = Object.assign([{ transcript: text, confidence: 0.9 }], { isFinal: final });
      if (last && !last.isFinal) this.results[this.results.length - 1] = r; else this.results.push(r);
      this.onresult && this.onresult({ resultIndex: this.results.length - 1, results: this.results.slice() });
    }
  }
  const live = () => {
    const r = [...ctl.instances].reverse().find(x => x.running);
    if (!r) throw new Error('fake speech: nothing is listening');
    return r;
  };
  ctl.say = (text, opts = {}) => live()._push(text, opts.final !== false);
  ctl.error = code => { const r = live(); r.onerror && r.onerror({ error: code }); if (code === 'not-allowed' || code === 'network') r._end(); };
  ctl.silence = () => live()._end();
  ctl.listening = () => ctl.instances.some(x => x.running);
  window.__speech = ctl;
  window.SpeechRecognition = FakeSpeechRecognition;
  window.webkitSpeechRecognition = FakeSpeechRecognition;
})();

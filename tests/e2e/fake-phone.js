// Stands in for the Android app around the page: Android's microphone question, the listening service (which lives on when
// the page is reloaded), and messages shared to the app. It runs in the test, not in the page, so a reload doesn't reset it.
// It does what SpeechService.java, SpeechHub.java, SpeechPlugin.java and LinkPlugin.java do: keep them in step.
export class Phone {
  mic = 'granted'; answer = 'granted';                         // what Android says now, and what the person taps when asked
  running = false; key = ''; run = ''; runs = 0; seq = 0; lines = [];
  ready = true;                                                // the recogniser says it's listening as soon as it's started
  shared = {}; calls = []; asked = 0; page = null; hold = null;

  static async on(page) {
    const phone = new Phone(); phone.page = page;
    await page.exposeBinding('__phone', (_, plugin, method, opts) => phone.call(plugin, method, opts));
    await page.addInitScript(() => {
      const heard = {};
      window.__tell = (plugin, event, d) => (heard[plugin + event] || []).forEach(f => f(d));
      window.Capacitor = {
        isNativePlatform: () => true,
        nativePromise: async (plugin, method, opts) => {
          const r = await window.__phone(plugin, method, opts);
          if (r && r.refused) throw Object.assign(new Error(r.refused), { code: r.refused });
          return r;
        },
        addListener: (plugin, event, f) => { (heard[plugin + event] = heard[plugin + event] || []).push(f); }
      };
    });
    return phone;
  }
  tell(plugin, event, d) { return this.page.evaluate(([p, e, x]) => window.__tell && window.__tell(p, e, x), [plugin, event, d]).catch(() => {}); }   // no page, nobody to tell
  state(state, detail = '') { return this.tell('Speech', 'state', { state, detail }); }

  async call(plugin, method, opts = {}) {
    this.calls.push(plugin + '.' + method);
    if (plugin === 'Link' && method === 'take') { const s = this.shared; this.shared = {}; return s; }
    if (plugin === 'Update') return (method === 'check' ? this.update : this.install) || {};
    if (plugin !== 'Speech') return {};
    if (method === 'checkPermissions') return { microphone: this.mic, notifications: this.mic };
    if (method === 'requestPermissions') { this.asked++; if (this.hold) await this.hold; this.mic = this.answer; return { microphone: this.mic, notifications: this.mic }; }
    if (method === 'start') {
      if (this.mic !== 'granted') return { refused: 'not-allowed' };
      if (!this.running || this.key !== opts.key) { this.key = opts.key; this.run = 'run' + ++this.runs; this.lines = []; }
      this.running = true; if (this.ready) setTimeout(() => this.state('listening'), 5);
      return {};
    }
    if (method === 'stop') { if (this.running) { this.running = false; this.state('stopped'); } return {}; }
    if (method === 'since') {
      const mine = opts.key === this.key;
      return { run: mine ? this.run : '', mine, running: this.running, lines: mine ? this.lines.filter(l => l.seq > (opts.run === this.run ? opts.seq : 0)) : [] };
    }
    return {};
  }
  // Someone says something. The page gets it now, if it's there; the service keeps it either way.
  async hear(text, at = Date.now()) {
    if (!this.running) throw new Error('the phone is not listening');
    const line = { key: this.key, run: this.run, seq: ++this.seq, text, at }; this.lines.push(line); await this.tell('Speech', 'line', line);
  }
  // The mic goes off without the page asking: Stop in the notification ('notification'), or Android ('').
  async stop(detail = '') { this.running = false; await this.state('stopped', detail); }
}

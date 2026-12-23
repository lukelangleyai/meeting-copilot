/* Listening: runs one speech recogniser at a time (Chrome's, or the Android app's own, which looks the same: see
   native-speech.js), starts it again when it stops by itself, and reports plain states. Knows nothing about the page.

   States: starting, asking (the browser or phone is showing its "allow the mic?" question), on, retry, offline, blocked,
   nomic (none plugged in), busy (another app has it), stopped (Stop was tapped in the Android notification),
   none (this browser can't do it). */
import { restartDelay } from './meeting.js?v=28';

const START_WAIT = 6000;     // a recogniser that hasn't started by now isn't going to
const APP_WAIT = 15000;      // …the app's says when it's really listening, which can take a while the first time
const ASK_WAIT = 120000;     // …and a browser may be waiting for someone to tap Allow
const SETTLE = 2500;         // after trouble, "on" is only believed once it has lasted this long (or heard something)
const STALL = 90000;         // a browser recogniser that's been dead quiet this long gets a fresh start
const TROUBLE = { network: 'offline', 'audio-capture': 'nomic', busy: 'busy' };

// askState: is the mic allowed ('granted', 'prompt', 'denied')? A browser asks by itself when a recogniser starts. The app
// has to ask first: askMic shows Android's question and comes back with the answer.
export function makeListener({ SR, onLine, onPartial, onState, askState = async () => '', askMic, now = () => Date.now() }) {
  let rec = null, wanted = false, opts = {}, fails = 0, trouble = '', startAt = 0;
  let restartTimer = 0, watchdog = 0, settle = 0, stallTimer = 0, lastSign = 0;
  const clear = () => { clearTimeout(restartTimer); clearTimeout(watchdog); clearTimeout(settle); };
  const healthy = () => { clearTimeout(settle); fails = 0; if (trouble) { trouble = ''; onState('on'); } };

  function stop() {
    wanted = false; clear(); clearInterval(stallTimer);
    const r = rec; rec = null;                       // from here on, anything this recogniser still says is ignored
    if (r) try { r.stop(); } catch (e) {}
  }

  async function start(o = {}) {
    stop();
    if (!SR) { onState('none'); return; }
    wanted = true; opts = o; fails = 0; trouble = '';
    onState('starting');
    if (!SR.native) stallTimer = setInterval(() => { if (wanted && now() - lastSign > STALL) fresh(0); }, 15000);
    await fresh(0);
  }

  // Start over with a new recogniser: a stuck one can't always be revived.
  async function fresh(delay) {
    clear();
    const old = rec, r = rec = new SR();
    if (old) try { old.abort(); } catch (e) {}
    lastSign = now();
    r.lang = 'en-AU'; r.continuous = true; r.interimResults = true;
    if (SR.native) { r.hints = opts.hints || []; r.key = opts.key || ''; }   // names and numbers from the plan, to hear them better; and which meeting this is
    try {   // newer Chrome can turn speech into text on the device itself, if the language pack is installed
      if (SR.available && await SR.available({ langs: ['en-AU'], processLocally: true }) === 'available') r.processLocally = true;
    } catch (e) {}
    let may = await askState().catch(() => '');
    if (rec !== r || !wanted) return;               // stopped (or replaced) while checking
    if (askMic && may !== 'granted') {
      onState('asking'); may = await askMic().catch(() => 'granted');   // couldn't ask: try anyway
      if (rec !== r || !wanted) return;
      if (may === 'denied') { stop(); onState('blocked'); return; }
      onState('starting');
    }
    const asking = !askMic && may === 'prompt';
    let lastFinal = '', handled = new Set(), pending = '';   // per session: Chrome can send old results again
    const mine = f => e => { if (rec === r) { lastSign = now(); f(e); } };
    r.onstart = mine(() => {
      lastFinal = ''; handled = new Set(); clearTimeout(watchdog);
      // straight after trouble it often "starts" and fails again at once: don't flicker between the two
      if (!trouble) { onState('on'); settle = setTimeout(() => { fails = 0; }, SETTLE); } else settle = setTimeout(healthy, SETTLE);
    });
    r.onresult = mine(e => {
      let interim = '';
      for (let i = 0; i < e.results.length; i++) {   // walk them all, use each finished one once
        const x = e.results[i], text = x[0].transcript.trim();
        if (!x.isFinal) { interim += text + ' '; continue; }
        if (handled.has(i)) continue;
        handled.add(i);
        if (text) { onLine(text, { lastFinal, at: x.saidAt }); lastFinal = text; }
      }
      healthy();
      pending = interim.trim(); onPartial(pending);
    });
    r.onerror = mine(e => {
      const code = e.error;
      if (code === 'stopped') { stop(); onState('stopped'); return; }
      if (code === 'not-allowed' || code === 'service-not-allowed') { stop(); onState('blocked'); return; }
      if (r.processLocally && /language|device|unavailable/.test(code)) { r.processLocally = false; return; }
      if (code === 'no-speech' || code === 'aborted') return;      // just quiet
      if (SR.native) clearTimeout(watchdog);                       // it's alive, and tries again by itself
      clearTimeout(settle); fails++;
      trouble = TROUBLE[code] || 'retry'; onState(trouble);
    });
    r.onend = mine(() => {   // stops after a quiet spell, or when the internet drops: go again
      if (pending) { const half = pending; pending = ''; onLine(half, { lastFinal }); }   // cut off mid-sentence: keep the half that was heard
      clear(); restartTimer = setTimeout(() => begin(r, false), restartDelay(fails));
    });
    r.onback = mine(() => { clearTimeout(settle); settle = setTimeout(healthy, SETTLE); });   // Android app: the service got the mic (or the network) back by itself
    if (delay) restartTimer = setTimeout(() => begin(r, asking), delay); else begin(r, asking);
  }

  function begin(r, asking) {
    if (rec !== r || !wanted) return;
    if (asking) onState('asking');
    startAt = now();
    try { r.start(); } catch (e) { return again(); }
    clearTimeout(watchdog); watchdog = setTimeout(again, asking ? ASK_WAIT : SR.native ? APP_WAIT : START_WAIT);
  }
  function again() { fails++; if (!trouble) { trouble = 'retry'; onState('retry'); } fresh(restartDelay(fails)); }

  return {
    start, stop,
    get wanted() { return wanted; },
    // The device woke up or came back online: don't wait for the next try, and don't trust a session that has gone quiet.
    nudge() { if (wanted && !(SR && SR.native) && (trouble || now() - lastSign > STALL) && now() - startAt > 1000) { fails = 0; fresh(0); } }
  };
}

/* App updates (Android app only). The app asks GitHub "is there a newer version?" every time it opens, and when you
   come back to it (at most every 15 minutes: GitHub allows 60 checks an hour). Nothing about you or your meetings is
   sent. Update downloads it and Android's installer asks before installing. Never shown or started mid-meeting. */
import * as storage from './storage.js?v=28';

const $ = s => document.querySelector(s);
const CHECKED = 'smc.updcheck.v1';
let update = null;
let awaitingPermission = false;   // sent to Android's "Install unknown apps" screen: carry on when they come back

async function check(force) {
  if (!force && Date.now() - +(storage.readJSON(CHECKED) || 0) < 15 * 60e3) return;
  try {
    const r = await window.Capacitor.nativePromise('Update', 'check', {});
    storage.writeJSON(CHECKED, Date.now());
    update = r && r.available ? r : null;
  } catch (e) { return; }   // offline: try next time
  $('#updateCard').hidden = !update;
  if (!update) return;
  $('#updTitle').textContent = 'Version ' + update.latest;
  $('#updSub').textContent = 'You have ' + update.current + '. Takes about a minute; your notes and plan stay.';
}
async function install(ask) {
  const btn = $('#btnUpdate'); if (!update || btn.disabled) return;
  btn.disabled = true; btn.textContent = 'Downloading…';
  try {
    const r = await window.Capacitor.nativePromise('Update', 'install', { url: update.url, ask });
    awaitingPermission = !!(r && r.needsPermission);
    $('#updSub').textContent = r && r.busy ? 'Not during a meeting. Tap Update again after your meeting.' : awaitingPermission ? 'Turn on "Allow from this source" for Meeting Copilot, then come back here.' : 'Tap Update on Android\'s screen to finish.';
  } catch (e) { awaitingPermission = false; $('#updSub').textContent = (e && e.message) || 'The download didn\'t finish. Try again.'; }
  btn.disabled = false; btn.textContent = 'Update';
}
// busy() says a meeting is on: leave it alone.
export function startUpdates(busy) {
  $('#btnUpdate').onclick = () => install(true);
  window.Capacitor.addListener('Update', 'progress', d => { if (d && d.percent >= 0) $('#btnUpdate').textContent = d.percent + '%'; });
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState !== 'visible' || busy()) return;
    if (awaitingPermission) { awaitingPermission = false; install(false); }   // back from settings: no second tap
    else check();
  });
  check(true);   // opened the app: always ask
}

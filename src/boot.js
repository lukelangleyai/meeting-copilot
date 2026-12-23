// If a file of the page doesn't arrive (weak signal), nothing on it works. Try once more, then say so.
// A plain script, on its own, because it's here for when the others don't load.
addEventListener('error', e => {
  if (!e.target || e.target.tagName !== 'SCRIPT') return;
  const KEY = 'smc.boot', at = () => { try { return +sessionStorage.getItem(KEY) || 0; } catch (err) { return Date.now(); } };
  if (Date.now() - at() > 20000) { try { sessionStorage.setItem(KEY, Date.now()); } catch (err) { /* no storage: at() says just now, so no loop */ } return location.reload(); }
  const again = document.getElementById('toastAct');
  document.getElementById('toastText').textContent = 'Meeting Copilot didn\'t load properly. Check your internet, then try again.';
  again.textContent = 'Try again'; again.hidden = false; again.onclick = () => location.reload();
  document.getElementById('toast').classList.add('on');
}, true);

/* The prepared answer that floats up when a question is heard. Tap it, flick it down or sideways, or press × to hide. */
import { arr, esc } from './util.js?v=28';
import { cardTimeout } from './meeting.js?v=28';

const $ = s => document.querySelector(s);
const c = $('#objCard');
let timer = 0;

export const cardUp = () => c.classList.contains('on');
export function showCard(o) {
  $('#objTitle').textContent = o.title; $('#objAnswer').textContent = o.answer;
  $('#objPoints').innerHTML = arr(o.points).map(p => `<li>${esc(p)}</li>`).join('');
  $('#objIco').setAttribute('href', o.watch ? '#i-alert' : '#i-chat');
  c.style.transform = ''; c.style.opacity = ''; c.scrollTop = 0;
  c.className = 'answer on' + (o.watch ? ' watch' : '');
  c.classList.toggle('tall', c.scrollHeight > c.clientHeight + 4);
  clearTimeout(timer); timer = setTimeout(hideCard, cardTimeout(o));
}
export function hideCard() { clearTimeout(timer); c.className = 'answer'; c.style.transform = ''; c.style.opacity = ''; }

$('#objClose').addEventListener('click', e => { e.stopPropagation(); hideCard(); });

let x0 = 0, y0 = 0, dx = 0, dy = 0, down = false;
c.addEventListener('pointerdown', e => {
  if (e.target.closest('.qa-x') || e.button) return;
  try { c.setPointerCapture(e.pointerId); } catch (_) {}
  down = true; x0 = e.clientX; y0 = e.clientY; dx = dy = 0; c.classList.add('drag'); c.classList.remove('snap');
});
c.addEventListener('pointermove', e => {
  if (!down) return; dx = e.clientX - x0; dy = Math.max(0, e.clientY - y0);
  if (Math.abs(dx) > Math.abs(dy)) dy = 0; else dx = 0;
  c.style.transform = `translate(${dx}px, ${dy}px)`; c.style.opacity = String(1 - Math.min(.7, (Math.abs(dx) + dy) / 300));
});
const back = () => { down = false; c.classList.remove('drag'); c.classList.add('snap'); c.style.transform = ''; c.style.opacity = ''; };
const up = () => {
  if (!down) return; down = false; c.classList.remove('drag');
  if (Math.abs(dx) < 8 && dy < 8) return hideCard();                             // a tap (a small wobble still counts)
  if (dy > 60 || Math.abs(dx) > 90) return hideCard();                           // flicked away
  back();                                                                        // not far enough: spring back
};
c.addEventListener('pointerup', up); c.addEventListener('pointercancel', back);   // cancelled: the browser took over, to scroll a long one

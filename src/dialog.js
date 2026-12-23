/* Questions and short messages, drawn by the app so they look and read the same everywhere (the phone's own pop-ups
   show the site's address and can't name their buttons). */
const $ = s => document.querySelector(s);

/* ===================== a question ===================== */
let settle = null;   // the open question's promise
export const asking = () => $('#ask').open;
export function closeAsk(value = false) {
  const done = settle; settle = null;
  if ($('#ask').open) $('#ask').close();
  if (done) done(value);
}
// ask({ title, text, yes, no, danger }) → true only for the yes button. Esc, Back and the other button all mean no.
// With input: 'text to start from' it asks for a line of text → what was typed, or false.
// no: '' shows a single button, for something to read rather than decide.
export function ask({ title, text = '', yes, no = 'Cancel', danger = false, input }) {
  closeAsk();
  const wantsText = input !== undefined, box = $('#askIn'), go = $('#askYes');
  $('#askTitle').textContent = title;
  $('#askText').textContent = text; $('#askText').hidden = !text;
  box.hidden = !wantsText; box.value = wantsText ? input : '';
  go.textContent = yes; go.className = 'btn btn-go ' + (danger ? 'btn-red' : 'btn-primary');
  $('#askNo').textContent = no; $('#askNo').hidden = !no;
  $('#ask').showModal();
  (wantsText ? box : danger ? $('#askNo') : go).focus();   // a stray Enter never deletes anything
  if (wantsText) box.select();
  return new Promise(r => { settle = r; });
}
const yes = () => closeAsk($('#askIn').hidden ? true : $('#askIn').value.trim() || false);
$('#askYes').addEventListener('click', yes);
$('#askNo').addEventListener('click', () => closeAsk());
$('#askIn').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); yes(); } });
$('#ask').addEventListener('cancel', e => { e.preventDefault(); closeAsk(); });       // Esc
$('#ask').addEventListener('click', e => { if (e.target === $('#ask')) closeAsk(); });   // a tap outside the box

/* ===================== a short message ===================== */
// toast('Notes saved') or toast('Notes deleted', { act: 'Undo', run: () => … }). One at a time; the ones with a
// button stay longer, and wait while the pointer or focus is on them.
let timer = 0, run = null;
const gone = () => { clearTimeout(timer); run = null; $('#toast').classList.remove('on'); $('#toastText').textContent = ''; $('#toastAct').hidden = true; };
export function toast(msg, { act = '', run: f = null } = {}) {
  gone();
  $('#toastText').textContent = msg; $('#toastAct').textContent = act; $('#toastAct').hidden = !act; run = f;
  $('#toast').classList.add('on');
  timer = setTimeout(gone, act ? 9000 : Math.max(2800, msg.length * 65));
}
export const untoast = () => gone();   // what it offered to undo has moved on
$('#toastAct').addEventListener('click', () => { const f = run; gone(); if (f) f(); });
for (const ev of ['pointerenter', 'focusin']) $('#toast').addEventListener(ev, () => clearTimeout(timer));
for (const ev of ['pointerleave', 'focusout']) $('#toast').addEventListener(ev, () => { clearTimeout(timer); timer = setTimeout(gone, 4000); });

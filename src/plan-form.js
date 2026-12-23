/* The plan editor as a plain form: no code, nothing to get wrong. Builds the form from a plan, and reads it back.
   Every value goes in through .value / .textContent, never as HTML, so a plan can't run anything. */
import { arr } from './util.js?v=28';
import { LIMITS } from './plan.js?v=28';

const el = (tag, props = {}, ...kids) => {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (k === 'class') e.className = v; else if (k === 'data') Object.assign(e.dataset, v);
    else if (k in e) e[k] = v; else e.setAttribute(k, v);
  }
  for (const k of kids) if (k != null) e.append(k);
  return e;
};
let uid = 0;
// A labelled box. kind: 'input' (one line) or 'area' (a few lines).
const MAX = { title: LIMITS.title, when: LIMITS.when, where: LIMITS.where, who: LIMITS.who, purpose: LIMITS.purpose, label: LIMITS.label, say: LIMITS.say,
  answer: LIMITS.answer, disclosure: LIMITS.disclosure, followUp: LIMITS.followUp };   // the box stops at what can be saved, rather than cutting it later
function field(label, name, value, { kind = 'input', hint = '', rows = 3, placeholder = '' } = {}) {
  const id = 'pf' + (++uid);
  const box = kind === 'area'
    ? el('textarea', { id, name, rows, value: value || '', placeholder })
    : el('input', { id, name, type: 'text', value: value || '', placeholder, autocomplete: 'off' });
  box.dataset.f = name; if (MAX[name]) box.maxLength = MAX[name];
  return el('div', { class: 'pf-field' },
    el('label', { htmlFor: id, class: 'pf-label' }, label),
    hint ? el('p', { class: 'pf-hint' }, hint) : null,
    box);
}
const lines = a => arr(a).join('\n');
const commas = a => arr(a).join(', ');

function topicCard(c = {}) {
  return el('div', { class: 'pf-card', data: { kind: 'topic', id: c.id || '' } },
    el('p', { class: 'pf-num' }),
    field('Topic', 'label', c.label, { placeholder: 'e.g. Confirm their opening hours' }),
    field('What to say or ask', 'say', c.say, { kind: 'area', rows: 2, placeholder: 'e.g. Are you open Saturdays?' }),
    field('Words that tick it off (optional)', 'keywords', commas(c.keywords),
      { hint: 'When someone says one of these, it ticks itself. Separate with commas.', placeholder: 'e.g. saturday, hours' }),
    el('div', { class: 'pf-row' },
      el('button', { type: 'button', class: 'btn btn-tonal pf-small', data: { act: 'up' } }, 'Move up'),
      el('button', { type: 'button', class: 'btn btn-quiet btn-danger pf-small', data: { act: 'remove' } }, 'Remove')));
}
function answerCard(o = {}) {
  const id = 'pf' + (++uid);
  return el('div', { class: 'pf-card', data: { kind: 'answer' } },
    field('When they say…', 'title', o.title, { placeholder: 'e.g. How much is it?' }),
    field('Your answer', 'answer', o.answer, { kind: 'area', rows: 3 }),
    field('Extra points (optional)', 'points', lines(o.points), { kind: 'area', rows: 2, hint: 'One per line. Shown under the answer.' }),
    field('Other ways they might say it (optional)', 'triggers', commas(o.triggers),
      { hint: 'Separate with commas. The card pops up when one is heard.', placeholder: 'e.g. what does it cost, price' }),
    el('label', { class: 'pf-check', htmlFor: id },
      el('input', { type: 'checkbox', id, checked: o.watch === true, data: { f: 'watch' } }),
      el('span', {}, 'Just a reminder for me — not something to say out loud')),
    el('div', { class: 'pf-row' },
      el('button', { type: 'button', class: 'btn btn-quiet btn-danger pf-small', data: { act: 'remove' } }, 'Remove')));
}
const section = (title, hint, ...kids) => el('section', { class: 'pf-section' },
  el('h2', { class: 'pf-title' }, title), hint ? el('p', { class: 'pf-hint' }, hint) : null, ...kids);

function renumber(root) {
  root.querySelectorAll('[data-kind="topic"] .pf-num').forEach((n, i) => { n.textContent = 'Topic ' + (i + 1); });
  // no more boxes than can be saved
  for (const [kind, act, max] of [['topic', 'add-topic', LIMITS.topics], ['answer', 'add-answer', LIMITS.cards]]) {
    const b = root.querySelector(`[data-act="${act}"]`), full = root.querySelectorAll(`[data-kind="${kind}"]`).length >= max;
    b.disabled = full; b.textContent = full ? `That's the most a plan can hold (${max})` : kind === 'topic' ? '+ Add a topic' : '+ Add an answer';
  }
}

/* Fill root with a form for plan p. */
export function buildForm(root, p = {}) {
  root.replaceChildren();
  const topics = el('div', { class: 'pf-list', data: { list: 'topics' } }, ...arr(p.checklist).map(topicCard));
  const answers = el('div', { class: 'pf-list', data: { list: 'answers' } }, ...arr(p.objections).map(answerCard));
  root.append(
    section('The meeting', '',
      field('Who it\'s with', 'title', p.title, { hint: 'The business or person, then a dash and the kind of meeting.', placeholder: 'e.g. Harbour Cafe — first visit' }),
      field('What it\'s for', 'purpose', p.purpose, { placeholder: 'One line, e.g. Show them the three fixes' }),
      field('When', 'when', p.when, { placeholder: 'e.g. Tuesday 10am' }),
      field('Where', 'where', p.where),
      field('Who you\'re meeting', 'who', p.who, { placeholder: 'e.g. Sam, the owner' })),
    section('Things to cover', 'In the order you want to go. During the meeting you can tap one to tick it off.',
      topics, el('button', { type: 'button', class: 'btn btn-tonal pf-add', data: { act: 'add-topic' } }, '+ Add a topic')),
    section('Ready answers', 'A card pops up with your answer when they say one of these.',
      answers, el('button', { type: 'button', class: 'btn btn-tonal pf-add', data: { act: 'add-answer' } }, '+ Add an answer')),
    section('Notes to have handy', 'One per line. Leave any of these empty.',
      field('Things to confirm in the room', 'toConfirm', lines(p.toConfirm), { kind: 'area' }),
      field('Facts', 'facts', lines(p.facts), { kind: 'area', placeholder: 'e.g. Google: 4.6 stars, 41 reviews' }),
      field('Things that don\'t match', 'mismatches', lines(p.mismatches), { kind: 'area', placeholder: 'e.g. Hours on Google differ from the website' }),
      field('Watch-outs (for you only)', 'watchouts', lines(p.watchouts), { kind: 'area', placeholder: 'e.g. Don\'t mention the old owner' })),
    section('Words', '',
      field('What you say before it starts listening', 'disclosure', p.disclosure || 'I take AI notes — alright?'),
      field('Follow-up message', 'followUp', p.followUp, { kind: 'area', rows: 6,
        hint: 'Written for you after the meeting. {decisions} and {actions} are filled in from what was agreed.' })));
  renumber(root);
  if (!root.dataset.wired) {
    root.dataset.wired = '1';
    root.addEventListener('click', e => {
      const b = e.target.closest('button[data-act]'); if (!b) return;
      const card = b.closest('.pf-card');
      if (b.dataset.act === 'remove' && card) card.remove();
      if (b.dataset.act === 'up' && card && card.previousElementSibling) card.previousElementSibling.before(card);
      if (b.dataset.act === 'add-topic' || b.dataset.act === 'add-answer') {
        const n = b.dataset.act === 'add-topic' ? topicCard() : answerCard();
        root.querySelector(b.dataset.act === 'add-topic' ? '[data-list="topics"]' : '[data-list="answers"]').append(n);
        n.querySelector('input,textarea').focus();
      }
      renumber(root);
    });
  }
}

/* Read the form back as a raw plan (cleanPlan checks it). Empty topics and answers are left out. */
export function readForm(root) {
  const v = (scope, f) => { const e = scope.querySelector(`[data-f="${f}"]`); return e ? e.value.trim() : ''; };
  const byLine = s => s.split('\n').map(x => x.trim()).filter(Boolean);
  const byComma = s => s.split(/[,\n]/).map(x => x.trim()).filter(Boolean);
  const top = root.querySelector('.pf-section');   // "The meeting"
  const plan = { title: v(top, 'title'), purpose: v(top, 'purpose'), when: v(top, 'when'), where: v(top, 'where'), who: v(top, 'who') };
  const used = new Set();
  plan.checklist = [...root.querySelectorAll('[data-kind="topic"]')].map((c, i) => {
    const label = v(c, 'label') || v(c, 'say').slice(0, LIMITS.label); if (!label) return null;   // only what to say filled in: that's the topic
    let id = c.dataset.id || label.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 30) || 'item' + i;
    while (used.has(id)) id += '-' + i;
    used.add(id);
    return { id, label, say: v(c, 'say') || label, keywords: byComma(v(c, 'keywords')) };
  }).filter(Boolean);
  plan.objections = [...root.querySelectorAll('[data-kind="answer"]')].map(c => {
    const title = v(c, 'title'), answer = v(c, 'answer'), points = byLine(v(c, 'points'));
    if (!title || (!answer && !points.length)) return null;
    const o = { title, triggers: byComma(v(c, 'triggers')), answer, points };
    if (c.querySelector('[data-f="watch"]').checked) o.watch = true;
    return o;
  }).filter(Boolean);
  for (const f of ['toConfirm', 'facts', 'mismatches', 'watchouts']) plan[f] = byLine(v(root, f));
  plan.disclosure = v(root, 'disclosure');
  plan.followUp = root.querySelector('[data-f="followUp"]').value.replace(/\s+$/, '');
  return plan;
}

/* Questions typed in with no answer yet: they can't be saved as cards. Untouched ones the form started with don't count. */
export const leftOut = (root, starters = []) => [...root.querySelectorAll('[data-kind="answer"]')].map(c => {
  const v = f => c.querySelector(`[data-f="${f}"]`).value.trim();
  return v('answer') || v('points') || starters.includes(v('title')) ? '' : v('title');
}).filter(Boolean);

/* What's missing, in plain words, or '' if it can be saved. */
export function formProblem(raw) {
  if (!raw.title) return 'Fill in who the meeting is with.';
  if (!raw.checklist.length) return 'Add at least one topic to cover.';
  return '';
}

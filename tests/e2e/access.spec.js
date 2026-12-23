// Every screen, phone and laptop: text has enough contrast, everything you can press has a name and is big enough to hit,
// and there's one main heading. (WCAG 2.2 AA numbers. Passing this isn't a certificate: it can't judge everything.)
import { test, expect, startMeeting, listening, say, endMeeting, type } from './helpers.js';
import { planToLink } from '../../src/planlink.js';

const plan = { title: 'Harbour Cafe — first visit', when: 'Thu 10:00am', where: '5 Example St', who: 'Sam, the owner', purpose: 'Agree on one thing to fix',
  checklist: [{ id: 'menu', label: 'Menu link', say: 'Is the online menu the right one?' }, { id: 'hours', label: 'Opening hours', say: 'Is it 7am or 8am on Saturdays?' }],
  objections: [{ title: 'How much?', triggers: ['how much'], answer: 'Nothing for the first month.', points: ['No contract'] }, { title: 'Watch-out: prices', watch: true, triggers: ['price list'], answer: 'Don\'t quote today.' }],
  toConfirm: ['Saturday opening: 7am or 8am?', 'Best email?'], facts: ['Google: 4.6 stars'], mismatches: ['Hours: Google says 8, the door says 7'], watchouts: ['Don\'t promise first place on Google'] };

const check = page => page.evaluate(async () => {
  await Promise.all(document.getAnimations().filter(a => a.effect.getComputedTiming().iterations !== Infinity).map(a => a.finished.catch(() => {})));   // not halfway through a fade
  const out = [], seen = new Set(), say = (what, el) => { const s = what + ': ' + (el.id ? '#' + el.id : el.tagName.toLowerCase() + '.' + el.className) + ' "' + (el.textContent || el.value || '').trim().slice(0, 30) + '"'; if (!seen.has(s)) { seen.add(s); out.push(s); } };
  const shown = el => { const r = el.getBoundingClientRect(), s = getComputedStyle(el); return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && !el.closest('[hidden], .toast:not(.on), .answer:not(.on)'); };
  const rgba = c => { const m = c.match(/[\d.]+/g).map(Number); return [m[0], m[1], m[2], m[3] === undefined ? 1 : m[3]]; };
  const over = (a, b) => [0, 1, 2].map(i => a[i] * a[3] + b[i] * (1 - a[3])).concat(1);
  const behind = el => { const layers = []; for (let e = el; e; e = e.parentElement) { const c = rgba(getComputedStyle(e).backgroundColor); if (c[3]) layers.push(c); if (c[3] === 1) break; } return layers.reverse().reduce((under, c) => over(c, under), [0, 0, 0, 1]); };
  const light = c => { const [r, g, b] = c.map(v => { v /= 255; return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }); return .2126 * r + .7152 * g + .0722 * b; };
  const ratio = (a, b) => { const [x, y] = [light(a), light(b)].sort((p, q) => q - p); return (x + .05) / (y + .05); };
  const root = document.querySelector('dialog[open]') || document.body;
  const faint = (el, colour) => {
    const s = getComputedStyle(el), bg = behind(el); let c = rgba(colour); for (let e = el; e; e = e.parentElement) c[3] *= +getComputedStyle(e).opacity;
    const px = parseFloat(s.fontSize), need = px >= 24 || (px >= 18.66 && +s.fontWeight >= 700) ? 3 : 4.5, got = ratio(over(c, bg), bg);
    if (got < need) say(`contrast ${got.toFixed(1)} (needs ${need})`, el);
  };
  const walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  for (let n = walk.nextNode(); n; n = walk.nextNode()) { const el = n.parentElement; if (n.textContent.trim() && !el.closest('script, style, svg, :disabled') && shown(el)) faint(el, getComputedStyle(el).color); }
  for (const el of root.querySelectorAll('input, textarea')) if (shown(el) && el.placeholder && !el.value) faint(el, getComputedStyle(el, '::placeholder').color);
  for (const el of root.querySelectorAll('button, a[href], input, textarea, summary, [role=button]')) {
    if (!shown(el)) continue;
    const name = el.getAttribute('aria-label') || (el.getAttribute('aria-labelledby') || '').split(' ').map(i => (document.getElementById(i) || {}).textContent || '').join('') || (el.labels && [...el.labels].map(l => l.textContent).join('')) || el.textContent;
    if (!String(name).trim()) say('no name', el);
    const after = getComputedStyle(el, '::after'), r = (el.matches('input, textarea') && el.closest('label') || el).getBoundingClientRect();   // the whole label opens its box, and a small button can have a bigger area to hit around it
    const grow = side => after.content !== 'none' && after.position === 'absolute' ? Math.max(0, -parseFloat(after[side]) || 0) : 0;
    const w = r.width + grow('left') + grow('right'), h = r.height + grow('top') + grow('bottom');
    if (w < 24 || h < 24) say(`too small to hit (${Math.round(w)} x ${Math.round(h)})`, el);
  }
  const h1 = [...root.querySelectorAll('h1')].filter(shown); if (root === document.body && h1.length !== 1) out.push('main headings: ' + h1.length);
  return out;
});

for (const [name, use] of [['phone', {}], ['laptop', { viewport: { width: 1440, height: 900 }, isMobile: false, hasTouch: false, deviceScaleFactor: 1 }]]) {
  test.describe(name, () => {
    test.use(use);
    test('readable, named and big enough to hit, on every screen', async ({ page }) => {
      const problems = {}, look = async where => { const p = await check(page); if (p.length) problems[where] = p; };
      await page.goto('./'); await look('Home, first time');
      await page.goto('./' + (await planToLink(plan, 'http://x/')).slice('http://x/'.length)); await expect(page.locator('#receive')).toHaveClass(/\bon\b/); await look('a plan someone sent');
      await page.locator('#btnLoadPlan').click(); await look('Home');
      await page.locator('#btnEditPlan').click(); await page.locator('#editor details').evaluateAll(ds => ds.forEach(d => { d.open = true; })); await look('the plan editor'); await page.locator('#btnCancelPlan').click();
      await page.locator('#btnStart').click(); await look('the consent screen'); await page.locator('#btnConsentNo').click();
      await startMeeting(page); await listening(page); await look('the meeting');
      await page.evaluate(() => window.__speech.error('network')); await look('the meeting with no internet');
      await listening(page); await say(page, 'so how much is it'); await look('an answer card'); await page.locator('#objClose').click();
      await say(page, 'have you got a price list'); await expect(page.locator('#objCard')).toHaveClass(/watch/); await look('a watch-out card'); await page.locator('#objClose').click();
      await page.locator('#factsBox summary').click(); await look('the meeting with the facts open');
      for (const l of ['Sounds good, let\'s do that', 'I\'ll send you the recap tomorrow', 'Can you send me the screenshot?']) await type(page, l);
      await page.locator('#btnFlag').click(); await look('a message');
      await page.locator('#btnPause').click(); await look('the meeting, paused'); await page.locator('#btnPause').click(); await listening(page);
      if (name === 'laptop') { await page.keyboard.press('?'); await look('the shortcuts'); await page.locator('#keysClose').click(); }
      await page.evaluate(() => window.__speech.error('not-allowed')); await look('the meeting with the mic blocked');
      await page.locator('#btnEnd').click(); await look('a question'); await page.locator('#askNo').click();
      await endMeeting(page); await page.locator('#review details').evaluateAll(ds => ds.forEach(d => { d.open = true; })); await look('the notes');
      await page.locator('#btnDone').click(); await look('Home with saved notes');
      expect(problems).toEqual({});
    });
  });
}
test('Escape on the consent screen goes back; nothing starts', async ({ page }) => {
  await page.goto('./'); await page.locator('#btnStart').click(); await expect(page.locator('#consent')).toHaveClass(/\bon\b/);
  await page.keyboard.press('Escape'); await expect(page.locator('#home')).toHaveClass(/\bon\b/); expect(await page.evaluate(() => window.__speech.starts)).toBe(0);
});
test('a topic with nothing special to say shows once, not twice', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('smc.plan.v1', JSON.stringify({ title: 'Harbour Cafe', checklist: [{ id: 'a', label: 'Agree next step' }, { id: 'b', label: 'Hours', say: 'When are you open?' }] })));
  await page.goto('./'); await startMeeting(page);
  await expect(page.locator('#lvNow')).toHaveText('Agree next step'); await expect(page.locator('.now-say')).toBeHidden();
  await page.locator('#lvNext').click(); await expect(page.locator('#lvSay')).toBeVisible();
});

/* Small shared helpers. No DOM, no state. */
export function arr(a) { return Array.isArray(a) ? a : []; }
export const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
export const mmss = s => Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
// "The Lash Spot — walkthrough" → { name: 'The Lash Spot', kind: 'Walkthrough' }
export const splitTitle = t => { const [name, ...rest] = String(t).split(/\s+[—–-]\s+/); const kind = rest.join(' — '); return { name, kind: kind ? kind[0].toUpperCase() + kind.slice(1) : '' }; };

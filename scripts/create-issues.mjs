#!/usr/bin/env node
// Creates the labels, milestones and issues in docs/backlog.md via the gh CLI.
// Usage: node scripts/create-issues.mjs [--dry-run]
// Safe to re-run: skips labels/milestones/issues whose name/title already exists.
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';

const REPO = 'lukelangleyai/meeting-copilot';
const dry = process.argv.includes('--dry-run');
const gh = (args, input) => dry && args.includes('-X') ? '{}' :
  execFileSync('gh', ['api', ...args], { input, encoding: 'utf8', stdio: ['pipe', 'pipe', 'inherit'] });

const LABELS = {
  'm1-first-meeting': ['d4622a', 'Must ship before the first client meeting, Fri 18 Dec'],
  'm2-library': ['5b8def', 'Plan library milestone'],
  'm3-polish': ['8a8a8a', 'Polish and v1.1 release'],
  tooling: ['c5def5', 'Dev tooling, CI'], bug: ['d73a4a', 'Something is wrong'],
  offline: ['0e8a16', 'Offline support'], test: ['fbca04', 'Tests'],
};
const MILESTONES = {
  M1: ['M1 Ready for the first client meeting', '2026-12-17T06:00:00Z'],
  M2: ['M2 Plan library', '2026-12-24T06:00:00Z'],
  M3: ['M3 Polish & v1.1', '2026-12-24T06:00:00Z'],
};

export function parseBacklog(md) {
  const blocks = md.split(/^## #/m).slice(1);
  return blocks.map(b => {
    const [head, ...rest] = b.split('\n');
    const m = head.match(/^(\d+) (.+)$/);
    const labels = (rest.find(l => l.startsWith('**Labels:**')) || '').replace(/\*\*Labels:\*\*\s*/, '').split('·')[0].split(',').map(s => s.trim()).filter(Boolean);
    const ms = labels.find(l => /^m\d/.test(l));
    return { n: +m[1], title: m[2].trim(), labels, milestone: ms ? 'M' + ms[1] : null,
      body: rest.join('\n').trim() + '\n\n_From [docs/backlog.md](https://github.com/lukelangleyai/meeting-copilot/blob/main/docs/backlog.md) and [docs/plan.md](https://github.com/lukelangleyai/meeting-copilot/blob/main/docs/plan.md)._' };
  });
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const issues = parseBacklog(readFileSync(new URL('../docs/backlog.md', import.meta.url), 'utf8'));
  const haveLabels = new Set(JSON.parse(gh([`repos/${REPO}/labels?per_page=100`])).map(l => l.name));
  for (const [name, [color, description]] of Object.entries(LABELS))
    if (!haveLabels.has(name)) { console.log('label', name); gh(['-X', 'POST', `repos/${REPO}/labels`, '-f', `name=${name}`, '-f', `color=${color}`, '-f', `description=${description}`]); }
  const msList = JSON.parse(gh([`repos/${REPO}/milestones?state=all&per_page=100`]));
  const msNum = {};
  for (const [key, [title, due_on]] of Object.entries(MILESTONES)) {
    const found = msList.find(m => m.title === title);
    msNum[key] = found ? found.number : (console.log('milestone', title), JSON.parse(gh(['-X', 'POST', `repos/${REPO}/milestones`, '-f', `title=${title}`, '-f', `due_on=${due_on}`])).number);
  }
  const existing = new Set(JSON.parse(gh([`repos/${REPO}/issues?state=all&per_page=100`])).map(i => i.title));
  for (const i of issues.sort((a, b) => a.n - b.n)) {
    if (existing.has(i.title)) { console.log('skip', i.n, i.title); continue; }
    const payload = JSON.stringify({ title: i.title, body: i.body, labels: i.labels, milestone: msNum[i.milestone] });
    const res = JSON.parse(gh(['-X', 'POST', `repos/${REPO}/issues`, '--input', '-'], payload));
    console.log(`#${res.number ?? '?'} (backlog #${i.n}) ${i.title}`);
    if (!dry && res.number !== i.n) console.warn(`  ! number mismatch: backlog says #${i.n}; fix cross-references`);
  }
}

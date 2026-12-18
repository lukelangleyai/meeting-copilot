// Plan links: pack a plan into a link and back, and refuse anything broken, oversized or hostile.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { planToLink, linkToPlan, hasPlan, LINK_BASE, MAX_LINK_DATA } from '../../src/planlink.js';
import { SAMPLE, cleanPlan } from '../../src/plan.js';

test('a plan survives the round trip, cleaned', async () => {
  const link = await planToLink({ ...SAMPLE, junk: '<script>x</script>' });
  assert.ok(link.startsWith(LINK_BASE + '#plan=1.'));
  const { plan, error } = await linkToPlan(link);
  assert.equal(error, undefined);
  assert.deepEqual(plan, cleanPlan(SAMPLE));
  assert.equal(plan.junk, undefined);
});

test('the sample plan packs small enough for a chat message', async () => {
  const link = await planToLink(SAMPLE);
  assert.ok(link.length < 4000, `link is ${link.length} characters`);
});

test('just the "#…" part works too, and a custom base is kept', async () => {
  const link = await planToLink(SAMPLE, 'https://example.test/app/#old');
  assert.ok(link.startsWith('https://example.test/app/#plan=1.'));
  assert.ok((await linkToPlan(link.slice(link.indexOf('#')))).plan);
});

test('hasPlan only matches plan links', () => {
  assert.equal(hasPlan('https://x/#plan=1.abc'), true);
  assert.equal(hasPlan('#plan=1.abc'), true);
  assert.equal(hasPlan('https://x/'), false);
  assert.equal(hasPlan('https://x/#other'), false);
  assert.equal(hasPlan(null), false);
});

test('unusable plans are refused when making a link', async () => {
  await assert.rejects(planToLink({ title: 'No checklist' }), /usable plan/);
  await assert.rejects(planToLink(null), /usable plan/);
});

test('broken, cut-short, oversized or odd links give a plain error, never throw', async () => {
  const link = await planToLink(SAMPLE);
  for (const bad of ['#plan=1.', '#plan=1.@@@', '#plan=1.' + 'A'.repeat(MAX_LINK_DATA + 1), link.slice(0, link.length - 40), 'https://x/#nothing']) {
    const r = await linkToPlan(bad);
    assert.equal(r.plan, undefined, bad.slice(0, 40));
    assert.equal(typeof r.error, 'string');
  }
});

test('a link whose plan has no checklist is refused', async () => {
  const bytes = new TextEncoder().encode(JSON.stringify({ title: 'X' }));
  const packed = new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(new CompressionStream('deflate-raw'))).arrayBuffer());
  const b64 = Buffer.from(packed).toString('base64url');
  assert.match((await linkToPlan('#plan=1.' + b64)).error, /missing a title or checklist/);
});

test('a zip bomb is refused, not unpacked into memory', async () => {
  const bytes = new TextEncoder().encode('{"title":"' + 'a'.repeat(5_000_000) + '"}');
  const packed = new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(new CompressionStream('deflate-raw'))).arrayBuffer());
  const b64 = Buffer.from(packed).toString('base64url');
  assert.ok(b64.length < MAX_LINK_DATA);
  assert.match((await linkToPlan('#plan=1.' + b64)).error, /broken/);
});

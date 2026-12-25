/** The pages while everything moves: accessibility, and nothing jumps. */
import { assert, axe, BASE, each, finish, kinds, PHONE, serve, step, tab } from "./site.mjs";
await serve();

for (const [what, size] of [["computer", {}], ["phone", PHONE]]) await step(`read from top to bottom on a ${what}: nothing jumps, and no accessibility violations afterwards`, async () => {
  const bad = []; await each(kinds, async (p) => {
    const g = await tab({ ...size, bypassCSP: true }); await g.addInitScript(() => { window.jumps = []; new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.jumps.push([e.value, e.sources?.[0]?.node?.className ?? e.sources?.[0]?.node?.nodeName ?? "?"]); }).observe({ type: "layout-shift", buffered: true }); });
    await g.goto(BASE + p); await g.waitForTimeout(500); for (let i = 0; i < 60; i++) { if (await g.evaluate(() => { scrollBy({ top: innerHeight * 0.75, behavior: "instant" }); return scrollY + innerHeight >= document.documentElement.scrollHeight - 2; })) break; await g.waitForTimeout(110); }
    await g.waitForTimeout(900); const jumps = await g.evaluate(() => window.jumps), sum = jumps.reduce((n, [v]) => n + v, 0); if (sum > 0.02) bad.push(`${p} jumps by ${sum.toFixed(3)}: ${jumps.map((j) => j[1]).slice(0, 3).join(", ")}`);
    await g.evaluate(() => scrollTo({ top: 0, behavior: "instant" })); await g.waitForTimeout(700); for (const v of await axe(g)) bad.push(`${p} ${v}`); await g.context().close();
  }); assert.deepEqual([...new Set(bad)].sort(), []);
});
await finish();

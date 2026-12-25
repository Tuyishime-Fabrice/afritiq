/** The pages while everything moves: nothing jumps, the navigation stays in reach, accessibility, and the iris from and to every kind of page. */
import { assert, axe, BASE, each, finish, kinds, PHONE, serve, step, tab } from "./site.mjs";
await serve();

for (const [what, size] of [["computer", {}], ["phone", PHONE]]) await step(`read from top to bottom on a ${what}: nothing jumps, the navigation stays in front, and no accessibility violations afterwards`, async () => {
  const bad = []; await each(kinds, async (p) => {
    const g = await tab({ ...size, bypassCSP: true }); await g.addInitScript(() => { window.jumps = []; new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.jumps.push([e.value, e.sources?.[0]?.node?.className ?? e.sources?.[0]?.node?.nodeName ?? "?"]); }).observe({ type: "layout-shift", buffered: true });
      window.heights = new Set(); const look = () => { if (document.readyState !== "loading" && document.fonts.status === "loaded") window.heights.add(document.documentElement.scrollHeight); requestAnimationFrame(look); }; requestAnimationFrame(look); });
    await g.goto(BASE + p); await g.waitForTimeout(500); const hidden = new Set();
    for (let i = 0; i < 90; i++) { const [end, ...under] = await g.evaluate(() => { scrollBy({ top: innerHeight * 0.45, behavior: "instant" }); const at = (q) => { const e = document.querySelector(q), r = e.getBoundingClientRect(), s = getComputedStyle(e); return s.visibility === "hidden" || e.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2)) ? "" : q; }; return [scrollY + innerHeight >= document.documentElement.scrollHeight - 2, at(".top .brand"), at(".top .btn"), at(".reader")]; }); for (const u of under) if (u) hidden.add(u); if (end) break; await g.waitForTimeout(80); }
    if (hidden.size) bad.push(`${p} covers ${[...hidden].join(" and ")}`);
    await g.waitForTimeout(900); const jumps = await g.evaluate(() => window.jumps), sum = jumps.reduce((n, [v]) => n + v, 0); if (sum > 0.02) bad.push(`${p} jumps by ${sum.toFixed(3)}: ${jumps.map((j) => j[1]).slice(0, 3).join(", ")}`);
    const heights = await g.evaluate(() => [...window.heights]); if (Math.max(...heights) - Math.min(...heights) > 1) bad.push(`${p} changes its height by itself: ${heights.join(", ")}`);
    await g.evaluate(() => scrollTo({ top: 0, behavior: "instant" })); await g.waitForTimeout(700); for (const v of await axe(g)) bad.push(`${p} ${v}`); await g.context().close();
  }); assert.deepEqual([...new Set(bad)].sort(), []);
});
await step("the iris runs from and to every kind of page", async () => {
  const bad = []; await each(kinds.filter((p) => p !== "/about/"), async (p) => {
    const g = await tab(); await g.addInitScript(() => addEventListener("pagereveal", (e) => { window.iris = e.viewTransition ? e.viewTransition.ready.then(() => "ran", (x) => `failed: ${x.message}`) : "none"; })); await g.goto(BASE + "/about/");
    for (const to of [p, "/about/"]) { await g.waitForTimeout(250); const link = g.locator(".top .brand"); await link.evaluate((a, to) => a.setAttribute("href", to), to); await link.click(); await g.waitForURL(BASE + to); await g.waitForFunction(() => window.iris !== undefined); const how = await g.evaluate(() => window.iris); if (how !== "ran") bad.push(`${to === p ? "to" : "from"} ${p}: ${how}`); await g.waitForFunction(() => !document.documentElement.classList.contains("turning")); }
    await g.context().close();
  }); assert.deepEqual(bad, []);
});
await finish();

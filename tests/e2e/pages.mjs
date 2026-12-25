/** Every page: accessibility, errors, and width. */
import { assert, axe, BASE, CALM, each, finish, mine, pages, serve, sideways, step, tab } from "./site.mjs";
await serve();
const list = mine(pages);

await step(`${list.length} of ${pages.length} pages: no accessibility violations at 1280 and 360, no sideways scrolling from 1280 down to 320`, async () => {
  const bad = [];
  await each(list, async (p) => {
    const g = await tab({ ...CALM, bypassCSP: true });
    for (const width of [1280, 360]) { await g.setViewportSize({ width, height: 800 }); await g.goto(BASE + p); for (const v of await axe(g)) bad.push(`${p} @${width} ${v}`); }
    for (const width of [1280, 1184, 1024, 768, 640, 360, 320]) { await g.setViewportSize({ width, height: 800 }); if (await sideways(g)) bad.push(`${p} @${width} scrolls sideways`); }
    await g.context().close();
  }); assert.deepEqual([...new Set(bad)].sort(), []);
});
await step("the same pages with movement and the full security policy: no errors, no sideways scrolling", async () => {
  const bad = []; await each(list, async (p) => { for (const width of [1280, 360]) { const g = await tab({ viewport: { width, height: 800 } }); await g.goto(BASE + p); await g.waitForLoadState("load"); await g.waitForTimeout(300); if (await sideways(g)) bad.push(`${p} @${width}`); await g.context().close(); } }); assert.deepEqual(bad, []);
});
await finish();

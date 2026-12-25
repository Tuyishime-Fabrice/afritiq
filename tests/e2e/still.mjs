/** The still versions: for people who ask for less motion, for old phones, and for when scripts do not load. */
import { assert, BASE, CALM, each, empty, finish, kinds, pages, paint, PLAIN, serve, step, tab } from "./site.mjs";
await serve();
const live = (g) => g.evaluate(() => document.documentElement.classList.contains("live"));
/** Texts that explain a control. They are left out together with it. */
const HINTS = [".how", ".hint", ".web-intro", ".web-tools", ".finder-lead", ".mess-do", ".asked-own", ".form-ring", ".form-order", ".progress", ".left", ".dial.grand .twelve", ".ask-ring", ".quiz", ".prog-count", ".board-do"];

await step("less motion: still pictures with the same story, the dial turns at once, and the visitor can switch", async () => {
  const g = await tab(CALM); await g.goto(BASE + "/"); assert.equal(await live(g), false); assert.equal(await g.locator(".act .still:visible").count(), 5); assert.equal(await g.locator(".sky").isVisible(), false);
  await g.getByRole("button", { name: "Next", exact: true }).click(); await g.waitForFunction(() => document.querySelector(".nr").textContent === "2 of 12", null, { timeout: 400 }); assert.ok((await paint(g, ".world canvas")) > 8, "a still picture of the training");
  await g.getByRole("button", { name: "Turn movement on" }).click(); assert.equal(await live(g), true); assert.ok(await g.locator(".sky").isVisible()); await g.reload(); assert.equal(await live(g), true, "the choice is kept"); await g.goto(BASE + "/about/"); assert.equal(await live(g), true, "on every page"); await g.getByRole("button", { name: "Turn movement off" }).click(); assert.equal(await live(g), false); await g.goto(BASE + "/"); assert.equal(await g.locator(".act .still:visible").count(), 5);
});
await step("less motion: nothing moves by itself on any kind of page, and no picture is empty", async () => {
  const bad = []; await each(kinds, async (p) => {
    const g = await tab(CALM); await g.addInitScript(() => { window.drawn = 0; const f = CanvasRenderingContext2D.prototype.fill; CanvasRenderingContext2D.prototype.fill = function (...a) { window.drawn++; return f.apply(this, a); }; }); await g.goto(BASE + p); await g.waitForTimeout(400);
    for (let i = 0; i < 40; i++) { if (await g.evaluate(() => { scrollBy({ top: innerHeight * 0.8, behavior: "instant" }); return scrollY + innerHeight >= document.documentElement.scrollHeight - 2; })) break; await g.waitForTimeout(60); }
    await g.waitForTimeout(600); const a = await g.evaluate(() => window.drawn); await g.waitForTimeout(500); const b = await g.evaluate(() => window.drawn); if (b !== a) bad.push(`${p} still draws`); const running = await g.evaluate(() => document.getAnimations().filter((x) => x.playState === "running").map((x) => x.effect?.target?.className)); if (running.length) bad.push(`${p} animates ${running}`);
    const none = await empty(g); if (none.length) bad.push(`${p} has an empty picture: ${none}`);
  }); assert.deepEqual(bad, []);
});
await step("without scripts: the four services with their pictures, and twelve trainings with links", async () => {
  const g = await tab(PLAIN); await g.goto(BASE + "/"); assert.equal(await g.locator(".act .still:visible").count(), 5); assert.equal(await g.locator(".twelve>li:visible a").count(), 12); assert.equal(await g.locator(".twelve .still:visible").count(), 12); assert.equal(await g.locator(".dial button:visible").count(), 0, "no button that does nothing");
});
await step("without scripts: no page has an empty picture, a control that does nothing, or a text that is missing", async () => {
  const bad = []; await each(pages, async (p) => {
    const g = await tab(PLAIN); await g.goto(BASE + p); const none = await empty(g); if (none.length) bad.push(`${p} has an empty picture: ${none}`);
    const idle = await g.locator(":is(button,input,select,textarea):visible:enabled").evaluateAll((e) => e.filter((x) => !(x.form?.method === "post") && x.name !== "stop").map((x) => x.textContent.trim() || x.name || x.className)); if (idle.length) bad.push(`${p} has controls that do nothing: ${idle.join(", ")}`);
    const gone = await g.evaluate((hints) => [...document.querySelectorAll("main :is(h1,h2,h3,p,li,dt,dd)")].filter((e) => !e.closest(["[hidden]", "details:not([open])", ".sr-only", ".trap", ".err", ...hints].join()) && e.textContent.trim() && !e.getClientRects().length).map((e) => `${e.closest("[class]")?.className}: ${e.textContent.trim().slice(0, 40)}`), HINTS); if (gone.length) bad.push(`${p} hides ${gone.slice(0, 4).join(" | ")}`); await g.context().close();
  }); assert.deepEqual(bad, []);
});
await step("when the scripts do not arrive, the plain page is there after six seconds, with its still pictures", async () => {
  await Promise.all(["/", "/training/", "/ai-websites/", "/consultancy/"].map(async (p) => { const g = await tab(); await g.route("**/*.js", (r) => r.abort()); await g.goto(BASE + p); await g.waitForTimeout(6500); assert.deepEqual(await g.evaluate(() => ["js", "live"].filter((c) => document.documentElement.classList.contains(c))), [], p); assert.deepEqual(await empty(g), [], p); assert.ok((await g.locator(".still:visible").count()) > 0, `${p} has still pictures`); assert.equal(await g.locator("button[type=button]:visible:enabled").count(), 0, `${p} no button that does nothing`); }));
}, { quiet: true });
await step("scripts that have started are never taken back, on pages with and without a dial", async () => {
  await Promise.all(["/", "/training/", "/about/", "/consultancy/"].map(async (p) => { const g = await tab(); await g.goto(BASE + p); await g.waitForTimeout(6600); assert.deepEqual(await g.evaluate(() => ["js", "run", "live"].filter((c) => !document.documentElement.classList.contains(c))), [], p); }));
});
await step("without scripts, every still picture is whole: no box around it hides a part", async () => {
  const bad = []; let seen = 0;
  await each(pages.flatMap((p) => [[p, 1280], [p, 390]]), async ([p, width]) => {
    const g = await tab({ ...PLAIN, viewport: { width, height: 800 } }); await g.goto(BASE + p);
    const r = await g.evaluate(() => [...document.querySelectorAll("main svg.still:not([preserveAspectRatio])")].filter((s) => s.clientWidth > 60 && s.getClientRects().length).map((s) => {
      const box = { left: 1e9, right: -1e9, top: 1e9, bottom: -1e9 }; for (const e of s.querySelectorAll("path,polyline,polygon,text")) { if (+(e.getAttribute("opacity") ?? 1) < 0.1) continue; const q = e.getBoundingClientRect(); if (q.width || q.height) { box.left = Math.min(box.left, q.left); box.right = Math.max(box.right, q.right); box.top = Math.min(box.top, q.top); box.bottom = Math.max(box.bottom, q.bottom); } }
      let cut = 0; for (let e = s; e && e !== document.body; e = e.parentElement) if (getComputedStyle(e).overflowX !== "visible") { const q = e.getBoundingClientRect(); cut = Math.max(cut, q.left - box.left, box.right - q.right, q.top - box.top, box.bottom - q.bottom); } return { cut, name: `${s.getAttribute("class")} in ${s.parentElement.className || s.parentElement.tagName}` };
    })); seen += r.length; for (const s of r) if (s.cut > 1) bad.push(`${p} at ${width}: ${s.name}, ${s.cut.toFixed(0)} pixels`); await g.context().close();
  }); assert.deepEqual(bad, []); assert.ok(seen > 80, `only ${seen} pictures seen`);
});
await finish();

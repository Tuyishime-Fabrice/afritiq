/** Facts about the whole site: links, titles, search engines, labels, weight. */
import { readFileSync } from "node:fs";
import { gzipSync } from "node:zlib";
import { assert, BASE, CALM, each, finish, pages, PHONE, serve, step, tab } from "./site.mjs";
await serve(); const links = new Set();

await step("every internal link and anchor leads somewhere", async () => {
  const bad = [], ids = {};
  await each(pages, async (p) => { const g = await tab(); await g.goto(BASE + p); ids[p] = new Set(await g.$$eval("[id]", (e) => e.map((x) => x.id))); for (const h of await g.$$eval("a[href]", (e) => e.map((x) => x.href))) if (h.startsWith(BASE)) links.add(h.slice(BASE.length)); await g.context().close(); });
  for (const l of links) { if (l.startsWith("/no-such-page/")) continue; const [u, hash] = l.split("#"), clean = u.split("?")[0], r = await fetch(BASE + clean); if (!r.ok) bad.push(`${l} -> ${r.status}`); else if (hash && ids[clean] && !ids[clean].has(hash)) bad.push(`${l} -> no #${hash}`); }
  assert.deepEqual(bad, []); console.log(`     ${links.size} different links`);
});
await step("a link into a page stops with its first words well clear of the navigation", async () => {
  const bad = [], one = new Map(); for (const l of links) { const [u, id] = l.split("#"); if (id && !["main", "top"].includes(id)) one.set(/^\/training\/./.test(u) ? `training#${id}` : `${u.split("?")[0]}#${id}`, l); }
  for (const size of [{}, PHONE]) { const c = await tab({ ...size, ...CALM }).then((g) => g.context()); await each([...one.values()], async (l) => {
    const g = await c.newPage(); await g.goto(BASE + l); await g.waitForTimeout(250); const air = await g.evaluate((id) => {
      const w = document.createTreeWalker(document.getElementById(decodeURIComponent(id)), NodeFilter.SHOW_TEXT, (n) => (n.data.trim() && n.parentElement.checkVisibility({ visibilityProperty: true }) && n.parentElement.getBoundingClientRect().height > 4 ? 1 : 2)), n = w.nextNode(); if (!n) return null;
      const r = document.createRange(); r.selectNodeContents(n); return Math.round(r.getBoundingClientRect().top - document.querySelector(".top").getBoundingClientRect().bottom); }, l.split("#")[1]);
    if (air !== null && (air < 16 || air > 400)) bad.push(`${l} on a ${size === PHONE ? "phone" : "computer"}: ${air} pixels`); await g.close(); }, 4); await c.close(); }
  assert.deepEqual(bad, []); assert.ok(one.size > 25, `only ${one.size} places found`);
});
await step("each page has its own title and description, one h1, and data for search engines without open points in [brackets]", async () => {
  const seen = new Map(), bad = [];
  await each(pages, async (p) => {
    const g = await tab(); await g.goto(BASE + p); const m = await g.evaluate(() => ({ t: document.title, d: document.querySelector("meta[name=description]")?.content ?? "", h: document.querySelectorAll("h1").length, j: [...document.querySelectorAll('script[type="application/ld+json"]')].map((s) => s.textContent), image: document.querySelector("meta[property='og:image']")?.content, lang: document.documentElement.lang })), kinds = m.j.map((s) => JSON.parse(s)["@type"]);
    if (!m.t || seen.has(m.t)) bad.push(`${p} title "${m.t}" like ${seen.get(m.t)}`); seen.set(m.t, p); if (m.d.length < 21 || m.d.length > 175) bad.push(`${p} description has ${m.d.length} letters`); if (m.h !== 1) bad.push(`${p} has ${m.h} h1`); if (!m.lang) bad.push(`${p} has no language`);
    if (!kinds.includes("Organization")) bad.push(`${p} says nothing about the organization`); if (/^\/training\/./.test(p) && !kinds.includes("Course")) bad.push(`${p} is no course`); if (/^\/insights\/./.test(p) && !kinds.includes("Article")) bad.push(`${p} is no article`);
    for (const s of [m.t, m.d, ...m.j]) if (/\[[A-Z][^\]"{]*\]/.test(s)) bad.push(`${p} tells search engines an open point: ${s.match(/\[[A-Z][^\]"{]*\]/)[0]}`); const r = await fetch(BASE + new URL(m.image).pathname); if (!r.ok) bad.push(`${p} sharing picture ${r.status}`); await g.context().close();
  }); assert.deepEqual(bad, []);
});
await step("sitemap, feed and robots.txt name every public page and nothing else", async () => {
  const get = async (u) => (await fetch(BASE + u)).text(), map = [...(await get("/sitemap-0.xml")).matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]).pathname).sort(); assert.deepEqual(map, pages.filter((p) => !["/no-such-page/", "/contact/sent/"].includes(p)));
  const feed = [...(await get("/insights/rss.xml")).matchAll(/<link>([^<]+)<\/link>/g)].map((m) => new URL(m[1]).pathname).filter((p) => /insights\/./.test(p)).sort(); assert.deepEqual(feed, pages.filter((p) => /^\/insights\/./.test(p))); assert.match(await get("/robots.txt"), /Sitemap: https?:\/\/.*sitemap-index\.xml/);
  assert.equal((await fetch(BASE + "/no-such-page/")).status, 404);
});
await step("the Recruitment Intelligence Engine carries its label wherever its name appears", async () => {
  const bad = []; let n = 0; await each(pages, async (p) => {
    const g = await tab(); await g.goto(BASE + p); const r = await g.evaluate(() => { const NAME = /Recruitment Intelligence Engine/, LABEL = /in development/i, w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), bad = []; let t, n = 0; while ((t = w.nextNode())) { if (!NAME.test(t.data) || t.parentElement.closest("script,style")) continue; n++; const near = t.parentElement.closest("option,li,article,section,form") ?? document.body; if (!LABEL.test(near.textContent)) bad.push(t.parentElement.tagName + ": " + t.data.trim().slice(0, 70)); } return { bad, n }; });
    n += r.n; for (const b of r.bad) bad.push(`${p} ${b}`); await g.context().close();
  }); assert.deepEqual(bad, []); assert.ok(n > 3, `only ${n} places found`);
});
await step("every text in [square brackets] is listed in docs/open-points.md, and nothing more", async () => {
  const seen = new Set(), listed = new Set([...readFileSync("docs/open-points.md", "utf8").matchAll(/^\| [^|[]*(\[[^\]]+\])/gm)].map((m) => m[1]));
  await each(pages, async (p) => { const g = await tab(); await g.goto(BASE + p); for (const t of await g.evaluate(() => { const c = document.body.cloneNode(true); for (const e of c.querySelectorAll("script,style")) e.remove(); return c.textContent.match(/\[[^\][]{2,120}\]/g) ?? []; })) seen.add(t); await g.context().close(); });
  assert.deepEqual([...seen].sort(), [...listed].sort()); console.log(`     ${seen.size} different open points`);
});
await step("the twelve trainings each have a page, with the training already chosen in its form, and old addresses lead on", async () => {
  const g = await tab(); await g.goto(BASE + "/training/"); const links = await g.$$eval(".programmes a", (e) => e.map((x) => x.getAttribute("href"))); assert.equal(new Set(links).size, 12);
  for (const l of links) { await g.goto(BASE + l); const name = await g.locator("h1").innerText(), chosen = await g.locator('main form [name="training"]').inputValue(); assert.equal(chosen, name, l); }
  for (const [from, to] of [["/solutions/", "/ai-solutions/"], ["/advisory/", "/consultancy/"], ["/academy/", "/training/"], ["/academy/ai-for-leaders/", "/training/"]]) { await g.goto(BASE + from); await g.waitForURL(BASE + to, { timeout: 5000 }); }
});
await step("no page needs more than 150 KB of compressed script, and nothing comes from other websites", async () => {
  const bad = []; let most = [0, ""], home = 0; await each(pages, async (p) => {
    const g = await tab(), scripts = new Map(), waits = []; g.on("response", (r) => { const u = r.url(); if (!u.startsWith(BASE) && !/^(data|blob):/.test(u)) bad.push(`${p} asks ${u}`); if (/javascript/.test(r.headers()["content-type"] ?? "")) waits.push(r.body().then((b) => scripts.set(u, gzipSync(b).length), () => {})); });
    await g.goto(BASE + p); await g.waitForLoadState("networkidle"); await Promise.all(waits); const size = [...scripts.values()].reduce((a, b) => a + b, 0); if (p === "/") home = size; if (size > most[0]) most = [size, p]; if (size > 150 * 1024) bad.push(`${p} loads ${size} bytes`); await g.context().close();
  }); assert.ok(home > 5000); assert.deepEqual(bad, []); console.log(`     Home ${(home / 1024).toFixed(1)} KB, most ${(most[0] / 1024).toFixed(1)} KB on ${most[1]}`);
});
await finish();

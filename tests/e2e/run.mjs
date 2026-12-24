/** Browser checks against the built site. Usage: npm run build && npm run test:e2e   (set BROWSER_CHANNEL=chrome to use an installed Chrome) */
import { chromium } from "playwright"; import { spawn } from "node:child_process"; import http from "node:http"; import { readFileSync, readdirSync, statSync } from "node:fs"; import assert from "node:assert/strict"; import { createRequire } from "node:module"; import path from "node:path";
const axe = readFileSync(createRequire(import.meta.url).resolve("axe-core/axe.min.js"), "utf8"), PORT = 4399, BASE = `http://127.0.0.1:${PORT}`, mails = []; let failMail = false;
const mock = http.createServer((q, r) => { let b = ""; q.on("data", (c) => (b += c)); q.on("end", () => { if (failMail) { r.statusCode = 500; return r.end(); } mails.push(JSON.parse(b)); r.end("{}"); }); }).listen(0);
const server = spawn(process.execPath, ["dist/server/entry.mjs"], { env: { ...process.env, HOST: "127.0.0.1", PORT, MAIL_FROM: "AFRITIQ <web@example.org>", RESEND_API_KEY: "test", RESEND_API_URL: `http://127.0.0.1:${mock.address().port}`, MAIL_ACKNOWLEDGE: "yes" }, stdio: "inherit" });
await new Promise((r) => setTimeout(r, 1500));
const walk = (d) => readdirSync(d).flatMap((f) => { const p = path.join(d, f); return statSync(p).isDirectory() ? walk(p) : [p]; });
const pages = walk("dist/client").filter((f) => f.endsWith(".html") && !f.includes("/admin/")).map((f) => "/" + path.relative("dist/client", f).replace(/index\.html$/, "")).map((p) => (p === "/404.html" ? "/no-such-page/" : p)).sort();
const b = await chromium.launch({ channel: process.env.BROWSER_CHANNEL, args: ["--disable-background-networking"] }); let failed = 0;
const step = async (n, f) => { try { await f(); console.log("ok   " + n); } catch (e) { failed++; console.log("FAIL " + n + "\n     " + String(e.message).split("\n").slice(0, 6).join("\n     ")); } };

await step(`${pages.length} pages: no accessibility violations, console errors, or sideways scrolling at 360, 768 and 1280`, async () => {
  const bad = [];
  for (const p of pages) for (const w of [1280, 768, 360]) {
    const g = await b.newPage({ viewport: { width: w, height: 800 }, bypassCSP: false }); g.on("console", (m) => { if (m.type() === "error" && !(p === "/no-such-page/" && /404/.test(m.text()))) bad.push(`${p} @${w} console: ${m.text().slice(0, 160)}`); });
    await g.goto(BASE + p); await g.waitForLoadState("load"); if (await g.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1)) bad.push(`${p} @${w} scrolls sideways`);
    if (w !== 768) { const c = await b.newContext({ viewport: { width: w, height: 800 }, bypassCSP: true, reducedMotion: "reduce" }), a = await c.newPage(); await a.goto(BASE + p); await a.evaluate(axe); const r = await a.evaluate(() => window.axe.run(document, { runOnly: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"] })); for (const v of r.violations) bad.push(`${p} @${w} ${v.id}: ${v.nodes[0].target} (${v.nodes.length})`); await c.close(); }
    await g.close();
  }
  assert.deepEqual([...new Set(bad)], []);
});
await step("every internal link and anchor leads somewhere", async () => {
  const g = await b.newPage(), bad = [], ids = {}, links = new Set();
  for (const p of pages) { await g.goto(BASE + p); ids[p] = new Set(await g.$$eval("[id]", (e) => e.map((x) => x.id))); for (const h of await g.$$eval("a[href]", (e) => e.map((x) => x.href))) if (h.startsWith(BASE)) links.add(h.slice(BASE.length)); }
  for (const l of links) { if (l.startsWith("/no-such-page/")) continue; const [u, hash] = l.split("#"), clean = u.split("?")[0]; const r = await g.request.get(BASE + clean); if (!r.ok()) bad.push(`${l} -> ${r.status()}`); else if (hash && ids[clean] && !ids[clean].has(hash)) bad.push(`${l} -> no #${hash}`); }
  assert.deepEqual(bad, []);
});
await step("each page has its own title, description, one h1 and valid structured data", async () => {
  const g = await b.newPage(), seen = new Map(); for (const p of pages) { await g.goto(BASE + p); const m = await g.evaluate(() => ({ t: document.title, d: document.querySelector("meta[name=description]")?.content, h: document.querySelectorAll("h1").length, j: [...document.querySelectorAll('script[type="application/ld+json"]')].map((s) => JSON.parse(s.textContent)["@type"]) })); assert.ok(m.t && m.d?.length > 20 && m.d.length <= 175, `${p} description ${m.d?.length}`); assert.equal(m.h, 1, p + " h1"); assert.ok(m.j.includes("Organization")); assert.ok(!seen.has(m.t), `${p} repeats the title of ${seen.get(m.t)}`); seen.set(m.t, p); }
});
await step("consultation form: blocks empty steps, keeps answers after a reload, delivers", async () => {
  const g = await b.newPage(); await g.goto(BASE + "/advisory/#inquiry"); const f = g.locator("form.consult"); await f.getByRole("button", { name: "Continue" }).click(); await f.getByText("Choose at least one area.").waitFor();
  await f.getByLabel("Business intelligence", { exact: true }).check(); await f.getByLabel("What problem or decision").fill("Two departments report different sales totals every month."); await f.getByRole("button", { name: "Continue" }).click(); await f.getByLabel("Name of the organization").fill("Example Cooperative");
  await g.reload(); assert.ok(await f.getByLabel("Business intelligence", { exact: true }).isChecked()); await f.getByRole("button", { name: "Continue" }).click(); assert.equal(await f.getByLabel("Name of the organization").inputValue(), "Example Cooperative"); await f.getByLabel("Sector").selectOption("Agriculture"); await f.getByRole("button", { name: "Continue" }).click();
  await f.getByLabel("Your name").fill("Test Person"); await f.getByLabel("Work email").fill("person@example.org"); await f.getByRole("button", { name: "Send request" }).click(); await f.getByText("Tick the box").waitFor(); await f.getByRole("checkbox", { name: /AFRITIQ may use/ }).check(); await g.waitForTimeout(2600);
  const n = mails.length; await f.getByRole("button", { name: "Send request" }).click(); await g.getByText("Your message has been sent.").waitFor(); assert.match(await g.locator(".sent").innerText(), /AQ-\d{6}-/); assert.equal(mails[n].to[0], "advisory@afritiq.com"); assert.match(mails[n].text, /Areas: Business intelligence/); assert.match(mails[n].text, /Sector: Agriculture/); assert.equal(mails[n + 1].to[0], "person@example.org");
});
await step("contact form: subject changes the questions and the destination", async () => {
  const g = await b.newPage(); await g.goto(BASE + "/contact/?type=partnership"); const f = g.locator("form[data-chooser]"); assert.ok(await f.getByLabel("Kind of partnership").isVisible()); assert.ok(!(await f.locator("[data-org-optional]").isVisible()), "an organization is needed for a partnership, so it is not called optional"); await f.getByRole("button", { name: "Send message" }).click(); await f.getByText("Enter your organization's name.").waitFor(); await f.getByLabel("What is your message about?").selectOption("training"); assert.ok(await f.getByLabel("Number of learners").isVisible()); assert.ok(await f.locator("[data-org-optional]").isVisible()); assert.ok(!(await f.getByLabel("Kind of partnership").isVisible()));
  await f.getByLabel("What is your message about?").selectOption("consultancy"); assert.ok(await f.getByRole("link", { name: "Open the consultation form" }).isVisible()); await f.getByLabel("What is your message about?").selectOption("training"); await f.getByLabel("Your name").fill("Test Person"); await f.getByLabel("Email address").fill("t@example.org"); await f.getByLabel("Programme").selectOption("Applied Data Science"); await f.getByRole("checkbox").check(); await g.waitForTimeout(2600); const n = mails.length; await f.getByRole("button", { name: "Send message" }).click(); await g.getByText("Your message has been sent.").waitFor(); assert.equal(mails[n].to[0], "academy@afritiq.com"); assert.match(mails[n].text, /Programme: Applied Data Science/);
});
await step("a field with a problem is outlined in the error colour and described", async () => {
  const g = await b.newPage(); await g.goto(BASE + "/contact/"); await g.locator("form").getByRole("button", { name: /send/i }).click(); const i = g.locator("form input[aria-invalid=true]").first(); await i.waitFor();
  const r = await i.evaluate((e) => { const c = getComputedStyle(e), p = document.createElement("i"); p.style.color = "var(--error)"; e.parentElement.append(p); const want = getComputedStyle(p).color; p.remove(); return { got: c.borderTopColor, want, width: c.borderTopWidth, text: document.getElementById(e.getAttribute("aria-describedby"))?.textContent }; });
  assert.equal(r.got, r.want); assert.equal(r.width, "2px"); assert.ok(r.text?.length > 5); await g.close();
});
await step("when email delivery fails the visitor is told, and nothing typed is lost", async () => {
  failMail = true; const g = await b.newPage(); await g.goto(BASE + "/products/recruitment-intelligence-engine/#demo"); const f = g.locator("main form"); await f.getByLabel("Your name").fill("Test Person"); await f.getByLabel("Email address").fill("t@example.org"); await f.getByLabel("Message").fill("We use an in-house platform."); await f.getByRole("checkbox").check(); await g.waitForTimeout(2600); await f.getByRole("button", { name: "Send message" }).click(); await f.getByText("did not go through").waitFor(); assert.equal(await f.getByLabel("Message").inputValue(), "We use an in-house platform."); failMail = false;
});
await step("works without JavaScript: menu, all form steps, and a plain form post", async () => {
  const c = await b.newContext({ javaScriptEnabled: false, viewport: { width: 390, height: 800 } }), g = await c.newPage(); await g.goto(BASE + "/advisory/"); await g.locator(".menu summary").click(); assert.ok(await g.locator(".menu nav a").first().isVisible()); await g.locator(".menu summary").click(); assert.ok(await g.getByLabel("Work email").isVisible());
  await g.getByLabel("AI strategy", { exact: true }).check(); await g.getByLabel("What problem or decision").fill("We were offered an AI tool and want a second opinion."); await g.getByLabel("Name of the organization").fill("Example Ltd"); await g.getByLabel("Your name").fill("Test Person"); await g.getByLabel("Work email").fill("nojs@example.org"); await g.getByRole("checkbox", { name: /AFRITIQ may use/ }).check(); const n = mails.length; await g.getByRole("button", { name: "Send request" }).click(); await g.waitForURL(/contact\/sent/); assert.match(mails[n].text, /nojs@example.org/); await c.close();
});
await step("behind an HTTPS proxy: our own form is accepted, visitors are counted separately, other sites are refused", async () => {
  const site = new URL(process.env.SITE_URL || "https://afritiq.com"), good = { type: "general", name: "Test Person", email: "p@example.org", consent: "yes", message: "Sent through the proxy, as on the real server." };
  const post = (form, visitor, origin = site.origin) => new Promise((ok, no) => { const body = new URLSearchParams(form).toString(), q = http.request({ host: "127.0.0.1", port: PORT, path: "/api/inquiry/", method: "POST", headers: { Host: site.host, Origin: origin, Accept: "application/json", "X-Forwarded-Proto": "https", "X-Forwarded-Host": site.host, "X-Forwarded-For": visitor, "Content-Type": "application/x-www-form-urlencoded", "Content-Length": Buffer.byteLength(body) } }, (r) => { r.resume(); r.on("end", () => ok(r.statusCode)); }); q.on("error", no); q.end(body); });
  const n = mails.length; assert.equal(await post(good, "203.0.113.5"), 200); assert.equal(mails[n].to[0], "info@afritiq.com"); assert.equal(await post(good, "203.0.113.5", "https://evil.example"), 403);
  let last = 0; for (let i = 0; i < 24; i++) last = await post({ type: "general" }, "203.0.113.6"); assert.equal(last, 429); assert.equal(await post({ type: "general" }, "203.0.113.7"), 422);
});
await step("spam checks and cross-site posts are turned away quietly", async () => {
  const n = mails.length, g = await b.newPage(); await g.goto(BASE + "/contact/"); const good = { type: "general", name: "Bot", email: "b@example.org", consent: "yes", message: "Buy my product today please" };
  const q = (form) => g.evaluate(async (f) => { const r = await fetch("/api/inquiry/", { method: "POST", body: new URLSearchParams(f), headers: { Accept: "application/json" } }); return r.status; }, form);
  assert.equal(await q({ ...good, website: "http://spam" }), 200); assert.equal(await q({ ...good, startedAt: String(Date.now()) }), 200); assert.equal(await q({ type: "general" }), 422); assert.equal(mails.length, n);
  const x = await fetch(BASE + "/api/inquiry/", { method: "POST", body: new URLSearchParams(good), headers: { Origin: "https://evil.example" } }); assert.equal(x.status, 403);
  let last = 0; for (let i = 0; i < 24; i++) last = await q({ type: "general" }); assert.equal(last, 429);
});
await step("programme filters narrow the list and explain an empty result", async () => { const g = await b.newPage(); await g.goto(BASE + "/academy/"); await g.getByLabel("Executive", { exact: true }).check(); assert.equal(await g.locator(".programmes>li:visible").count(), 1); await g.getByLabel("Hybrid", { exact: true }).check(); await g.getByText("No programme fits both choices").waitFor(); });
await b.close(); server.kill(); mock.close(); console.log(failed ? `\n${failed} failed` : "\nAll browser checks passed"); process.exit(failed ? 1 : 0);

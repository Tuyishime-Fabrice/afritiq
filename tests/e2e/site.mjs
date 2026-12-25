/** What all parts of the browser checks share: the built site on a server of its own, a stand-in for the email service, a browser and a few helpers. */
import assert from "node:assert/strict"; import { spawn } from "node:child_process"; import { readFileSync, readdirSync, statSync } from "node:fs"; import http from "node:http"; import { createRequire } from "node:module"; import path from "node:path";
import { chromium } from "playwright";

export const PORT = Number(process.env.PORT || 4399), BASE = `http://127.0.0.1:${PORT}`, PHONE = { viewport: { width: 390, height: 780 }, isMobile: true, hasTouch: true }, CALM = { reducedMotion: "reduce" }, PLAIN = { javaScriptEnabled: false };
/** Long parts are split: SHARE=2/3 does every third check, beginning with the second. A part that calls `mine` splits its list of pages instead. */
const [share, shares] = (process.env.SHARE || "1/1").split("/").map(Number); let split = false, turn = 0;
export const mine = (list) => { split = true; return list.filter((_, i) => i % shares === share - 1); };

// ---------- the server and the email service ----------
export const mails = [], email = { broken: false };
const post = http.createServer((q, r) => { let b = ""; q.on("data", (c) => (b += c)); q.on("end", () => { if (email.broken) { r.statusCode = 500; return r.end(); } mails.push(JSON.parse(b)); r.end("{}"); }); });
await new Promise((ok) => post.listen(0, "127.0.0.1", ok));
let server;
// Also when a part breaks off: a server that stays would keep the whole run waiting for its last word.
process.on("exit", () => server?.kill());
export async function serve(env = {}) {
  if (server) { const gone = new Promise((ok) => server.once("exit", ok)); server.kill(); await gone; }
  const all = { ...process.env, HOST: "127.0.0.1", PORT, MAIL_FROM: "AFRITIQ <web@example.org>", RESEND_API_KEY: "test", RESEND_API_URL: `http://127.0.0.1:${post.address().port}`, MAIL_ACKNOWLEDGE: "yes", ...env }; for (const [k, v] of Object.entries(all)) if (v === undefined) delete all[k];
  server = spawn(process.execPath, ["dist/server/entry.mjs"], { env: all, stdio: ["ignore", "ignore", "inherit"] });
  for (let i = 0; i < 100; i++) { try { await fetch(BASE); return; } catch { await new Promise((r) => setTimeout(r, 100)); } } throw new Error("the server did not start");
}

// ---------- the pages ----------
const walk = (d) => readdirSync(d).flatMap((f) => { const p = path.join(d, f); return statSync(p).isDirectory() ? walk(p) : [p]; });
/** Every page of the built site. The page "not found" is asked for at an address that does not exist. */
export const pages = walk("dist/client").filter((f) => f.endsWith(".html") && !f.includes("/admin/") && !/http-equiv="refresh"/i.test(readFileSync(f, "utf8"))).map((f) => "/" + path.relative("dist/client", f).replace(/index\.html$/, "")).map((p) => (p === "/404.html" ? "/no-such-page/" : p)).sort();
/** One of each kind, for checks that take longer. */
export const kinds = ["/", "/ai-solutions/", "/ai-websites/", "/consultancy/", "/training/", "/training/iot-and-robotics/", "/products/", "/products/recruitment-intelligence-engine/", "/industries/", "/insights/", "/insights/write-down-the-decision/", "/about/", "/contact/", "/privacy/", "/no-such-page/"];

// ---------- the browser ----------
const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL, executablePath: process.env.BROWSER_PATH || undefined, args: ["--disable-background-networking", "--disable-component-update"] });
let failed = 0, open = [], troubles = [];
/** A new visitor with one page. Errors in the page make the check fail. */
export async function tab(options = {}) {
  const c = await browser.newContext({ viewport: { width: 1280, height: 800 }, ...options }), g = await c.newPage(); open.push(c); g.setDefaultTimeout(8000);
  g.on("pageerror", (e) => troubles.push(`${new URL(g.url()).pathname}: ${e.message}`)); g.on("console", (m) => { if (m.type() === "error" && !/status of (404|422|429|403|502|503)/.test(m.text())) troubles.push(`${new URL(g.url()).pathname}: ${m.text().slice(0, 200)}`); });
  return g;
}
/** One check. ONLY="the lens" runs just the checks with these words in their name. `run` throws when something is wrong. `quiet`: errors in the page are expected, because the check causes them. */
export async function step(name, run, { quiet = false } = {}) {
  if ((!split && turn++ % shares !== share - 1) || (process.env.ONLY && !name.includes(process.env.ONLY))) return;
  troubles = []; const from = Date.now();
  try { await run(); if (!quiet) assert.deepEqual([...new Set(troubles)], [], "errors in the page"); console.log(`ok   ${name} (${((Date.now() - from) / 1000).toFixed(1)} s)`); }
  catch (e) { failed++; console.log(`FAIL ${name}\n     ${String(e.stack?.match(/tests\/e2e\/(?!site)[^)\n]+/)?.[0] ?? "")}\n     ${String(e.message).split("\n").slice(0, 60).join("\n     ")}`); }
  await Promise.all(open.map((c) => c.close().catch(() => {}))); open = [];
}
export async function finish() { await browser.close(); server?.kill(); post.close(); process.exit(failed ? 1 : 0); }
/** Runs `work` for every item, a few at the same time. */
export async function each(items, work, at = 3) { const todo = [...items]; await Promise.all(Array.from({ length: at }, async () => { while (todo.length) await work(todo.shift()); })); }

// ---------- helpers ----------
const AXE = readFileSync(createRequire(import.meta.url).resolve("axe-core/axe.min.js"), "utf8");
/** The rules of WCAG 2.2, levels A and AA, that a program can check. The page needs a context with bypassCSP. */
export const axe = async (g) => { if (!(await g.evaluate(() => "axe" in window))) await g.evaluate(AXE); return g.evaluate(async () => (await window.axe.run(document, { runOnly: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"] })).violations.map((v) => `${v.id}: ${v.nodes[0].target} (${v.nodes.length})`)); };
export const sideways = (g) => g.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1);
/** Brings a part of the page to the middle of the screen, at once. */
export const show = async (g, q, wait = 0) => { await g.evaluate((q) => document.querySelector(q).scrollIntoView({ block: "center", behavior: "instant" }), q); await g.waitForTimeout(wait); };
/** How much of a canvas is painted, in thousandths. */
export const paint = (g, q) => g.evaluate((q) => { const c = document.querySelector(q), d = c.getContext("2d").getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 3; i < d.length; i += 4 * 97) if (d[i] > 40) n++; return Math.round((n * 1000) / (d.length / (4 * 97))); }, q);
/** How much of what is painted has the colour of a lit ray, from 0 to 1. With `count`: how many points of the canvas. */
export const lit = (g, q, count = false) => g.evaluate(([q, count]) => { const c = document.querySelector(q), d = c.getContext("2d").getImageData(0, 0, c.width, c.height).data; let on = 0, all = 0; for (let i = 0; i < d.length; i += 28) if (d[i + 3] > 200) { all++; if (d[i] < 70 && d[i + 1] > 190) on++; } return count ? on : all ? on / all : 0; }, [q, count]);
/** A fingerprint of a canvas, to see whether something moves. */
export const print = (g, q) => g.evaluate((q) => { const c = document.querySelector(q), d = c.getContext("2d").getImageData(0, 0, c.width, c.height).data; let h = 0; for (let i = 0; i < d.length; i += 4 * 13) h = (h * 31 + d[i] * 3 + d[i + 1] * 5 + d[i + 3]) | 0; return h; }, q);
/** A small copy of a canvas, and how far two of them are apart, from 0 to 100. For pictures that come to rest almost, but not exactly, where they were. */
export const look = (g, q) => g.evaluate((q) => { const c = document.querySelector(q), s = document.createElement("canvas"); s.width = 64; s.height = Math.round((64 * c.height) / c.width); const x = s.getContext("2d"); x.drawImage(c, 0, 0, s.width, s.height); return [...x.getImageData(0, 0, s.width, s.height).data].filter((_, i) => i % 4 === 3); }, q);
export const apart = (a, b) => (a.reduce((n, v, i) => n + Math.abs(v - b[i]), 0) / a.length / 255) * 100;
/** Pictures that show nothing: a canvas in view with nothing painted on it and no still picture in its place. The board is no picture: its words are real text. */
export const empty = (g) => g.evaluate(() => {
  const seen = (e) => { const r = e.getBoundingClientRect(), s = getComputedStyle(e); return r.width > 2 && r.height > 2 && s.display !== "none" && s.visibility !== "hidden"; };
  return [...document.querySelectorAll("canvas")].filter((c) => { if (!seen(c) || c.closest("[data-board]")) return false; const d = c.width && c.height ? c.getContext("2d").getImageData(0, 0, c.width, c.height).data : []; for (let i = 3; i < d.length; i += 4 * 7) if (d[i]) return false; let box = c; for (let i = 0; i < 2; i++) { box = box.parentElement; if ([...box.querySelectorAll(".still")].some(seen)) return false; } return true; }).map((c) => c.closest("[class]").className);
});
/** True as soon as the canvas looks different, false if it has not changed after `wait` milliseconds. */
export const moving = async (g, q, wait = 260) => { const a = await print(g, q), end = Date.now() + wait; do { await g.waitForTimeout(40); if ((await print(g, q)) !== a) return true; } while (Date.now() < end); return false; };
export const quiet = async (g, q, longest = 6000) => { await g.evaluate((q) => { delete window.__last?.[q]; }, q); return g.waitForFunction((q) => { const c = document.querySelector(q), d = c.getContext("2d").getImageData(0, 0, c.width, c.height).data; let h = 0; for (let i = 0; i < d.length; i += 4 * 13) h = (h * 31 + d[i] * 3 + d[i + 1] * 5 + d[i + 3]) | 0; const was = window.__last?.[q]; (window.__last ??= {})[q] = h; return was === h; }, q, { polling: 220, timeout: longest }); };
export { assert };

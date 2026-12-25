/** Ask AFRITIQ. GET says whether the assistant is switched on, POST answers one question. Nothing that a visitor writes is stored. */
import type { APIRoute } from "astro";
import { copy, to } from "@/copy";
import { languages, main } from "@/copy/languages.mjs";
import { ask, LONGEST, open, settings, type Turn } from "@/lib/ask/assistant";
import { pages, type Page } from "@/lib/ask/knowledge";
import { ledger } from "@/lib/ask/ledger";
import { articles, legalPages, products, trainings } from "@/lib/content";
import { upcoming } from "@/lib/intakes";
import { allow } from "@/lib/limit";
import { site } from "@/lib/site";
export const prerender = false;

const env = () => ({ ...import.meta.env, ...(typeof process !== "undefined" ? process.env : {}) }) as Record<string, string | undefined>;
const book = ledger(env().ASK_LEDGER ?? ".data/ask-spending.json"), known = new Map<string, Promise<Page[]>>();
const read = (lang: string) => { const day = `${lang} ${new Date().toISOString().slice(0, 10)}`; if (!known.has(day)) { known.clear(); known.set(day, (async () => pages(copy(lang), { trainings: await trainings(lang), products: await products(lang), articles: await articles(lang), legal: await legalPages(lang), dates: upcoming(), site }))()); } return known.get(day)!; };
const say = (status: number, body: object) => Response.json(body, { status, headers: { "Cache-Control": "no-store" } });

export const GET: APIRoute = async () => { const s = settings(env()); return say(200, { ready: !!s && open(s, await read(main), book.spent()) }); };
export const POST: APIRoute = async ({ request, url, clientAddress }) => {
  const s = settings(env()), from = request.headers.get("origin"), fail = (status: number, why: string) => say(status, { ok: false, why }); if (!s) return fail(503, "off");
  if (from) { const host = (() => { try { return new URL(from).host; } catch { return ""; } })(); if (![url.host, new URL(site.url).host, request.headers.get("host")].includes(host)) return fail(403, "failed"); }
  let who = "unknown"; try { who = clientAddress; } catch { /* not provided by this host */ } if (!allow(`ask ${who}`, 15)) return fail(429, "limit");
  if (Number(request.headers.get("content-length") ?? 0) > 12_000) return fail(413, "failed");
  let body: { question?: unknown; before?: unknown; lang?: unknown }; try { body = await request.json(); } catch { return fail(400, "failed"); }
  const question = typeof body?.question === "string" ? body.question.trim() : "", lang = languages.includes(String(body?.lang)) ? String(body.lang) : main; if (!question || question.length > LONGEST) return fail(422, question ? "long" : "empty");
  const before = (Array.isArray(body.before) ? body.before : []).filter((t): t is Turn => typeof t?.q === "string" && typeof t?.a === "string" && !!t.q.trim() && !!t.a.trim());
  const r = await ask(question, before, s, await read(lang), book); if (!r.ok) return fail(r.why === "limit" ? 429 : 502, r.why);
  return say(200, { ...r, page: r.page && { ...r.page, path: to(lang, r.page.path) } });
};
export const ALL: APIRoute = () => new Response("Method not allowed", { status: 405, headers: { Allow: "GET, POST" } });

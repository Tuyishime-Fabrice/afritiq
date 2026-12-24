import type { APIRoute } from "astro";
import { parse, reference, toText, TYPES } from "@/lib/inquiry";
import { mailConfigured, send, subscribe } from "@/lib/mail";
import { allow } from "@/lib/limit";
import { site } from "@/lib/site";
export const prerender = false;

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);
export const POST: APIRoute = async ({ request, clientAddress }) => {
  const wantsJson = request.headers.get("accept")?.includes("application/json");
  const answer = (status: number, body: { ok: boolean; ref?: string; message?: string; errors?: Record<string, string> }) => {
    if (wantsJson) return Response.json(body, { status, headers: { "Cache-Control": "no-store" } });
    // Without JavaScript the browser posts the form normally, so answer with a page.
    if (body.ok) return new Response(null, { status: 303, headers: { Location: `/contact/sent/?ref=${body.ref}` } });
    const list = Object.values(body.errors ?? {}).map((e) => `<li>${esc(e)}</li>`).join("");
    return new Response(`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Please check your message</title><body style="font:17px/1.6 Arial;max-width:36rem;margin:4rem auto;padding:0 1.25rem"><h1>Please check your message</h1><p>${esc(body.message ?? "")}</p><ul>${list}</ul><p>Use your browser's Back button. What you typed is still there.</p>`, { status, headers: { "Content-Type": "text/html; charset=utf-8" } });
  };
  if (Number(request.headers.get("content-length") ?? 0) > 60_000) return answer(413, { ok: false, message: "That message is too long to send." });
  let who = "unknown"; try { who = clientAddress; } catch { /* not provided by this host */ }
  if (!allow(who)) return answer(429, { ok: false, message: `Many messages have already come from this connection. Wait ten minutes, or write to ${site.contact.email}.` });

  let input: Record<string, unknown> = {};
  try {
    const fd = await request.formData();
    for (const k of new Set(fd.keys())) { const all = fd.getAll(k).map(String); input[k] = k === "needs" ? all : all[0]; }
  } catch { return answer(400, { ok: false, message: "The form could not be read. Please try again." }); }

  // Two quiet spam checks: a field people never see, and forms completed faster than anyone can type.
  const elapsed = Date.now() - Number(input.startedAt || 0);
  if (input.website || (input.startedAt && elapsed < 2500)) return answer(200, { ok: true, ref: reference() });

  const r = parse(input);
  if (!r.ok) return answer(422, { ok: false, message: "Some details need attention.", errors: r.errors });

  const env = { ...import.meta.env, ...(typeof process !== "undefined" ? process.env : {}) } as Record<string, string | undefined>;
  const ref = reference(), text = toText(r.data, ref);
  if (!mailConfigured(env)) {
    if (import.meta.env.DEV) { console.log(`[inquiry] ${ref}\n${text}`); return answer(200, { ok: true, ref }); }
    console.error("[inquiry] not delivered: MAIL_FROM and an email service key are not set");
    return answer(503, { ok: false, message: `Our form is not connected yet. Please write to ${site.contact.email} instead.` });
  }
  const to = env[`MAIL_TO_${r.data.type.toUpperCase()}`] || env.MAIL_TO || site.departments.find((d) => d.type === r.data.type)?.email || site.contact.email;
  try { if (r.data.type === "newsletter" && (await subscribe(r.data.email, env))) return answer(200, { ok: true, ref }); await send({ to, subject: `${TYPES[r.data.type]} ${ref}`, text, replyTo: r.data.email }, env); }
  catch (e) { console.error(`[inquiry] ${ref} not delivered:`, (e as Error).message); return answer(502, { ok: false, message: `Your message did not go through. Nothing you typed is lost: try again, or write to ${site.contact.email}.` }); }
  if (env.MAIL_ACKNOWLEDGE === "yes" && r.data.type !== "newsletter") {
    await send({ to: r.data.email, subject: `We have your message (${ref})`, text: `Hello,\n\nYour message has reached AFRITIQ Technologies. Your reference is ${ref}. A member of the team will read it and reply to this address.\n\nIf you did not write to us, you can ignore this email.\n\nAFRITIQ Technologies\n${site.tagline}` }, env).catch(() => {});
  }
  return answer(200, { ok: true, ref });
};
export const ALL: APIRoute = () => new Response("Method not allowed", { status: 405, headers: { Allow: "POST" } });

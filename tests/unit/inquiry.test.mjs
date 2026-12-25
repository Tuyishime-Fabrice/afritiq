import test from "node:test"; import assert from "node:assert/strict"; import http from "node:http";
import { parse, reference, toText } from "../../src/lib/inquiry.ts"; import { send, mailConfigured, subscribe } from "../../src/lib/mail.ts"; import { allow } from "../../src/lib/limit.ts";
const who = { name: "Test Person", email: "test@example.org", consent: "yes" };
test("each inquiry type accepts a complete message", () => {
  for (const x of [{ type: "general", message: "A question about your work." }, { type: "consultancy", organization: "Example Ltd", needs: ["AI strategy"], message: "We cannot agree on our stock figures." }, { type: "training", training: "AI for MEAL" }, { type: "demo", product: "Engine" }, { type: "partnership", organization: "Example University", message: "Joint research on language data." }, { type: "website", organization: "Example Books", wants: ["Answer questions"], message: "Do you have this book?" }, { type: "newsletter" }])
    assert.equal(parse({ ...who, ...x }).ok, true, x.type);
});
test("missing details come back as plain messages, one per field", () => {
  const r = parse({ type: "consultancy", name: "A", email: "nope", message: "short" }); assert.equal(r.ok, false);
  assert.deepEqual(Object.keys(r.errors).sort(), ["consent", "email", "message", "name", "needs", "organization"]);
});
test("a message is refused without consent, and without a known type", () => {
  assert.equal(parse({ ...who, consent: undefined, type: "general", message: "Long enough message" }).ok, false); assert.equal(parse({ ...who, type: "other" }).ok, false);
});
test("header injection and oversized input are refused or cleaned", async () => {
  assert.equal(parse({ ...who, email: "a@b.co\r\nBcc: x@y.z", type: "general", message: "Long enough message" }).ok, false);
  assert.equal(parse({ ...who, type: "general", message: "x".repeat(6001) }).ok, false);
});
test("reference is short and readable", () => assert.match(reference(new Date("2027-01-05T00:00:00Z")), /^AQ-270105-[A-Z2-9]{3}$/));
test("email text lists only filled fields", () => { const t = toText(parse({ ...who, type: "general", message: "Hello there, team." }).data, "AQ-1"); assert.match(t, /Message: Hello there/); assert.doesNotMatch(t, /Phone/); });
test("mail goes to the configured service with safe headers", async () => {
  const got = []; const s = http.createServer((q, r) => { let b = ""; q.on("data", (c) => (b += c)); q.on("end", () => { got.push({ h: q.headers, b: JSON.parse(b), u: q.url }); r.end("{}"); }); }).listen(0); const base = `http://127.0.0.1:${s.address().port}`;
  await send({ to: "info@example.org", subject: "Hi\r\nBcc: a@b.c", text: "Body", replyTo: "v@example.org" }, { MAIL_FROM: "AFRITIQ <web@example.org>", RESEND_API_KEY: "k", RESEND_API_URL: base });
  await send({ to: "info@example.org", subject: "Hi", text: "Body" }, { MAIL_FROM: "AFRITIQ <web@example.org>", BREVO_API_KEY: "k2", BREVO_API_URL: base });
  assert.equal(await subscribe("r@example.org", { BREVO_API_KEY: "k2", BREVO_LIST_ID: "7", BREVO_CONTACTS_URL: base + "/c" }), true); s.close();
  assert.equal(got[0].h.authorization, "Bearer k"); assert.doesNotMatch(got[0].b.subject, /[\r\n]/); assert.equal(got[0].b.reply_to, "v@example.org"); assert.equal(got[1].b.sender.email, "web@example.org"); assert.deepEqual(got[2].b.listIds, [7]);
  assert.equal(mailConfigured({}), false);
});
test("a visitor is slowed after six messages in ten minutes", () => { const n = Date.now(); for (let i = 0; i < 6; i++) assert.equal(allow("v", 6, 600000, n), true); assert.equal(allow("v", 6, 600000, n), false); assert.equal(allow("v", 6, 600000, n + 600001), true); });

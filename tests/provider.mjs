/** A stand-in for the AI provider, for tests on this machine. It answers by simple rules and remembers what it was sent. */
import http from "node:http";
export function provider() {
  const seen = [], is = { mode: "ok", wait: 0 };
  const server = http.createServer((q, r) => { let b = ""; q.on("data", (c) => (b += c)); q.on("end", async () => {
    const body = JSON.parse(b || "{}"), say = (code, o) => { r.writeHead(code, { "content-type": "application/json" }); r.end(JSON.stringify(o)); }; seen.push({ url: q.url, headers: q.headers, body }); if (is.wait) await new Promise((ok) => setTimeout(ok, is.wait));
    if (is.mode === "cut") return q.socket.destroy(); if (typeof is.mode === "number") return say(is.mode, { type: "error", error: { type: "api_error", message: "test" } });
    const question = String(body.messages?.at(-1)?.content), a = /accountant/i.test(question) ? { known: true, page: "/training/ai-for-business-finance-and-operations/", answer: "AI for Business, Finance & Operations is made for accountants, finance officers and entrepreneurs." } : /stop/i.test(question) ? { known: true, page: "/ai-solutions/", answer: "Yes. You can stop after each of the five stages and keep what was made so far." } : /wrong page/.test(question) ? { known: true, page: null, answer: "Something without a page." } : { known: false, page: null, answer: "The website does not say what this costs." };
    say(200, { id: "msg_test", type: "message", role: "assistant", model: body.model, content: is.mode === "refusal" ? [] : [{ type: "text", text: is.mode === "half" ? '{"known":tr' : JSON.stringify(a) }], stop_reason: is.mode === "refusal" ? "refusal" : is.mode === "half" ? "max_tokens" : "end_turn", stop_sequence: null, usage: { input_tokens: 100, cache_creation_input_tokens: 0, cache_read_input_tokens: 10000, output_tokens: 200 } });
  }); });
  return { seen, is, server, start: () => new Promise((ok) => server.listen(0, "127.0.0.1", () => ok(`http://127.0.0.1:${server.address().port}`))), stop: () => { server.close(); server.closeAllConnections(); } };
}

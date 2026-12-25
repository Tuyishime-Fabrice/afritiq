/** Ask AFRITIQ in the browser. The conversation lives in this page only. It goes to a person when the visitor sends it, and never by itself. */
import { REST, ring } from "./askring";

const root = document.querySelector<HTMLElement>("[data-ask]");
if (root) {
  const W = JSON.parse(root.querySelector("[data-ask-words]")!.textContent!) as Record<string, string>, live = root.querySelector<HTMLElement>("[data-live]")!, place = root.querySelector<HTMLElement>("[data-finder-place]")!, $ = <T extends HTMLElement>(q: string) => live.querySelector<T>(q)!;
  const log = $(".ask-log"), tries = $(".ask-try"), form = $<HTMLFormElement>("form"), field = $<HTMLTextAreaElement>("textarea"), err = $(".err"), send = $<HTMLButtonElement>(".btn:not([type])"), stop = $("[data-stop]"), pass = $("[data-pass]"), clear = $("[data-clear]"); let R: ReturnType<typeof ring> | null = null, talk: { q: string; a: string }[] = [], going: AbortController | null = null;
  const el = (tag: string, text = "", cls = "") => { const e = document.createElement(tag); e.textContent = text; if (cls) e.className = cls; return e; };
  const entry = (who: string, cls: string) => { const e = el("div", "", `entry ${cls}`); e.append(el("p", who, "small muted")); log.append(e); return e; }, down = () => { log.scrollTop = log.scrollHeight; };
  const person = () => { const a = el("a", W.contact, "btn sm") as HTMLAnchorElement; a.href = W.person; a.addEventListener("click", carry); return a; };
  /** Takes the conversation along to the contact form, where the visitor can read and change it before it is sent. */
  function carry() { try { sessionStorage.setItem("afritiq.carried", `${W.carried}:\n\n${talk.map((t) => `${W.you}: ${t.q}\n${W.it}: ${t.a}`).join("\n\n")}\n\n`); } catch { /* the form opens empty */ } }
  async function ask(question: string) {
    if (going) return; err.textContent = !question ? W.empty : question.length > 500 ? W.long : ""; if (err.textContent) { field.setAttribute("aria-invalid", "true"); field.focus(); return; } field.removeAttribute("aria-invalid");
    tries.hidden = true; const mine = entry(W.you, "me"); mine.append(el("p", question)); const box = entry(W.it, "it"), wait = el("p", W.thinking, "waiting"); box.append(wait); field.value = ""; down(); send.disabled = true; stop.hidden = false; R?.look(); going = new AbortController(); const late = setTimeout(() => going?.abort(), 45_000); let stopped = false; stop.onclick = () => { stopped = true; going?.abort(); field.focus(); };
    try {
      const r = await fetch("/api/ask/", { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" }, body: JSON.stringify({ question, before: talk.slice(-3), lang: W.lang }), signal: going.signal }), j = await r.json(); if (!j.ok) throw new Error(j.why);
      const a = j.answer || W.unknown; wait.replaceWith(el("p", a)); if (j.page) { const from = el("p", `${W.from} `, "small from"), link = el("a", j.page.title) as HTMLAnchorElement; link.href = j.page.path; from.append(link); box.append(from); } if (!j.known) box.append(el("p", W.then, "small"), person());
      R?.set(() => REST, j.known ? -1 : 6); talk.push({ q: question, a });
    } catch (e) { const why = (e as Error).message; if (stopped) { box.remove(); mine.remove(); field.value ||= question; tries.hidden = !!talk.length; } else { wait.replaceWith(el("p", why === "limit" ? W.limit : why === "long" ? W.long : W.failed)); if (why !== "long") box.append(person()); talk.push({ q: question, a: "" }); } R?.set(() => REST, stopped ? -1 : 6); }
    clearTimeout(late); going = null; send.disabled = false; stop.hidden = true; pass.hidden = clear.hidden = !talk.length; down();
  }
  form.addEventListener("submit", (e) => { e.preventDefault(); void ask(field.value.trim()); }); field.addEventListener("keydown", (e) => { if (e.key === "Enter" && !e.shiftKey && !e.isComposing) { e.preventDefault(); form.requestSubmit(); } }); field.addEventListener("input", () => { err.textContent = ""; field.removeAttribute("aria-invalid"); });
  tries.addEventListener("click", (e) => { const b = (e.target as Element).closest<HTMLElement>("[data-example]"); if (b) void ask(b.textContent!); });
  pass.onclick = () => { carry(); location.href = W.person; }; clear.onclick = () => { going?.abort(); talk = []; log.querySelectorAll(".entry").forEach((n) => n.remove()); tries.hidden = false; pass.hidden = clear.hidden = true; R?.set(() => REST); field.focus(); };
  // Is the assistant switched on? If so it stands here before the visitor comes by. Whoever already uses the finder keeps it.
  new IntersectionObserver(([e], o) => { if (!e.isIntersecting) return; o.disconnect(); fetch("/api/ask/", { headers: { Accept: "application/json" } }).then((r) => (r.ok ? r.json() : null)).then((j) => { if (!j?.ready || root.querySelector("[data-used]")) return; place.hidden = true; live.hidden = false; R = ring($("canvas")); }).catch(() => { /* the finder stays */ }); }, { rootMargin: "2400px" }).observe(root);
}

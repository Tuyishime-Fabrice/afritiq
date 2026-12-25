/** The website that builds itself. The 24 bars leave the emblem, pull down an empty page, land where its words belong and uncover them. Then they
    meet again as the picture on that page. Every word is real text at its real place, so the bars follow whatever name the visitor types. */
import { back, bar, C, clamp, corners, draw, ease, emblem, hop, lerp, rnd, smooth, type Bar, type RGB } from "./bars";
import { FRONTS, frontOver, inBox } from "./fronts";
import { moves, onMoves, stage } from "./stage";

interface Sample { q: string; a: string; kind: "page" | "pass" | "offer"; page?: number }
interface Kind { id: string; name: string; nav: string[]; h: string; p: string; b: string; chat: Sample[] }
interface Say { sample: string; unnamed: string; phone: string; computer: string; yes: string; no: string; thanks: string; fine: string; passed: string; from: string; gap: string; offers: string; refused: string; waiting: string; built: string; shown: Record<string, string>; you: string; assistant: string }
type Box = [x: number, y: number, w: number, h: number];

const root = document.querySelector<HTMLElement>("[data-web]");
if (root) {
  const $ = <T extends HTMLElement>(q: string) => root.querySelector<T>(q)!, { kinds, say } = JSON.parse($("[data-kinds]").textContent!) as { kinds: Kind[]; say: Say };
  const box = $(".web-stage"), mini = $(".mini"), sheet = $(".sheet"), chat = $(".m-chat"), body = $(".m-body"), talk = $(".m-talk"), asks = $(".m-asks"), nav = $(".m-nav"), pic = $(".m-pic"), form = $<HTMLFormElement>("form"), field = form.elements.namedItem("site-name") as HTMLInputElement, fold = $<HTMLButtonElement>("[data-fold]"), status = $("[role=status]"), owner = $("[data-owner]"), none = $("[data-none]");
  let kind = 0, view = box.clientWidth < 560 ? "phone" : "computer", started = false, t = 0, end = 0, drawing = true, now: Bar[] = [], from: Bar[] = [], goal: Bar[] = [], old: Box = [0, 0, 1, 1], page: Box = [0, 0, 1, 1], frame: Box = [0, 0, 1, 1], was: Box = [0, 0, 1, 1], pulse = -1;
  interface Job { at: number; block?: Bar; land: number; leave: number; fast: number }
  let jobs: Job[] = [], words: { e: HTMLElement; at: number; on: boolean }[] = [];

  // ---------- where everything stands ----------
  const boxOf = (e: Element): Box => { const b = box.getBoundingClientRect(), r = e.getBoundingClientRect(); return [r.left - b.left, r.top - b.top, r.width, r.height]; };
  /** One bar for every line of a text. */
  const lines = (e: HTMLElement) => { const b = box.getBoundingClientRect(), g = document.createRange(), out: Box[] = []; if (e.dataset.w === "box") return [boxOf(e)]; const own = e.getBoundingClientRect(); g.selectNodeContents(e); for (const q of g.getClientRects()) { const r = { left: q.left, top: q.top, right: Math.min(q.right, own.right), width: Math.min(q.right, own.right) - q.left, height: q.height }; if (r.width < 2) continue; const last = out[out.length - 1]; if (last && Math.abs(last[1] - (r.top - b.top)) < r.height * 0.5) last[2] = r.right - b.left - last[0]; else out.push([r.left - b.left, r.top - b.top, r.width, r.height]); } return out; };
  const INK: Record<string, RGB> = { dark: C.forest, mid: C.moss, box: C.fern };
  const picture = () => { const [x, y, w, h] = boxOf(pic); frame = [x, y, w, h]; return FRONTS[kind](inBox(x, y, w, h)); };
  const clip = ([x, y, w, h]: Box) => { sheet.style.clipPath = `inset(${y.toFixed(1)}px ${(s.w - x - w).toFixed(1)}px ${Math.max(0, s.h - y - h).toFixed(1)}px ${x.toFixed(1)}px)`; };
  const show = (all = true) => { for (const w of words) if (all || (!w.on && t >= w.at)) { w.on = true; w.e.classList.add("on"); } };

  // ---------- the picture ----------
  const SWEEP = 0.34, DOWN = 0.86;
  const s = stage($("canvas"), (S, dt) => {
    const eye = { x: S.w / 2, y: S.h / 2, far: 1100 }, u = inBox(...frame);
    if (!started && moves()) { now = emblem(S.w / 2, Math.min(S.h / 2, 260), Math.min(S.w, S.h) * 0.3, C.emerald); draw(S.pen, now); return false; }
    t += dt; if (t >= end || !moves()) {
      if (chat.inert) { show(); clip(page); box.classList.add("ready"); chat.inert = false; } now = goal; S.pen.shape(corners(bar(frame[0] + frame[2] / 2, frame[1] + frame[3] / 2, 0, frame[2], frame[3], C.pine)), C.pine, 1);
      let bars = goal; if (pulse >= 0) { pulse += dt / 0.75; if (pulse > 1) pulse = -1; else bars = goal.map((b) => ({ ...b, y: b.y - 0.07 * u.s * Math.exp(-((((b.x - frame[0]) / frame[2] - (1.2 - pulse * 1.4)) / 0.1) ** 2)) })); }
      draw(S.pen, bars); frontOver(S.pen, u, kind); return pulse >= 0;
    }
    // the page is pulled down like a blind, or pushed together from both sides
    const e = drawing ? ease((t - SWEEP) / (DOWN - SWEEP)) : back((t - SWEEP) / (DOWN - SWEEP), 0.5), open: Box = drawing ? [page[0], page[1], page[2], Math.max(0, page[3] * e)] : [lerp(old[0], page[0], e), lerp(old[1], page[1], e), lerp(old[2], page[2], e), lerp(old[3], page[3], e)]; clip(t < SWEEP && drawing ? [page[0], page[1], page[2], 0] : open);
    const [px, py, pw, ph] = drawing ? frame : (frame.map((v, i) => lerp(was[i], v, clamp(e))) as Box), seen = drawing ? clamp((open[1] + open[3] - py) / ph) : 1; if (seen > 0) S.pen.shape([px, py, px + pw, py, px + pw, py + ph * seen, px, py + ph * seen], C.pine, 1);
    now = from.map((A, i) => {
      const j = jobs[i], P = goal[i]; if (!j.block) return hop(A, P, (t - j.at) / j.fast, 150 + 120 * rnd(i, 5), (i % 2 ? 0.15 : -0.15), 1);
      let B = j.block; const edge = i < (drawing ? 1 : 2);
      if (edge) { const [x, y, w, h] = t < SWEEP ? (drawing ? [page[0], page[1], page[2], 0] : old) : open; B = drawing ? bar(x + w / 2, y + h, 0, w, 7, C.fern) : bar(i ? x + w : x, y + h / 2, Math.PI / 2, h, 7, C.fern); }
      if (t < j.land) return hop(A, B, (t - j.at) / (j.land - j.at), 90 + 90 * rnd(i, 6), (i % 2 ? 0.1 : -0.1), 1); if (t < j.leave) return B;
      const cut = edge ? 0 : ease((t - j.leave) / 0.24), l = B.q[2] - B.q[0], n = Math.max(6, l * (1 - cut)), W = B.q[5] - B.q[1], C1 = edge ? B : bar(B.x + (l - n) / 2, B.y, 0, n, W, B.c); return hop(C1, P, (t - j.leave - (edge ? 0 : 0.2)) / 0.66, 110 + 90 * rnd(i, 8), (i % 2 ? 0.14 : -0.14), 1);
    });
    show(false); draw(S.pen, now, eye); frontOver(S.pen, u, kind, smooth((t - end + 0.5) / 0.4)); return true;
  }, () => { if (!started && moves()) return; page = boxOf(mini); goal = picture(); if (t >= end || !moves()) clip(page); });

  /** Lays out the page for the chosen name, kind and view, then sends the bars there. */
  function lay(first: boolean) {
    const k = kinds[kind], typed = field.value.trim(); for (const n of root!.querySelectorAll(".m-name")) n.textContent = typed || (kind ? say.unnamed : say.sample); nav.replaceChildren(...k.nav.map((n) => { const li = document.createElement("li"); li.textContent = n; li.dataset.w = "mid"; return li; }));
    $(".m-h").textContent = k.h; $(".m-p").textContent = k.p; $(".m-b").textContent = k.b; box.classList.add("run"); box.dataset.view = view; fold.textContent = view === "phone" ? say.computer : say.phone; if (first) begin();
    page = boxOf(mini); goal = picture(); box.classList.remove("ready"); chat.inert = true;
    const list = [...box.querySelectorAll<HTMLElement>("[data-w]")]; for (const e of list) e.classList.remove("on");
    const blocks = list.flatMap((e) => lines(e).map(([x, y, w, h]) => ({ e, x, y, w, h }))).filter((b) => b.y < s.h - 4).slice(0, 21).sort((a, b) => a.y - b.y || a.x - b.x), edges = drawing ? 1 : 2, free = 24 - edges - blocks.length;
    const land = (j: number) => (drawing ? 0.74 : 0.72) + j * 0.034, last = new Map<HTMLElement, number>(); blocks.forEach((b, j) => last.set(b.e, land(j))); words = list.map((e) => ({ e, at: last.get(e) ?? 0, on: false }));
    jobs = goal.map((_, i) => { if (i < edges) return { at: 0, block: goal[i], land: SWEEP, leave: DOWN + 0.02, fast: 0 }; const j = i - edges - free; if (j < 0) return { at: 0.12 + 0.045 * (i - edges), land: 0, leave: 0, fast: 1.05 }; const b = blocks[j]; return { at: 0.06 + 0.026 * j, block: bar(b.x + b.w / 2, b.y + b.h / 2, 0, b.w + 6, b.h * (b.e.dataset.w === "box" ? 1 : 0.86), INK[b.e.dataset.w!] ?? C.forest), land: land(j), leave: last.get(b.e)! + 0.09 + 0.016 * j, fast: 0 }; });
    from = now.length ? now : goal; t = 0; end = Math.max(...jobs.map((j) => (j.block ? j.leave + 0.88 : j.at + j.fast))); started = true; if (!moves()) t = end; s.paint(); s.wake();
  }
  let soon = 0;
  /** Shows the change at once: the old words go, then the bars take off. */
  function change(what: "draw" | "fold") {
    // whoever pressed a button below the website wants to see it change
    const r = box.getBoundingClientRect(), head = parseFloat(getComputedStyle(box).scrollMarginTop) || 0, away = r.top < head - 40 || r.top > innerHeight * 0.4; if (away) box.scrollIntoView({ block: "start", behavior: moves() ? "smooth" : "auto" });
    clearTimeout(soon); drawing = what === "draw"; old = page; was = frame; box.classList.add("blank"); soon = window.setTimeout(() => { box.classList.remove("blank"); lay(what === "draw"); status.textContent = what === "draw" ? say.built.replace("{name}", $(".m-name").textContent!).replace("{kind}", kinds[kind].name.toLowerCase()) : say.shown[view]; }, !moves() || !started ? 0 : away ? 420 : 110);
  }

  // ---------- the assistant ----------
  const el = (tag: string, cls: string, text = "") => { const e = document.createElement(tag); e.className = cls; e.textContent = text; return e; }, press = (text: string, f: () => void) => { const b = el("button", "m-ask", text) as HTMLButtonElement; b.type = "button"; b.onclick = f; return b; };
  const down = (e: HTMLElement) => body.scrollTo({ top: e.offsetTop - 8, behavior: moves() ? "smooth" : "auto" });
  const bubble = (who: "me" | "it", text: string) => { const p = el("p", `say ${who}`), name = el("span", "sr-only", who === "me" ? say.you : say.assistant); p.append(name, text); talk.append(p); return p; };
  /** Three short bars step on the spot while the answer is on its way. */
  function answer(text: string, then?: (p: HTMLElement) => void) { const wait = el("p", "say it wait"); wait.setAttribute("aria-hidden", "true"); wait.append(el("i", ""), el("i", ""), el("i", "")); talk.append(wait); if (moves()) { pulse = 0; s.wake(); } setTimeout(() => { if (!wait.isConnected) return; wait.remove(); const p = bubble("it", text); then?.(p); }, moves() ? 720 : 0); }
  /** A new conversation. The list of what the owner sees keeps its height, so that nothing below it moves. */
  function begin() { const list = owner.parentElement!; list.style.minHeight = `${list.offsetHeight}px`; talk.replaceChildren(); asks.replaceChildren(...kinds[kind].chat.map((c) => { const b = press(c.q, () => ask(c, b)); b.dataset.w = "box"; return b; })); body.scrollTop = 0; nav.querySelectorAll(".here").forEach((n) => n.classList.remove("here")); owner.replaceChildren(); none.hidden = false; }
  function ask(c: Sample, b: HTMLButtonElement) {
    b.remove(); const q = bubble("me", c.q), row = el("li", c.kind), line = el("span", "small", c.kind === "page" ? `${say.from} ${kinds[kind].nav[c.page ?? 0]}` : c.kind === "pass" ? say.gap : say.waiting); down(q); none.hidden = true;
    answer(c.a, (p) => {
      row.append(el("b", "", c.q), line); owner.prepend(row); nav.querySelectorAll(".here").forEach((n) => n.classList.remove("here")); if (c.kind === "page") nav.children[c.page ?? 0]?.classList.add("here"); if (c.kind === "page") { p.append(el("span", "m-src", `${say.from} ${kinds[kind].nav[c.page ?? 0]}`)); return; }
      const both = el("p", "m-both"), end = (text: string, note: string, cls: string) => { both.remove(); answer(text); line.textContent = note; row.className = cls; asks.querySelector("button")?.focus({ preventScroll: true }); };
      both.append(press(say.yes, () => end(c.kind === "pass" ? say.passed : say.thanks, c.kind === "pass" ? say.gap : say.offers, c.kind)), press(say.no, () => end(say.fine, c.kind === "pass" ? say.gap : say.refused, "no"))); talk.append(both); down(q);
    });
  }

  // ---------- the visitor's hands ----------
  form.addEventListener("submit", (e) => { e.preventDefault(); change("draw"); }); form.querySelectorAll<HTMLInputElement>("[name=site-kind]").forEach((r) => r.addEventListener("change", () => { kind = kinds.findIndex((k) => k.id === r.value); change("draw"); }));
  fold.addEventListener("click", () => { view = view === "phone" ? "computer" : "phone"; change("fold"); });
  $("[data-request]").addEventListener("click", () => { const f = document.querySelector<HTMLFormElement>("form[data-website]"); if (!f) return; const org = f.elements.namedItem("organization") as HTMLInputElement, sector = f.elements.namedItem("sector") as HTMLSelectElement; if (field.value.trim() && !org.value) org.value = field.value.trim(); sector.value = kinds[kind].name; });
  onMoves(() => { t = end; if (!started) { drawing = true; lay(true); } s.paint(); s.wake(); });
  const open = () => { if (started) return; drawing = true; const checked = form.querySelector<HTMLInputElement>("[name=site-kind]:checked"); kind = Math.max(0, kinds.findIndex((k) => k.id === checked?.value)); lay(true); }; box.dataset.view = view; fold.textContent = view === "phone" ? say.computer : say.phone;
  if (!moves()) open(); else { const wait = () => new IntersectionObserver(([e], o) => { if (!e.isIntersecting) return; o.disconnect(); setTimeout(open, 480); }, { threshold: 0.3 }).observe(box); if (document.documentElement.classList.contains("turning")) addEventListener("turned", wait, { once: true }); else void document.fonts.ready.then(wait); }
}

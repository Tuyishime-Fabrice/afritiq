/** The opening of Consultancy. Twenty-four ideas are thrown on the page like sticks. Every idea that the visitor touches flies out of the heap and takes
    its place in the order. Pointer, finger, arrow keys and a button do the same. Whoever only scrolls on sees it comb itself, once. */
import { all, C, clamp, draw, rnd, type Bar } from "./bars";
import { BEST, drop, heap, lying, ranks, rise } from "./order";
import { moves, onMoves, signs, stage } from "./stage";

const root = document.querySelector<HTMLElement>("[data-tangle]");
if (root) {
  const $ = <T extends HTMLElement>(q: string) => root.querySelector<T>(q)!, box = $(".mess-stage"), seat = $(".mess-seat"), say = $(".open-say"), comb = $("[role=slider]"), button = $<HTMLButtonElement>("[data-comb]"), count = $("[data-count]"), done = $("[role=status]"), write = signs($(".signs")), W = JSON.parse(root.dataset.words!) as Record<"comb" | "again" | "hint" | "of" | "done" | "first" | "alone", string>;
  /** p: how far an idea is on its way out of the heap. sway: how it trembles while it lies there. */
  const ideas = all(() => ({ p: 0, goal: 0, wait: 0, sway: 0, v: 0 })), order: number[] = []; let A: Bar[] = [], B: Bar[] = [], u = { x: 0, y: 0, s: 1 }, T = -1, k = 0, hand = false, words = { right: 0, top: 0, bottom: 0 };
  const measure = () => {
    const b = box.getBoundingClientRect(), r = seat.getBoundingClientRect(), w = box.querySelector(".wrap")!.getBoundingClientRect(), side = r.top < say.getBoundingClientRect().bottom - 40; u = { x: r.left - b.left + r.width / 2, y: r.top - b.top + r.height / 2, s: Math.min(r.width / 2.55, r.height / 2.05) };
    const text = document.createRange(); let edge = 0, low = 1e4; for (const e of say.children) { text.selectNodeContents(e); for (const q of text.getClientRects()) { edge = Math.max(edge, q.right - b.left); low = Math.min(low, b.bottom - q.bottom); } }
    words = side ? { right: edge, top: say.getBoundingClientRect().top - b.top, bottom: b.height - low } : { right: 0, top: 0, bottom: 0 };
    A = heap(u); B = ranks({ left: w.left - b.left, right: w.right - b.left, base: b.height, top: side ? Math.max(20, b.height * 0.07) : r.top - b.top + 6, ...(side ? { edge: edge + 20, low: low - 26 } : {}) });
  };
  const sorted = () => ideas.filter((x) => x.goal).length, tremble = (i: number, f: number) => { for (let j = 0; j < 24; j++) if (j !== i && !ideas[j].goal && ideas[j].p === 0 && Math.hypot(A[j].x - A[i].x, A[j].y - A[i].y) < u.s * 0.6) ideas[j].v += (rnd(i, j) - 0.5) * f; };
  const s = stage(box.querySelector("canvas")!, (S, dt) => {
    const live = moves(); let busy = false; if (T >= 0 && T < 3) { const was = T; T += dt; busy = true; for (let i = 0; i < 24; i++) { const hit = 0.54 + i * 0.036; if (was < hit && T >= hit) tremble(i, 2.4); } }
    const bars = ideas.map((x, i) => {
      if (x.wait > 0) { x.wait -= dt; busy = true; } else if (x.p !== x.goal) { x.p = live ? clamp(x.p + (x.goal ? dt / 0.85 : -dt / 0.6)) : x.goal; busy = true; if (!x.p && live) tremble(i, 1.6); }
      if (Math.abs(x.sway) + Math.abs(x.v) > 0.002) { for (let n = 0; n < 2; n++) { x.v -= ((x.sway * 300 + x.v * 17) * dt) / 2; x.sway += (x.v * dt) / 2; } busy = true; }
      if (x.p >= 1) return B[i]; const lies = { ...A[i], a: A[i].a + x.sway }; return x.p > 0 ? rise(lies, B[i], x.p, u.s, i) : T >= 0 && T < 3 && live ? drop(lies, T - 0.1 - i * 0.036, u.s, i) : lies;
    });
    const ready = ideas.every((x) => x.p === 1); k = live ? clamp(k + (ready ? dt : -dt * 2) / 0.35) : ready ? 1 : 0; if (k > 0 && k < 1) busy = true;
    if (T >= 0 || !live) draw(S.pen, bars, { x: u.x, y: u.y, far: u.s * 3.4 });
    // A bar that passes below the words is only a shadow of itself there, so that they can be read at every moment.
    if (busy && live && words.right) { const { g } = S, soft = 70, y0 = words.top - 40, y1 = words.bottom + 6, side = g.createLinearGradient(words.right, 0, words.right + soft, 0); g.globalCompositeOperation = "destination-out"; side.addColorStop(0, "rgba(0,0,0,.86)"); side.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = side; g.fillRect(0, y0, words.right + soft, y1 - y0); for (let n = 0; n < 12; n++) { g.globalAlpha = 1 - (n + 1) / 13; g.fillRect(0, y1 + n * 4, words.right + soft, 4); } g.globalAlpha = 1; g.globalCompositeOperation = "source-over"; }
    const h = B[BEST], px = (v: number) => v / 100, top = h.y - Math.abs(h.q[2] - h.q[0]) / 2, size = clamp(S.w / 5200 + 0.13, 0.15, 0.2);
    write({ x: 0, y: 0, s: 100 }, [{ t: W.first, x: px(h.x - Math.abs(h.q[5]) - 12), y: px(top + size * 60), at: "right", size, face: "display", c: C.forest, k }, { t: W.alone, x: px(B[0].x + B[0].q[0]), y: px(lying(B) - 13), at: "left", size: 0.15, c: C.forest, k }]);
    return busy && live;
  }, measure);

  const tell = () => { const n = sorted(); comb.setAttribute("aria-valuenow", String(n)); comb.setAttribute("aria-valuetext", W.of.replace("{n}", String(n))); button.textContent = n < 24 ? W.comb : W.again; count.textContent = n ? W.of.replace("{n}", String(n)) : W.hint; done.textContent = n < 24 ? "" : W.done; };
  /** Takes an idea out of the heap (1) or throws it back (0). The ones around it tremble. */
  const move = (i: number, goal: 0 | 1, wait = 0) => { const x = ideas[i]; if (x.goal === goal) return; x.goal = goal; x.wait = wait; if (goal) { order.push(i); if (moves()) tremble(i, 2); } else order.splice(order.indexOf(i), 1); };
  const go = () => { tell(); if (!moves()) s.paint(); s.wake(); }, left = () => all((i) => i).filter((i) => !ideas[i].goal).sort((a, b) => A[a].x - A[b].x);
  const every = (goal: 0 | 1) => { (goal ? left() : [...order].reverse()).forEach((i, n) => move(i, goal, n * (goal ? 0.045 : 0.02))); go(); };

  /** The way of the hand since its last place, against every stick that still lies in the heap. */
  let px = -1, py = -1, down = false; const near = (x: number, y: number, b: Bar) => { const c = Math.cos(b.a), n = Math.sin(b.a), dx = x - b.x, dy = y - b.y; return Math.hypot(Math.max(0, Math.abs(dx * c + dy * n) - b.q[2]), dy * c - dx * n) - Math.abs(b.q[1]); };
  const sweep = (e: PointerEvent, reach: number) => {
    const b = box.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top, fx = px < 0 ? x : px, fy = px < 0 ? y : py, steps = Math.min(24, Math.ceil(Math.hypot(x - fx, y - fy) / 6) || 1); let got = 0; px = x; py = y; if (moves() && T < 1.4) return;
    for (let n = 1; n <= steps; n++) for (const i of left()) if (ideas[i].p === 0 && near(fx + ((x - fx) * n) / steps, fy + ((y - fy) * n) / steps, A[i]) < reach) move(i, 1, 0.03 * got++);
    if (got) { hand = true; go(); }
  };
  box.addEventListener("pointermove", (e) => { if (e.pointerType === "mouse") sweep(e, 5); else if (down) sweep(e, 16); }); box.addEventListener("pointerleave", () => { px = -1; });
  comb.addEventListener("pointerdown", (e) => { down = true; px = -1; sweep(e, e.pointerType === "mouse" ? 8 : 20); }); for (const t of ["pointerup", "pointercancel"]) addEventListener(t, () => { if (down) { down = false; px = -1; } });
  comb.addEventListener("keydown", (e) => {
    const n = { ArrowRight: 1, ArrowUp: 1, PageUp: 5, End: 24, ArrowLeft: -1, ArrowDown: -1, PageDown: -5, Home: -24 }[e.key]; if (!n) return; e.preventDefault(); hand = true;
    if (n > 0) left().slice(0, n).forEach((i, j) => move(i, 1, 0.045 * j)); else [...order].reverse().slice(0, -n).forEach((i, j) => move(i, 0, 0.02 * j)); go();
  });
  button.onclick = () => { hand = true; every(sorted() < 24 ? 1 : 0); };

  // The sticks fall as soon as the page is open and their place is in sight.
  const begin = () => new IntersectionObserver(([e], o) => { if (!e.isIntersecting) return; o.disconnect(); if (T < 0) T = 0; s.wake(); }, { threshold: 0.3 }).observe(seat);
  if (document.documentElement.classList.contains("turning")) addEventListener("turned", begin, { once: true }); else begin();
  addEventListener("scroll", () => { if (hand || !moves() || T < 1.5) return; const r = seat.getBoundingClientRect(); if (r.top + r.height / 2 < innerHeight * 0.36) { hand = true; every(1); } }, { passive: true });
  /** The still version shows the work half done: an order on one side, the rest of the heap on the other. */
  const half = () => { if (moves() || hand) return; for (let i = 0; i < 15; i++) move(i, 1); go(); };
  comb.hidden = false; tell(); half(); onMoves((on) => { if (on) T = 9; else half(); s.paint(); s.wake(); }); void document.fonts.ready.then(() => { measure(); s.paint(); });
}

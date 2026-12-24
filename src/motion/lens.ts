/** The lens over the papers. Inside it lies a second layer: what the machine reads. The first time the lens passes over the invoice by itself and
    ends on the one odd number. After that it belongs to the visitor: point, drag, tap, arrow keys, or everything at once. */
import { clamp } from "./bars";
import { moves } from "./moves";

const root = document.querySelector<HTMLElement>("[data-lens]");
if (root) {
  const $ = <T extends HTMLElement>(q: string) => root.querySelector<T>(q)!, desk = $(".desk"), glass = $<HTMLButtonElement>(".glass"), button = $<HTMLButtonElement>("[data-all]"), count = $("[data-count]"), marks = [...root.querySelectorAll<HTMLElement>(".papers:not(.seen) [data-f]")], rows = [...root.querySelectorAll<HTMLElement>("[data-row]")], say = JSON.parse(count.dataset.count!) as string[], got = new Set<number>();
  let x = 0, y = 0, vx = 0, vy = 0, tx = 0, ty = 0, R = 1, id = 0, last = 0, all = false, awake = false, tour: number[] | null = null, next = 0, clock = 0, moved = false, spots: { x: number; y: number; l: number }[] = [], drag = false;
  const measure = () => { const b = desk.getBoundingClientRect(); R = glass.offsetWidth / 2; spots = marks.map((m) => { const g = document.createRange(); g.selectNodeContents(m); const r = g.getBoundingClientRect(); return { x: r.left - b.left + r.width / 2, y: r.top - b.top + r.height / 2, l: r.left - b.left }; }); };
  /** Puts a finding into the glass so that its words and their label are both inside, and the whole lens stays on the desk where there is room. */
  const over = (k: number) => { const s = spots[k], keep = (v: number, size: number, off: number) => (v > size - R * 1.3 ? Math.max(size - R * 1.3, v - R * off) : v); tx = keep(Math.max(s.l + R * 0.8, R * 0.7), desk.clientWidth, 0.1); ty = keep(s.y + R * 0.06, desk.clientHeight, 0.55); };
  const lay = () => { desk.style.setProperty("--x", `${x.toFixed(1)}px`); desk.style.setProperty("--y", `${y.toFixed(1)}px`); };
  const tell = () => { count.textContent = say[got.size]; }, find = (k: number) => { if (got.has(k)) return; got.add(k); rows[k].classList.add("read"); tell(); };
  const look = () => spots.forEach((s, k) => { if (Math.hypot(s.x - x, s.y - y) < R * 0.78) find(k); });
  const frame = (now: number) => {
    id = 0; const dt = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60; last = now; clock += dt;
    if (tour && clock >= next) { const k = tour.shift(); if (k == null) tour = null; else { over(k); next = clock + (tour.length === 1 ? 0.85 : 0.62); } }
    if (!moves()) { x = tx; y = ty; vx = vy = 0; } else for (let i = 0; i < 2; i++) { const h = dt / 2, K = tour ? 60 : 260, D = tour ? 13 : 26; vx += ((tx - x) * K - vx * D) * h; vy += ((ty - y) * K - vy * D) * h; x += vx * h; y += vy * h; }
    lay(); if (awake && !all) look(); if (tour || Math.hypot(tx - x, ty - y) > 0.2 || Math.hypot(vx, vy) > 2) id = requestAnimationFrame(frame); else last = 0;
  };
  const wake = () => { id ||= requestAnimationFrame(frame); }, to = (px: number, py: number) => { tour = null; awake = moved = true; tx = clamp(px, 0, desk.clientWidth); ty = clamp(py, 0, desk.clientHeight); wake(); }, at = (e: PointerEvent | MouseEvent) => { const b = desk.getBoundingClientRect(); to(e.clientX - b.left, e.clientY - b.top); };

  desk.addEventListener("pointermove", (e) => { if (!all && (e.pointerType === "mouse" || drag)) at(e); }); desk.addEventListener("click", (e) => { if (!all && e.detail) at(e); });
  glass.addEventListener("pointerdown", (e) => { if (e.pointerType === "mouse") return; drag = true; glass.setPointerCapture(e.pointerId); }); for (const t of ["pointerup", "pointercancel"]) glass.addEventListener(t, () => { drag = false; });
  glass.addEventListener("keydown", (e) => { const s = e.shiftKey ? 8 : 32, d = { ArrowLeft: [-s, 0], ArrowRight: [s, 0], ArrowUp: [0, -s], ArrowDown: [0, s] }[e.key]; if (!d) return; e.preventDefault(); to(tx + d[0], ty + d[1]); });
  glass.addEventListener("click", (e) => { if (e.detail) return; const k = spots.findIndex((_, i) => !got.has(i)); tour = null; awake = moved = true; over(Math.max(0, k)); wake(); });          // Enter: on to the next finding
  button.onclick = () => {
    all = !all; tour = null; desk.classList.add("wipe"); desk.classList.toggle("all", all); button.textContent = all ? button.dataset.back! : button.dataset.all!; button.setAttribute("aria-pressed", String(all)); glass.disabled = all; clearTimeout(done); done = window.setTimeout(() => desk.classList.remove("wipe"), 900);
    if (all) rows.forEach((_, k) => (moves() ? setTimeout(() => find(k), 60 * k) : find(k))); else wake();
  }; let done = 0;
  measure(); x = tx = desk.clientWidth * (moves() ? 0.06 : 0.24); y = ty = desk.clientHeight * (moves() ? 0.62 : 0.27); lay(); desk.classList.add("on"); tell(); if (!moves()) look();
  new ResizeObserver(() => { const w = desk.clientWidth, h = desk.clientHeight; measure(); tx = Math.min(tx, w); ty = Math.min(ty, h); wake(); }).observe(desk); void document.fonts.ready.then(measure);
  new IntersectionObserver(([e], o) => { if (!e.isIntersecting) return; o.disconnect(); awake = true; if (!moves() || moved || all) return wake(); measure(); tour = [0, 1, 2, marks.length - 1]; next = clock + 0.25; wake(); }, { threshold: 0.6 }).observe(desk);
}

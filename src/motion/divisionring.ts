/** Starts the three divisions on About. */
import { back, clamp } from "./bars";
import { meet, paint, parts } from "./divisions";
import { moves, onMoves, stage } from "./stage";

const root = document.querySelector<HTMLElement>("[data-divisions]");
if (root) {
  const items = [...root.querySelectorAll<HTMLElement>("[data-part]")], ring = root.querySelector<HTMLElement>(".parts")!; let t = 0, seen = false, hot = -1; const on = [0, 0, 0];
  const s = stage(ring.querySelector("canvas")!, (S, dt) => {
    if (!moves()) return false; if (seen) t = Math.min(1, t + dt / 1.05); let busy = seen && t < 1; on.forEach((v, k) => { const goal = k === hot ? 1 : 0, n = v + clamp(goal - v, -dt * 5, dt * 5); on[k] = n; busy ||= n !== goal; });
    const r = Math.min(S.w, S.h) * 0.3; paint(S.pen, parts(S.w / 2, S.h / 2, r * (1 + 0.36 * back(t, 0.6)), meet(t), on.map((v) => back(v, 1) * (v > 0 ? 1 : 0)))); return busy;
  });
  new IntersectionObserver(([e], o) => { if (!e.isIntersecting) return; o.disconnect(); seen = true; s.wake(); }, { threshold: 0.55 }).observe(ring);
  const set = (k: number) => { hot = k; s.wake(); }; items.forEach((e, k) => { e.addEventListener("pointerenter", () => set(k)); e.addEventListener("pointerleave", () => set(-1)); e.addEventListener("focusin", () => set(k)); e.addEventListener("focusout", () => set(-1)); });
  onMoves(() => { s.paint(); s.wake(); });
}

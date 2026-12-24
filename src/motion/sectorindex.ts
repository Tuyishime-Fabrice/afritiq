/** Industries: the 24 bars stand beside the text. Beside each name wait the three bars of its sector. Those of the sector being read fly up and
    make its picture, and go back when the reader goes on. On a small screen every sector has its own still picture instead. */
import { clamp, draw, hop, type Bar, type Place } from "./bars";
import { SECTORS, three } from "./sectors";
import { moves, onMoves, stage } from "./stage";

const root = document.querySelector<HTMLElement>("[data-index]");
if (root) {
  const links = [...root.querySelectorAll<HTMLAnchorElement>("a")], parts = links.map((a) => document.querySelector<HTMLElement>(a.hash)!), pic = root.querySelector<HTMLElement>(".index-pic")!; let small: Place[] = [], big: Place = { x: 0, y: 0, s: 1 }, now = -1; const p = links.map(() => 0);
  const spot = (e: Element, m: number): Place => { const b = root.getBoundingClientRect(), r = e.getBoundingClientRect(); return { x: r.left - b.left + r.width / 2, y: r.top - b.top + r.height / 2, s: (Math.min(r.width, r.height) / 2) * m }; };
  const s = stage(root.querySelector("canvas")!, (S, dt) => {
    if (!moves()) return false; let busy = false; const bars: Bar[] = [];
    for (let k = 0; k < SECTORS; k++) {
      const goal = k === now ? 1 : 0; if (p[k] !== goal) { p[k] = clamp(p[k] + (goal ? dt / 0.95 : -dt / 0.7)); busy ||= p[k] !== goal; }
      const A = three(small[k], k), B = three(big, k); bars.push(...A.map((b, j) => hop(b, B[j], clamp(p[k] * 1.3 - j * 0.15), big.s * 0.55, j % 2 ? 0.12 : -0.12, 2)));
    }
    draw(S.pen, bars, { x: big.x, y: big.y, far: big.s * 4 }); return busy;
  }, () => { small = links.map((a) => spot(a.querySelector("svg")!, 1)); big = spot(pic, 0.92); });
  const find = () => { due = 0; const line = innerHeight * 0.42; let k = 0; parts.forEach((e, i) => { if (e.getBoundingClientRect().top <= line) k = i; }); if (k === now) return; now = k; links.forEach((a, i) => (i === k ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current"))); s.wake(); }; let due = 0;
  addEventListener("scroll", () => { due ||= requestAnimationFrame(find); }, { passive: true }); addEventListener("resize", find); find(); p[now] = 1; onMoves(() => s.paint());
}

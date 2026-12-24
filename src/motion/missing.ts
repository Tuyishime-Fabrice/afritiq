/** Starts the page "not found": the arm looks at three pages and ends with the one that comes closest to the typed address. Whoever points at a
    link, or reaches it with the keys, sees the arm fetch that page. Pointing at the picture steers the arm. */
import { closest, type Page } from "@/lib/closest";
import { clamp, draw } from "./bars";
import { robot, searching, searchOver, searchWords, spot } from "./search";
import { moves, onMoves, signs, stage } from "./stage";

const box = document.querySelector<HTMLElement>("[data-missing]");
if (box) {
  const links = [...document.querySelectorAll<HTMLAnchorElement>("[data-page]")], names = links.map((a) => a.textContent!.trim()), pages = JSON.parse(document.querySelector("[data-pages]")!.textContent!) as Page[], arm = robot(), write = signs(box.querySelector<HTMLElement>(".signs")!), canvas = box.querySelector("canvas")!;
  const near = closest(location.pathname, pages), home = near ? Math.max(0, links.findIndex((a) => a.pathname !== "/" && near.path.startsWith(a.pathname))) : 0; let plan = [3, 6, 1, home].filter((k, i, a) => k !== home || i === a.length - 1), wait = 0.5, mine = false;
  if (near) { const tip = document.querySelector<HTMLElement>("[data-near]")!, a = tip.querySelector("a")!; a.href = near.path; a.textContent = near.name; tip.hidden = false; }
  const place = () => ({ x: s.w / 2, y: s.h / 2, s: Math.min(s.w / 2.95, s.h / 1.98) });
  const s = stage(canvas, (S, dt) => {
    if (!moves()) return false; const u = place(), busy = arm.tick(dt); if (!busy && !mine && plan.length) { wait -= dt; if (wait <= 0) { arm.send(plan.shift()!); wait = 0.55; } }
    draw(S.pen, searching(u, arm.pose)); searchOver(S.pen, u, arm.pose); write(u, searchWords(names, arm.pose.lift)); return busy || (!mine && plan.length > 0);
  });
  const send = (k: number) => { mine = true; plan = []; arm.send(k); s.wake(); };
  links.forEach((a, k) => { a.addEventListener("pointerenter", () => send(k)); a.addEventListener("focus", () => send(k)); });
  canvas.addEventListener("pointermove", (e) => { const u = place(), x = (e.clientX - canvas.getBoundingClientRect().left - u.x) / u.s; send(clamp(Math.round((x - spot(0)) / (spot(1) - spot(0))), 0, 8)); }, { passive: true });
  canvas.addEventListener("pointerdown", (e) => { canvas.dispatchEvent(new PointerEvent("pointermove", e)); }); canvas.addEventListener("click", () => { if (arm.at >= 0) location.href = links[arm.at].href; });
  onMoves(() => s.wake());
}

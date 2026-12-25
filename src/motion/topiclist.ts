/** The topics of Consultancy: "This is our question" lets four bars find their answer and ticks the topic in the request further down. */
import { clamp, draw } from "./bars";
import { moves, onMoves, stage } from "./stage";
import { topic } from "./topics";

const form = document.querySelector<HTMLFormElement>("form.consult");
document.querySelectorAll<HTMLElement>("[data-topics] li").forEach((row, k) => {
  const own = row.querySelector<HTMLInputElement>("input")!, go = row.querySelector<HTMLElement>(".go")!, tick = form?.querySelector<HTMLInputElement>(`[data-topic="${own.value}"]`); let t = 0, goal = 0;
  const s = stage(row.querySelector("canvas")!, (S, dt) => {
    t = moves() ? clamp(t + (goal ? dt : -dt) / 0.85) : goal; const u = { x: S.w / 2, y: S.h / 2, s: Math.min(S.w / 2, S.h / 1.6) };
    draw(S.pen, topic(u, k, (j) => clamp(t * 1.25 - 0.25 * (j / 3))), { x: u.x, y: u.y, far: u.s * 4 }); return t !== goal;
  });
  const set = (on: boolean) => { own.checked = on; go.hidden = !on; goal = on ? 1 : 0; if (!moves()) s.paint(); s.wake(); };
  own.addEventListener("change", () => { set(own.checked); if (!tick) return; tick.checked = own.checked; tick.dispatchEvent(new Event("input", { bubbles: true })); tick.dispatchEvent(new Event("change", { bubbles: true })); });
  tick?.addEventListener("change", () => { if (tick.checked !== own.checked) set(tick.checked); });
  // A request that was begun earlier is still there when the page opens again.
  setTimeout(() => { set(!!tick?.checked); if (goal) { t = 1; s.paint(); } }); onMoves(() => s.paint());
});

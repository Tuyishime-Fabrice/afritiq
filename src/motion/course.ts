/** The page of one training: its picture with everything a visitor can do with it, the ring beside the registration, and at the foot the dial with the
    training before and the one after it. The wheel leans towards the one that is pointed at, and turns when it is pressed. */
import { back, C, clamp, draw } from "./bars";
import "./days";
import "./formring";
import { above, OFF, STEP, wheel } from "./pictures";
import { moves, onMoves, stage } from "./stage";
import { taking } from "./taking";

const root = document.querySelector<HTMLElement>("[data-course]")!, k = +root.dataset.course!, show = taking(root); show(k, true); onMoves(() => show(k, true));

const foot = document.querySelector<HTMLElement>("[data-beside]")!; let from = 0, aim = 0, t = 1, long = 0.4;
const at = () => from + (aim - from) * back(t, 0.9), s = stage(foot.querySelector("canvas")!, (S, dt) => {
  if (t < 1) t = moves() ? Math.min(1, t + dt / long) : 1; const g = above(S.w), lean = at(); draw(S.pen, wheel(g, lean - (STEP * k + OFF), C.emerald, C.moss, t < 1 ? clamp((aim - from) / 40, -0.8, 0.8) * Math.sin(Math.PI * t) : 0), { x: g.x, y: g.y, far: g.r * 3 }); return t < 1;
});
const turn = (to: number, sec = 0.4) => { if (to === aim) return; from = at(); aim = to; t = 0; long = sec; s.wake(); };
for (const a of foot.querySelectorAll<HTMLAnchorElement>("a")) {
  const by = -a.dataset.by!, lean = () => { if (Math.abs(aim) < STEP) turn(by * 5); }, rest = () => { if (Math.abs(aim) < STEP) turn(0); };
  a.addEventListener("pointerenter", lean); a.addEventListener("focus", lean); a.addEventListener("pointerleave", rest); a.addEventListener("blur", rest); a.addEventListener("click", (e) => { if (!e.metaKey && !e.ctrlKey && !e.shiftKey) turn(by * STEP, 0.55); });
}
addEventListener("pageshow", (e) => { if (e.persisted) { aim = 1; turn(0); } });
document.documentElement.classList.add("js", "run");

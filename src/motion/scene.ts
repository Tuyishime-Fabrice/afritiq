/** Plays pictures that move, such as the twelve small worlds, in one frame. Between two worlds the same 24 bars fly over and rebuild themselves.
    A picture tells its story once and rests. Visitors can take part with a pointer, a finger or the keys, and can pause it. */
import { clamp, draw, fly, lerp, smooth, type Bar, type Place } from "./bars";
import { moves, signs, stage } from "./stage";
import type { Hands, World } from "./worlds";

export type State = "plays" | "waits" | "rests";
export function scene(box: HTMLElement, all: World[], tell: { state?(s: State): void; pull?(v: number): void } = {}) {
  const canvas = box.querySelector("canvas")!, write = signs(box.querySelector<HTMLElement>(".signs")!); let w: World = all[0], t = 0, grow = 1, from: Bar[] | null = null, now: Bar[] = [], hold = 0, paused = false, wait = 0, state: State = "rests";
  const is = (s: State) => { if (s === state) return; state = s; tell.state?.(s); };
  // ---------- the visitor's hands ----------
  const past: { t: number; x: number; y: number; pull: number }[] = []; let clock = 0, on = 0, using = false, x = 0, y = 0, pull = 0, tx = 0, ty = 0, tp = 0;
  const hands: Hands = { get x() { return x; }, get y() { return y; }, get on() { return on; }, get pull() { return pull; }, was(sec) { const want = clock - sec; for (let i = past.length - 1; i >= 0; i--) if (past[i].t <= want) return past[i]; return past[0] ?? { x, y, pull }; } };
  const place = (): Place => ({ x: s.w / 2, y: s.h / 2, s: Math.min(s.w / 3.05, s.h / 1.98) });
  const s = stage(canvas, (S, dt) => {
    const u = place(), eye = { x: u.x, y: u.y, far: u.s * 3.8 }; let busy = false;
    if (!moves()) { const at = w.still || w.tale; draw(S.pen, w.bars(at, u, hands), eye); w.over?.(S.pen, at, u, 1, hands); write(u, w.words?.(at, 1, hands) ?? []); return false; }
    if (!paused) {
      clock += dt; const f = 1 - Math.exp(-dt * 16); x = lerp(x, tx, f); y = lerp(y, ty, f); pull = lerp(pull, tp, f); on = clamp(on + (using ? dt * 5 : -dt * 2)); past.push({ t: clock, x, y, pull }); if (past.length > 120) past.shift();
      hold = Math.max(0, hold - dt); if (wait > 0) wait -= dt; else grow = Math.min(1, grow + dt / 1.15); if (grow > 0.72) t = Math.min(w.tale, t + dt); if (w.tick && grow > 0.9) busy = w.tick(dt, hands);
      busy ||= grow < 1 || (!w.tick && t < w.tale) || hold > 0 || (on > 0 && on < 1);
    }
    const B = w.bars(t, u, hands), k = from ? smooth(grow * 5 - 4) : 1; now = grow < 1 && from ? fly(from, B, grow, u, { spread: 0.7 }) : B; if (grow >= 1) from = null;
    draw(S.pen, now, eye); w.over?.(S.pen, t, u, k, hands); write(u, w.words?.(t, k, hands) ?? []); is(paused ? "waits" : busy ? "plays" : "rests"); return busy;
  });
  const pause = (v: boolean) => { paused = v; s.wake(); }, act = () => { hold = 1.4; pause(false); }, reset = () => { clearTimeout(rest); w.start?.(); t = 0; using = false; on = pull = tp = 0; past.length = 0; pause(false); };
  const units = (e: PointerEvent) => { const r = canvas.getBoundingClientRect(), u = place(); return [clamp((e.clientX - r.left - u.x) / u.s, -1.6, 1.6), clamp((e.clientY - r.top - u.y) / u.s, -1, 1)]; };
  let drag: { x: number; pull: number } | null = null, rest = 0; const by = () => w.part?.by, points = () => by() === "line" || by() === "plane";
  const follow = (e: PointerEvent) => { clearTimeout(rest); [tx, ty] = units(e); if (!using && on === 0) [x, y] = [tx, ty]; using = true; act(); }, leave = () => { if (!drag && !using) return; drag = null; if (by() !== "pull") using = false; act(); };
  canvas.addEventListener("pointerdown", (e) => { if (!moves()) return; if (by() === "pull") { drag = { x: units(e)[0], pull: using ? tp : 0 }; canvas.setPointerCapture(e.pointerId); } else if (points()) follow(e); else api.replay(); });
  canvas.addEventListener("pointermove", (e) => { if (!moves()) return; if (drag) api.pull(clamp(drag.pull + (units(e)[0] - drag.x) / 0.46)); else if (points()) follow(e); }, { passive: true });
  canvas.addEventListener("pointerup", (e) => { if (e.pointerType !== "mouse" || drag) leave(); }); canvas.addEventListener("pointercancel", leave); canvas.addEventListener("pointerleave", leave);

  const api = {
    get world() { return w; }, get state() { return state; }, pause,
    /** Shows world number `i`. The bars wait a moment, so that a quickly turned dial does not start twelve worlds. */
    show(i: number, first = false) { if (all[i] === w && !first) return; w = all[i]; reset(); if (!moves()) w.settle?.(); from = first || !now.length ? null : now; grow = from ? 0 : 1; wait = from ? 0.16 : 0; },
    replay() { reset(); is("plays"); },
    /** The slider, or a drag on the picture: 0 to 1. */
    pull(v: number) { tp = v; if (!using) { using = true; on = 0; t = w.tale; } tell.pull?.(v); act(); },
    /** One step with a key or a button. Five seconds after the last step the picture goes on by itself. */
    steer(dx: number, dy: number) { const step = by() === "line" ? 2.48 / 23 : 0.2; if (!using) { using = true; [x, y] = [tx, ty] = by() === "line" ? [0, 0] : [0.2, -0.4]; } tx = clamp(tx + dx * step, -1.4, 1.4); ty = clamp(ty + dy * step, -0.95, 0.85); act(); clearTimeout(rest); rest = window.setTimeout(() => { using = false; act(); }, 5000); },
  };
  return api;
}

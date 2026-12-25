/** The ring beside Ask AFRITIQ and the training finder: 24 rays that answer as well. How long and how bright a ray is, is one number: 0 is short and dark, 1 is long and lit. */
import { all, back, C, clamp, corners, draw, lerp, mod, ray, tint } from "./bars";
import { moves, onMoves, stage } from "./stage";

export const REST = 0.7;
export function ring(canvas: HTMLCanvasElement) {
  const rays = all(() => ({ from: REST, to: REST, t: 9 })); let hand = -1, gap = -1, open = 0;
  const value = (r: (typeof rays)[number]) => (r.t >= 0.5 || !moves() ? r.to : lerp(r.from, r.to, back(r.t / 0.5, 1.2)));
  const s = stage(canvas, (S, dt) => {
    const live = moves(), size = Math.min(S.w, S.h) * 0.42; let busy = false; if (hand >= 0) { hand += dt * 15; busy = live; } open = live ? clamp(open + (gap >= 0 ? dt : -dt) / 0.3) : gap >= 0 ? 1 : 0; if (open > 0 && open < 1) busy = true;
    const bars = rays.map((r, n) => {
      if (r.t < 0.5) { r.t += dt; busy = true; } const v = hand >= 0 && live ? 0.2 + 0.7 * Math.exp(-mod(hand - n, 24) / 4) : value(r), i = mod(n - 6, 24);
      const b = ray(S.w / 2, S.h / 2, size, i * 15, tint(C.moss, C.emerald, clamp(v / REST)), 1, { grow: v < REST ? lerp(-0.4, 0, v / REST) : lerp(0, 0.16, (v - REST) / (1 - REST)) });
      if (n === gap) { S.pen.line(corners(ray(S.w / 2, S.h / 2, size, i * 15, C.moss)), C.moss, open, 1.5, true); b.k = 1 - open; } return b;
    });
    draw(S.pen, bars); return busy && live;
  });
  onMoves(() => s.paint());
  return {
    /** `f` gets the place of a ray, counted clockwise from the top. */
    set(f: (n: number) => number, missing = -1) { hand = -1; gap = missing; rays.forEach((r, n) => { const v = value(r), to = f(n); if (Math.abs(to - r.to) < 1e-3 && r.t >= 0.5) return; r.from = v; r.to = to; r.t = -0.022 * n; }); s.paint(); s.wake(); },
    /** A hand runs around the ring while an answer is being looked for. */
    look() { gap = -1; hand = 0; s.paint(); s.wake(); },
  };
}

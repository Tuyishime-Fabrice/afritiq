/** The heap of ideas on the page Consultancy, and the order that comes out of it. The heap is the tangle of Home on a light ground. In the order
    twenty ideas stand by their worth, the best one marked, and four that are better left alone lie down. */
import { all, bar, C, clamp, hop, PI, rnd, tint, type Bar, type Place, type RGB } from "./bars";
import { tangle } from "./pictures";

export const ASIDE = 4, BEST = 23;
const LICHEN: RGB = [91, 102, 87];
/** Where the order stands, in pixels. Bars left of `edge` stand below words and stay lower than `low`. */
export interface Floor { left: number; right: number; base: number; top: number; edge?: number; low?: number }

export const heap = (u: Place): Bar[] => tangle(u).map((b, i) => ({ ...b, c: i === BEST ? C.fern : tint(C.forest, LICHEN, 0.1 + 0.85 * rnd(i, 9)) }));
export function ranks(f: Floor): Bar[] {
  const wide = f.right - f.left, aside = clamp(wide * 0.1, 56, 122), x0 = f.left + aside + wide * 0.035, step = (f.right - x0) / (24 - ASIDE - 0.55), w = step * 0.45, full = f.base - f.top, least = clamp(full * 0.05, 12, 26), flat = clamp(w * 0.5, 5, 10);
  const at = f.edge ? clamp((f.edge - x0) / (f.right - x0), 0.02, 0.96) : 0, bend = at && f.low ? clamp(Math.log(Math.max(0.01, (f.low - least) / (full - least))) / Math.log(at), 1.6, 7) : 1.6;
  return all((i) => {
    if (i < ASIDE) { const len = aside * (1 - 0.06 * i); return bar(f.left + len / 2, f.base - flat * (1.2 + 1.75 * i), 0, len, flat, tint(LICHEN, C.sand, 0.5)); }
    const n = i - ASIDE, p = n / (23 - ASIDE), h = least + (full - least) * p ** bend; return bar(x0 + n * step + w / 2, f.base - h / 2, PI / 2, h, w, i === BEST ? C.fern : tint(LICHEN, C.sand, 0.5 - 0.22 * p));
  });
}
/** The top of the four that lie down. */
export const lying = (bars: readonly Bar[]) => bars[ASIDE - 1].y - Math.abs(bars[ASIDE - 1].q[1]);
/** One idea on its way out of the heap. */
export const rise = (A: Bar, B: Bar, t: number, s: number, i: number) => hop(A, B, t, s * (0.35 + 0.4 * rnd(i, 51)), (i % 2 ? 1 : -1) * 0.09 * (0.6 + 0.8 * rnd(i, 52)), 1);
/** A stick that was thrown from the upper right: it falls on the page, turns, and bounces once. `t` in seconds since it left. */
export function drop(b: Bar, t: number, s: number, i: number): Bar {
  const f = clamp(t / 0.44), up = 1 - f * f, after = t - 0.44; if (after > 0.3) return b;
  return { ...b, x: b.x + s * up * 0.75, y: b.y - s * up * 1.5, k: clamp(t * 14), a: b.a + up * (rnd(i, 31) - 0.5) * 1.5, p: up * (rnd(i, 32) - 0.5) * 1.5, r: up * PI * (rnd(i, 33) - 0.5), z: s * (0.75 * up + (after > 0 ? 0.1 * Math.sin((PI * after) / 0.3) * (1 - after / 0.3) : 0)) };
}

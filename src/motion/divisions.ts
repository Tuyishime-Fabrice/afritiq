/** About: three divisions, eight rays each. The three parts come from three sides and lock into one emblem. Pointing at a division brings its rays forward. */
import { all, back, C, clamp, draw, mod, rad, ray, tint, type Bar } from "./bars";

/** Rays 0 to 7 (from twelve o'clock, clockwise) belong to the first division, and so on. */
export const part = (i: number) => mod(i + 6, 24) >> 3;
/** `gap`: how far the parts stand from each other, as a share of the radius. `on`: how strongly each part is chosen. */
export const parts = (x: number, y: number, r: number, gap: number, on: readonly number[] = [0, 0, 0]): Bar[] => all((i) => {
  const k = part(i), m = rad(-90 + 52.5 + k * 120), quiet = Math.max(...on) - on[k], b = ray(x + Math.cos(m) * gap * r, y + Math.sin(m) * gap * r, r, i * 15, tint(tint(C.emerald, C.ivory, on[k] * 0.55), C.moss, clamp(quiet) * 0.75), 1, { grow: 0.09 * on[k] }); return b;
});
/** The way together: they arrive, go a touch too far and settle. */
export const meet = (t: number) => 0.62 * (1 - back(clamp(t), 1.1));
export const paint = draw;

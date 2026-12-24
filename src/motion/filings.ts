/** The field: hundreds of short bars that lie like iron filings. They point away from the open centre, and toward the visitor's pointer once it
    comes near, so between the two they draw the curves of a magnet. Bars are heavy when they lie flat, exactly as in the emblem. */
import { bar, C, deg, tint, weight, type Bar, type RGB } from "./bars";

export interface Pole { x: number; y: number; k: number }
export const DIM: RGB = [28, 74, 44];
/** Where the bars stand: in rows that are set off against each other like bricks. */
export function cells(w: number, h: number, step: number) { const out: { x: number; y: number }[] = []; for (let y = step * 0.4, j = 0; y < h + step * 0.3; y += step * 0.9, j++) for (let x = j % 2 ? step : step / 2; x < w + step * 0.3; x += step) out.push({ x, y }); return out; }
/** The direction of the field at one place. */
export function along(x: number, y: number, o: Pole, p?: Pole) { const ax = x - o.x, ay = y - o.y, a = o.k / (ax * ax + ay * ay + 1), bx = p ? x - p.x : 0, by = p ? y - p.y : 0, b = p ? p.k / (bx * bx + by * by + 1) : 0; return Math.atan2(ay * a - by * b, ax * a - bx * b); }
/** How wide a bar is in the direction `a`, for bars that stand `step` apart. */
export const wide = (a: number, step: number) => (2 + (weight(deg(a)) / weight(0)) * 4.5) * (step / 56);
/** The field at rest, for the still version: dark behind the title, bright around the open centre. */
export const calm = (w: number, h: number, step: number, o: Pole, from: number): Bar[] => cells(w, h, step).flatMap(({ x, y }) => { const d = Math.hypot(x - o.x, y - o.y), a = along(x, y, o); return x < from || d < step * 1.5 ? [] : [bar(x, y, a, step * 0.5, wide(a, step), tint(DIM, C.emerald, Math.round(8 * Math.exp(-d / 420)) / 8))]; });

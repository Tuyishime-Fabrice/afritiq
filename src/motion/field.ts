/** 212 bars, one for each application. A bar lies flat and heavy when its application shows evidence for everything that counts. The less it
    shows, the more the bar stands up and the thinner it is, exactly as the rays of the emblem. */
import { applications, chosenOf, COUNT, met } from "@/lib/engine";
import { all, bar, C, PI, rnd, tint, type Bar } from "./bars";

/** 0 is no evidence, 1 is evidence for everything. */
export const share = (i: number, chosen: readonly boolean[]) => { const n = chosenOf(chosen); return n ? met(i, chosen) / n : 0; };
export const grid = (w: number, h: number) => { const cols = w > 520 ? 36 : 24, rows = Math.ceil(COUNT / cols), cell = Math.min(w / cols, h / rows); return { cols, rows, cell, x: (w - cols * cell) / 2, y: (h - rows * cell) / 2 }; };
export const one = (i: number, s: number, g: ReturnType<typeof grid>): Bar => bar(g.x + ((i % g.cols) + 0.5) * g.cell, g.y + (Math.floor(i / g.cols) + 0.5) * g.cell, -(1 - s) * (PI / 2) * (0.86 + 0.14 * rnd(i, 5)), g.cell * 0.78, g.cell * (0.13 + 0.24 * s * s), s >= 0.999 ? C.emerald : tint(C.moss, C.emerald, s * 0.28), 1);
export const field = (chosen: readonly boolean[], w: number, h: number) => { const g = grid(w, h); return all((i) => one(i, share(i, chosen), g), applications.length); };

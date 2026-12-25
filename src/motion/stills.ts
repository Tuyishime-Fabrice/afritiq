/** The still versions: every picture once more, written as SVG while the site is being built, from the same source as the moving ones.
    They tell the same story to people who asked for less motion, on old phones, on paper and when the scripts do not load. */
import { all, bar, C, corners, draw, emblem, rad, svgPen, tint, weight, type Bar, type Pen, type Word } from "./bars";
import { builds } from "./builds";
import { calm } from "./filings";
import { FRONTS, frontOver, inBox } from "./fronts";
import { above, network, networkOver, networkWords, OFF, plan, planOver, planWords, STEP, steps, stepsOver, website, websiteWords, wheel } from "./pictures";
import { heap, ranks } from "./order";
import { FIRST } from "@/lib/engine";
import { parts } from "./divisions";
import { field } from "./field";
import { robot, searching, searchOver, searchWords } from "./search";
import { three } from "./sectors";
import { topic } from "./topics";
import { NOBODY, worlds } from "./worlds";

const W = 349, H = 242, u = { x: W / 2, y: H / 2, s: 122 };
export const BOX = `0 0 ${W} ${H}`, ROUND = "-100 -100 200 200";
const write = (bars: Bar[], over?: (pen: Pen) => void, words: Word[] = []) => { const pen = svgPen(); draw(pen, bars); over?.(pen); words.forEach((w) => pen.word(u, w)); return pen.toString(); };

export const ring = () => write(emblem(0, 0, 100, C.emerald));
/** The emblem with 23 rays. The last one, number `n`, stands beside its open place. */
export const waiting = (n: number) => { const bars = emblem(0, 0, 100, C.emerald), mine = bars[n], gap = corners(mine); bars[n] = { ...mine, x: mine.x + Math.cos(mine.a) * 34, y: mine.y + Math.sin(mine.a) * 34 }; return write(bars, (pen) => pen.line(gap, tint(C.moss, C.ivory, 0.4), 1, 1, true)); };
export const decision = (k: number) => write(network(u, 1, k), (pen) => networkOver(pen, u, 1, 1, k), networkWords(1, 1, k));
export const phone = () => write(website(u, 1, 4.4), undefined, websiteWords(1, 4.4));
export const order = () => write(plan(u), (pen) => planOver(pen, u, 1), planWords(1));
export const stairs = () => write(steps(u, 12), (pen) => stepsOver(pen, u, 1, 12));
/** The small world of training number `k`, counted from 0. */
export const world = (k: number) => { const w = worlds()[k], t = w.still || w.tale; w.settle?.(); return write(w.bars(t, u, NOBODY), (pen) => w.over?.(pen, t, u, 1, NOBODY), w.words?.(t, 1, NOBODY)); };
/** The picture of sector number `k`, three bars, on a square of 200. */
export const sector = (k: number, onForest = false) => { const pen = svgPen(); draw(pen, onForest ? three({ x: 0, y: 0, s: 100 }, k, C.moss, C.emerald) : three({ x: 0, y: 0, s: 100 }, k)); return pen.toString(); };
/** The dial seen from above, turned to training number `k`, on a box of 1000 by 210. */
export const turned = (k: number) => write(wheel(above(1000), -(STEP * k + OFF), C.emerald, C.moss).filter((b) => b.y < 260 && b.x > -80 && b.x < 1080));
/** The 212 applications of the product concept, on a box of 720 by 120, or of another size. */
export const applicants = (w = 720, h = 120) => { const pen = svgPen(); draw(pen, field(FIRST, w, h)); return pen.toString(); };
/** Three divisions, eight rays each, a little apart. */
export const threeParts = () => write(parts(0, 0, 88, 0.12));
/** The emblem with `n` of its 24 rays lit, for how far a product is. */
export const lit = (n: number, onForest = false) => write(emblem(0, 0, 100, C.emerald).map((b, i) => ({ ...b, c: (i + 6) % 24 < n ? (onForest ? C.emerald : C.fern) : onForest ? C.moss : C.stone })));
/** The robot arm holds up one page. */
export const missing = (names: string[], k = 0) => { const arm = robot(); arm.jump(k); return write(searching(u, arm.pose), (pen) => searchOver(pen, u, arm.pose), searchWords(names, arm.pose.lift)); };
/** One of the seven things we build. */
export const build = (k: number) => { const b = builds()[k]; return write(b.bars(b.still, u, NOBODY), (pen) => b.over?.(pen, b.still, u, 1, NOBODY)); };
/** The field at rest: 1440 wide, 640 high, its open centre at three quarters of the width. */
export const iron = () => { const pen = svgPen(); draw(pen, calm(1440, 640, 56, { x: 1080, y: 320, k: 1 }, 640).sort((a, b) => a.c[0] - b.c[0])); return pen.toString(); };
/** The rim of the lens: 23 short bars, and the 24th is its handle. The glass has a radius of 100. */
export const rim = () => write(all((i) => { const a = rad(i * 15), long = i === 3 ? 74 : 13; return bar(Math.cos(a) * (105 + long / 2), Math.sin(a) * (105 + long / 2), a, long, i === 3 ? 13 : weight(i * 15) * 92, i === 3 ? C.fern : C.forest); }));
/** The picture on the website that builds itself. */
export const front = (k: number) => { const u = inBox(0, 0, 349, 148); return write(FRONTS[k](u), (pen) => frontOver(pen, u, k)); };
/** The heap of ideas on Consultancy, half combed: on the left an order, on the right the rest of the heap. */
export const halfway = () => { const A = heap({ x: 236, y: 104, s: 96 }), B = ranks({ left: 4, right: 345, base: 236, top: 10 }); return write(A.map((a, i) => (i < 15 ? B[i] : a))); };
/** One of the six topics of Consultancy, answered, on a box of 200 by 150. */
export const answered = (k: number) => { const pen = svgPen(); draw(pen, topic({ x: 0, y: 0, s: 92 }, k, () => 1)); return pen.toString(); };

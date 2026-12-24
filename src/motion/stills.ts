/** The still versions: every picture once more, written as SVG while the site is being built, from the same source as the moving ones.
    They tell the same story to people who asked for less motion, on old phones, on paper and when the scripts do not load. */
import { C, draw, emblem, svgPen, type Bar, type Pen, type Word } from "./bars";
import { network, networkOver, networkWords, plan, planOver, planWords, QUESTIONS, steps, stepsOver, website, websiteWords } from "./pictures";
import { NOBODY, worlds } from "./worlds";

const W = 349, H = 242, u = { x: W / 2, y: H / 2, s: 122 };
export const BOX = `0 0 ${W} ${H}`, ROUND = "-100 -100 200 200";
const write = (bars: Bar[], over?: (pen: Pen) => void, words: Word[] = []) => { const pen = svgPen(); draw(pen, bars); over?.(pen); words.forEach((w) => pen.word(u, w)); return pen.toString(); };

export const ring = () => write(emblem(0, 0, 100, C.emerald));
export const decision = (k: number) => write(network(u, 1, QUESTIONS[k]), (pen) => networkOver(pen, u, 1, 1, QUESTIONS[k]), networkWords(1, 1, QUESTIONS[k]));
export const phone = () => write(website(u, 1, 4.4), undefined, websiteWords(1, 4.4));
export const order = () => write(plan(u), (pen) => planOver(pen, u, 1), planWords(1));
export const stairs = () => write(steps(u, 12), (pen) => stepsOver(pen, u, 1, 12));
/** The small world of training number `k`, counted from 0. */
export const world = (k: number) => { const w = worlds()[k], t = w.still || w.tale; w.settle?.(); return write(w.bars(t, u, NOBODY), (pen) => w.over?.(pen, t, u, 1, NOBODY), w.words?.(t, 1, NOBODY)); };

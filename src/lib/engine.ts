/** The made-up applications in the concept of the Recruitment Intelligence Engine. The page and its script count with the same numbers. */
import { all, rnd } from "@/motion/bars";

export const COUNT = 212, FIRST = [true, true, true, false];
const SHARE = [0.42, 0.36, 0.48, 0.34];
/** Which of the four criteria each application shows evidence for. */
export const applications: readonly boolean[][] = all((i) => SHARE.map((p, c) => rnd(i + 1, c + 61) < p), COUNT);
export const number = (i: number) => String(i + 1).padStart(3, "0");
export const chosenOf = (chosen: readonly boolean[]) => chosen.filter(Boolean).length;
export const met = (i: number, chosen: readonly boolean[]) => applications[i].filter((ok, c) => ok && chosen[c]).length;
export const found = (chosen: readonly boolean[]) => { const n = chosenOf(chosen); return applications.filter((_, i) => met(i, chosen) === n).length; };
/** All of them, those with the most evidence first. */
export const ranked = (chosen: readonly boolean[]) => all((i) => i, COUNT).sort((a, b) => met(b, chosen) - met(a, chosen) || a - b);
/** Which of the sample sentences stands for application `i` and criterion `c`. */
export const proof = (i: number, c: number) => { const ok = applications[i][c]; return { ok, k: Math.floor(rnd(i + 1, c + 83) * (ok ? 4 : 2)) }; };

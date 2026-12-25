/** The six topics of Consultancy, four of the 24 bars each. First the bars show the question. When the visitor says "this is our question", they move
    to how it looks once it is answered: one idea stands out, two reports agree, the box can be closed, the part fits. */
import { bar, C, hop, rad, tint, type Bar, type Place, type RGB } from "./bars";

type Four = readonly (readonly [x: number, y: number, angle: number, length: number, width: number])[];
const LICHEN: RGB = [91, 102, 87], ASK = tint(LICHEN, C.ivory, 0.28), REST = tint(C.forest, LICHEN, 0.3);
const SIX: readonly { ask: Four; answer: Four; mark: readonly number[] }[] = [
  // AI strategy: four ideas that look alike, then in the order of their worth
  { ask: [[-0.66, 0.24, 90, 0.72, 0.22], [-0.22, 0.24, 90, 0.72, 0.22], [0.22, 0.24, 90, 0.72, 0.22], [0.66, 0.24, 90, 0.72, 0.22]], answer: [[-0.66, 0.53, 90, 0.14, 0.22], [-0.22, 0.44, 90, 0.32, 0.22], [0.22, 0.31, 90, 0.58, 0.22], [0.66, 0, 90, 1.2, 0.22]], mark: [3] },
  // Data strategy: records all over the place, then in one cabinet with an owner for each drawer
  { ask: [[-0.5, -0.26, 28, 0.86, 0.17], [0.46, -0.36, -52, 0.76, 0.17], [-0.32, 0.4, -14, 0.8, 0.17], [0.54, 0.34, 66, 0.72, 0.17]], answer: [[-0.12, -0.45, 0, 1.36, 0.2], [0.18, -0.15, 0, 1.36, 0.2], [-0.12, 0.15, 0, 1.36, 0.2], [-0.12, 0.45, 0, 1.36, 0.2]], mark: [1] },
  // Analytics: rows of a list, then the curve they were telling all along
  { ask: [[0, -0.45, 0, 1.5, 0.14], [-0.17, -0.15, 0, 1.16, 0.14], [-0.06, 0.15, 0, 1.38, 0.14], [-0.28, 0.45, 0, 0.94, 0.14]], answer: [[-0.66, 0.26, -32, 0.5, 0.14], [-0.2, 0.26, 32, 0.5, 0.14], [0.2, -0.04, -65, 0.94, 0.14], [0.62, -0.32, 27, 0.5, 0.14]], mark: [2] },
  // Business intelligence: two reports, two numbers, then one
  { ask: [[-0.48, 0.6, 0, 0.76, 0.1], [0.48, 0.6, 0, 0.76, 0.1], [-0.48, 0.25, 90, 0.52, 0.3], [0.48, -0.03, 90, 1.08, 0.3]], answer: [[-0.48, 0.6, 0, 0.76, 0.1], [0.48, 0.6, 0, 0.76, 0.1], [-0.48, 0.1, 90, 0.82, 0.3], [0.48, 0.1, 90, 0.82, 0.3]], mark: [2, 3] },
  // Data governance: a box that stands open, then closed
  { ask: [[-0.6, 0.32, 90, 0.54, 0.15], [0.6, 0.32, 90, 0.54, 0.15], [0, 0.62, 0, 1.35, 0.15], [-0.094, -0.367, -28, 1.35, 0.15]], answer: [[-0.6, 0.32, 90, 0.54, 0.15], [0.6, 0.32, 90, 0.54, 0.15], [0, 0.62, 0, 1.35, 0.15], [0, -0.02, 0, 1.35, 0.15]], mark: [3] },
  // Implementation: a part that does not fit, then it does
  { ask: [[-0.59, 0.3, 0, 0.6, 0.4], [0.59, 0.3, 0, 0.6, 0.4], [0, 0.6, 0, 1.78, 0.1], [0.14, -0.38, 28, 0.52, 0.4]], answer: [[-0.59, 0.3, 0, 0.6, 0.4], [0.59, 0.3, 0, 0.6, 0.4], [0, 0.6, 0, 1.78, 0.1], [0, 0.3, 0, 0.52, 0.4]], mark: [3] },
];
export const TOPICS = SIX.length;
/** `t(j)` says how far bar number j is on its way from the question to the answer. */
export const topic = (u: Place, k: number, t: (j: number) => number): Bar[] => {
  const one = (f: Four, j: number, c: RGB) => { const [x, y, a, l, w] = f[j]; return bar(u.x + x * u.s, u.y + y * u.s, rad(a), l * u.s, w * u.s, c); }, s = SIX[k];
  return s.ask.map((_, j) => hop(one(s.ask, j, ASK), one(s.answer, j, s.mark.includes(j) ? C.fern : REST), t(j), s.ask[j] === s.answer[j] || String(s.ask[j]) === String(s.answer[j]) ? 0 : u.s * 0.35, j % 2 ? 0.1 : -0.1, String(s.ask[j]) === String(s.answer[j]) ? 0 : 1));
};

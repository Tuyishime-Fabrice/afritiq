/** The pictures of the story on Home: one for each service, in the order of the page. Every function returns the 24 bars.
    `over` draws the small things that are not bars (nodes, dotted lines, an open diamond), `words` lists the real text that stands in front. */
import { W } from "@/copy/live";
import { all, back, bar, C, clamp, diamond, ease, fly, lerp, link, PI, point, put, R0, rad, ray, rnd, smooth, stroke, tint, weight, type Bar, type Pen, type Place, type RGB, type Word, type XY } from "./bars";

const E = C.emerald, I = C.ivory, D = C.moss, V = PI / 2;

// ---------- AI solutions: a network that reaches a decision ----------
/** Made-up examples, one for each thing the software does. Their words are `questions` in src/copy/live.ts. `choice` is the option the network
    reaches, `first` and `second` say how strongly each link fires. */
interface Question { choice: number; first: readonly (readonly number[])[]; second: readonly (readonly number[])[] }
export const QUESTIONS: readonly Question[] = [
  { choice: 1, first: [[0.9, 0.2, 0, 0.1], [0.7, 0.8, 0.1, 0], [0.1, 1, 0.5, 0]], second: [[0.1, 0.9, 0], [0, 1, 0.2], [0.1, 0.4, 0.1], [0, 0.1, 0]] },
  { choice: 1, first: [[0.1, 0.7, 0.2, 0], [0, 1, 0.8, 0], [0, 0.2, 0.9, 0.1]], second: [[0.1, 0, 0.1], [0.1, 1, 0], [0, 0.9, 0], [0, 0.1, 0.2]] },
  { choice: 0, first: [[1, 0.2, 0, 0], [0.9, 0.5, 0.1, 0], [0.4, 0.9, 0, 0.1]], second: [[1, 0.1, 0], [0.8, 0.2, 0.1], [0, 0.1, 0.1], [0.1, 0, 0.1]] },
];
const LAYERS = [3, 4, 3], AT = [-0.75, -0.1, 0.55], GAP = [0.68, 0.48, 0.68];
const node = (l: number, j: number): XY => [AT[l], (j - (LAYERS[l] - 1) / 2) * GAP[l]];
const ends = (i: number) => (i < 12 ? { l: 0, a: Math.floor(i / 4), b: i % 4 } : { l: 1, a: Math.floor((i - 12) / 3), b: (i - 12) % 3 });
const force = (q: Question, i: number) => { const { l, a, b } = ends(i); return (l ? q.second : q.first)[a][b]; };
/** How far the signal has run along a link when the thought is at g (0 to 1). */
const front = (g: number, i: number) => { const { l, a, b } = ends(i), s = l ? 0.44 + a * 0.03 : 0.1 + a * 0.04; return ease((g - s - b * 0.008) / 0.26); };
const quiet = tint(C.forest, I, 0.66), OPEN = 0.17;
export const network = (u: Place, g = 0, k = 0): Bar[] => all((i) => { const q = QUESTIONS[k], { l, a, b } = ends(i), w = force(q, i), on = front(g, i) >= 1 ? w : 0; return link(u, node(l, a), node(l + 1, b), 0.22, 0.017 + 0.06 * on, tint(D, E, on > 0.3 ? 0.35 + on * 0.65 : on * 0.5)); });
export function networkOver(pen: Pen, u: Place, k: number, g = 0, n = 0) {
  if (k <= 0) return; const q = QUESTIONS[n];
  for (let i = 0; i < 24; i++) {                                    // the signal on its way
    const f = front(g, i), w = force(q, i); if (f <= 0 || f >= 1 || w < 0.05) continue;
    const { l, a, b } = ends(i), p = node(l, a), r = node(l + 1, b), len = Math.hypot(r[0] - p[0], r[1] - p[1]), at = (d: number): XY => [lerp(p[0], r[0], d / len), lerp(p[1], r[1], d / len)], from = 0.11, to = lerp(from, len - 0.11, f), t = 0.017 + 0.06 * w;
    stroke(pen, u, at(from), at(to), t, tint(D, E, w > 0.3 ? 0.35 + w * 0.65 : 0), k); stroke(pen, u, at(Math.max(from, to - 0.12)), at(to), t, I, k * w);
  }
  for (let l = 0; l < 2; l++) for (let j = 0; j < LAYERS[l]; j++) { const p = node(l, j), hot = l ? smooth((g - 0.36) / 0.12) * Math.min(1, Math.max(...q.first.map((r) => r[j]))) : smooth((g - 0.02 - j * 0.04) / 0.1); point(pen, u, p[0], p[1], 0.05 + 0.028 * hot, tint(tint(D, I, 0.45), I, hot), k); }
  // Three options. The one that is chosen opens, like the centre of the emblem.
  for (let j = 0; j < 3; j++) { const p = node(2, j), s = j === q.choice ? back((g - 0.72) / 0.24) : 0; diamond(pen, u, p[0] + (OPEN - 0.05) * s, p[1], 0.055 + (OPEN - 0.055) * s, tint(tint(D, I, 0.45), E, s), k, 0.03 + 0.035 * s); }
}
export const networkWords = (k: number, g = 0, n = 0): Word[] => [
  ...W.questions[n].from.map((t, j): Word => ({ t, x: AT[0] - 0.125, y: node(0, j)[1], at: "right", size: 0.075, c: tint(quiet, I, smooth((g - 0.02 - j * 0.04) / 0.1)), k })),
  ...W.questions[n].to.map((t, j): Word => { const on = j === QUESTIONS[n].choice ? smooth((g - 0.74) / 0.16) : 0; return { t, x: AT[2] + 0.12 + 0.26 * on, y: node(2, j)[1], at: "left", size: 0.075 + 0.018 * on, c: tint(quiet, I, on), k }; }),
];

// ---------- AI-powered websites: a page that folds into a phone and starts to answer ----------
type Box = readonly [x: number, y: number, w: number, h: number];
const PX = -0.87, PW = 0.96, PH = 1.86, EDGE = 0.035;
const WIDE: readonly Box[] = [[-1.02, -0.66, 0.36, 0.085], [0.2, -0.66, 0.2, 0.035], [0.48, -0.66, 0.2, 0.035], [0.76, -0.66, 0.2, 0.035], [1.1, -0.66, 0.26, 0.11],
  [-0.67, -0.28, 1.06, 0.13], [-0.77, -0.09, 0.86, 0.13], [-0.905, 0.1, 0.59, 0.13], [-0.75, 0.31, 0.9, 0.035], [-0.8, 0.39, 0.8, 0.035], [-0.91, 0.47, 0.58, 0.035], [-0.97, 0.66, 0.46, 0.13]];
const SLIM: readonly Box[] = [[PX - 0.23, -0.77, 0.3, 0.075], [PX + 0.33, -0.81, 0.14, 0.022], [PX + 0.33, -0.77, 0.14, 0.022], [PX + 0.33, -0.73, 0.14, 0.022], [PX, 0.8, 0.76, 0.1],
  [PX - 0.05, -0.53, 0.66, 0.09], [PX - 0.1, -0.4, 0.56, 0.09], [PX - 0.19, -0.27, 0.38, 0.09], [PX - 0.02, -0.12, 0.72, 0.028], [PX - 0.06, -0.05, 0.64, 0.028], [PX - 0.16, 0.02, 0.44, 0.028], [PX - 0.19, 0.17, 0.38, 0.11]];
/** The conversation, larger than the phone it comes from. Its words are `chat` in src/copy/live.ts. */
const CHAT: readonly { who: "visitor" | "assistant"; box: Box }[] = [{ who: "visitor", box: [0.8, -0.58, 1.14, 0.34] }, { who: "assistant", box: [0.46, -0.07, 1.5, 0.34] }, { who: "assistant", box: [0.39, 0.35, 1.36, 0.34] }];
const CHOICES: readonly Box[] = [[0.74, 0.77, 0.66, 0.2], [1.24, 0.77, 0.26, 0.2]];
/** fold: 0 is a computer, 1 is a phone. talk: 0 to 4, one step for each message and one for the visitor's choice. */
export function website(u: Place, fold = 0, talk = 0): Bar[] {
  const frame = tint(D, I, 0.3), shade: RGB[] = [E, I, I, I, E, I, I, I, D, D, D, E], e = back(fold / 0.9, 0.8), x = lerp(0, PX, e), w = lerp(2.7, PW, e), h = lerp(1.7, PH, e);
  const out: Bar[] = [put(u, x, -h / 2, 0, w, EDGE, frame), put(u, x, h / 2, 0, w, EDGE, frame), put(u, x - w / 2 + EDGE / 2, 0, V, h + EDGE, EDGE, frame), put(u, x + w / 2 - EDGE / 2, 0, V, h + EDGE, EDGE, frame)];
  WIDE.forEach((b, i) => {
    const to = SLIM[i], A = put(u, b[0], b[1], 0, b[2], b[3], shade[i]), B = put(u, to[0], to[1], 0, to[2], to[3], i === 4 ? D : shade[i]), t = clamp((fold - 0.16 * clamp((b[0] + 1.3) / 2.6)) / 0.84);
    out.push(t <= 0 ? A : t >= 1 ? B : turnOver(A, B, t, u.s * 0.45));
  });
  // A quarter of the emblem looks into the page from the corner, and one line of text stays below it.
  const m = e, cx = u.x + (x + w / 2 - EDGE) * u.s, cy = u.y + lerp(0.85 - EDGE / 2, 0.71, m) * u.s, R = lerp(1.02, 0.47, m) * u.s;
  for (let j = 0; j < 7; j++) { const b = ray(cx, cy, R, 180 + j * 15, E); if (j === 0) { b.y -= weight(180) * R * 0.5; } if (j === 6) { b.x -= weight(270) * R * 0.5; } b.ex = false; out.push(b); }
  out.push(put(u, lerp(-0.42, PX + 0.13, m), lerp(0.66, 0.17, m), 0, lerp(0.42, 0.18, m), lerp(0.13, 0.11, m), D));
  // Three lines of the page rise out of the phone and become what is said.
  CHAT.forEach((c, i) => { const t = clamp(talk - i); if (t > 0) out[9 + i] = hopUp(out[9 + i], put(u, c.box[0], c.box[1], 0, c.box[2], c.box[3], c.who === "visitor" ? I : E), t, u); });
  CHOICES.forEach((c, i) => { const t = clamp(talk - 3 - i * 0.12); if (t > 0) out[12 + i] = hopUp(out[12 + i], put(u, c[0], c[1], 0, c[2], c[3], i ? D : I), t, u); });
  return out;
}
/** Turns over like the page of a book while it changes place. */
function turnOver(A: Bar, B: Bar, t: number, lift: number): Bar { const e = back(t, 0.8), f = smooth(t / 0.7); return { ...A, x: lerp(A.x, B.x, e), y: lerp(A.y, B.y, e), q: A.q.map((v, i) => lerp(v, B.q[i], f)), c: tint(A.c, B.c, f), z: lift * Math.sin(PI * clamp(t / 0.7)), p: PI * back(t / 0.85, 0.7) }; }
function hopUp(A: Bar, B: Bar, t: number, u: Place): Bar { if (t >= 1) return B; const e = back(t, 1), f = smooth(t / 0.6); return { ...B, x: lerp(A.x, B.x, e), y: lerp(A.y, B.y, e), q: A.q.map((v, i) => lerp(v, B.q[i], f)), c: tint(A.c, B.c, f), z: u.s * 0.8 * Math.sin(PI * clamp(t / 0.62)), r: PI * back(t / 0.82, 0.8) }; }
export function websiteWords(k: number, talk = 0): Word[] {
  const out: Word[] = [], size = 0.082, gap = 0.115;
  CHAT.forEach((c, i) => { const o = k * smooth((talk - i - 0.55) / 0.4), lines = W.chat[i]; lines.forEach((t, j) => out.push({ t, x: c.box[0] - c.box[2] / 2 + 0.09, y: c.box[1] + (j - (lines.length - 1) / 2) * gap, at: "left", size, c: C.forest, k: o })); });
  out.push({ t: W.assistant, x: CHAT[1].box[0] - CHAT[1].box[2] / 2, y: CHAT[1].box[1] - 0.235, at: "left", size: 0.06, c: tint(C.forest, I, 0.72), k: k * smooth((talk - 1.55) / 0.4) });
  CHOICES.forEach((c, i) => out.push({ t: i ? W.no : W.yes, x: c[0], y: c[1], size, c: i ? I : C.forest, k: k * smooth((talk - 3.5 - i * 0.12) / 0.4) }));
  return out;
}

// ---------- Consultancy: a tangle that combs itself into a plan ----------
const ASIDE = 4, KEEP = 24 - ASIDE;
export const tangle = (u: Place): Bar[] => all((i) => put(u, (rnd(i, 2) - 0.5) * 0.85, (rnd(i, 3) - 0.5) * 0.7, rnd(i, 4) * PI, 1.05 + rnd(i, 6) * 0.85, 0.03 + rnd(i, 8) * 0.05, tint(D, i % 5 ? E : I, i % 5 ? rnd(i, 9) * 0.7 : 0.75)));
/** Twenty ideas in the order of their worth, the first one marked. Four are left alone and lie down. */
export const plan = (u: Place): Bar[] => all((i) => {
  if (i < ASIDE) return put(u, -1.13, 0.8 - 0.035 - i * 0.085, 0, 0.44 - i * 0.02, 0.05, D);
  const p = (i - ASIDE) / (KEEP - 1), h = 0.16 + 1.42 * p ** 1.6;
  return put(u, lerp(-0.78, 1.3, p), 0.8 - h / 2, V, h, 0.066 + 0.012 * p, i === 23 ? I : tint(D, E, 0.18 + 0.82 * p));
});
/** The comb runs from left to right. */
export const comb = (u: Place, p: number) => fly(tangle(u), plan(u), p, u, { spread: 1.4, order: (i) => i / 23, lift: 0.7, bend: 0.1 });
export function planOver(pen: Pen, u: Place, k: number) { stroke(pen, u, [-1.37, 0.815], [1.37, 0.815], 0.012, D, k); }
export const planWords = (k: number): Word[] => [{ t: W.alone, x: -1.35, y: 0.38, at: "left", size: 0.082, c: tint(C.forest, I, 0.72), k }, { t: W.first, x: 1.22, y: -0.71, at: "right", size: 0.1, face: "display", c: I, k }];

// ---------- Training: twelve steps, two bars each ----------
const SX = 0.226, SY = 0.138, X0 = -1.36, Y0 = 0.8;
export const stepAt = (j: number): XY => [X0 + (j + 0.5) * SX, Y0 - j * SY];
/** lit: 0 to 12, how many steps are reached. */
export const steps = (u: Place, lit_ = 0): Bar[] => all((i) => { const j = i >> 1, on = smooth(lit_ - j), [x, y] = stepAt(j); return i % 2 ? put(u, x + SX / 2, y - SY / 2, V, SY + 0.035, 0.034, tint(D, E, on * 0.5)) : put(u, x, y, 0, SX, 0.07, tint(D, E, on)); });
export function stepsOver(pen: Pen, u: Place, k: number, lit_ = 0) {
  if (k <= 0 || lit_ <= 0) return; const at = clamp(lit_ - 0.5, 0, 11), j = Math.min(10, Math.floor(at)), f = clamp((at - j) * 1.6 - 0.3), a = stepAt(j), b = stepAt(j + 1);
  point(pen, u, lerp(a[0], b[0], smooth(f)), lerp(a[1], b[1], smooth(f * 1.5)) - 0.17 - 0.07 * Math.sin(PI * f), 0.075, I, k * clamp(lit_ * 3));
}

// ---------- the ignition ----------
/** A ray that strikes into its place: from beyond the edge (`far` away), long, solid and close to the eye. `t` in seconds since it left. It lands after 0.46. */
export function strike(b: Bar, t: number, r: number, far: number): Bar {
  if (t < 0.46) {
    const p = clamp(t / 0.46), rest = 1 - back(p, 0.75), long = 1 + 1.1 * (1 - smooth(p / 0.6)), high = 1 - smooth(p / 0.62); b.x += Math.cos(b.a) * rest * far; b.y += Math.sin(b.a) * rest * far;
    b.q = b.q.map((v, j) => (j % 2 ? v : v * long)); b.z = r * 1.1 * high; b.p = 0.9 * high; b.r = PI * (1 - back(p / 0.9, 0.8)) * 0.5; b.k = clamp(t * 14); b.c = tint(C.emerald, C.ivory, 0.75 * (1 - smooth((t - 0.2) / 0.26)));
  } else if (t < 1.1) b.c = tint(C.emerald, C.ivory, 0.35 * Math.exp(-(t - 0.46) * 9));
  return b;
}

// ---------- the emblem as a clock ----------
/** Sixteen bars mark the hours (the quarters are double), three make the hour hand, three the minute hand, two the second hand.
    The hands begin at the edge of the open centre, which stays empty. */
export function clock(u: { x: number; y: number }, R: number, when: { h: number; m: number; s: number }): Bar[] {
  const s = R / R0, out: Bar[] = [], hand = (turn: number, from: number, to: number, w: number, across: number, c: RGB) => { const a = rad(turn * 360 - 90), ux = Math.cos(a), uy = Math.sin(a), m = (from + to) / 2; out.push(bar(u.x + (ux * m - uy * across) * s, u.y + (uy * m + ux * across) * s, a, (to - from) * s, w * s, c)); };
  for (let h = 0; h < 12; h++) if (h % 3 === 0) { hand(h / 12, 112, R0, 7.5, -5.2, C.emerald); hand(h / 12, 112, R0, 7.5, 5.2, C.emerald); } else hand(h / 12, 122, R0, 6.5, 0, C.emerald);
  const hour = (when.h % 12) / 12 + when.m / 720, minute = when.m / 60 + when.s / 3600;
  for (const o of [-1, 0, 1]) hand(hour, 34, 80, 6.8, o * 6, C.ivory);
  for (const o of [-1, 0, 1]) hand(minute, 34, 110, 4.2, o * 3.6, C.ivory);
  hand(when.s / 60, 34, 116, 2.4, 0, C.emerald); hand(when.s / 60 + 0.5, 34, 50, 5, 0, C.emerald);
  return out;
}

// ---------- the training dial ----------
export const STEP = 30, OFF = 7.5;
/** The wheel under the thumb: its rim fills the width, and only its top is seen. */
export const above = (w: number) => { const r = clamp(w * 0.62, 236, 480); return { x: w / 2, y: r * 1.13 + 10, r, base: -90 }; };
/** Half of a giant emblem. `turn` in degrees, `base` is the direction of its pointer (0 to the right, -90 upward), `on` how strongly each pair is lit. */
export function wheel(g: { x: number; y: number; r: number; base: number }, turn: number, lit_: RGB, rest: RGB, tilt = 0, grow = 1): Bar[] {
  return all((i) => {
    const d = i * 15 + turn + g.base, off = Math.abs((((d - g.base) % 360) + 540) % 360 - 180), near = 1 - smooth((off - 8.5) / 7), b = ray(g.x, g.y, g.r, d, tint(rest, lit_, near), 1, { phase: g.base, grow: 0.12 * near * grow });
    if (tilt) b.r = tilt * (0.6 + 0.4 * Math.cos(rad(off)));
    return b;
  });
}

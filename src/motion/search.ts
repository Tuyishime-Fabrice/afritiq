/** Page not found: a robot arm hangs from a rail over nine pages, two bars each. It lifts one after the other, looks, and puts it back. */
import { all, back, C, clamp, lerp, link, PI, point, put, smooth, stroke, tint, type Bar, type Pen, type Place, type Word, type XY } from "./bars";

const I = C.ivory, E = C.emerald, D = C.moss, RAIL = -0.86, BONE = 0.86, PAGES = 9, REST = 0.6, HIGH = -0.04, W = 0.22, H = 0.31;
export interface Pose { /** the hand */ x: number; y: number; /** how closed it is */ grip: number; /** how high each page is */ lift: readonly number[]; /** where the elbow points: 1 right, -1 left, and between them the arm turns in space */ side: number }
export const spot = (k: number) => -1.24 + k * 0.31;
/** Where the hand holds page `k` when it is lifted by `l`. */
export const hold = (k: number, l: number): XY => [spot(k), lerp(REST, HIGH, l) - (H / 2) * (1 + 0.5 * l) - 0.035];
const page = (k: number, l: number) => ({ x: spot(k), y: lerp(REST, HIGH, l), m: 1 + 0.5 * l });
/** Shoulder and elbow. The elbow points away from the page, so it hangs below the rail everywhere. */
export function joints(p: Pose) { const b: XY = [p.x * 0.45, RAIL + 0.07], dx = p.x - b[0], dy = p.y - b[1], d = clamp(Math.hypot(dx, dy), 0.1, BONE * 2 - 0.002), out = (Math.sqrt(BONE * BONE - (d * d) / 4) * p.side) / d; return { b, e: [b[0] + dx / 2 + dy * out, b[1] + dy / 2 - dx * out] as XY }; }
const side = (k: number) => (spot(k) > 0.01 ? -1 : 1);
export function searching(u: Place, p: Pose): Bar[] {
  const { b, e } = joints(p), fa = PI / 2, open = lerp(0.1, 0.045, p.grip), wrist: XY = [p.x, p.y - 0.1], claw = (s: number) => put(u, p.x + open * s, p.y + 0.015, fa, 0.16, 0.035, I);
  const arm = [put(u, 0, RAIL - 0.03, 0, 2.86, 0.045, D), put(u, b[0], RAIL + 0.01, 0, 0.34, 0.1, E), link(u, b, e, 0, 0.1, I), link(u, e, wrist, 0, 0.075, I)];
  const sheets = all((k) => { const l = p.lift[k] ?? 0, g = page(k, l), c = tint(tint(D, I, 0.42), I, l); return [put(u, g.x, g.y, 0, W * g.m, H * g.m, c), put(u, g.x - 0.02 * g.m, g.y - H * 0.28 * g.m, 0, 0.13 * g.m, 0.036 * g.m, tint(C.forest, C.fern, l))]; }, PAGES);
  return [...sheets.flat(), ...arm, claw(1), claw(-1)];
}
export function searchOver(pen: Pen, u: Place, p: Pose) { const { b, e } = joints(p), open = lerp(0.1, 0.045, p.grip) + 0.0175; stroke(pen, u, [-1.4, 0.77], [1.4, 0.77], 0.014, D); stroke(pen, u, [p.x - open, p.y - 0.075], [p.x + open, p.y - 0.075], 0.05, I); for (const [q, r] of [[b, 0.07], [e, 0.08]] as const) { point(pen, u, q[0], q[1], r, E); point(pen, u, q[0], q[1], r * 0.42, C.forest); } }
/** The name of the lifted page stands below it. */
export const searchWords = (names: readonly string[], lift: readonly number[]): Word[] => { const k = lift.indexOf(Math.max(...lift)), l = lift[k] ?? 0; return [{ t: names[k], x: clamp(spot(k), -0.95, 0.95), y: lerp(REST, HIGH, l) + (H / 2) * 1.5 + 0.115, size: 0.125, face: "display", c: I, k: smooth((l - 0.75) / 0.25) }]; };

/** The arm at work: puts back what it holds, goes to the page that is wanted, and lifts it. */
export function robot() {
  let at = -1, want = 4, t = 0, from: XY = [0.6, -0.1], turned = -1; const p = { x: 0.6, y: -0.1, grip: 0, lift: all(() => 0, PAGES), side: -1 }; let step: "go" | "lift" | "down" | "hold" = "go";
  return { pose: p as Pose, get at() { return step === "hold" ? at : -1; }, send(k: number) { want = k; }, jump(k: number) { p.lift = all((i) => (i === k ? 1 : 0), PAGES); [p.x, p.y] = hold(k, 1); p.grip = 1; p.side = side(k); at = want = k; step = "hold"; },
    /** One step of time. Returns true while it moves. */
    tick(dt: number) {
      t += dt;
      if (step === "hold") { if (want === at) return false; step = "down"; t = 0; }
      if (step === "down") { const l = 1 - smooth(t / 0.3); p.lift[at] = l; [p.x, p.y] = hold(at, l); if (t >= 0.3) { p.grip = 0; at = -1; step = "go"; from = [p.x, p.y]; turned = p.side; t = 0; } return true; }
      if (step === "go") { if (at !== want) { at = want; from = [p.x, p.y]; turned = p.side; t = 0; } const to = hold(at, 0), far = Math.abs(to[0] - from[0]), T = 0.3 + 0.22 * far, e = back(t / T, 0.5), dip = Math.sin(PI * clamp(t / T)) * (0.1 + 0.16 * far); p.x = lerp(from[0], to[0], e); p.y = lerp(from[1], to[1], smooth(t / T)) - dip; p.side = lerp(turned, side(at), smooth(t / T)); p.grip = 0; if (t >= T) { step = "lift"; t = 0; } return true; }
      p.grip = Math.min(1, t / 0.12); const l = back((t - 0.12) / 0.42, 0.8); p.lift[at] = t < 0.12 ? 0 : l; [p.x, p.y] = hold(at, p.lift[at]); if (t >= 0.54) { step = "hold"; p.lift[at] = 1; } return true;
    } };
}

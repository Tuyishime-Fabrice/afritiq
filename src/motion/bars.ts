/** AFRITIQ motion engine. No dependencies.
    The 24 rays of the emblem are 24 bars. Every picture on the site is these 24 bars in other places, and every movement is
    the bars on their way. Nothing here touches the page, so one source draws the moving pictures on a canvas and writes the
    still ones (SVG) while the site is being built.

    The law of motion: a bar at rest is flat and exact. A bar that moves is solid. It leaves fast, turns in space, lands flat,
    goes a touch too far and settles. */

export type RGB = readonly [number, number, number];
/** Where a picture stands: its middle, and the length of one unit in pixels. A picture is about 2.8 units wide and 1.9 high. */
export interface Place { x: number; y: number; s: number }
export interface Bar {
  /** the middle of the bar, and the direction of its long side */
  x: number; y: number; a: number;
  /** its four corners, measured from the middle: along, across, along, across ... */
  q: readonly number[];
  c: RGB; k: number;
  /** an exact ray of the emblem */
  ex?: boolean;
  /** only in the air: height above the page, turn about the long side, tip of the nose */
  z?: number; r?: number; p?: number;
}
/** The eye that looks at the page, for perspective. */
export interface Eye { x: number; y: number; far: number; yaw?: number; tip?: number }
/** What a picture is drawn with: a canvas in the browser, text for the still versions. */
export interface Pen {
  shape(points: readonly number[], c: RGB, k: number): void;
  line(points: readonly number[], c: RGB, k: number, width: number, closed?: boolean): void;
}

export const N = 24, PI = Math.PI, TAU = PI * 2;
export const rad = (d: number) => (d * PI) / 180, deg = (r: number) => (r * 180) / PI;
const hex = (h: string): RGB => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
export const C = { forest: hex("#002600"), pine: hex("#0B3A1C"), emerald: hex("#07E476"), ivory: hex("#FDFAF3"), fern: hex("#00713F"), mint: hex("#D6F8E4"), sand: hex("#EFEADD"), stone: hex("#CBC7B8"), moss: hex("#2A6B43") };
export const css = (c: RGB) => `rgb(${Math.round(c[0])},${Math.round(c[1])},${Math.round(c[2])})`;

export const clamp = (v: number, a = 0, b = 1) => (v < a ? a : v > b ? b : v), lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const mod = (a: number, n: number) => ((a % n) + n) % n;
export const smooth = (t: number) => { t = clamp(t); return t * t * (3 - 2 * t); };
export const ease = (t: number) => { t = clamp(t); return t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2; };
/** Leaves at full speed, arrives half-way, goes a touch too far (`s` 1 is 4%, 1.4 is 7%) and settles. */
export const back = (t: number, s = 1.4) => { t = clamp(t) - 1; return t * t * ((s + 1) * t + s) + 1; };
/** 0 before a, 1 after b, eased between. */
export const span = (t: number, a: number, b: number) => ease((t - a) / (b - a));
/** The same "random" number every time, so that a picture can be drawn again from any moment. */
export const rnd = (i: number, s = 1) => { const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };
export const tint = (a: RGB, b: RGB, t: number): RGB => { t = clamp(t); return [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)]; };
export const all = <T>(f: (i: number) => T, n = N): T[] => Array.from({ length: n }, (_, i) => f(i));

// ---------- the emblem, exactly as in the logo ----------
export const R0 = 142.5, DIAMOND = 60, CARD = 81.5;
const W_OUT = [18.5, 14.7, 12.7, 11.6, 10.4, 9, 7.5, 6.4, 6.5, 6.9, 7.4, 8.1], W_IN = [18.5, 7.6, 7, 6.6, 6.3, 5.9, 7.5, 5.2, 5.2, 5.3, 5.5, 6.2];
const pick = (T: readonly number[], d: number) => { const k = mod(d, 180) / 15, i = Math.floor(k) % 12; return T[i] + (T[(i + 1) % 12] - T[i]) * (k - Math.floor(k)); };
/** How heavy a bar is in the direction `d` (degrees), as a share of the emblem's radius. */
export const weight = (d: number) => pick(W_OUT, d) / R0;
/** One ray at any angle: 0 is the horizontal to the right, clockwise. Its weight depends on its direction and its inner end slides
    along the open diamond, so a turning emblem behaves like a cam in a machine. `phase` moves the heaviest direction. */
export function ray(cx: number, cy: number, r: number, d: number, c: RGB, k = 1, { phase = 0, grow = 0 } = {}): Bar {
  const a = rad(d), ux = Math.cos(a), uy = Math.sin(a), wo = pick(W_OUT, d - phase) / 2, s = r / R0, R = R0 * (1 + grow);
  const e45 = mod(d, 90), e = Math.exp(-((Math.min(e45, 90 - e45) / 5.5) ** 2)), sx = ux < 0 ? -1 : 1, sy = uy < 0 ? -1 : 1;
  const wi = lerp(Math.min(pick(W_IN, d - phase) / 2, 3.8), wo, e), rin = DIAMOND / (Math.abs(ux) + Math.abs(uy)), g = (x: number, y: number) => sx * x + sy * y - DIAMOND;
  const inner = (sg: number) => {
    const ox = R * ux - sg * wo * uy, oy = R * uy + sg * wo * ux, ix = rin * ux - sg * wi * uy, iy = rin * uy + sg * wi * ux;
    const h = clamp(g(ox, oy) / (g(ox, oy) - g(ix, iy) || 1e-6), 0, 1.15), x = ox + (ix - ox) * h, y = oy + (iy - oy) * h;
    return [lerp(x * ux + y * uy, CARD, e), lerp(y * ux - x * uy, sg * wi, e)];
  };
  const p = inner(-1), q = inner(1), m = ((p[0] + q[0]) / 2 + R) / 2;
  return { x: cx + ux * m * s, y: cy + uy * m * s, a, q: [(p[0] - m) * s, p[1] * s, (R - m) * s, -wo * s, (R - m) * s, wo * s, (q[0] - m) * s, q[1] * s], c, k, ex: true };
}
export const emblem = (cx: number, cy: number, r: number, c: RGB) => all((i) => ray(cx, cy, r, i * 15, c));

// ---------- bars ----------
export const bar = (x: number, y: number, a: number, len: number, w: number, c: RGB, k = 1): Bar => ({ x, y, a, q: [-len / 2, -w / 2, len / 2, -w / 2, len / 2, w / 2, -len / 2, w / 2], c, k });
/** A bar in the units of a picture. */
export const put = (u: Place, x: number, y: number, a: number, len: number, w: number, c: RGB, k = 1) => bar(u.x + x * u.s, u.y + y * u.s, a, len * u.s, w * u.s, c, k);
export type XY = readonly [number, number];
/** A bar from p to q that stops short of both by half of `gap`. */
export const link = (u: Place, p: XY, q: XY, gap: number, w: number, c: RGB, k = 1) => put(u, (p[0] + q[0]) / 2, (p[1] + q[1]) / 2, Math.atan2(q[1] - p[1], q[0] - p[0]), Math.hypot(q[0] - p[0], q[1] - p[1]) - gap, w, c, k);
/** The four corners of a bar that lies flat. */
export function corners(b: Bar) {
  const c = Math.cos(b.a), s = Math.sin(b.a), o: number[] = [];
  for (let j = 0; j < 8; j += 2) o.push(b.x + b.q[j] * c - b.q[j + 1] * s, b.y + b.q[j] * s + b.q[j + 1] * c);
  return o;
}

// ---------- on the way ----------
export interface Flight {
  /** how much later the last bar leaves than the first */ spread?: number;
  /** 0 leaves first, 1 leaves last */ order?: (i: number) => number;
  /** how far the bars rise toward the eye, in units */ lift?: number;
  /** how far they swing sideways, as a share of the way */ bend?: number;
  /** half turns about the long side */ turns?: number;
}
/** One bar on its way from A to B. It takes the short way round. */
export function hop(A: Bar, B: Bar, t: number, lift: number, bend: number, turns: number): Bar {
  if (t <= 0) return A;
  if (t >= 1) return B;
  const go = back(t, 1), form = smooth(t / 0.55), air = Math.sin(PI * clamp(t / 0.56)), swing = Math.sin(PI * clamp(go)) * bend, dx = B.x - A.x, dy = B.y - A.y;
  const per = A.ex && B.ex ? TAU : PI; let d = B.a - A.a; d -= per * Math.round(d / per);
  // A ray of the emblem is not the same from behind, so it always ends (or starts) on its right side.
  const both = !!A.ex === !!B.ex, half = Math.max(1, both && A.ex ? Math.ceil(turns / 2) * 2 : turns) * PI, over = back(t / 0.82, 0.9) * half * (bend < 0 ? -1 : 1), rest = B.ex && !A.ex ? half * (bend < 0 ? -1 : 1) : 0;
  return {
    x: A.x + dx * go - dy * swing, y: A.y + dy * go + dx * swing, a: B.ex ? B.a - d * (1 - go) : A.a + d * go, q: A.q.map((v, i) => lerp(v, B.q[i], form)), c: tint(A.c, B.c, form), k: lerp(A.k, B.k, form),
    z: (A.z ?? 0) * (1 - form) + lift * air, r: (A.r ?? 0) * (1 - form) + (turns ? over - rest : 0), p: (A.p ?? 0) * (1 - form) + 0.5 * Math.sin(TAU * clamp(t / 0.56)) * (lift ? 1 : 0),
  };
}
/** All 24 on their way, each leaving a moment after the other. p runs from 0 to 1. */
export function fly(A: readonly Bar[], B: readonly Bar[], p: number, u: Place, { spread = 0.9, order = (i) => rnd(i, 7), lift = 0.9, bend = 0.16, turns = 1 }: Flight = {}): Bar[] {
  return A.map((b, i) => hop(b, B[i], clamp(p * (1 + spread) - spread * order(i)), lift * u.s * (0.6 + 0.8 * rnd(i, 51)), (i % 2 ? bend : -bend) * (0.6 + 0.8 * rnd(i, 52)), turns));
}
/** Flat change of place, without leaving the page. */
export function slide(A: Bar, B: Bar, t: number): Bar {
  if (t <= 0) return A; if (t >= 1) return B;
  let d = B.a - A.a; d -= PI * Math.round(d / PI);
  return { x: lerp(A.x, B.x, t), y: lerp(A.y, B.y, t), a: A.a + d * t, q: A.q.map((v, i) => lerp(v, B.q[i], t)), c: tint(A.c, B.c, t), k: lerp(A.k, B.k, t) };
}

// ---------- drawing ----------
/** The light comes from the upper left, as on a desk. A face that looks straight at the eye keeps its own colour. */
const LX = -0.42, LY = -0.62, LZ = 0.66;
const lit = (c: RGB, f: number): RGB => (f < 1 ? tint(c, C.forest, (1 - Math.max(f, 0.18)) * 0.72) : tint(c, C.ivory, (f - 1) * 0.8));
const SIDES = [[0, 1, 2, 3], [7, 6, 5, 4], [1, 0, 4, 5], [2, 1, 5, 6], [3, 2, 6, 7], [0, 3, 7, 4]];
interface Solid { z: number; paint(pen: Pen): void }
function solid(b: Bar, eye: Eye, c: RGB): Solid {
  const q = b.q, h = Math.max(1.2, (Math.abs(q[7] - q[1]) + Math.abs(q[5] - q[3])) * 0.2);
  const ca = Math.cos(b.a), sa = Math.sin(b.a), cr = Math.cos(b.r ?? 0), sr = Math.sin(b.r ?? 0), cp = Math.cos(b.p ?? 0), sp = Math.sin(b.p ?? 0), cy = Math.cos(eye.yaw ?? 0), sy = Math.sin(eye.yaw ?? 0), ct = Math.cos(eye.tip ?? 0), st = Math.sin(eye.tip ?? 0);
  const P: number[][] = []; let z = 0;
  for (let i = 0; i < 8; i++) {
    const j = (i % 4) * 2, X = q[j], Y = q[j + 1], Z = i < 4 ? h : -h;
    const y1 = Y * cr - Z * sr, z1 = Y * sr + Z * cr, x2 = X * cp + z1 * sp, z2 = z1 * cp - X * sp;
    let x = b.x - eye.x + x2 * ca - y1 * sa, y = b.y - eye.y + x2 * sa + y1 * ca, w = (b.z ?? 0) + z2 - h;
    [x, w] = [x * cy + w * sy, w * cy - x * sy]; [y, w] = [y * ct - w * st, w * ct + y * st];
    P.push([x, y, w]); z += w / 8;
  }
  return { z, paint(pen) {
    for (const f of SIDES) {
      const [A, B, , D] = f.map((i) => P[i]), ax = B[0] - A[0], ay = B[1] - A[1], az = B[2] - A[2], bx = D[0] - A[0], by = D[1] - A[1], bz = D[2] - A[2];
      let nx = ay * bz - az * by, ny = az * bx - ax * bz, nz = ax * by - ay * bx; const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
      const o: number[] = []; for (const i of f) { const m = eye.far / Math.max(eye.far * 0.12, eye.far - P[i][2]); o.push(eye.x + P[i][0] * m, eye.y + P[i][1] * m); }
      const area = (o[2] - o[0]) * (o[7] - o[1]) - (o[3] - o[1]) * (o[6] - o[0]) + (o[6] - o[4]) * (o[3] - o[5]) - (o[7] - o[5]) * (o[2] - o[4]);
      if (area > 0.01) pen.shape(o, lit(c, (nx * LX + ny * LY + nz * LZ) / LZ), Math.min(1, b.k));
    }
  } };
}
/** Draws the bars, the far ones first. Without an eye, or at rest, they are flat. */
export function draw(pen: Pen, bars: readonly Bar[], eye?: Eye, tone?: (b: Bar) => RGB) {
  const turned = eye && (Math.abs(eye.yaw ?? 0) > 1e-4 || Math.abs(eye.tip ?? 0) > 1e-4), air: Solid[] = [];
  for (const b of bars) {
    if (b.k < 0.005) continue;
    const c = tone ? tone(b) : b.c;
    if (eye && (turned || b.z || b.r || b.p)) air.push(solid(b, eye, c));
    else air.push({ z: 0, paint: (pen) => pen.shape(corners(b), c, Math.min(1, b.k)) });
  }
  air.sort((a, b) => a.z - b.z); for (const s of air) s.paint(pen);
}
/** An open diamond, the sign of a decision. */
export const diamond = (pen: Pen, u: Place, x: number, y: number, r: number, c: RGB, k = 1, w = 0.03) => { if (k > 0.004) pen.line([u.x + x * u.s, u.y + (y - r) * u.s, u.x + (x + r) * u.s, u.y + y * u.s, u.x + x * u.s, u.y + (y + r) * u.s, u.x + (x - r) * u.s, u.y + y * u.s], c, k, w * u.s, true); };
/** A small filled diamond: a joint, a node, a point. */
export const point = (pen: Pen, u: Place, x: number, y: number, r: number, c: RGB, k = 1) => { if (k > 0.004) pen.shape([u.x + x * u.s, u.y + (y - r) * u.s, u.x + (x + r) * u.s, u.y + y * u.s, u.x + x * u.s, u.y + (y + r) * u.s, u.x + (x - r) * u.s, u.y + y * u.s], c, k); };
export const stroke = (pen: Pen, u: Place, p: XY, q: XY, w: number, c: RGB, k = 1) => { if (k > 0.004) pen.line([u.x + p[0] * u.s, u.y + p[1] * u.s, u.x + q[0] * u.s, u.y + q[1] * u.s], c, k, Math.max(1, w * u.s)); };

/** Words in a picture are real text in front of it, never painted. x and y in units, `size` in units with a floor in pixels. */
export interface Word { t: string; x: number; y: number; size?: number; at?: "left" | "center" | "right"; c?: RGB; k?: number; bold?: boolean; face?: "display" }

/** Writes a picture as SVG, for the still versions. Neighbours of one colour share a path. */
export function svgPen() {
  const out: string[] = [], n = (v: number) => (Math.round(v * 10) / 10).toString(), pair = (p: readonly number[], sep: string) => { let s = ""; for (let i = 0; i < p.length; i += 2) s += (i ? sep : "") + n(p[i]) + " " + n(p[i + 1]); return s; };
  const op = (k: number) => (k < 0.995 ? ` opacity="${Math.round(k * 100) / 100}"` : ""), ink = (c: RGB) => "#" + c.map((v) => Math.round(v).toString(16).padStart(2, "0")).join(""); let d = "", paint = "";
  const flush = () => { if (d) out.push(`<path d="${d}"${paint}/>`); d = ""; };
  return {
    shape(p: readonly number[], c: RGB, k: number) { const now = ` fill="${ink(c)}"${op(k)}`; if (now !== paint) { flush(); paint = now; } d += `M${pair(p, "L")}Z`; },
    line(p: readonly number[], c: RGB, k: number, w: number, closed?: boolean) { flush(); out.push(`<poly${closed ? "gon" : "line"} points="${pair(p, " ")}" fill="none" stroke="${ink(c)}" stroke-width="${n(w)}"${op(k)}/>`); },
    word(u: Place, w: Word) {
      if ((w.k ?? 1) < 0.02) return; flush(); const size = Math.max(12, (w.size ?? 0.1) * u.s);
      out.push(`<text x="${n(u.x + w.x * u.s)}" y="${n(u.y + w.y * u.s + size * 0.35)}" font-size="${n(size)}" text-anchor="${{ left: "start", center: "middle", right: "end" }[w.at ?? "center"]}" fill="${ink(w.c ?? C.ivory)}"${op(w.k ?? 1)}>${w.t.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`)}</text>`);
    },
    toString() { flush(); return out.join(""); },
  };
}

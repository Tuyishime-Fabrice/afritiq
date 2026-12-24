/** Twelve small worlds, one for each training, each built from the same 24 bars.
    A world tells its story once, in `tale` seconds, and then rests, so nothing keeps moving beside the text.
    Visitors can take part: `Hands` carries their pointer (in the units of the picture) and the value of a slider. */
import { all, back, C, clamp, corners, deg, diamond, ease, hop, lerp, link, mod, PI, point, put, ray, rnd, slide, smooth, span, stroke, TAU, tint, weight, type Bar, type Pen, type Place, type RGB, type Word, type XY } from "./bars";

export interface Hands {
  x: number; y: number;
  /** 0 when nobody points at the picture, 1 while somebody does */ on: number;
  /** the slider, 0 to 1 */ pull: number;
  /** what x, y and pull were some seconds ago, so that things can follow one after the other */ was(seconds: number): { x: number; y: number; pull: number };
}
export const NOBODY: Hands = { x: 0, y: 0, on: 0, pull: 0, was: () => ({ x: 0, y: 0, pull: 0 }) };
export interface World {
  id: string; tale: number;
  /** the moment that tells the story in one still picture */ still: number;
  /** how a visitor can take part: with a tap, along a line, anywhere in the picture, or with a slider */ part?: { by: "tap" | "line" | "plane" | "pull"; text: string };
  bars(t: number, u: Place, h: Hands): Bar[];
  over?(pen: Pen, t: number, u: Place, k: number, h: Hands): void;
  words?(t: number, k: number, h: Hands): Word[];
  /** for a world with a memory: one step of time. Returns true while it still has something to do. */ tick?(dt: number, h: Hands): boolean;
  start?(): void; settle?(): void;
}
const E = C.emerald, I = C.ivory, D = C.moss, V = PI / 2, quiet = tint(C.forest, I, 0.66);
const ground = (pen: Pen, u: Place, y: number, k: number, half = 1.4, c: RGB = D) => stroke(pen, u, [-half, y], [half, y], 0.014, c, k);

// 1. Finance: coins move from pile to pile until the books balance
const COINS: { s: number; l: number; S: number; L: number; m?: number }[] = []; [10, 3, 7, 4].forEach((n, s) => { for (let l = 0; l < n; l++) COINS.push({ s, l, S: s, L: l }); });
([[9, 1, 3], [8, 1, 4], [7, 1, 5], [6, 3, 4], [19, 3, 5]] as const).forEach(([i, S, L], m) => Object.assign(COINS[i], { S, L, m }));
const finance: World = { id: "finance", tale: 4.4, still: 4.4,
  bars(t, u) {
    const done = span(t, 3.2, 3.7), X = (s: number) => -1.02 + s * 0.68, Y = (l: number) => 0.74 - l * 0.142;
    return COINS.map((o) => {
      const p = o.m == null ? 0 : clamp((t - 0.35 - o.m * 0.5) / 0.74), go = smooth(p), fall = p < 0.5 ? 0 : 0.03 * Math.abs(Math.sin((p - 0.5) * 2 * TAU)) * (1 - p) * 2, moss = tint(D, E, 0.15 + 0.06 * o.l);
      const b = put(u, lerp(X(o.s), X(o.S), go), lerp(Y(o.l), Y(o.L), go) - Math.sin(PI * p) * 0.42 - fall, 0, 0.56, 0.105, tint(tint(moss, I, o.m == null ? 0 : clamp(p * 4)), E, done));
      if (p > 0 && p < 1) { b.z = u.s * 0.55 * Math.sin(PI * p); b.r = TAU * go; b.a = 0.3 * Math.sin(TAU * p); }
      return b;
    });
  },
  over(pen, t, u, k) { ground(pen, u, 0.83, k, 1.42); const p = span(t, 3.4, 4.2); if (p > 0) { stroke(pen, u, [-1.36, -0.07], [lerp(-1.36, 1.36, p), -0.07], 0.022, I, k); point(pen, u, lerp(-1.36, 1.36, p), -0.07, 0.055, I, k); } } };

// 2. Projects: one task runs late, and the rest of the plan moves by itself
const TASKS = all((i) => { const j = i % 3, row = Math.floor(i / 3); return { row, j, x: -1.36 + row * 0.12 + j * 0.56 + rnd(i, 4) * 0.08, w: 0.34 + rnd(i, 5) * 0.18, y: -0.72 + row * 0.218 }; }), LATE = 10, NOW = -0.18;
const projects: World = { id: "projects", tale: 4.2, still: 4.2, part: { by: "pull", text: "Make the task late." },
  bars(t, u, h) {
    const own = 1 - h.on, late = (wait: number) => 0.46 * (own * back((t - 1.5 - wait) / 0.6, 0.8) * (t > 1.5 + wait ? 1 : 0) + h.on * h.was(wait).pull);
    return TASKS.map((k, i) => {
      const after = k.row > 3 || (k.row === 3 && k.j > 1), wait = after ? 0.1 + ((k.row - 3) * 3 + k.j) * 0.055 : 0, push = after ? late(wait) : 0, w = k.w + (i === LATE ? late(0) : 0), x = k.x + push, now = Math.min(NOW, lerp(-1.4, NOW, smooth(t / 1.5)));
      const moving = after ? clamp(Math.abs(late(wait) - late(wait + 0.12)) * 12) : 0, d = clamp((now - x) / k.w);
      const b = put(u, x + w / 2, k.y, 0, w - 0.03, 0.13, i === LATE ? tint(d > 0 ? E : D, I, clamp(late(0) * 8)) : tint(d >= 1 ? E : d > 0 ? tint(D, E, 0.5) : D, I, moving * 0.6)); if (moving > 0.02) { b.z = moving * u.s * 0.12; b.p = moving * 0.25; } return b;
    });
  },
  over(pen, t, u, k) { const now = lerp(-1.4, NOW, smooth(t / 1.5)); stroke(pen, u, [now, -0.93], [now, 0.9], 0.018, I, k); point(pen, u, now, -0.93, 0.05, I, k); },
  words(t, k, h) { const T = TASKS[LATE], l = Math.max(h.on, smooth((t - 1.7) / 0.4)); return [{ t: "Today", x: Math.max(-1.1, lerp(-1.4, NOW, smooth(t / 1.5)) + 0.08), y: -0.9, at: "left", size: 0.085, c: quiet, k }, { t: "Late", x: T.x + 0.06, y: T.y, at: "left", size: 0.085, c: C.forest, k: k * l * (h.on && h.pull < 0.08 ? 0 : 1) }]; } };

// 3. MEAL: four quarters of one wheel, each answers the one before it
const QUARTERS = [["Monitoring", 1.44, -0.8], ["Evaluation", 1.44, 0.8], ["Accountability", -1.44, 0.8], ["Learning", -1.44, -0.8]] as const;
const meal: World = { id: "meal", tale: 5, still: 5,
  bars(t, u) { return all((i) => { const n = mod(i + 6, 24), q = Math.floor(n / 6), s = 0.3 + q * 1.05 + (n % 6) * 0.07, on = smooth((t - s) / 0.25), hit = clamp((t - s) / 0.6), b = ray(u.x, u.y, 0.74 * u.s, i * 15 + 7.5, tint(D, E, on), 1, { grow: 0.13 * Math.sin(PI * hit), phase: 7.5 }); if (hit > 0 && hit < 1) { b.z = u.s * 0.16 * Math.sin(PI * hit); b.p = 0.5 * Math.sin(PI * hit); } return b; }); },
  words(t, k) { return QUARTERS.map(([w, x, y], i): Word => ({ t: w, x, y, at: x < 0 ? "left" : "right", size: 0.115, c: tint(quiet, I, smooth((t - 0.3 - i * 1.05) / 0.3)), k: k * (0.8 + 0.2 * smooth((t - 0.3 - i * 1.05) / 0.3)) })); } };

// 4. Research: scattered points find their line, one does not
const ODD = 17, OX = 0.34, OY = 0.56, SLOPE = Math.atan2(-0.98, 2.5);
const research: World = { id: "research", tale: 3.6, still: 3.6,
  bars(t, u) { return all((i) => { const p = i / 23, m = back((t - 0.7 - p * 0.5) / 0.9, 1), f = clamp((t - 0.7 - p * 0.5) / 0.55); if (i === ODD) return put(u, OX, OY, V * back((t - 0.7) / 1.2, 1), 0.11, 0.11, I); const b = put(u, lerp(-1.25, 1.25, p), 0.5 - 0.98 * p + (rnd(i, 21) - 0.5) * 1.05 * (1 - m), lerp(rnd(i, 2) * 1.2, SLOPE, m), lerp(0.1, 0.1135, clamp(m)), lerp(0.1, 0.055, clamp(m)), tint(D, E, 0.4 + 0.6 * clamp(m))); if (f > 0 && f < 1) { b.z = u.s * 0.3 * Math.sin(PI * f); b.r = PI * f; } return b; }); },
  over(pen, t, u, k) { const p = span(t, 2.3, 2.8); if (p > 0) { diamond(pen, u, OX, OY, 0.19 * back((t - 2.3) / 0.6), I, k * p, 0.028); } },
  words(t, k) { return [{ t: "Why this one?", x: OX + 0.28, y: OY, at: "left", size: 0.11, k: k * smooth((t - 2.5) / 0.4) }]; } };

// 5. Content: a voice becomes a film
const content: World = { id: "content", tale: 4.1, still: 4.1, part: { by: "tap", text: "Tap the picture to play it again." },
  bars(t, u) { return all((i) => { const p = i / 23, loud = smooth(t / 0.4), wave = 0.07 + loud * 0.95 * Math.abs(Math.sin(i * 0.52 + t * 3.4)) * (0.6 + 0.4 * Math.sin(i * 0.23 - t * 2.1)), s = (t - 2.6 - Math.abs(i - 11.5) * 0.028) / 0.95, m = back(s, 1), f = clamp(s / 0.56), tri = 1.42 * (1 - p) + 0.03, A = put(u, lerp(-1.3, 1.3, p), 0, V, wave, 0.066, tint(E, I, i % 4 ? 0 : 0.75)); if (s <= 0) return A; const b = put(u, lerp(lerp(-1.3, 1.3, p), lerp(-0.56, 0.72, p), m), 0, V, lerp(wave, tri, clamp(m)), lerp(0.066, 0.0575, clamp(m)), tint(A.c, E, clamp(m))); if (f < 1) { b.z = u.s * 0.35 * Math.sin(PI * f); b.r = (i < 12 ? 1 : -1) * PI * f; } return b; }); } };

// 6. Startups: three ideas grow from the ground, each larger than the last
const SUNS = [[-1.19, 0.27], [-0.47, 0.42], [0.72, 0.74]];
const startups: World = { id: "startups", tale: 3.9, still: 3.9,
  bars(t, u) { return all((i) => { const h = Math.floor(i / 8), j = i % 8, r = SUNS[h][1], x = SUNS[h][0], a = PI + (j * PI) / 7, s = (t - 0.25 - h * 0.8 - j * 0.06) / 0.75, p = back(s), i0 = r * 0.42, i1 = lerp(i0, r, p), w = Math.max(0.03, weight(deg(a)) * r); const b = put(u, x + (Math.cos(a) * (i0 + i1)) / 2, 0.7 - (j === 0 || j === 7 ? w / 2 : 0) + (Math.sin(a) * (i0 + i1)) / 2, a, Math.max(0.002, i1 - i0), w, tint(D, E, 0.3 + 0.35 * h), clamp(s * 5)); if (s > 0 && s < 0.6) b.p = 0.9 * (1 - s / 0.6); return b; }); },
  over(pen, t, u, k) { ground(pen, u, 0.71, k, 1.46); for (let h = 0; h < 3; h++) point(pen, u, SUNS[h][0], 0.655, 0.045 + h * 0.012, I, k * (1 - smooth((t - 0.2 - h * 0.8) / 0.3))); } };

// 7. Leaders: one needle turns, and the others find the same direction
const HEAD = 9, cell = (i: number): XY => [((i % 6) - 2.5) * 0.47, (Math.floor(i / 6) - 1.5) * 0.44];
const leaders: World = { id: "leaders", tale: 3.4, still: 3.4, part: { by: "plane", text: "Turn the needle." },
  bars(t, u, h) {
    const to = -0.5, [hx, hy] = cell(HEAD), aim = (wait: number) => { const w = h.was(wait); return Math.atan2(w.y - hy, w.x - hx); };
    return all((i) => {
      const [x, y] = cell(i), d = Math.hypot(x - hx, y - hy), lost = to + (rnd(i, 3) - 0.5) * 2.6, own = i === HEAD ? lerp(1.1, to, back((t - 0.5) / 0.7)) : lerp(lost, to, back((t - 0.75 - d * 0.75) / 0.7));
      let a = own; if (h.on > 0) { let q = aim(i === HEAD ? 0 : d * 0.32) - own; q -= PI * Math.round(q / PI); a = own + q * h.on; }
      return put(u, x, y, a, i === HEAD ? 0.4 : 0.32, i === HEAD ? 0.115 : 0.055, i === HEAD ? I : tint(D, E, Math.max(h.on, back((t - 0.75 - d * 0.75) / 0.7))));
    });
  } };

// 8. Education: a finger runs along a shelf, and the right book steps out
const BOOK = 15, SHELF = 0.72;
const education: World = { id: "education", tale: 4.2, still: 4.2, part: { by: "line", text: "Run along the shelf." },
  bars(t, u, h) {
    const bx = (i: number) => lerp(-1.24, 1.24, i / 23), own = t < 3 ? lerp(-1.7, bx(BOOK), smooth(t / 2.6)) : bx(BOOK), cx = lerp(own, h.x, h.on), out = back((t - 2.5) / 0.7) * (1 - h.on), press = h.on > 0 ? 1 : smooth(t / 0.3) * (1 - smooth((t - 2.9) / 0.5));
    return all((i) => { const x = bx(i), high = 0.76 + 0.5 * rnd(i, 31), w = 0.08 + 0.016 * rnd(i, 32), lean = 0.2 * press * Math.exp(-(((x - cx) / 0.22) ** 2)) * (x < cx ? -1 : 1) * clamp(Math.abs(x - cx) / 0.04), near = h.on * Math.exp(-(((x - cx) / 0.06) ** 2)), r = i === BOOK ? Math.max(0.36 * out, 0.3 * near) : 0.3 * near, a = -V + lean, c = tint(D, E, 0.12 + 0.7 * rnd(i, 33)); return put(u, x + (Math.cos(a) * high) / 2, SHELF - r + (Math.sin(a) * high) / 2, a, high, w, i === BOOK ? tint(c, I, Math.max(clamp(out * 2), near)) : tint(c, I, near)); });
  },
  over(pen, _t, u, k) { ground(pen, u, SHELF + 0.02, k, 1.42, I); } };

// 9. Tourism: the emblem rises over a lake like the sun
const tourism: World = { id: "tourism", tale: 5.6, still: 5.6,
  bars(t, u) { const up = back(t / 3, 0.6), cy = lerp(1.05, 0.21, up), H = 0.25, calm = 1 - smooth((t - 2.6) / 3); return all((i) => { if (i < 13) { const half = i === 0 || i === 12, b = ray(u.x, u.y + cy * u.s, 0.88 * u.s, 180 + i * 15, tint(I, E, clamp(up * 1.3 - 0.2)), 1); if (half) { const w = (weight(180) * 0.88 * u.s) / 2; b.y -= w / 2; b.q = b.q.map((v, j) => (j % 2 ? v / 2 : v)); } b.k = clamp((u.y + (H + 0.02) * u.s - b.y) / (0.05 * u.s)); return b; } const j = i - 13, w = (0.62 + 1.15 * (1 - Math.abs(j - 2.5) / 9)) * (1 - 0.34 * calm * (0.5 + 0.5 * Math.sin(t * 2.2 + j * 1.9))); return put(u, 0.1 * calm * Math.sin(t * 1.3 + j * 2.3) + 0.07 * (rnd(j, 8) - 0.5), H + 0.09 + j * 0.056, 0, w * clamp(0.25 + up), 0.024 + j * 0.0022, tint(D, E, clamp(up) * (0.95 - j * 0.07))); }); },
  over(pen, _t, u, k) { ground(pen, u, 0.25, k, 1.5, tint(D, I, 0.2)); } };

// 10. Robotics: an arm picks up the rays and builds the emblem, one by one. At the end its own parts take the last six places.
const BASE: XY = [0.3, 0.6], BONE = 0.73, RING: XY = [-0.58, -0.06], RR = 0.68, LAID = 18, HOME: XY = [0.62, -0.5], LEG = 0.27;
const pile = (j: number): XY => [1.12, 0.8 - (LAID - 1 - j) * 0.074], place = (j: number): number => -90 + j * 15;
function robotics(): World {
  let n = 0, held = false, hx = HOME[0], hy = HOME[1], vx = 0, vy = 0, ex = 0, ey = 0, grip = 0, turn = 0, end = 0, leg = 0, from: XY = HOME, laid: number[] = [];
  const goal = (): XY => { if (!held) return pile(Math.min(n, LAID - 1)); const a = (place(n) * PI) / 180; return [RING[0] + Math.cos(a) * RR * 0.7, RING[1] + Math.sin(a) * RR * 0.7]; };
  /** Two bones of the same length find the way to a point, with the elbow on the upper side. */
  const elbow = (): XY => { const dx = hx - BASE[0], dy = hy - BASE[1], d = clamp(Math.hypot(dx, dy), 0.1, BONE * 2 - 0.001), th = Math.atan2(dy, dx) + (dx < 0 ? 1 : -1) * Math.acos(d / (2 * BONE)); return [BASE[0] + BONE * Math.cos(th), BASE[1] + BONE * Math.sin(th)]; };
  const start = () => { n = 0; held = false; [hx, hy] = from = HOME; vx = vy = grip = turn = end = leg = 0; laid = []; [ex, ey] = elbow(); };
  start();
  return { id: "robotics", tale: 12, still: 0, start, part: { by: "plane", text: "Steer the arm." },
    settle() { start(); n = 13; held = true; laid = all(() => 1, 13); hx = -0.9; hy = 0.02; [ex, ey] = elbow(); grip = 1; turn = 0.8; },
    tick(dt, h) {
      laid = laid.map((v) => Math.min(1, v + dt * 4));
      if (n >= LAID) { end = Math.min(2.4, end + dt); return end < 2.4; }
      const g = goal(), mine = h.on > 0.5;
      if (mine) { vx += ((h.x - hx) * 190 - vx * 24) * dt; vy += ((h.y - hy) * 190 - vy * 24) * dt; hx = clamp(hx + vx * dt, -1.42, 1.42); hy = clamp(hy + vy * dt, -0.95, 0.86); const d = Math.hypot(hx - BASE[0], hy - BASE[1]), far = BONE * 2 - 0.01; if (d > far) { hx = BASE[0] + ((hx - BASE[0]) * far) / d; hy = BASE[1] + ((hy - BASE[1]) * far) / d; } leg = 0; from = [hx, hy]; }
      else { leg = Math.min(1, leg + dt / LEG); const e = smooth(leg), f = 1 - e, top = -1.12, p1 = lerp(from[0], BASE[0], 0.35), p2 = lerp(g[0], BASE[0], 0.35); hx = f * f * f * from[0] + 3 * f * f * e * p1 + 3 * f * e * e * p2 + e * e * e * g[0]; hy = f * f * f * from[1] + 3 * f * f * e * top + 3 * f * e * e * top + e * e * e * g[1]; vx = vy = 0; }
      const near = Math.hypot(g[0] - hx, g[1] - hy); if (near < (mine ? 0.16 : 0.012)) { held = !held; if (!held) { laid.push(0); n++; } leg = 0; from = [hx, hy]; }
      const [ix, iy] = elbow(), q = Math.min(1, dt * 34); ex += (ix - ex) * q; ey += (iy - ey) * q; grip += ((held ? 1 : 0) - grip) * Math.min(1, dt * 22); turn += ((held ? smooth(1.15 - near / 1.5) : 0) - turn) * Math.min(1, dt * 20); return true;
    },
    bars(_t, u) {
      const el: XY = [ex, ey], fa = Math.atan2(hy - ey, hx - ex), nx = -Math.sin(fa), ny = Math.cos(fa), open = lerp(0.1, 0.06, grip), claw = (s: number) => put(u, hx - Math.cos(fa) * 0.03 + nx * open * s, hy - Math.sin(fa) * 0.03 + ny * open * s, fa, 0.2, 0.04, I), wrist: XY = [hx - Math.cos(fa) * 0.11, hy - Math.sin(fa) * 0.11];
      const arm = [put(u, BASE[0], 0.84, 0, 0.66, 0.08, I), link(u, BASE, el, 0, 0.115, I), link(u, el, wrist, 0, 0.085, I), claw(1), claw(-1), put(u, BASE[0], 0.72, V, 0.2, 0.22, tint(D, E, 0.6))];
      const mid = 1 - back((end - 1.55) / 0.85, 0.8), ring = (j: number, c: RGB, grow = 0) => ray(u.x + RING[0] * mid * u.s, u.y + RING[1] * mid * u.s, lerp(0.82, RR, mid) * u.s, place(j), c, 1, { grow }), out: Bar[] = arm.map((b, i) => hop(b, ring(LAID + i, E), clamp((end - 0.1 - i * 0.1) / 1), u.s * 0.7, 0.1, 1));
      for (let j = 0; j < LAID; j++) {
        const P = pile(j), rest = put(u, P[0], P[1], 0, 0.42, 0.052, D), to = ring(j, E);
        if (j < n) { const s = laid[j] ?? 1; out.push(s >= 1 ? ring(j, tint(E, I, 0.8 * Math.max(0, Math.sin(PI * clamp((end - 0.9 - j * 0.015) / 0.5))))) : ring(j, tint(I, E, s), 0.1 * Math.sin(PI * s))); }
        else if (j === n && held) { let d = to.a % PI; if (d > V) d -= PI; if (d < -V) d += PI; out.push({ ...slide(rest, { ...to, a: d }, turn), x: u.x + hx * u.s, y: u.y + hy * u.s, c: I }); }
        else out.push(rest);
      }
      return out;
    },
    over(pen, _t, u, k) { const a = k * (1 - smooth(end / 0.3)); if (n < LAID) pen.line(corners(ray(u.x + RING[0] * u.s, u.y + RING[1] * u.s, RR * u.s, place(n), D)), tint(D, I, 0.35), k, Math.max(1, 0.012 * u.s), true); for (const [x, y, r] of [[BASE[0], BASE[1], 0.1], [ex, ey, 0.085]]) { point(pen, u, x, y, r, E, a); point(pen, u, x, y, r * 0.42, C.forest, a); } } };
}

// 11. Power BI: a flat table stands up and becomes a chart in order of size
const RANK = all((i) => [rnd(i, 12), i] as const).sort((a, b) => a[0] - b[0]).reduce<number[]>((o, [, i], r) => ((o[i] = r), o), []);
const powerbi: World = { id: "powerbi", tale: 3.9, still: 3.9,
  bars(t, u) { return all((i) => { const v = RANK[i] / 23, s = clamp((t - 0.9 - RANK[i] * 0.06) / 1.05), high = 0.12 + 1.5 * v ** 1.25, cell_ = put(u, ((i % 4) - 1.5) * 0.7, (Math.floor(i / 4) - 2.5) * 0.28, 0, 0.62, 0.18, tint(D, E, v * 0.85)), col = put(u, lerp(-1.32, 1.32, v), 0.8 - high / 2, -V, high, 0.08, RANK[i] === 23 ? I : tint(D, E, 0.2 + 0.8 * v)); return hop(cell_, col, s, u.s * 0.9, 0.12, 1); }); },
  over(pen, t, u, k) { ground(pen, u, 0.815, k * smooth((t - 0.9) / 0.5), 1.42); } };

// 12. Data: noise goes in on the left, order comes out on the right
const data: World = { id: "data", tale: 5.2, still: 2.55,
  bars(t, u) { return all((i) => { const from: XY = [lerp(-1.42, -0.52, rnd(i, 44)), (rnd(i, 41) - 0.5) * 1.6], s = clamp((t - 0.35 - i * 0.15) / 1.05), to: XY = [0.62 + (i % 3) * 0.33, (Math.floor(i / 3) - 3.5) * 0.2], a0 = rnd(i, 42) * PI, shake = s > 0 ? 0 : 0.1 * Math.sin(t * 5 + i * 2.1) * smooth(t / 0.4); if (s >= 1) return put(u, to[0], to[1], 0, 0.28, 0.085, i % 3 ? E : I); if (s <= 0) return put(u, from[0], from[1], a0 + shake, 0.16, 0.06, tint(D, E, 0.15 * rnd(i, 45))); const p = s < 0.45 ? ease(s / 0.45) : 1, q = s < 0.45 ? 0 : back((s - 0.45) / 0.55, 1), b = put(u, lerp(lerp(from[0], 0, p), to[0], q), lerp(lerp(from[1], 0, p), to[1], q), a0 * (1 - p), lerp(0.16, 0.28, clamp(q)), lerp(0.06, 0.085, clamp(q)), tint(D, i % 3 ? E : I, clamp((s - 0.38) * 8))); b.z = u.s * 0.35 * Math.sin(PI * p) * (s < 0.45 ? 1 : 0); b.r = TAU * p * (s < 0.45 ? 1 : 0); return b; }); },
  over(pen, t, u, k) { const beat = t < 4.6 ? 0.5 + 0.5 * Math.sin(((t - 0.35) / 0.15) * TAU) : 0; diamond(pen, u, 0, 0, 0.25 + 0.012 * beat, I, k, 0.034); } };

/** A fresh set, in the order of the trainings. */
export const worlds = (): World[] => [finance, projects, meal, research, content, startups, leaders, education, tourism, robotics(), powerbi, data];

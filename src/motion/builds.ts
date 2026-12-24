/** What we build, in seven pictures from the same 24 bars. Each tells its story once, in three or four seconds, and rests. */
import { all, back, C, clamp, diamond, hop, lerp, link, mod, PI, put, slide, smooth, stroke, tint, type Bar, type Pen, type Place, type RGB, type XY } from "./bars";
import type { World } from "./worlds";

const E = C.emerald, I = C.ivory, D = C.moss, V = PI / 2;
const sheet = (pen: Pen, u: Place, x: number, y: number, w: number, h: number, c: RGB, k: number) => { if (k > 0.004) pen.shape([u.x + (x - w / 2) * u.s, u.y + (y - h / 2) * u.s, u.x + (x + w / 2) * u.s, u.y + (y - h / 2) * u.s, u.x + (x + w / 2) * u.s, u.y + (y + h / 2) * u.s, u.x + (x - w / 2) * u.s, u.y + (y + h / 2) * u.s], c, k); };
const frame = (pen: Pen, u: Place, x: number, y: number, w: number, h: number, c: RGB, k: number, t = 0.014) => { if (k > 0.004) pen.line([u.x + (x - w / 2) * u.s, u.y + (y - h / 2) * u.s, u.x + (x + w / 2) * u.s, u.y + (y - h / 2) * u.s, u.x + (x + w / 2) * u.s, u.y + (y + h / 2) * u.s, u.x + (x - w / 2) * u.s, u.y + (y + h / 2) * u.s], c, k, Math.max(1, t * u.s), true); };

// 1. Custom AI: letters come in from many sides, pass one open centre and go to the right desk
const LETTERS = [[11, 0], [3, 2], [7, 1]] as const, DESK = [-0.62, 0, 0.62], start = (e: number) => 0.25 + e * 1.15, way = (i: number): [XY, XY] => { const y = (i - 7) * 0.122; return [[-1.36, y], [-0.27, y * 0.2]]; };
const custom: World = {
  id: "custom", tale: 4.4, still: 4.4,
  bars: (t, u) => all((i) => {
    if (i < 15) { const [p, q] = way(i), e = LETTERS.findIndex((l) => l[0] === i), on = e < 0 ? 0 : smooth((t - start(e)) / 0.3); return link(u, p, q, 0.05, 0.03 + 0.028 * on, tint(D, E, on)); }
    const g = Math.floor((i - 15) / 3), k = ((i - 15) % 3) - 1, on = smooth((t - start(LETTERS.findIndex((l) => l[1] === g)) - 0.72) / 0.3); return link(u, [0.33, DESK[g] * 0.24 + k * 0.045], [0.94, DESK[g] + k * 0.1], 0.03, 0.034 + 0.03 * on, tint(D, E, on));
  }),
  over(pen, t, u, k) {
    DESK.forEach((y) => frame(pen, u, 1.17, y, 0.36, 0.3, tint(D, I, 0.3), k, 0.022));
    let beat = 0; LETTERS.forEach(([i, g], e) => {
      const s = t - start(e), [p, q] = way(i), a = smooth(s / 0.42), b = smooth((s - 0.42) / 0.3), c = back((s - 0.72) / 0.5, 0.8); if (s <= 0) return; beat = Math.max(beat, Math.sin(PI * clamp((s - 0.42) / 0.4)));
      const x = s < 0.42 ? lerp(p[0], q[0], a) : s < 0.72 ? lerp(q[0], 0.33, b) : lerp(0.33, 1.17, c), y = s < 0.42 ? lerp(p[1], q[1], a) : s < 0.72 ? lerp(q[1], DESK[g] * 0.24, b) : lerp(DESK[g] * 0.24, DESK[g], c); sheet(pen, u, x, y, 0.2, 0.14, I, k); stroke(pen, u, [x - 0.06, y - 0.02], [x + 0.06, y - 0.02], 0.014, C.fern, k); stroke(pen, u, [x - 0.06, y + 0.025], [x + 0.02, y + 0.025], 0.014, C.fern, k);
    });
    diamond(pen, u, 0.03, 0, 0.23 + 0.03 * beat, tint(E, I, beat * 0.6), k, 0.055);
  },
};

// 2. Machine learning: nine past months in two years, and three months to come
const LAST = [0.4, 0.48, 0.62, 0.82, 0.98, 0.88, 0.68, 0.5, 0.44], NOW = [0.48, 0.58, 0.76, 1.02, 1.2, 1.06, 0.82, 0.62, 0.55], NEXT = [0.66, 0.92, 1.28], X = (c: number) => -1.23 + c * 0.224, FLOOR = 0.74;
const learning: World = {
  id: "learning", tale: 3.4, still: 3.4,
  bars: (t, u) => all((i) => {
    if (i < 18) { const c = i >> 1, b = i % 2, h = Math.max(0.012, (b ? NOW : LAST)[c] * back((t - c * 0.09 - b * 0.05) / 0.5, 0.9)); return put(u, X(c) + (b ? 0.045 : -0.045), FLOOR - h / 2, V, h, 0.07, b ? E : D); }
    const j = (i - 18) >> 1, h = Math.max(0.012, NEXT[j] * back((t - 1.5 - j * 0.3) / 0.55, 1.1)); return put(u, X(9 + j) + (i % 2 ? 0.075 : -0.075), FLOOR - h / 2, V, h, 0.024, I);
  }),
  over(pen, t, u, k) { stroke(pen, u, [-1.38, FLOOR + 0.012], [1.38, FLOOR + 0.012], 0.014, D, k); NEXT.forEach((v, j) => { const h = v * back((t - 1.5 - j * 0.3) / 0.55, 1.1); if (t > 1.5 + j * 0.3) stroke(pen, u, [X(9 + j) - 0.087, FLOOR - h], [X(9 + j) + 0.087, FLOOR - h], 0.024, I, k); }); },
};

// 3. Automation: the bars run round step by step. One does not fit and goes to a person.
const HALF = 0.4, RAD = 0.62, ROUND = 4 * HALF + 2 * PI * RAD, GAP = ROUND / 22, OUT = 3;
/** A place on the loop: `s` is the way from the top left, clockwise. */
function loop(s: number): [number, number, number] {
  s = mod(s, ROUND); const cx = -0.31, arc = PI * RAD; if (s < 2 * HALF) return [cx - HALF + s, -RAD, 0]; s -= 2 * HALF;
  if (s < arc) { const a = s / RAD - V; return [cx + HALF + Math.cos(a) * RAD, Math.sin(a) * RAD, a + V]; } s -= arc; if (s < 2 * HALF) return [cx + HALF - s, RAD, PI]; s -= 2 * HALF; const a = s / RAD + V; return [cx - HALF + Math.cos(a) * RAD, Math.sin(a) * RAD, a + V];
}
const automation: World = {
  id: "automation", tale: 3.7, still: 3.7,
  bars(t, u) {
    const q = clamp((t - 0.2) / 0.42, 0, 8), beat = Math.floor(q) + (q >= 8 ? 0 : back(clamp((q % 1) / 0.75), 1.2)), odd = 6;
    return all((i) => {
      if (i === 22) return put(u, 1.13, 0.36, V, 0.46, 0.3, tint(D, I, 0.45)); if (i === 23) return put(u, 1.0, 0.64, 0, 0.72, 0.05, tint(D, I, 0.3));
      const at = (b: number) => { const [x, y, a] = loop((i + b) * GAP); return put(u, x, y, a, GAP * 0.72, 0.09, i === odd ? I : tint(D, E, 0.35 + 0.65 * smooth((t - 0.1) * 2))); };
      if (i !== odd || q <= OUT) return at(beat); return hop(at(OUT), put(u, 0.8, 0.565, 0, 0.26, 0.09, I), clamp((q - OUT) / 1.9), u.s * 0.5, -0.25, 2);
    });
  },
  over(pen, t, u, k) { const q = clamp((t - 0.2) / 0.42, 0, 8), see = smooth((q - OUT - 1.4) / 0.6); diamond(pen, u, 1.13, -0.08, 0.13 + 0.02 * see, tint(tint(D, I, 0.45), E, see), k, 0.05); },
};

// 4. AI applications: a question, an answer, and the line of the page it comes from
const LINES = [0.34, 0.4, 0.3, 0.38, 0.4, 0.26, 0.36], HIT = 4, lineY = (j: number) => -0.42 + j * 0.14;
const apps: World = {
  id: "apps", tale: 3.8, still: 3.8,
  bars(t, u) {
    const edge = tint(D, I, 0.3), ask = back(t / 0.5, 0.9), say = back((t - 2.15) / 0.5, 0.9), seek = (t - 0.55) / 0.19, grow = (x: number, y: number, w: number, h: number, p: number, side: number, c: RGB): Bar => put(u, x + (side * w * (1 - Math.max(p, 0.001))) / 2, y, 0, Math.max(0.001, w * p), h * clamp(p * 1.4), c, clamp(p * 6));
    const line = (x: number, y: number, w: number, p: number, c: RGB) => put(u, x - (w * (1 - p)) / 2, y, 0, Math.max(0.001, w * p), 0.042, c, clamp(p * 8));
    return [
      put(u, -0.42, -0.82, 0, 1.86, 0.035, edge), put(u, -0.42, 0.82, 0, 1.86, 0.035, edge), put(u, -1.33, 0, V, 1.67, 0.035, edge), put(u, 0.49, 0, V, 1.67, 0.035, edge), put(u, -0.98, -0.64, 0, 0.44, 0.06, E), put(u, -0.42, 0.62, 0, 1.52, 0.1, D),
      put(u, 0.78, 0, V, 1.36, 0.028, edge), put(u, 1.34, 0, V, 1.36, 0.028, edge), put(u, 1.06, -0.67, 0, 0.59, 0.028, edge), put(u, 1.06, 0.67, 0, 0.59, 0.028, edge),
      ...LINES.map((w, j) => { const run = Math.exp(-((seek - j) ** 2) * 2.2) * (seek < HIT + 0.2 || j === HIT ? 1 : 0), on = j === HIT ? smooth((seek - HIT + 0.6) / 0.8) : 0; return put(u, 0.86 + w / 2, lineY(j), 0, w, 0.04 + 0.03 * Math.max(on, run * 0.6), tint(tint(D, I, 0.15), on ? E : I, Math.max(on, run * 0.8))); }),
      grow(0.0, -0.36, 0.8, 0.2, ask, 1, I), line(-0.02, -0.36, 0.58, smooth((t - 0.3) / 0.3), C.fern),
      grow(-0.55, 0.12, 1.36, 0.46, say, -1, E), line(-0.6, 0.0, 1.06, smooth((t - 2.45) / 0.3), C.forest), line(-0.69, 0.12, 0.88, smooth((t - 2.7) / 0.3), C.forest), line(-0.87, 0.24, 0.52, smooth((t - 2.95) / 0.25), C.forest),
      link(u, [lerp(0.85, 0.15, smooth((t - 1.7) / 0.4)), lineY(HIT)], [0.85, lineY(HIT)], 0.02, 0.022, I, smooth((t - 1.65) * 8)),
    ];
  },
};

// 5. Integration: two combs slide into each other and lock
const integration: World = {
  id: "integration", tale: 3.6, still: 3.6,
  bars(t, u) {
    const e = 0.34 * back((t - 0.2) / 0.45, 1) + 0.33 * back((t - 0.75) / 0.45, 1) + 0.33 * back((t - 1.3) / 0.5, 1.2), pulse = (x: number) => Math.exp(-((((t - 1.9) * 1.9 - 1.3 - x) / 0.16) ** 2));
    return all((i) => { const left = i < 12, k = i % 12, side = left ? -1 : 1, spine = side * lerp(1.32, 0.64, e), c = left ? E : I; if (!k) return put(u, spine, 0, V, 1.72, 0.09, tint(c, left ? I : E, pulse(spine) * 0.8)); const y = -0.86 + k * 0.142 + (left ? 0 : 0.071), x = spine - side * 0.6; return put(u, x, y, 0, 1.08, 0.054, tint(c, left ? I : E, pulse(x) * 0.8)); });
  },
};

// 6. Data pipelines: three streams join, pass one gate and leave in order
const GATE = 0.06, DUE = 7;
const pipelines: World = {
  id: "pipelines", tale: 3.8, still: 3.8,
  bars(t, u) {
    const q = clamp((t - 0.25) / 0.44, 0, DUE), done = Math.floor(q) + (q >= DUE ? 0 : back(clamp((q % 1) / 0.85), 0.7)), tone = [D, tint(D, I, 0.4), tint(D, E, 0.5)];
    const on = (n: number, s: number): Bar => { const m = (n % 3) - 1, path = (d: number): XY => [GATE - d, m * 0.62 * smooth((d - 0.12) / 0.75)], p = path(s - 0.02), r = path(s + 0.02), at = path(s); return put(u, at[0], at[1], Math.atan2(p[1] - r[1], p[0] - r[0]), 0.21, 0.075, tone[n % 3], smooth((at[0] + 1.52) / 0.16)); };
    return [put(u, GATE, -0.53, V, 0.72, 0.07, I), put(u, GATE, 0.53, V, 0.72, 0.07, I), ...all((n) => { const d = n - done; if (d >= 0) return on(n, 0.14 + (d / 3) * 0.29); return slide(on(n, 0.14), put(u, 1.32 - n * 0.165, 0, V, 0.66, 0.08, E), back(clamp(-d), 0.4)); }, 22)];
  },
  over(pen, t, u, k) { const q = (t - 0.25) / 0.44, beat = q > 0 && q < DUE ? Math.sin(PI * (q % 1)) : 0; diamond(pen, u, GATE, 0, 0.135, tint(E, I, beat * 0.7), k, 0.032); },
};

// 7. Business software: a board with three columns, from to do to done
const COLS = [-0.93, 0, 0.93], SHADE = [D, I, E] as const, plan: { col: number; row: number }[][] = []; {
  const b = [all((i) => i, 7), all((i) => 7 + i, 5), all((i) => 12 + i, 7)], keep = () => { const s: { col: number; row: number }[] = []; b.forEach((c, col) => c.forEach((n, row) => (s[n] = { col, row }))); plan.push(s); };
  keep(); for (const [from, to] of [[1, 2], [0, 1], [0, 1]]) { b[to].push(b[from].shift()!); keep(); }
}
const software: World = {
  id: "software", tale: 3.6, still: 3.6,
  bars(t, u) {
    const step = clamp((t - 0.35) / 1.02, 0, 3), n = Math.min(2, Math.floor(step)), f = clamp((step - n) / 0.9), card = (s: { col: number; row: number }) => put(u, COLS[s.col], -0.55 + s.row * 0.196, 0, 0.76, 0.15, SHADE[s.col]);
    return [...COLS.map((x, i) => put(u, x - 0.17, -0.79, 0, 0.42, 0.07, i === 2 ? E : tint(D, I, 0.45))), put(u, -0.465, 0.02, V, 1.72, 0.016, D), put(u, 0.465, 0.02, V, 1.72, 0.016, D), ...all((i) => { const A = card(plan[n][i]), B = card(plan[n + 1][i]); return plan[n][i].col === plan[n + 1][i].col ? slide(A, B, back(clamp(f * 1.6 - 0.6), 1)) : hop(A, B, f, u.s * 0.55, 0.12, 2); }, 19)];
  },
};

export const builds = (): World[] => [custom, learning, automation, apps, integration, pipelines, software];

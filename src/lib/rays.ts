/** The emblem as code. A ray's thickness depends on its bearing: heaviest at the horizontal, thinning clockwise. */
export const R0 = 142.5, DIAMOND = 60, CARD = 81.5;
export const W_OUT = [18.5, 14.7, 12.7, 11.6, 10.4, 9, 7.5, 6.4, 6.5, 6.9, 7.4, 8.1];
export const W_IN = [18.5, 7.6, 7, 6.6, 6.3, 5.9, 7.5, 5.2, 5.2, 5.3, 5.5, 6.2];
const f = (v: number) => (Math.round(v * 100) / 100).toString();
const rad = (d: number) => (d * Math.PI) / 180;

/** Thickness (as a fraction of the radius) for any bearing in degrees. */
export function weight(deg: number, table = W_OUT) {
  const k = ((((deg - 90) % 180) + 180) % 180) / 15;
  const i = Math.floor(k) % 12;
  return (table[i] + (i === 11 ? 0 : table[(i + 1) % 12] - table[i]) * (k - Math.floor(k))) / R0;
}
/** The 24 rays of the emblem as polygon points, for a circle of radius `r` centred on 0,0. */
export function emblem(r = 100): string[] {
  const s = r / R0;
  return Array.from({ length: 24 }, (_, i) => {
    const t = rad(90 + i * 15), u = [Math.sin(t), -Math.cos(t)], n = [-u[1], u[0]], k = i % 12, wo = W_OUT[k] / 2, wi = W_IN[k] / 2;
    const at = (a: number, b: number) => [a * u[0] + b * n[0], a * u[1] + b * n[1]];
    let p: number[][];
    if (i % 6 === 0) p = [at(CARD, -wi), at(R0, -wo), at(R0, wo), at(CARD, wi)];
    else {
      const rin = DIAMOND / (Math.abs(u[0]) + Math.abs(u[1])), g = (q: number[]) => Math.sign(u[0]) * q[0] + Math.sign(u[1]) * q[1] - DIAMOND;
      const cut = (sg: number) => { const o = at(R0, sg * wo), q = at(rin, sg * wi), h = g(o) / (g(o) - g(q)); return [o, [o[0] + (q[0] - o[0]) * h, o[1] + (q[1] - o[1]) * h]]; };
      const [o1, i1] = cut(-1), [o2, i2] = cut(1);
      p = [i1, o1, o2, i2];
    }
    return p.map(([x, y]) => f(x * s) + "," + f(y * s)).join(" ");
  });
}
function bar(x: number, y: number, deg: number, len: number, w0: number, w1: number) {
  const t = rad(deg), u = [Math.sin(t), -Math.cos(t)], n = [-u[1], u[0]];
  return "M" + [[0, -w0 / 2], [len, -w1 / 2], [len, w1 / 2], [0, w0 / 2]].map(([a, b]) => f(x + u[0] * a + n[0] * b) + " " + f(y + u[1] * a + n[1] * b)).join("L") + "Z";
}
/** Labs figure: a grid of short rays, each pointing away from one focus. */
export function field(W: number, H: number, fx: number, fy: number, step = 28, len = 18) {
  let d = "";
  for (let y = step / 2, j = 0; y < H + step; y += step, j++) for (let x = (j % 2 ? 0 : step / 2); x < W + step; x += step) {
    const dx = x - fx, dy = y - fy; if (Math.abs(dx) + Math.abs(dy) < step * 2.1) continue;
    const deg = (Math.atan2(dx, -dy) * 180) / Math.PI, w = weight(deg) * len * 3.1, t = rad(deg);
    d += bar(x - (Math.sin(t) * len) / 2, y + (Math.cos(t) * len) / 2, deg, len, w * 0.62, w);
  }
  return d;
}
/** Advisory figure: long rays that meet at an open centre. */
export function converge(W: number, H: number, cx: number, cy: number, open: number, rays = 48) {
  let d = ""; const reach = Math.hypot(Math.max(cx, W - cx), Math.max(cy, H - cy)) + 20;
  for (let k = 0; k < rays; k++) {
    const deg = (k * 360) / rays, t = rad(deg), s = Math.abs(Math.sin(t)), c = Math.abs(Math.cos(t)), card = deg % 90 === 0, st = card ? open * 1.36 : open / (s + c), w = weight(deg) * 0.8;
    d += bar(cx + Math.sin(t) * st, cy - Math.cos(t) * st, deg, reach - st, w * st * 1.15, w * reach);
  }
  return d;
}
/** Academy figure: quarter emblems set side by side, each larger than the last. */
export function growth(sizes: number[], base: number, gap = 12) {
  let d = "", x = 0;
  for (const r of sizes) {
    for (let k = 0; k <= 12; k++) {
      const deg = 270 + k * 15, t = rad(deg), s = Math.abs(Math.sin(t)), c = Math.abs(Math.cos(t)), card = k % 6 === 0, st = card ? r * 0.57 : (r * 0.42) / (s + c), w = weight(deg) * r, half = k === 0 || k === 12;
      d += bar(x + r + Math.sin(t) * st, base - Math.cos(t) * st - (half ? w / 4 : 0), deg, r - st, w * (half ? 0.5 : 0.62), w * (half ? 0.5 : 1));
    }
    x += r * 2 + gap;
  }
  return { d, width: x - gap };
}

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

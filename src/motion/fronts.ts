/** The picture on the website that builds itself, one for each kind of business. It is always the same 24 bars, on Forest.
    A picture is 2.8 units wide and 1.16 high. */
import { all, C, put, ray, stroke, tint, type Bar, type Pen, type Place, type RGB } from "./bars";

const E = C.emerald, I = C.ivory, D = C.moss, V = Math.PI / 2, dim = tint(D, E, 0.35);
/** a hotel: the sun comes up over a lake */
const WATER = [[0.42, 0.33, 1.05], [0.42, 0.405, 0.78], [0.42, 0.48, 0.5], [-0.82, 0.33, 0.62], [-1.06, 0.405, 0.36], [-0.6, 0.48, 0.42], [1.2, 0.33, 0.3], [1.08, 0.48, 0.34], [-0.25, 0.405, 0.22], [-1.2, 0.48, 0.2]];
const hotel = (u: Place): Bar[] => all((i) => { if (i < 13) return ray(u.x + 0.42 * u.s, u.y + 0.2 * u.s, 0.7 * u.s, 180 + i * 15, E); if (i === 13) return put(u, 0, 0.255, 0, 2.72, 0.022, I); const [x, y, l] = WATER[i - 14]; return put(u, x, y, 0, l, 0.034, i < 17 ? E : dim); });
/** a shop: two shelves, goods in groups */
const GOODS: [n: number, w: number, h: number, c: RGB][][] = [[[3, 0.13, 0.42, E], [2, 0.25, 0.22, I], [4, 0.085, 0.34, dim], [2, 0.19, 0.44, E]], [[2, 0.28, 0.3, dim], [4, 0.1, 0.4, I], [2, 0.21, 0.2, E], [3, 0.14, 0.36, dim]]];
const stand = GOODS.flatMap((row, r) => { const wide = row.reduce((s, [n, w]) => s + n * w, 0), gap = (2.5 - wide) / (11 + 3 * 1.6); let x = -1.25; return row.flatMap(([n, w, h, c]) => { const a = all(() => { const at = x + w / 2; x += w + gap; return { x: at, r, w, h, c }; }, n); x += gap * 1.6; return a; }); });
const shop = (u: Place): Bar[] => [put(u, 0, -0.03, 0, 2.72, 0.045, D), put(u, 0, 0.53, 0, 2.72, 0.045, D), ...stand.map((g) => put(u, g.x, (g.r ? 0.5 : -0.06) - g.h / 2, V, g.h, g.w, g.c))];
/** a school: an open book */
const LONG = [0.62, 1.06, 1.0, 1.06, 0.94, 1.06, 1.02, 0.5, 1.06, 0.98, 1.06, 0.7];
const school = (u: Place): Bar[] => all((i) => { const left = i < 12, j = i % 12, l = left ? LONG[j] : LONG[11 - j], y = -0.45 + j * 0.0815, a = left ? 0.085 : -0.085, x0 = left ? -1.2 : 0.12; return put(u, x0 + (l / 2) * Math.cos(a), y + Math.sin(a) * (l / 2) + (left ? 0 : 0.09), a, l, left && !j ? 0.06 : 0.034, left && !j ? I : j % 4 === 1 ? E : dim); });
/** a clinic: a plus sign */
const clinic = (u: Place): Bar[] => all((i) => { const j = i % 12, l = j > 3 && j < 8 ? 0.52 : 0.17; return put(u, (i < 12 ? -1 : 1) * (l / 2 + 0.018), -0.5 + j * 0.0909, 0, l, 0.052, j > 3 && j < 8 ? E : tint(D, E, 0.6)); });
/** an organization: a field that grows from project to project */
const ngo = (u: Place): Bar[] => all((i) => { const p = Math.floor(i / 3), h = 0.24 + p * 0.093, x = -1.24 + p * 0.315, y = 0.47, c = p === 7 ? I : E, leaf = (side: number) => { const l = h * 0.46, a = side * 0.62; return put(u, x + side * (l / 2) * Math.cos(0.62) + side * 0.015, y - h * 0.6 - (l / 2) * Math.sin(0.62), -a, l, 0.05, c); }; return i % 3 === 0 ? put(u, x, y - h / 2, V, h, 0.034, tint(D, E, 0.45)) : leaf(i % 3 === 1 ? -1 : 1); });

export const FRONTS = [hotel, shop, school, clinic, ngo];
export const frontOver = (pen: Pen, u: Place, kind: number, k = 1) => { if (kind === 4) stroke(pen, u, [-1.4, 0.485], [1.4, 0.485], 0.022, D, k); };
/** The size of a picture in a box. */
export const inBox = (x: number, y: number, w: number, h: number): Place => ({ x: x + w / 2, y: y + h / 2, s: Math.min(w / 2.95, h / 1.26) });

/** Eight sectors, three bars each: 24. The same bars that make the emblem make a stack of coins, an open book, a seedling, a cross, three columns,
    a triangle, a person and a market stall. A picture is about 2 units wide and high. */
import { all, C, PI, put, tint, type Bar, type Place, type RGB } from "./bars";

type Row = readonly [x: number, y: number, a: number, len: number, w: number];
const V = PI / 2;
/** In the order of the sectors on the page. The second bar of each is the heavy one. */
const THREE: readonly (readonly Row[])[] = [
  [[-0.08, 0.5, 0, 1.24, 0.3], [0.12, 0.08, 0, 1.24, 0.3], [-0.03, -0.34, 0, 1.24, 0.3]],                    // coins
  [[-0.47, 0.36, 0.24, 0.92, 0.24], [0.47, 0.36, -0.24, 0.92, 0.24], [0, -0.36, V, 0.72, 0.12]],              // an open book, and what rises from it
  [[-0.36, -0.12, 0.72, 0.84, 0.2], [0, 0.26, V, 1.16, 0.15], [0.4, -0.42, -0.72, 0.9, 0.26]],                // a seedling
  [[0, -0.16, V, 1.04, 0.34], [0, -0.16, 0, 1.04, 0.34], [0, 0.72, 0, 1.3, 0.12]],                            // a cross above a line of the record
  [[-0.52, 0, V, 1.36, 0.24], [0, 0, V, 1.36, 0.24], [0.52, 0, V, 1.36, 0.24]],                               // columns
  [[-0.37, -0.02, -1.047, 1.06, 0.2], [0, 0.6, 0, 1.46, 0.2], [0.37, -0.02, 1.047, 1.06, 0.2]],               // three that hold each other
  [[0, -0.44, 0, 0.46, 0.46], [0, 0.2, 0, 1.2, 0.4], [0, 0.7, 0, 1.5, 0.12]],                                 // a person behind a desk
  [[-0.52, 0.28, V, 0.96, 0.16], [0, -0.38, 0, 1.6, 0.34], [0.52, 0.28, V, 0.96, 0.16]],                      // a market stall
];
export const SECTORS = THREE.length;
/** The three bars of sector `k`. */
export const three = (u: Place, k: number, dark: RGB = C.forest, light: RGB = C.fern): Bar[] => THREE[k].map(([x, y, a, l, w], j) => put(u, x, y, a, l, w, j === 1 ? light : dark));
/** All 24, each sector in its own place. */
export const sectors = (places: readonly Place[], dark?: RGB, light?: RGB): Bar[] => all((i) => three(places[Math.floor(i / 3)], Math.floor(i / 3), dark, light)[i % 3]);
export const pale = tint(C.stone, C.sand, 0.3);

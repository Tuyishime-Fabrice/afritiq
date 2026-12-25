/** No picture is cut off at its edge: every scene is measured at every moment of its story, with the bars in the air as well. */
import test from "node:test";
import assert from "node:assert/strict";
import { clamp, draw } from "../../src/motion/bars.ts";
import { builds } from "../../src/motion/builds.ts";
import { topic, TOPICS } from "../../src/motion/topics.ts";
import { NOBODY, worlds } from "../../src/motion/worlds.ts";

const u = { x: 0, y: 0, s: 100 };
/** A pen that only remembers how far it went. What is nearly invisible does not count. */
const measure = (paint) => { const far = { left: 0, right: 0, top: 0, bottom: 0 }, see = (p, k, half = 0) => { if (k > 0.1) for (let i = 0; i < p.length; i += 2) { far.left = Math.max(far.left, half - p[i]); far.right = Math.max(far.right, half + p[i]); far.top = Math.max(far.top, half - p[i + 1]); far.bottom = Math.max(far.bottom, half + p[i + 1]); } }; paint({ shape: (p, _c, k) => see(p, k), line: (p, _c, k, w) => see(p, k, w / 2) }); return far; };
const inside = (far, wide, high, what) => { for (const [side, v] of Object.entries(far)) { const room = side === "left" || side === "right" ? wide : high; assert.ok(v <= room, `${what}: cut off at the ${side}, ${v.toFixed(0)} of ${room}`); } };

for (const [name, set] of [["the twelve small worlds", worlds()], ["the seven pictures of what we build", builds()]]) test(`${name} stay inside their picture while they tell their story`, () => {
  for (const w of set) { w.start?.(); let t = 0; for (let n = 0; n < 60 * 45; n++) { const busy = w.tick ? w.tick(1 / 60, NOBODY) : t < w.tale; t = Math.min(w.tale, t + 1 / 60); inside(measure((pen) => { draw(pen, w.bars(t, u, NOBODY), { x: 0, y: 0, far: 380 }); w.over?.(pen, t, u, 1, NOBODY); }), 152.5, 99, `${w.id} after ${(n / 60).toFixed(2)} s`); if (!busy) break; } }
});
test("the late task can be pulled to its end, and the plan still fits", () => {
  const w = worlds().find((x) => x.id === "projects"); for (let v = 0; v <= 1.001; v += 0.05) for (const before of [0, v, 1]) { const hands = { ...NOBODY, on: 1, pull: v, was: () => ({ x: 0, y: 0, pull: before }) }; inside(measure((pen) => { draw(pen, w.bars(w.tale, u, hands), { x: 0, y: 0, far: 380 }); }), 152.5, 99, `pulled to ${v.toFixed(2)}`); }
});
test("the robot arm keeps inside its picture wherever a visitor steers it", () => {
  for (const [x, y] of [[-1.4, -0.95], [1.4, -0.95], [0.3, -0.95], [-1.4, 0.85], [1.4, 0.85], [-0.6, -0.95]]) { const w = worlds().find((v) => v.id === "robotics"); w.start(); for (let n = 0; n < 240; n++) { w.tick(1 / 60, { ...NOBODY, on: 1, x, y }); inside(measure((pen) => { draw(pen, w.bars(0, u, NOBODY), { x: 0, y: 0, far: 380 }); w.over(pen, 0, u, 1, NOBODY); }), 152.5, 99, `steered to ${x}, ${y}`); } }
});
test("the small pictures of the consultancy topics are whole, before, after and on the way", () => {
  for (let k = 0; k < TOPICS; k++) for (let t = 0; t <= 1.001; t += 0.02) inside(measure((pen) => draw(pen, topic(u, k, (j) => clamp(t * 1.25 - 0.25 * (j / 3))), { x: 0, y: 0, far: 400 })), 106, 80, `topic ${k + 1} at ${t.toFixed(2)}`);
});

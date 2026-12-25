/** The bars on the screen are the rays of the logo. These checks hold them against the logo files and against the promise that there are always 24. */
import test from "node:test"; import assert from "node:assert/strict"; import { readFileSync, readdirSync } from "node:fs";
import { C, corners, emblem, fly } from "../../src/motion/bars.ts"; import * as P from "../../src/motion/pictures.ts"; import { NOBODY, worlds } from "../../src/motion/worlds.ts"; import { builds } from "../../src/motion/builds.ts"; import { drop, heap, ranks, rise } from "../../src/motion/order.ts"; import { TOPICS, topic } from "../../src/motion/topics.ts"; import { FRONTS } from "../../src/motion/fronts.ts"; import { sectors } from "../../src/motion/sectors.ts"; import { parts as divisions } from "../../src/motion/divisions.ts";
/** Corner points of every part of a path that uses only M, H, V, straight lines and Z. */
const parts = (d) => d.split("Z").filter(Boolean).map((s) => { const p = []; let x = 0, y = 0; for (const [, c, v] of s.matchAll(/([MHV])([^MHV]*)/g)) { const n = v.trim().split(/[\s,]+/).map(Number); if (c === "H") p.push([(x = n[0]), y]); else if (c === "V") p.push([x, (y = n[0])]); else for (let i = 0; i < n.length; i += 2) p.push([(x = n[i]), (y = n[i + 1])]); } return p; });
const path = (file) => /<path fill="#07E476" d="([^"]+)"/i.exec(readFileSync(file, "utf8"))[1];
const u = { x: 0, y: 0, s: 100 }, sound = (bars, what) => { assert.equal(bars.length, 24, `${what}: ${bars.length} bars`); for (const b of bars) assert.ok([b.x, b.y, b.a, b.k, ...b.q, ...b.c].every(Number.isFinite), `${what}: a bar has no place`); };

test("the resting emblem is the logo: 24 rays, no corner further off than a third of a percent", () => {
  const logo = parts(path("public/brand/afritiq-compact-on-dark.svg")), mine = emblem(112, 112, 112, C.emerald); assert.equal(logo.length, 24);
  for (const ray of logo) {
    const off = mine.map((b) => { const c = corners(b); return Math.max(...ray.map(([x, y]) => Math.min(...[0, 2, 4, 6].map((i) => Math.hypot(c[i] - x, c[i + 1] - y))))); });
    assert.ok(Math.min(...off) < 112 * 0.0034, `a ray is ${Math.min(...off).toFixed(2)} of 112 away from the logo`);
  }
});
test("the icon that fills in the browser tab is the icon file", () => assert.ok(readFileSync("src/motion/reader.ts", "utf8").includes(`"${path("public/favicon.svg")}"`)));
test("every picture of the story uses the same 24 bars, at every moment", () => {
  for (let t = 0; t <= 1; t += 0.05) for (const q of P.QUESTIONS.keys()) { sound(P.network(u, t, q), "network"); sound(P.website(u, t, t * 4.4), "website"); sound(P.comb(u, t), "chart"); sound(P.steps(u, t * 12), "steps"); sound(P.wheel({ x: 0, y: 0, r: 100, base: 0 }, t * 360, C.fern, C.stone), "wheel"); sound(fly(P.tangle(u), P.plan(u), t, u), "flight"); }
  sound(P.clock(u, 100, { h: 10, m: 10, s: 36 }), "clock");
});
test("twelve worlds, each with 24 bars from its first to its last moment, in the order of the trainings", () => {
  const all = worlds(), files = readdirSync("src/content/trainings/en").map((f) => readFileSync(`src/content/trainings/en/${f}`, "utf8")); assert.equal(all.length, 12); assert.equal(files.length, 12);
  all.forEach((w, i) => {
    const file = files.find((f) => new RegExp(`^order: ${i + 1}$`, "m").test(f)); assert.ok(file, `there is no training number ${i + 1}`); assert.match(file, new RegExp(`^scene: ${w.id}$`, "m"));
    w.start?.(); for (let t = 0; t <= w.tale + 0.01; t += 0.1) { if (w.tick) for (let j = 0; j < 6; j++) w.tick(1 / 60, NOBODY); sound(w.bars(t, u, NOBODY), w.id); }
  });
});
test("the pictures on the other pages are made of 24 bars too", () => {
  FRONTS.forEach((f, i) => sound(f(u), `website ${i}`)); sound(sectors(Array.from({ length: 8 }, (_, i) => ({ x: i * 50, y: 0, s: 20 }))), "sectors"); sound(divisions(0, 0, 100, 0.4, [1, 0, 0.5]), "divisions");
  for (const w of builds()) { w.start?.(); for (let t = 0; t <= w.tale + 0.01; t += 0.1) { if (w.tick) for (let j = 0; j < 6; j++) w.tick(1 / 60, NOBODY); sound(w.bars(t, u, NOBODY), w.id); } }
});
test("the robot arm finishes the emblem by itself, also when a visitor steers it", () => {
  for (const hands of [NOBODY, { ...NOBODY, on: 1, x: 0.4, y: -0.3 }]) { const w = worlds().find((x) => x.id === "robotics"); w.start(); let s = 0; while (w.tick(1 / 60, s < 600 ? hands : NOBODY) && ++s < 60 * 60); assert.ok(s < 60 * 45, `still building after ${Math.round(s / 60)} seconds`); }
});
test("on Consultancy the heap and the order are the same 24 bars, and the order never reaches the words", () => {
  const A = heap(u); for (const edge of [undefined, 500, 620]) for (const wide of [340, 1180, 1500]) { const f = { left: 40, right: 40 + wide, base: 560, top: 30, ...(edge && wide > 900 ? { edge, low: 150 } : {}) }, B = ranks(f); sound(B, "order");
    if (f.edge) for (const b of B) if (b.x < edge) assert.ok(f.base - (b.y - Math.abs(b.q[2] - b.q[0]) / 2) <= 152, `a bar stands in the words at ${Math.round(b.x)}`);
    for (let t = 0; t <= 1; t += 0.1) { sound(A.map((a, i) => rise(a, B[i], t, 100, i)), "combing"); sound(A.map((a, i) => drop(a, t, 100, i)), "falling"); } }
  for (let k = 0; k < TOPICS; k++) for (let t = 0; t <= 1; t += 0.25) assert.equal(topic(u, k, () => t).length * TOPICS, 24);
});

/** The robot arm of the page "not found": it hangs from a rail, so its elbow stays below it, and inside the picture. */
import test from "node:test";
import assert from "node:assert/strict";
import { joints, robot, spot } from "../../src/motion/search.ts";

const RAIL = -0.86, EDGE = 1.43;
const see = (arm, what) => { const { e } = joints(arm.pose); assert.ok(e[1] > RAIL + 0.08, `${what}: the elbow is above the rail (${e[1].toFixed(2)})`); assert.ok(Math.abs(e[0]) < EDGE, `${what}: the elbow leaves the picture (${e[0].toFixed(2)})`); };

test("the arm reaches every page from every other page, and its elbow never rises above the rail", () => {
  for (let from = 0; from < 9; from++) for (let to = 0; to < 9; to++) {
    const arm = robot(); arm.jump(from); see(arm, `at ${from}`); arm.send(to); let steps = 0; while (arm.tick(1 / 60)) { see(arm, `${from} to ${to}, step ${steps}`); assert.ok(++steps < 600, "it never arrives"); }
    assert.equal(arm.at, to); assert.equal(arm.pose.lift[to], 1); assert.equal(arm.pose.lift.filter((l) => l > 0).length, 1); assert.ok(Math.abs(arm.pose.x - spot(to)) < 0.001);
  }
});
test("the arm also stays below its rail when it is sent elsewhere on the way", () => {
  for (let from = 0; from < 9; from++) for (let late = 5; late < 60; late += 9) { const arm = robot(); arm.jump(from); arm.send((from + 5) % 9); let n = 0; while (arm.tick(1 / 60)) { if (++n === late) arm.send((from + 3) % 9); see(arm, `from ${from}, sent on after ${late} steps`); assert.ok(n < 900); } assert.equal(arm.at, (from + 3) % 9); }
});
test("at the start the arm hangs empty, below its rail", () => { see(robot(), "at the start"); });

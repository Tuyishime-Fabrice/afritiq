// The twelve trainings: what the dial, the departure board and the training pages rely on.
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { test } from "node:test";
import { OFF, STEP, wheel } from "../../src/motion/pictures.ts";
import { C } from "../../src/motion/bars.ts";
import { worlds } from "../../src/motion/worlds.ts";
import { fmtDates, numbered, shortDate, shortPlace, tel } from "../../src/lib/site.ts";
import { mode } from "../../src/lib/intakes.ts";
import { languages } from "../../src/copy/languages.mjs";

const read = (lang) => readdirSync(new URL(`../../src/content/trainings/${lang}/`, import.meta.url)).filter((f) => f.endsWith(".md")).map((f) => { const s = readFileSync(new URL(`../../src/content/trainings/${lang}/${f}`, import.meta.url), "utf8"), one = (k) => s.match(new RegExp(`^${k}: "?(.*?)"?$`, "m"))?.[1]; return { slug: f.slice(0, -3), order: +one("order"), name: one("name"), short: one("short"), scene: one("scene") }; });

for (const lang of languages) test(`the twelve trainings (${lang})`, () => {
  const all = read(lang).sort((a, b) => a.order - b.order), scenes = worlds().map((w) => w.id);
  assert.deepEqual(all.map((t) => t.order), Array.from({ length: 12 }, (_, i) => i + 1), "twelve trainings, numbered 1 to 12");
  assert.equal(new Set(all.map((t) => t.name)).size, 12);
  for (const t of all) {
    assert.ok([...t.short].length <= 24, `"${t.short}" is longer than the 24 flaps of the departure board`);
    let line = 0, lines = 1; for (const w of t.short.split(" ")) { const n = [...w].length; assert.ok(n <= 16, `"${w}" does not fit on a narrow phone`); if (line && line + 1 + n > 16) { lines++; line = n; } else line += (line ? 1 : 0) + n; } assert.ok(lines <= 2, `"${t.short}" needs more than two lines on a narrow phone`);
  }
  assert.deepEqual(all.map((t) => t.scene), scenes, "every training has its own small world, in the same order");
});
test("the dial lights exactly the two rays of a training", () => {
  for (let k = 0; k < 12; k++) for (const base of [0, -90]) { const lit = wheel({ x: 0, y: 0, r: 100, base }, -(STEP * k + OFF), C.emerald, C.moss).map((b, i) => (b.c[1] === C.emerald[1] ? i : -1)).filter((i) => i >= 0); assert.deepEqual(lit, [2 * k, 2 * k + 1]); }
});
test("places on the departure board fit on 13 flaps too, and end with a whole word", () => {
  for (const [place, short] of [["Online", "Online"], ["Dar es Salaam", "Dar es Salaam"], ["Kigali, Rwanda", "Kigali"], ["Kigali (Kimihurura)", "Kigali"], ["University of Example", "University of"], ["Llanfairpwllgwyngyll", "Llanfairpwllg"]]) assert.equal(shortPlace(place), short);
});
test("a telephone number can be dialled, a registration number has its name, and search engines know how a course is given", () => {
  assert.equal(tel("+44 (0)20 7946 0000"), "tel:+442079460000"); assert.equal(numbered("Number", "[Company registration number]"), "[Company registration number]"); assert.equal(numbered("Number", "123"), "Number 123");
  for (const [format, word] of [["Online", "Online"], ["In person", "Onsite"], ["Hybrid", "Blended"], ["In person or online", "Blended"]]) assert.equal(mode(format), word);
});
test("days on the departure board fit on 13 flaps", () => {
  for (const lang of ["en", "fr"]) for (let m = 0; m < 12; m++) { const d = shortDate(new Date(Date.UTC(2027, m, 28)), lang); assert.ok([...d].length <= 13 && d.endsWith("2027"), `${lang}: ${d}`); }
  assert.equal(shortDate(new Date("2027-03-14T00:00:00Z")), "14 Mar 2027"); assert.equal(fmtDates(new Date("2027-03-15T00:00:00Z"), new Date("2027-03-19T00:00:00Z")), "15–19 March 2027"); assert.match(fmtDates(new Date("2027-02-28T00:00:00Z"), new Date("2027-03-04T00:00:00Z")), /^28 February\s–\s4 March 2027$/);
});

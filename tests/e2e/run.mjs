/** Browser checks against the built site. Usage: npm run build && npm run test:e2e
    Every part has a server of its own, and as many parts run at once as the computer has cores. One part alone: PART=forms npm run test:e2e
    Set BROWSER_CHANNEL=chrome to use an installed Chrome, or BROWSER_PATH to name the program. */
import { spawn } from "node:child_process"; import { availableParallelism } from "node:os";

const PARTS = [["inner", 4], ["home", 2], ["forms", 2], ["still", 1], ["moving", 1], ["pages", 2], ["facts", 1], ["ask", 1]].flatMap(([name, n]) => Array.from({ length: n }, (_, i) => [name, `${i + 1}/${n}`])), want = process.env.PART, list = PARTS.map(([name, share], i) => ({ name, share, port: 4399 + i })).filter((p) => !want || p.name === want);
if (!list.length) { console.log(`There is no part "${want}". Choose from: ${[...new Set(PARTS.map(([name]) => name))].join(", ")}`); process.exit(1); }
let bad = 0; const from = Date.now(), todo = [...list];
const one = ({ name, share, port }) => new Promise((ok) => {
  let text = ""; const start = Date.now(), c = spawn(process.execPath, [new URL(`./${name}.mjs`, import.meta.url).pathname], { env: { ...process.env, PORT: String(port), SHARE: share } }); for (const o of [c.stdout, c.stderr]) o.on("data", (d) => (text += d));
  c.on("close", (code) => { if (code) bad++; console.log(`-- ${name}${share === "1/1" ? "" : ` ${share}`}, ${Math.round((Date.now() - start) / 1000)} s\n${text.trim()}`); ok(); });
});
await Promise.all(Array.from({ length: Math.max(2, availableParallelism()) }, async () => { while (todo.length) await one(todo.shift()); }));
console.log(bad ? `\n${bad} of ${list.length} parts failed` : `\nAll browser checks passed in ${Math.round((Date.now() - from) / 1000)} s`); process.exit(bad ? 1 : 0);

/** Starts the field behind the titles of the pages about AI and about our products. One wave turns the bars into line when the page opens. After
    that they answer: to the pointer or finger, to a tap with a wave, and to the scroll. At rest nothing is drawn. */
import { C, clamp, css, lerp, PI, rnd, smooth, tint } from "./bars";
import { along, cells, DIM, wide } from "./filings";
import { moves, onMoves, stage } from "./stage";

interface Cell { x: number; y: number; a: number; v: number; due: number }
const L = 18, ink = Array.from({ length: L }, (_, i) => { const v = i / (L - 1); return css(v < 0.25 ? tint(C.forest, DIM, v * 4) : tint(DIM, C.emerald, (v - 0.25) / 0.75)); });
document.querySelectorAll<HTMLElement>("[data-filings]").forEach((root) => {
  const pole = root.querySelector<HTMLElement>(".pole")!, narrow = matchMedia("(max-width:60rem)"), rest = { x: 0, y: 0, k: 1 }, hand = { x: 0, y: 0, k: 0 }, lots: number[][] = ink.map(() => []);
  let goal = 0, tx = 0, ty = 0, step = 56, grid: Cell[] = [], home = 0, edge = 0, t = 0, wave = -9, wx = 0, wy = 0;
  const s = stage(root.querySelector("canvas")!, (S, dt) => {
    if (!moves()) return false; t += dt; const f = 1 - Math.exp(-dt * 16), age = t - wave, tall = narrow.matches; hand.x = lerp(hand.x, tx, f); hand.y = lerp(hand.y, ty, f); hand.k += clamp(goal - hand.k, -dt * 1.5, dt * 3); rest.y = home + scrollY * 0.3;
    let busy = hand.k !== goal || Math.hypot(tx - hand.x, ty - hand.y) > 0.4 || age < 1.8 || t < 1.6; for (const l of lots) l.length = 0; const pull = { ...hand, k: hand.k * 1.7 };
    for (const c of grid) {
      const since = t - c.due; if (since <= 0) continue; const d = Math.hypot(c.x - rest.x, c.y - rest.y), e = Math.hypot(c.x - hand.x, c.y - hand.y);
      let q = along(c.x, c.y, rest, pull) - c.a; q -= PI * Math.round(q / PI); c.v += (q * 130 - c.v * 13) * dt; c.a += c.v * dt; if (Math.abs(q) > 0.004 || Math.abs(c.v) > 0.02) busy = true;
      const hit = age < 1.8 ? Math.exp(-(((Math.hypot(c.x - wx, c.y - wy) - age * 950) / 75) ** 2)) : 0, open = smooth((d - step * 1.2) / (step * 0.6)) * (1 - hand.k * (1 - smooth((e - step * 0.9) / (step * 0.6))));
      const v = smooth(since / 0.3) * open * (tall ? smooth((c.y - edge) / 70) : smooth((c.x - edge) / 170)) * (0.25 + 0.75 * clamp(Math.max(Math.exp(-d / (tall ? 260 : 420)), hand.k * Math.exp(-e / 300)) + 0.7 * hit)); if (v < 0.04) continue;
      const l = step * 0.25 * (1 + 0.35 * hit), w = (wide(c.a, step) / 2) * (1 + 0.5 * hit), ux = Math.cos(c.a), uy = Math.sin(c.a); lots[Math.round(v * (L - 1))].push(c.x - ux * l + uy * w, c.y - uy * l - ux * w, c.x + ux * l + uy * w, c.y + uy * l - ux * w, c.x + ux * l - uy * w, c.y + uy * l + ux * w, c.x - ux * l - uy * w, c.y - uy * l + ux * w);
    }
    lots.forEach((p, i) => { if (!p.length) return; S.g.fillStyle = ink[i]; S.g.beginPath(); for (let j = 0; j < p.length; j += 8) { S.g.moveTo(p[j], p[j + 1]); S.g.lineTo(p[j + 2], p[j + 3]); S.g.lineTo(p[j + 4], p[j + 5]); S.g.lineTo(p[j + 6], p[j + 7]); S.g.closePath(); } S.g.fill(); });
    return busy;
  }, () => {
    const b = root.getBoundingClientRect(), p = pole.getBoundingClientRect(); rest.x = p.left - b.left + p.width / 2; home = rest.y = p.top - b.top + p.height / 2; edge = narrow.matches ? p.top - b.top - 10 : p.left - b.left - 90; const fresh = t < 0.1; step = narrow.matches ? 42 : 56;
    grid = cells(s.w, s.h, step).map((c, i) => { const a = along(c.x, c.y, rest); return { ...c, a: fresh ? a + (rnd(i, 3) - 0.5) * 2.6 : a, v: 0, due: fresh ? Math.hypot(c.x - rest.x, c.y - rest.y) / 1500 + rnd(i, 4) * 0.08 : 0 }; });
  });
  const near = (x: number, y: number) => { const b = root.getBoundingClientRect(); tx = x - b.left; ty = y - b.top; if (hand.k === 0) { hand.x = tx; hand.y = ty; } goal = 1; s.wake(); }, away = () => { goal = 0; s.wake(); };
  root.addEventListener("pointermove", (e) => { if (e.pointerType !== "touch") near(e.clientX, e.clientY); }, { passive: true }); root.addEventListener("pointerleave", away);
  root.addEventListener("touchmove", (e) => near(e.touches[0].clientX, e.touches[0].clientY), { passive: true }); root.addEventListener("touchend", away); root.addEventListener("touchcancel", away);
  root.addEventListener("pointerdown", (e) => { if ((e.target as Element).closest("a,button")) return; const b = root.getBoundingClientRect(); wave = t; wx = e.clientX - b.left; wy = e.clientY - b.top; if (e.pointerType === "touch") near(e.clientX, e.clientY); s.wake(); });
  addEventListener("scroll", () => s.wake(), { passive: true }); onMoves(() => { s.paint(); s.wake(); });
});

/** The departure board. Every letter sits on a split flap that falls over a hinge, letter after letter, until the right one is there. The words themselves
    are real text below: a flap covers them only while it falls. The small emblem of a row turns with it and stops at the two rays of its training. */
import { back, C, css, draw, emblem, lerp, mod, smooth, tint } from "./bars";
import { sound, sounds } from "./sound";
import { moves, onMoves, stage } from "./stage";

interface Line { x: number; y: number; c: number; h: number; cols: number; text: string[]; ink: string; font: string }
interface Row { lines: Line[]; mark: { x: number; y: number; r: number; k: number } }
interface Flap { x: number; y: number; c: number; h: number; ink: string; font: string; run: string[]; at: number; step: number }
const FALL = 0.062, PLATE = css(C.pine), PAGE = 6;

const root = document.querySelector<HTMLElement>("[data-board]");
if (root) {
  const rows = [...root.querySelectorAll<HTMLElement>("tbody tr")], button = document.querySelector<HTMLButtonElement>("[data-turn]")!, said = document.querySelector<HTMLElement>("[data-board-said]")!, W = JSON.parse(root.dataset.words!) as Record<"again" | "next" | "said", string>, narrow = matchMedia("(max-width:56rem)");
  let page = 0, clock = 0, flaps: Flap[] = [], rings: { x: number; y: number; r: number; from: number; to: number; at: number; long: number }[] = [];

  /** What stands on the board now, flap by flap. */
  const read = (): Row[] => { const o = root.getBoundingClientRect(); return rows.filter((r) => !r.hidden).map((r) => { const m = r.querySelector(".mark")!.getBoundingClientRect(); return { mark: { x: m.left + m.width / 2 - o.left, y: m.top + m.height / 2 - o.top, r: m.width / 2, k: +r.dataset.k! }, lines: [...r.querySelectorAll<HTMLElement>(".cells")].filter((e) => e.offsetWidth).map((e) => {
    const b = e.getBoundingClientRect(), i = e.querySelector("i")!, q = i.getBoundingClientRect(), style = getComputedStyle(i), c = q.width, h = q.height, cols = Math.round(b.width / c), text = Array<string>(cols * Math.round(b.height / h)).fill(" ");
    for (const l of e.querySelectorAll("i")) { const p = l.getBoundingClientRect(); text[Math.round((p.left - b.left) / c) + cols * Math.round((p.top - b.top) / h)] = l.textContent || " "; }
    return { x: b.left - o.left, y: b.top - o.top, c, h, cols, text, ink: style.color, font: `${style.fontWeight} ${style.fontSize} ${style.fontFamily}` };
  }) }; }); };
  const some = (a: string) => a[Math.floor(Math.random() * a.length)], like = (l: string) => (/[0-9]/.test(l) ? some("0123456789") : /[A-Z]/.test(l) ? some("ABCDEFGHIKLMNOPRSTUVZ") : l === " " && Math.random() < 0.4 ? " " : some("abcdefghiklmnoprstuvyz"));
  /** Lets the board turn from what stood there to what stands there now. */
  function turn(was: Row[], now = read()) {
    if (!moves()) return; flaps = []; rings = []; now.forEach((row, j) => {
      const at = clock + 0.05 + j * 0.085; let end = at; row.lines.forEach((l, n) => l.text.forEach((to, i) => {
        const many = (to === " " ? 1 : 3) + Math.floor(Math.random() * 5), start = at + ((i % l.cols) + (n ? 24 : 0)) * 0.013 + Math.floor(i / l.cols) * 0.05; end = Math.max(end, start + many * FALL);
        flaps.push({ x: l.x + (i % l.cols) * l.c, y: l.y + Math.floor(i / l.cols) * l.h, c: l.c, h: l.h, ink: l.ink, font: l.font, run: [was[j]?.lines[n]?.text[i] ?? to, ...Array.from({ length: many }, () => like(to)), to], at: start, step: 0 });
      })); const old = was[j]?.mark.k ?? row.mark.k; rings.push({ ...row.mark, from: 2 * old, to: 2 * old + mod(2 * (row.mark.k - old), 24) + 24, at, long: Math.max(0.7, end - at) });
    }); s.wake();
  }

  // ---------- drawing ----------
  const tiles = new Map<string, HTMLCanvasElement>(); let ratio = 0;
  function tile(l: string, f: Flap) {
    const id = `${l}${f.ink}${f.c.toFixed(1)}`, have = tiles.get(id); if (have) return have; const e = document.createElement("canvas"), g = e.getContext("2d")!; e.width = Math.ceil(f.c * ratio); e.height = Math.ceil(f.h * ratio); g.fillStyle = css(C.forest); g.fillRect(0, 0, e.width, e.height); g.scale(e.width / 20, e.height / 32); g.fillStyle = PLATE; g.fillRect(0.6, 0.8, 18.8, 14.7); g.fillRect(0.6, 16.4, 18.8, 14.7);
    g.setTransform(e.width / f.c, 0, 0, e.height / f.h, 0, 0); g.font = f.font; g.fillStyle = f.ink; g.textAlign = "center"; const m = g.measureText(l), up = m.fontBoundingBoxAscent, down = m.fontBoundingBoxDescent; g.fillText(l, f.c / 2, (f.h - up - down) / 2 + up); tiles.set(id, e); return e;
  }
  const s = stage(root.querySelector("canvas")!, (S, dt) => {
    const g = S.g, q = g.getTransform().a; if (q !== ratio) { ratio = q; tiles.clear(); } clock += dt; let busy = false;
    /** Half a flap: `low` is the lower half, `k` how much of its height is seen, `dark` its shade. */
    const half = (f: Flap, l: string, low: boolean, k: number, dark: number) => { const t = tile(l, f), H = t.height / 2, h = (f.h / 2) * k, y = low ? f.y + f.h / 2 : f.y + f.h / 2 - h; if (h < 0.3) return; g.drawImage(t, 0, low ? H : 0, t.width, H, f.x, y, f.c, h); if (dark > 0.02) { g.fillStyle = `rgba(0,20,0,${dark.toFixed(2)})`; g.fillRect(f.x + f.c * 0.03, y, f.c * 0.94, h); } };
    for (const f of flaps) {
      const last = f.run.length - 1, p = (clock - f.at) / FALL; if (p >= last + 0.9) continue; busy = true; const bare = f.run[0] !== f.run[last]; if (p < 0) { if (bare) { half(f, f.run[0], false, 1, 0); half(f, f.run[0], true, 1, 0); } continue; }
      const n = Math.min(Math.floor(p), last - 1), t = p - n, now = f.run[n], next = f.run[n + 1]; if (n !== f.step) { f.step = n; sound.clack(); }
      half(f, next, false, 1, 0); half(f, now, true, 1, t < 1 ? 0.3 * Math.sin(Math.PI * Math.min(1, t)) : 0);
      if (t < 0.5) half(f, now, false, Math.cos(Math.PI * t), 0.55 * (1 - Math.cos(Math.PI * t))); else { const down = Math.min(1, Math.sin(Math.PI * (Math.min(t, 1) - 0.5))), lift = t > 1 ? 0.2 * Math.sin((Math.PI * (t - 1)) / 0.9) : 0; if (t > 1) half(f, next, true, 1, 0.2 * lift); half(f, next, true, down - lift, 0.4 * (1 - down) + lift); }
    }
    for (const r of rings) {
      const t = (clock - r.at) / r.long; if (t >= 1.05) continue; busy = true; if (t < 0 && r.from % 24 === r.to % 24) continue; const at = lerp(r.from, r.to, back(t, 0.35)) + 0.5; g.clearRect(r.x - r.r, r.y - r.r, r.r * 2, r.r * 2); g.fillStyle = css(C.forest); g.fillRect(r.x - r.r - 1, r.y - r.r - 1, r.r * 2 + 2, r.r * 2 + 2);
      draw(S.pen, emblem(r.x, r.y, r.r, C.moss).map((b, i) => ({ ...b, c: tint(C.moss, C.emerald, 1 - smooth(Math.abs(mod(i + 6 - at + 12, 24) - 12) - 0.6)) })));
    }
    if (!busy) { flaps = []; rings = []; } return busy;
  });

  // ---------- pages of six on a phone, one board on a wide screen ----------
  const pages = () => (narrow.matches ? Math.ceil(rows.length / PAGE) : 1), set = () => { rows.forEach((r, i) => { r.hidden = pages() > 1 && Math.floor(i / PAGE) !== page; }); button.textContent = pages() > 1 ? W.next : W.again; button.hidden = pages() === 1 && !moves(); };
  button.onclick = () => { const was = read(); if (pages() > 1) { page = (page + 1) % pages(); set(); said.textContent = W.said.replace("{a}", String(page * PAGE + 1)).replace("{b}", String(Math.min(rows.length, (page + 1) * PAGE))).replace("{n}", String(rows.length)); } turn(was); };
  narrow.addEventListener("change", () => { page = 0; set(); }); onMoves(set); set(); root.dataset.ready = ""; sounds();
  // It turns once when somebody comes to it, and then only when it is asked to.
  void document.fonts.ready.then(() => new IntersectionObserver(([e], o) => { if (!e.isIntersecting) return; o.disconnect(); turn(read()); }, { threshold: 0.3 }).observe(root));
}

/** A canvas that knows its size, draws only when something changes, and sleeps while it is off the screen or at rest. */
import { C, clamp, css, type Pen, type Place, type Word } from "./bars";
import { setMoves } from "./moves";

export interface Stage {
  /** width and height in CSS pixels */ w: number; h: number; pen: Pen; g: CanvasRenderingContext2D;
  /** draw again on the next frame, and go on for as long as the painter asks for it */ wake(): void;
  /** draw now, within this frame */ paint(): void;
}
export function canvasPen(g: CanvasRenderingContext2D): Pen {
  const trace = (p: readonly number[]) => { g.beginPath(); g.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); };
  return {
    shape(p, c, k) { g.globalAlpha = k; g.fillStyle = css(c); trace(p); g.closePath(); g.fill(); g.globalAlpha = 1; },
    line(p, c, k, w, closed) { g.globalAlpha = k; g.strokeStyle = css(c); g.lineWidth = w; trace(p); if (closed) g.closePath(); g.stroke(); g.globalAlpha = 1; },
  };
}
/** An old phone that draws fewer than 22 pictures a second gets a coarser one after a second or so. If that is not enough while the page
    is still at its top, it gets the still version. Further down the page keeps its shape. */
let cap = 2, late = 0; const sizes: (() => void)[] = [];
function watch(ms: number) {
  if (ms > 400) return; late += ((ms > 45 ? 1 : 0) - late) * (1 - Math.exp(-ms / 900)); if (late < 0.75) return; late = 0;
  if (cap > 1) { cap = 1; for (const f of sizes) f(); return; } let asked = false; try { asked = localStorage.getItem("afritiq.movement") === "on"; } catch { /* private windows may refuse storage */ }
  if (!asked && scrollY < innerHeight * 0.1) setMoves(false, false);
}
/** `painter` gets the seconds since the last frame and returns true while it wants another one. */
export function stage(canvas: HTMLCanvasElement, painter: (s: Stage, dt: number) => boolean, resized?: () => void): Stage {
  const g = canvas.getContext("2d")!; let last = 0, id = 0, seen = false, ratio = 1;
  const draw = (dt: number) => { g.setTransform(ratio, 0, 0, ratio, 0, 0); g.clearRect(0, 0, s.w, s.h); return painter(s, dt); };
  const frame = (now: number) => { id = 0; const dt = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60; if (last) watch(now - last); last = now; if (draw(dt) && seen) id = requestAnimationFrame(frame); else last = 0; };
  const s: Stage = { w: 0, h: 0, g, pen: canvasPen(g), wake() { if (!id && seen) id = requestAnimationFrame(frame); }, paint() { if (s.w) draw(0); } };
  const size = () => {
    const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return;
    ratio = Math.min(devicePixelRatio || 1, cap, Math.sqrt(6e6 / (w * h))); s.w = w; s.h = h; canvas.width = Math.round(w * ratio); canvas.height = Math.round(h * ratio); resized?.(); s.paint(); s.wake();
  };
  sizes.push(size); new ResizeObserver(size).observe(canvas);
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) s.wake(); }, { rootMargin: "80px" }).observe(canvas);
  return s;
}

/** The words of a picture: real text in front of the canvas. Only what changed is written. */
export function signs(box: HTMLElement) {
  const pool: { e: HTMLSpanElement; was: string }[] = [], set = (i: number, w: Word | undefined, u: Place) => {
    const p = (pool[i] ??= { e: box.appendChild(document.createElement("span")), was: "" }), k = w ? clamp(w.k ?? 1) : 0;
    if (!w || k < 0.02) { if (p.was) { p.e.style.opacity = "0"; p.was = ""; } return; }
    const size = Math.max(Math.min(12, u.s * 0.115), (w.size ?? 0.1) * u.s), x = Math.round((u.x + w.x * u.s) * 2) / 2, y = Math.round((u.y + w.y * u.s) * 2) / 2, now = `${w.t}|${x}|${y}|${size.toFixed(1)}|${k.toFixed(2)}|${css(w.c ?? C.ivory)}`; if (now === p.was) return; p.was = now;
    if (p.e.textContent !== w.t) p.e.textContent = w.t;
    const st = p.e.style; st.transform = `translate(${x}px,${y}px) translate(${{ left: 0, center: -50, right: -100 }[w.at ?? "center"]}%,-50%)`; st.fontSize = `${size.toFixed(1)}px`; st.color = css(w.c ?? C.ivory); st.opacity = k.toFixed(2); st.fontFamily = w.face ? "var(--font-display)" : "";
  };
  return (u: Place, words: readonly Word[]) => { for (let i = 0; i < Math.max(words.length, pool.length); i++) set(i, words[i], u); };
}

export { moves, onMoves } from "./moves";

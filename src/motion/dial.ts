/** The training dial: half of a giant emblem that turns like the dial of a safe. Twelve trainings, two rays each.
    Drag it, flick it, use the arrow keys, the buttons or the list. While it turns its rays tilt; when it clicks they lie flat. */
import { W } from "@/copy/live";
import { back, C, clamp, deg, draw, lerp, mod, rad, smooth, type Bar } from "./bars";
import { moves, onMoves } from "./moves";
import { above, OFF, STEP, wheel } from "./pictures";
import { sound, sounds } from "./sound";
import { stage } from "./stage";
import { taking } from "./taking";

const near = (d: number) => d - 360 * Math.round(d / 360);
export function dial(root: HTMLElement) {
  const $ = <T extends HTMLElement>(q: string) => root.querySelector<T>(q)!, box = $(".wheel"), grip = $(".grip"), names = [...box.querySelectorAll<HTMLButtonElement>("[data-k]")], items = [...root.querySelectorAll<HTMLElement>(".twelve>li")], choose = $<HTMLSelectElement>("select"), count = $(".nr"), said = $("[data-said]"), narrow = matchMedia("(max-width:56rem)");
  const show = taking(root); let turn = -OFF, vel = 0, goal = 0, active = -1, landed = true, geo = { x: 0, y: 0, r: 1, base: 0 }, tell = 0, held: { id: number; a: number; turn: number; x: number; y: number; moved: boolean; last: number; time: number; v: number } | null = null, grand = "grand" in root.dataset, spin = grand && moves() ? 1 : 0, going = false;
  const spot = () => -(turn + OFF) / STEP, LIT = grand ? C.emerald : C.fern, REST = grand ? C.moss : C.stone;
  /** At the head of the page Training the wheel comes in with a turn, like a dial that somebody has just let go. */
  const extra = () => (spin ? 128 * (1 - back(1 - spin, 1.1)) : 0);

  // ---------- choosing ----------
  function select(k: number) {
    if (k === active) return; const first = active < 0; active = k;
    names.forEach((b, i) => { b.setAttribute("aria-checked", String(i === k)); b.tabIndex = i === k ? 0 : -1; }); items.forEach((e, i) => e.classList.toggle("on", i === k)); choose.value = String(k); count.textContent = W.ofTwelve(k + 1); show(k, first); if (first) return;
    sound.click(); try { navigator.vibrate?.(8); } catch { /* some browsers refuse it before the first touch */ }
    clearTimeout(tell); tell = window.setTimeout(() => { said.textContent = `${W.ofTwelve(k + 1)}: ${names[k].textContent}. ${items[k].querySelector(".for")!.textContent}.`; }, 600);
  }
  const go = (k: number) => { goal = k + 12 * Math.round((spot() - k) / 12); s.wake(); }, by = (n: number) => { goal += n; s.wake(); };

  // ---------- the wheel ----------
  const measure = () => {
    if (narrow.matches) { geo = above(s.w); return; }
    const r = Math.min(s.h * (grand ? 0.5 : 0.46), s.w * 0.56); geo = { x: 0, y: s.h / 2, r, base: 0 }; const g = grip.style, R = r * 1.14; g.left = `${-R}px`; g.top = `${geo.y - R}px`; g.width = g.height = `${R * 2}px`; box.style.setProperty("--room", `${Math.round(s.w - r * 0.953 - 34)}px`);
  };
  const bars = (more = extra(), tilt = clamp(vel / 620 - more / 70, -1.1, 1.1)): Bar[] => wheel(geo, turn + more, LIT, REST, Math.abs(tilt) < 0.01 ? 0 : tilt);
  /** The names stand around the rim. The chosen one makes room for the line to its picture. */
  function place() {
    const more = extra(); names.forEach((b, k) => { const d = near(k * STEP + OFF + turn + more), a = rad(d), c = Math.cos(a), o = clamp((c - 0.1) * 2.4) * smooth((Math.abs(d) - 8) / 12); b.style.transform = `translate(${(geo.x + c * geo.r * 1.1 + 8).toFixed(1)}px,${clamp(geo.y + Math.sin(a) * geo.r * 1.1, 28, s.h - 28).toFixed(1)}px) translateY(-50%)`; b.style.opacity = o.toFixed(2); b.style.pointerEvents = o > 0.3 ? "auto" : "none"; });
  }
  const s = stage(box.querySelector("canvas")!, (S, dt) => {
    if (!held?.moved) { const aim = -(STEP * goal + OFF); if (!moves()) { turn = aim; vel = 0; } else if (dt) { for (let i = 0; i < 4; i++) { vel += (((aim - turn) * 150 - vel * 15) * dt) / 4; turn += (vel * dt) / 4; } if (Math.abs(aim - turn) < 0.02 && Math.abs(vel) < 0.6) { turn = aim; vel = 0; } } }
    if (going && spin) spin = moves() ? Math.max(0, spin - dt / 1.2) : 0; select(mod(Math.round(spot()), 12)); if (!landed) return false;
    draw(S.pen, bars(), { x: geo.x, y: geo.y, far: geo.r * 3 });
    if (!narrow.matches) { const y = Math.round(geo.y), end = S.w, x = geo.r * 1.17; S.pen.shape([x, y - 1, end, y - 1, end, y + 1, x, y + 1], LIT, 1); S.pen.shape([end - 30, y - 4, end, y - 4, end, y + 4, end - 30, y + 4], LIT, 1); place(); }
    return (going && spin > 0) || !!held?.moved || vel !== 0 || Math.abs(turn + STEP * goal + OFF) > 0.001;
  }, () => measure());
  const angle = (e: PointerEvent) => { const b = box.getBoundingClientRect(); return narrow.matches ? deg((e.clientX - b.left) / geo.r) : deg(Math.atan2(e.clientY - b.top - geo.y, e.clientX - b.left - geo.x)); };
  box.addEventListener("pointerdown", (e) => { if (e.button) return; held = { id: e.pointerId, a: angle(e), turn, x: e.clientX, y: e.clientY, moved: false, last: turn, time: e.timeStamp, v: 0 }; listen(true); });
  const follow = (e: PointerEvent) => {
    if (!held || e.pointerId !== held.id) return;
    if (!held.moved) { if (Math.hypot(e.clientX - held.x, e.clientY - held.y) < 6) return; held.moved = true; box.setPointerCapture(e.pointerId); box.classList.add("held"); }
    turn = held.turn + near(angle(e) - held.a); const d = Math.max(1, e.timeStamp - held.time) / 1000; held.v = lerp(held.v, clamp((turn - held.last) / d, -900, 900), 0.4); vel = held.v; held.last = turn; held.time = e.timeStamp; s.wake();
  };
  const drop = (e: PointerEvent) => {
    if (!held || e.pointerId !== held.id) return; const h = held; held = null; listen(false); box.classList.remove("held");
    if (h.moved) { vel = e.timeStamp - h.time > 90 ? 0 : h.v; goal = Math.round(-(turn + vel * 0.16 + OFF) / STEP); }
    else if (e.type === "pointerup") {
      const b = (e.target as Element).closest<HTMLElement>("[data-k]"), r = box.getBoundingClientRect(); if (b) go(+b.dataset.k!);
      else if (narrow.matches) { const at = (e.clientX - r.left) / r.width; by(at > 0.6 ? 1 : at < 0.4 ? -1 : 0); }
      else if (Math.hypot(e.clientX - r.left - geo.x, e.clientY - r.top - geo.y) < geo.r * 1.12) by(Math.round(angle(e) / STEP));
    }
    s.wake();
  };
  // While it is held, the wheel follows the pointer over the whole window: a quick pull may begin at its edge and end outside.
  const listen = (on: boolean) => { const f = on ? addEventListener : removeEventListener; f("pointermove", follow as EventListener); f("pointerup", drop as EventListener); f("pointercancel", drop as EventListener); };
  box.addEventListener("keydown", (e) => { const n = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key], end = { Home: 0, End: 11 }[e.key]; if (n == null && end == null) return; e.preventDefault(); if (n) by(n); else go(end!); names[mod(goal, 12)].focus({ preventScroll: true }); });
  box.addEventListener("click", (e) => { const b = (e.target as Element).closest<HTMLElement>("[data-k]"); if (b && e.detail === 0) go(+b.dataset.k!); });          // pressed with a key
  $("[data-back]").onclick = () => by(-1); $("[data-next]").onclick = () => by(1); choose.onchange = () => go(+choose.value);
  sounds();
  narrow.addEventListener("change", () => { measure(); s.paint(); s.wake(); }); onMoves(() => { show(active, true); s.wake(); });
  root.classList.add("ready"); measure(); select(0); setTimeout(() => { going = true; s.wake(); }, spin && document.documentElement.classList.contains("turning") ? 520 : 60);

  return { root, box, /** where the wheel stands inside its box */ get geo() { return geo; }, get turn() { return turn; },
    /** On Home the bars of the story become the wheel. Until they have landed the dial leaves its place empty. */
    land(v: boolean) { if (v === landed) return; landed = v; box.classList.toggle("away", !v); s.paint(); s.wake(); } };
}
export type Dial = ReturnType<typeof dial>;

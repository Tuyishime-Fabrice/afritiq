/** The training dial: half of a giant emblem that turns like the dial of a safe. Twelve trainings, two rays each.
    Drag it, flick it, use the arrow keys, the buttons or the list. While it turns its rays tilt; when it clicks they lie flat. */
import { W } from "@/copy/live";
import { C, clamp, deg, draw, lerp, mod, rad, smooth, type Bar } from "./bars";
import { moves, onMoves } from "./moves";
import { wheel } from "./pictures";
import { scene } from "./scene";
import { stage } from "./stage";
import { worlds } from "./worlds";

const near = (d: number) => d - 360 * Math.round(d / 360), STEP = 30, OFF = 7.5;
export function dial(root: HTMLElement) {
  const $ = <T extends HTMLElement>(q: string) => root.querySelector<T>(q)!, box = $(".wheel"), grip = $(".grip"), names = [...box.querySelectorAll<HTMLButtonElement>("[data-k]")], items = [...root.querySelectorAll<HTMLElement>(".twelve>li")], choose = $<HTMLSelectElement>("select"), count = $(".nr"), said = $("[data-said]"), narrow = matchMedia("(max-width:56rem)");
  let turn = -OFF, vel = 0, goal = 0, active = -1, landed = true, geo = { x: 0, y: 0, r: 1, base: 0 }, tell = 0, held: { id: number; a: number; turn: number; x: number; y: number; moved: boolean; last: number; time: number; v: number } | null = null, ear: AudioContext | null = null;
  const spot = () => -(turn + OFF) / STEP;

  // ---------- the picture beside the dial, and how to take part in it ----------
  const hint = $(".hint"), again = $<HTMLButtonElement>("[data-again]"), pull = $(".pull"), range = $<HTMLInputElement>(".pull input"), days = $<HTMLOutputElement>(".pull output"), steer = $(".steer");
  const late = (v: number) => { const n = Math.round(v * 10); range.value = String(n); days.value = n ? W.daysLate(n) : W.onTime; };
  const world = scene($(".world"), worlds(), { pull: late, state(s) { again.textContent = s === "plays" ? W.pause : s === "waits" ? W.goOn : W.again; } });
  again.onclick = () => { if (world.state === "plays") world.pause(true); else if (world.state === "waits") world.pause(false); else { late(0); world.replay(); } };
  range.oninput = () => world.pull(+range.value / 10);
  // steering with buttons and arrow keys: one press is one step, and a button that is held goes on
  const ways: Record<string, [number, number]> = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }, way = (e: Event) => (e.target as Element).closest<HTMLElement>("[data-way]")?.dataset.way; let press = 0; const loose = () => clearTimeout(press);
  steer.onclick = (e) => { const w = way(e); if (w) world.steer(...ways[w]); }; steer.onkeydown = (e) => { const w = ways[e.key]; if (w) { e.preventDefault(); world.steer(...w); } };
  steer.onpointerdown = (e) => { const w = way(e); if (!w) return; const on = () => { world.steer(...ways[w]); press = window.setTimeout(on, 110); }; loose(); press = window.setTimeout(on, 300); }; for (const t of ["pointerup", "pointercancel", "blur"]) addEventListener(t, loose);
  /** Shows the picture of training `k` and the controls that belong to it. */
  function show(k: number, first: boolean) { world.show(k, first); const p = moves() ? world.world.part : undefined; hint.textContent = p ? W.part[world.world.id as keyof typeof W.part] ?? "" : ""; pull.hidden = p?.by !== "pull"; steer.hidden = p?.by !== "plane" && p?.by !== "line"; steer.classList.toggle("line", p?.by === "line"); again.hidden = !moves(); root.classList.toggle("calm", !moves()); late(0); }

  // ---------- choosing ----------
  function click() { if (!ear) return; const o = ear.createOscillator(), g = ear.createGain(), t = ear.currentTime; o.type = "triangle"; o.frequency.setValueAtTime(2100, t); o.frequency.exponentialRampToValueAtTime(420, t + 0.03); g.gain.setValueAtTime(0.09, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.05); o.connect(g).connect(ear.destination); o.start(t); o.stop(t + 0.06); }
  function select(k: number) {
    if (k === active) return; const first = active < 0; active = k;
    names.forEach((b, i) => { b.setAttribute("aria-checked", String(i === k)); b.tabIndex = i === k ? 0 : -1; }); items.forEach((e, i) => e.classList.toggle("on", i === k)); choose.value = String(k); count.textContent = W.ofTwelve(k + 1); show(k, first); if (first) return;
    click(); try { navigator.vibrate?.(8); } catch { /* some browsers refuse it before the first touch */ }
    clearTimeout(tell); tell = window.setTimeout(() => { said.textContent = `${W.ofTwelve(k + 1)}: ${names[k].textContent}. ${items[k].querySelector(".for")!.textContent}.`; }, 600);
  }
  const go = (k: number) => { goal = k + 12 * Math.round((spot() - k) / 12); s.wake(); }, by = (n: number) => { goal += n; s.wake(); };

  // ---------- the wheel ----------
  const measure = () => {
    if (narrow.matches) { const r = Math.max(s.w * 0.62, 236); geo = { x: s.w / 2, y: r * 1.13 + 10, r, base: -90 }; return; }
    const r = Math.min(s.h * 0.46, s.w * 0.56); geo = { x: 0, y: s.h / 2, r, base: 0 }; const g = grip.style, R = r * 1.14; g.left = `${-R}px`; g.top = `${geo.y - R}px`; g.width = g.height = `${R * 2}px`; box.style.setProperty("--room", `${Math.round(s.w - r * 0.953 - 34)}px`);
  };
  const bars = (tilt = clamp(vel / 620, -1.1, 1.1)): Bar[] => wheel(geo, turn, C.fern, C.stone, Math.abs(tilt) < 0.01 ? 0 : tilt);
  /** The names stand around the rim. The chosen one makes room for the line to its picture. */
  function place() {
    names.forEach((b, k) => { const d = near(k * STEP + OFF + turn), a = rad(d), c = Math.cos(a), o = clamp((c - 0.1) * 2.4) * smooth((Math.abs(d) - 8) / 12); b.style.transform = `translate(${(geo.x + c * geo.r * 1.1 + 8).toFixed(1)}px,${(geo.y + Math.sin(a) * geo.r * 1.1).toFixed(1)}px) translateY(-50%)`; b.style.opacity = o.toFixed(2); b.style.pointerEvents = o > 0.3 ? "auto" : "none"; });
  }
  const s = stage(box.querySelector("canvas")!, (S, dt) => {
    if (!held?.moved) { const aim = -(STEP * goal + OFF); if (!moves()) { turn = aim; vel = 0; } else if (dt) { for (let i = 0; i < 4; i++) { vel += (((aim - turn) * 150 - vel * 15) * dt) / 4; turn += (vel * dt) / 4; } if (Math.abs(aim - turn) < 0.02 && Math.abs(vel) < 0.6) { turn = aim; vel = 0; } } }
    select(mod(Math.round(spot()), 12)); if (!landed) return false;
    draw(S.pen, bars(), { x: geo.x, y: geo.y, far: geo.r * 3 });
    if (!narrow.matches) { const y = Math.round(geo.y), end = S.w, x = geo.r * 1.17; S.pen.shape([x, y - 1, end, y - 1, end, y + 1, x, y + 1], C.fern, 1); S.pen.shape([end - 30, y - 4, end, y - 4, end, y + 4, end - 30, y + 4], C.fern, 1); place(); }
    return !!held?.moved || vel !== 0 || Math.abs(turn + STEP * goal + OFF) > 0.001;
  }, () => measure());
  const angle = (e: PointerEvent) => { const b = box.getBoundingClientRect(); return narrow.matches ? deg((e.clientX - b.left) / geo.r) : deg(Math.atan2(e.clientY - b.top - geo.y, e.clientX - b.left - geo.x)); };
  box.addEventListener("pointerdown", (e) => { if (e.button) return; held = { id: e.pointerId, a: angle(e), turn, x: e.clientX, y: e.clientY, moved: false, last: turn, time: e.timeStamp, v: 0 }; });
  box.addEventListener("pointermove", (e) => {
    if (!held || e.pointerId !== held.id) return;
    if (!held.moved) { if (Math.hypot(e.clientX - held.x, e.clientY - held.y) < 6) return; held.moved = true; box.setPointerCapture(e.pointerId); box.classList.add("held"); }
    turn = held.turn + near(angle(e) - held.a); const d = Math.max(1, e.timeStamp - held.time) / 1000; held.v = lerp(held.v, clamp((turn - held.last) / d, -900, 900), 0.4); vel = held.v; held.last = turn; held.time = e.timeStamp; s.wake();
  });
  const drop = (e: PointerEvent) => {
    if (!held || e.pointerId !== held.id) return; const h = held; held = null; box.classList.remove("held");
    if (h.moved) { vel = e.timeStamp - h.time > 90 ? 0 : h.v; goal = Math.round(-(turn + vel * 0.16 + OFF) / STEP); }
    else if (e.type === "pointerup") {
      const b = (e.target as Element).closest<HTMLElement>("[data-k]"), r = box.getBoundingClientRect(); if (b) go(+b.dataset.k!);
      else if (narrow.matches) { const at = (e.clientX - r.left) / r.width; by(at > 0.6 ? 1 : at < 0.4 ? -1 : 0); }
      else if (Math.hypot(e.clientX - r.left - geo.x, e.clientY - r.top - geo.y) < geo.r * 1.12) by(Math.round(angle(e) / STEP));
    }
    s.wake();
  };
  box.addEventListener("pointerup", drop); box.addEventListener("pointercancel", drop);
  box.addEventListener("keydown", (e) => { const n = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key], end = { Home: 0, End: 11 }[e.key]; if (n == null && end == null) return; e.preventDefault(); if (n) by(n); else go(end!); names[mod(goal, 12)].focus({ preventScroll: true }); });
  box.addEventListener("click", (e) => { const b = (e.target as Element).closest<HTMLElement>("[data-k]"); if (b && e.detail === 0) go(+b.dataset.k!); });          // pressed with a key
  $("[data-back]").onclick = () => by(-1); $("[data-next]").onclick = () => by(1); choose.onchange = () => go(+choose.value);
  $<HTMLButtonElement>("[data-sound]").onclick = (e) => { const b = e.currentTarget as HTMLButtonElement, on = !ear; if (on) { ear = new AudioContext(); click(); } else { void ear!.close(); ear = null; } b.textContent = on ? W.soundOff : W.soundOn; };
  narrow.addEventListener("change", () => { measure(); s.paint(); s.wake(); }); onMoves(() => { show(active, true); s.wake(); });
  root.classList.add("ready"); measure(); select(0); s.wake();

  return { root, box, /** where the wheel stands inside its box */ get geo() { return geo; }, get turn() { return turn; },
    /** On Home the bars of the story become the wheel. Until they have landed the dial leaves its place empty. */
    land(v: boolean) { if (v === landed) return; landed = v; box.classList.toggle("away", !v); s.paint(); s.wake(); } };
}
export type Dial = ReturnType<typeof dial>;

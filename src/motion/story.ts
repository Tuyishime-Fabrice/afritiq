/** The story on Home. One canvas stands still behind the text while the page scrolls past it, so the 24 bars never leave the screen:
    they strike into the emblem, become a picture for each service, and end as the wheel of the training dial.
    The page itself is ordinary: every text is in the normal flow and the scroll belongs to the visitor. The story only reads
    how far the page is. `S` counts the way: even numbers begin a flight, odd numbers are the time a text stands beside its picture. */
import { all, back, C, clamp, deg, draw, ease, fly, lerp, mod, PI, ray, smooth, tint, type Bar, type Eye, type Flight, type Place, type RGB, type Word } from "./bars";
import type { Dial } from "./dial";
import { moves } from "./moves";
import { clock, comb, network, networkOver, networkWords, plan, planOver, planWords, steps, stepsOver, strike, tangle, website, websiteWords, wheel } from "./pictures";
import { signs, stage, type Stage } from "./stage";

const LAST = 9, LANDED = 8.94, REST_AFTER = 60_000, SEEN = "afritiq.opening";
// The beats while a text stands still: h runs from 0 to 1.
const fold = (h: number) => clamp((h - 0.03) / 0.36), talk = (h: number) => clamp((h - 0.45) / 0.45) * 4.4, lit = (h: number) => clamp((h - 0.02) / 0.46) * 12, close = (h: number) => clamp((h - 0.55) / 0.43);
/** Where a movement may stop. If the visitor stops in between, the bars finish their way instead of hanging in the air. */
const STOPS = [0, 1, 2, 3, 3.42, ...[1, 2, 3].map((n) => 3.45 + (0.45 * n) / 4.4), 4, 5, 6, 7, ...all((j) => 7.02 + (0.46 * (j + 1)) / 12, 11), 7.52, 8, LAST];

export function story(root: HTMLElement, dial: Dial) {
  const sky = root.querySelector<HTMLElement>(".sky")!, seats = [...sky.querySelectorAll<HTMLElement>(".seat")], write = signs(sky.querySelector<HTMLElement>(".signs")!), acts = [...root.querySelectorAll<HTMLElement>(".act")], says = acts.map((a) => a.querySelector<HTMLElement>(".say")!), narrow = matchMedia("(max-width:56rem) and (orientation:portrait)");
  /** where the pictures stand, where the emblem stands at the top of the page, and how large the emblem is in both places */
  let u: Place = { x: 0, y: 0, s: 1 }, R = 1, first = { x: 0, y: 0, r: 1 }, keys: number[] = [], top = 0, shade = { x: 0, y: 0 };
  let S = -1, want = 0, raw = 0, dir = 1, still = 0, time = 0, hung: { a: number; f: number; g: number } | null = null, last = performance.now();
  // the opening, the compass and the clock
  let born = -1, behind = false, wave = -9, waveAt = 0, phase = 0, turnV = 0, dusk = 0, asleep = false; const eye_ = { x: 0, y: 0, on: 0 };
  // the question to the network
  let q = 0, thought = -1;

  function measure() {
    const here = root.getBoundingClientRect(), H = innerHeight, head = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0; top = here.top + scrollY; keys = [];
    acts.forEach((a, i) => {
      const pin = parseFloat(getComputedStyle(says[i]).top) || 0, from = a.offsetTop - pin, end = Math.max(a.offsetTop + a.offsetHeight - pin - says[i].offsetHeight, from + 1); if (!i) return void keys.push(H * 0.02 - top); keys.push(from, end);
      // A link to this service stops while its text still stands beside the finished picture. A long text on a phone stands there for less.
      a.style.setProperty("--land", `${Math.round(pin - head - (end - from) * (i === acts.length - 1 ? 0.5 : 0.9))}px`);
    });
    keys.push(Math.max(dial.box.getBoundingClientRect().bottom - here.top - H * 1.04, keys[keys.length - 1] + 1));
    const [f, b] = seats.map((e) => ({ x: e.offsetLeft + e.offsetWidth / 2, y: e.offsetTop + e.offsetHeight / 2, w: e.offsetWidth, h: e.offsetHeight }));
    first = { x: f.x, y: f.y, r: Math.min(f.w * 0.49, f.h * 0.49) }; u = { x: b.x, y: b.y, s: Math.min(b.w / 2.86, b.h / 1.98) }; R = Math.min(b.w * 0.48, b.h * 0.48); shade = narrow.matches ? { x: -1, y: b.y + b.h / 2 } : { x: b.x - b.w / 2, y: -1 };
  }
  /** How far the page is, from 0 to LAST. */
  function read() { const y = scrollY - top; if (y <= keys[0]) return 0; for (let j = 0; j < LAST; j++) if (y < keys[j + 1]) return j + (y - keys[j]) / (keys[j + 1] - keys[j]); return LAST; }
  /** The light ground of the dial has reached the emblem, so the bars must not rest there: they would lie across the heading of the dial. */
  const covered = () => dial.root.getBoundingClientRect().top - sky.getBoundingClientRect().top < u.y + R + 24;
  function follow() {
    const now = read(); if (Math.abs(now - raw) > 1e-5) { dir = now > raw ? 1 : -1; still = 0; } raw = now;
    let i = 0; while (i < STOPS.length - 2 && raw >= STOPS[i + 1]) i++; const a = STOPS[i], b = STOPS[i + 1], f = clamp((raw - a) / (b - a));
    if (hung && hung.a !== a) hung = null;
    const g = !hung ? f : f >= hung.f ? hung.g + ((1 - hung.g) * (f - hung.f)) / (1 - hung.f || 1) : (hung.g * f) / (hung.f || 1);
    const beat = Math.floor(a) % 2 === 1, calm = still > (beat ? 0.28 : 0.55);
    if (calm && f > 0 && f < 1 && !(hung && (hung.g === 0 || hung.g === 1) && hung.f === f)) hung = { a, f, g: beat ? (dir > 0 ? (f > 0.05 ? 1 : 0) : f < 0.95 ? 0 : 1) : (a === 8 ? covered() : f > 0.5) ? 1 : 0 };
    want = a + (b - a) * (hung && hung.f === f ? hung.g : g);
  }

  // ---------- the emblem: ignition, compass, wave and clock ----------
  function ring(x: number, y: number, r: number): Bar[] {
    const T = born < 0 ? 99 : time - born, notch = T > 90 ? 0 : -15 * (1 - back((T - 1.45) / 0.55)), aim = deg(Math.atan2(eye_.y - y, eye_.x - x)), far = Math.hypot(Math.max(x, s.w - x), Math.max(y, s.h - y)) + r, near = (d: number, e: number) => Math.abs(d - e - 360 * Math.round((d - e) / 360));
    const bars = all((i) => {
      const n = mod(i + 6, 24), t = T - 0.1 - n * 0.045, d = i * 15 + notch, w = Math.exp(-((((time - wave) * 230 - near(d, waveAt)) / 24) ** 2));
      const b = ray(x, y, r, d, tint(C.emerald, C.ivory, w * 0.85), 1, { phase, grow: 0.11 * Math.min(1, eye_.on) * Math.exp(-((near(d, aim) / 27) ** 2)) + 0.1 * w });
      if (w > 0.01) { b.z = r * 0.32 * w; b.p = 0.55 * w; }
      return T < 90 ? strike(b, t, r, far) : b;
    });
    if (dusk <= 0) return bars;
    const now = new Date(), face = clock({ x, y }, r, { h: now.getHours(), m: now.getMinutes(), s: now.getSeconds() - 1 + back(now.getMilliseconds() / 220, 1.6) });
    return dusk >= 1 ? face : fly(bars, face, dusk, { x, y, s: r }, { lift: 0.3, bend: 0.05, order: clockwise, turns: 2 });
  }
  /** The compass needle: it swings past the direction and settles. */
  function needle(dt: number) {
    const aim = eye_.on > 0.02 && S < 0.6 ? deg(Math.atan2(eye_.y - first.y, eye_.x - first.x)) : 0; let d = aim - phase; d -= 180 * Math.round(d / 180);
    turnV += (d * 70 - turnV * 9.5) * dt; phase += turnV * dt; eye_.on = Math.max(0, eye_.on - dt * 0.4); if (Math.abs(d) < 0.05 && Math.abs(turnV) < 0.5 && eye_.on === 0) { phase = 180 * Math.round(phase / 180); turnV = 0; return false; } return true;
  }

  // ---------- one picture for every moment ----------
  /** Bars that pass behind the text are in the dark, so the words stay easy to read. */
  const tone = (b: Bar): RGB => { const k = shade.x > 0 ? 1 - smooth((b.x - shade.x + 70) / 130) : smooth((b.y - shade.y + 10) / 90); return k > 0.01 ? tint(b.c, C.forest, 0.86 * k) : b.c; };
  /** On a phone the text stands below the picture. A bar that strays down there in its flight fades. */
  const veil = (bars: Bar[], p: number) => { const k = smooth(Math.min(p, 1 - p) * 8); return narrow.matches && k ? bars.map((b) => ({ ...b, k: b.k * (1 - k * smooth((b.y - shade.y + 26) / 34)) })) : bars; };
  const clockwise = (i: number) => mod(i + 6, 24) / 23;
  const s: Stage = stage(sky.querySelector("canvas")!, (z, dt) => {
    if (!moves()) return false; if (behind) { paint(z); return false; }
    time += dt; still += dt; follow();
    if (S < 0) S = want; const gap = want - S; if (Math.abs(gap) < 0.0006) S = want; else S += hung ? Math.sign(gap) * Math.min(Math.abs(gap), dt * Math.max(0.95, Math.abs(gap) * 3)) : gap * (1 - Math.exp(-dt * 9.5));
    const home = S < 0.02, swing = needle(dt), T = born < 0 ? 99 : time - born;
    dusk = clamp(dusk + (asleep && home ? dt / 1.8 : -dt / 0.9)); if (S < 0.7) thought = -1; else if (thought >= 0) thought = Math.min(1, thought + dt / 2.3);
    paint(z); root.classList.toggle("gone", S > 0.125);
    if (dusk >= 1) { const ms = Date.now() % 1000; if (ms > 260) { setTimeout(s.wake, 1000 - ms); return false; } }
    return S !== want || swing || T < 2.2 || time - wave < 1.2 || (thought >= 0 && thought < 1) || dusk > 0 || (asleep && home) || still < 0.7;
  }, measure);
  function paint(z: Stage) {
    const j = Math.min(8, Math.floor(S)), f = S - j, p = clamp(j ? (f - 0.1) / 0.84 : f / 0.94), out = clamp(1 - p * 7), into = clamp(p * 8 - 7), g = thought >= 0 ? thought : 1, Q = q, pen = z.pen;
    const eye = (yaw = 0, tip = 0): Eye => ({ x: u.x, y: u.y, far: u.s * 3.8, yaw: yaw * Math.sin(PI * p), tip: tip * Math.sin(PI * p) }), words: Word[] = [];
    const flight = (A: Bar[], B: Bar[], yaw: number, tip: number, o?: Flight) => draw(pen, veil(fly(A, B, p, u, o), p), eye(yaw, tip), tone);
    dial.land(S >= LANDED);
    if (j === 0) { if (p <= 0) draw(pen, ring(first.x, first.y, first.r), { x: first.x, y: first.y, far: first.r * 3 }, time - born < 2.2 ? tone : undefined); else { flight(ring(first.x, first.y, first.r), network(u, 0, Q), 0.55, -0.22, { order: clockwise }); networkOver(pen, u, into, 0, Q); words.push(...networkWords(into, 0, Q)); } }
    else if (j === 1) { const h = thought >= 0 ? thought : clamp(f / 0.86); draw(pen, network(u, h, Q), eye(), tone); networkOver(pen, u, 1, h, Q); words.push(...networkWords(1, h, Q)); }
    else if (j === 2) { networkOver(pen, u, out, g, Q); words.push(...networkWords(out, g, Q)); flight(network(u, g, Q), website(u), -0.5, 0.12); }
    else if (j === 3) { draw(pen, website(u, fold(f), talk(f)), eye(), tone); words.push(...websiteWords(1, talk(f))); }
    else if (j === 4) { words.push(...websiteWords(out, 4.4)); flight(website(u, 1, 4.4), tangle(u), 0.5, -0.16, { lift: 1.1 }); }
    else if (j === 5) { const c = clamp((f - 0.05) / 0.75), k = smooth((f - 0.77) / 0.12); planOver(pen, u, smooth(c * 3)); draw(pen, comb(u, c), eye(), tone); words.push(...planWords(k)); }
    else if (j === 6) { planOver(pen, u, out); words.push(...planWords(out)); flight(plan(u), steps(u), 0.5, -0.1, { order: (i) => i / 23 }); }
    else if (j === 7) { const c = close(f), l = lit(f); if (c > 0) draw(pen, fly(steps(u, 12), ring(u.x, u.y, R), c, u, { order: (i) => (i >> 1) / 11 }), { x: u.x, y: u.y, far: u.s * 3.8, yaw: -0.5 * Math.sin(PI * c) }, tone); else draw(pen, steps(u, l), eye(), tone); stepsOver(pen, u, 1 - smooth(c * 5), l); }
    else if (S < LANDED) land(z, p);
    if (narrow.matches && j === 0) headline(z);
    write(u, words);
  }
  /** On a phone the headline passes in front of the emblem, and the bars go dark behind it. As soon as they fly it fades, and passes behind the picture like every other text. */
  function headline(z: Stage) {
    const say = says[0], c = sky.getBoundingClientRect().top, a = 1 - smooth(S * 8), y = say.firstElementChild!.getBoundingClientRect().top - c, g = z.g;
    say.style.setProperty("--a", a.toFixed(2)); say.style.setProperty("--cut", `${Math.max(0, Math.round(shade.y - say.getBoundingClientRect().top + c))}px`); if (a <= 0) return;
    const dark = g.createLinearGradient(0, y - 20, 0, y + 18); dark.addColorStop(0, "rgba(0,0,0,0)"); dark.addColorStop(1, `rgba(0,0,0,${(0.9 * a).toFixed(3)})`); g.save(); g.globalCompositeOperation = "destination-out"; g.fillStyle = dark; g.fillRect(0, y - 20, z.w, z.h); g.restore();
  }
  /** The emblem turns once in space as one solid piece, grows, and lands as the wheel of the dial. Above the edge of the light ground the bars are Emerald, below it Fern. */
  function land(z: Stage, p: number) {
    const b = dial.box.getBoundingClientRect(), c = sky.getBoundingClientRect(), w = dial.geo, e = ease(p), over = back(clamp((p - 0.1) / 0.9), 0.5), edge = dial.root.getBoundingClientRect().top - c.top;
    const down = b.top - c.top + w.y, g = { x: lerp(u.x, b.left - c.left + w.x, over), y: lerp(u.y, narrow.matches ? Math.min(down, innerHeight - w.r * 0.45) : down, over), r: lerp(R, w.r, over), base: w.base * e }, eye: Eye = { x: g.x, y: g.y, far: g.r * 3.4, yaw: -1.05 * Math.sin(PI * e), tip: 0.3 * Math.sin(PI * e) };
    // On a phone the wheel rolls behind the text. It is hardly there until it stands in its place.
    const pale = narrow.matches ? 0.92 * smooth((1 - p) * 7) : 0;
    for (const [from, to, on, rest] of [[0, edge, C.emerald, C.moss], [edge, z.h, C.fern, C.stone]] as const) {
      if (to <= from) continue; z.g.save(); z.g.beginPath(); z.g.rect(0, from, z.w, to - from); z.g.clip();
      const bars = wheel(g, dial.turn * e, on, tint(on, rest, smooth(p * 1.4 - 0.3)), 0, e); if (pale) for (const b of bars) b.k *= 1 - pale * smooth((b.y - shade.y + 30) / 60); draw(z.pen, bars, eye); z.g.restore();
    }
  }

  // ---------- the visitor ----------
  const stir = () => { last = performance.now(); if (asleep) { asleep = false; s.wake(); } };
  const point = (x: number, y: number) => { const b = sky.getBoundingClientRect(); eye_.x = x - b.left; eye_.y = y - b.top; eye_.on = 1.5; if (S < 1) s.wake(); };
  root.addEventListener("pointermove", (e) => { stir(); if (e.pointerType !== "touch") point(e.clientX, e.clientY); }, { passive: true });
  root.addEventListener("touchmove", (e) => { stir(); point(e.touches[0].clientX, e.touches[0].clientY); }, { passive: true });
  root.addEventListener("pointerdown", (e) => { stir(); if (S > 0.3 || (e.target as Element).closest("a,button")) return; point(e.clientX, e.clientY); wave = time; waveAt = deg(Math.atan2(eye_.y - first.y, eye_.x - first.x)); s.wake(); });
  // Whoever jumps past the story finds it finished when they come back.
  addEventListener("scroll", () => { stir(); if (moves() && sky.getBoundingClientRect().bottom < 0) { S = want = raw = read(); hung = null; root.classList.add("gone"); dial.land(S >= LANDED); } s.wake(); }, { passive: true }); addEventListener("keydown", stir);
  setInterval(() => { if (!asleep && moves() && S === 0 && document.visibilityState === "visible" && performance.now() - last > REST_AFTER) { asleep = true; s.wake(); } }, 2000);
  new ResizeObserver(() => { measure(); s.wake(); }).observe(root); void document.fonts.ready.then(() => { measure(); s.wake(); });

  measure(); S = want = raw = read(); dial.land(!moves() || S >= LANDED);
  let seen = false; try { seen = !!sessionStorage.getItem(SEEN); sessionStorage.setItem(SEEN, "1"); } catch { /* private windows may refuse storage */ }
  if (!seen && S < 0.3) born = 0;
  // Whoever comes from another page sees the iris first. The opening waits until its blades are open.
  if (born === 0 && document.documentElement.classList.contains("turning")) { behind = true; addEventListener("turned", () => { behind = false; s.wake(); }, { once: true }); }
  s.wake();
  return {
    /** Puts a question to the network. */ ask(k: number) { q = k; if (S >= 0.7) thought = 0; s.wake(); },
    /** The visitor turned movement on or off. */ moves(on: boolean) { if (!on) return dial.land(true); measure(); S = -1; s.paint(); s.wake(); },
  };
}

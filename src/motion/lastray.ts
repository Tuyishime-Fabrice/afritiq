/** The last ray, at the end of every main page: the emblem with 23 rays and one open place that points at the button. The 24th ray comes out
    of the button. It slides near when somebody points at the button, and locks in when they press it. Then a wave runs around the ring. */
import { all, back, C, clamp, corners, draw, lerp, mod, PI, ray, smooth, tint, type Bar } from "./bars";
import { moves, onMoves, stage } from "./stage";

const FAR = 0.786;                                                                     // the middle of a level ray, as a share of the radius
export function lastRay(root: HTMLElement) {
  const button = root.querySelector<HTMLAnchorElement>("[data-ray]")!, seat = root.querySelector<HTMLElement>(".last-ring")!, tall = matchMedia("(max-width:56rem)");
  let g = { x: 0, y: 0, r: 1 }, park = 1, near = 0.3, way = 1, speed = 0, born = -1, point = false, lock = -1, from = 0;
  const measure = () => {
    const b = root.getBoundingClientRect(), s = seat.getBoundingClientRect(), a = button.getBoundingClientRect(); g = { x: s.left - b.left + s.width / 2, y: s.top - b.top + s.height / 2, r: Math.min(s.width, s.height) * 0.47 };
    // how far the ray has to go: from beside the button to its place
    const half = g.r * 0.214; park = (tall.matches ? g.y - g.r * FAR - (a.bottom - b.top) - 14 - half : g.x - g.r * FAR - (a.right - b.left) - 16 - half) / g.r; park = Math.max(park, 0.06); near = Math.min(0.2, park * 0.5);
  };
  const open = () => (tall.matches ? 18 : 12);
  const s = stage(root.querySelector("canvas")!, (S, dt) => {
    if (!moves()) return false;
    const T = born, eye = { x: g.x, y: g.y, far: g.r * 3.2 }; if (born >= 0) born += dt; if (lock >= 0) lock += dt;
    // the ray: out of the button, near its place, or in it
    const goal = point ? near : park; if (lock < 0) { speed += ((goal - way) * 190 - speed * 19) * dt; way += speed * dt; } else way = from * (1 - back(lock / 0.17, 1.1));
    const n = open(), a = tall.matches ? -PI / 2 : PI, ux = Math.cos(a), uy = Math.sin(a), notch = lock > 0.2 ? 15 * back((lock - 0.2) / 0.4, 1.2) : 0, wave = lock - 0.12;
    const bars = all((i): Bar => {
      const off = Math.abs(((mod(i - n, 24) + 12) % 24) - 12), hit = lock < 0 ? 0 : Math.exp(-(((wave * 30 - off) / 1.7) ** 2)), b = ray(g.x, g.y, g.r, i * 15 + notch, tint(C.emerald, C.ivory, hit * 0.8), 1, { grow: 0.09 * hit });
      if (hit > 0.01) { b.z = g.r * 0.24 * hit; b.p = 0.45 * hit; }
      if (i !== n) return b;
      const e = T < 0 ? 0 : clamp((T - 0.25) / 0.7), out = back(e, 0.9), d = lerp(park + 0.42, way, out); b.x += ux * d * g.r; b.y += uy * d * g.r; b.k = smooth(e * 6); b.r = lock < 0 ? PI * (1 - out) : 0; b.z = (b.z ?? 0) + (e < 1 ? g.r * 0.3 * Math.sin(PI * clamp(e / 0.7)) : 0); return b;
    });
    if (lock < 0 || lock < 0.1) S.pen.line(corners(ray(g.x, g.y, g.r, n * 15, C.moss)), tint(C.moss, C.ivory, point ? 0.7 : 0.3), 1, 1.5, true);
    draw(S.pen, bars, eye); return (T >= 0 && T < 1.1) || Math.abs(goal - way) > 0.0005 || Math.abs(speed) > 0.002 || (lock >= 0 && lock < 1.2);
  }, measure);
  new IntersectionObserver(([e], o) => { if (!e.isIntersecting) return; o.disconnect(); way = park; born = 0; s.wake(); }, { threshold: 0.6 }).observe(button);
  new ResizeObserver(() => { measure(); if (born < 0 || !point) way = park; s.paint(); s.wake(); }).observe(root); void document.fonts.ready.then(() => { measure(); way = park; s.wake(); });

  const look = (v: boolean) => { point = v; s.wake(); }, press = () => { if (lock >= 0 || !moves()) return; from = way; lock = 0; born = 9; s.wake(); }, free = () => { if (lock < 0) return; lock = -1; way = near; speed = 0; s.wake(); };
  button.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") look(true); }); button.addEventListener("pointerleave", () => { look(button.matches(":focus-visible")); if (!going) free(); });
  button.addEventListener("focus", () => look(true)); button.addEventListener("blur", () => look(false)); let going = false;
  button.addEventListener("pointerdown", (e) => { if (!e.button) press(); }); button.addEventListener("pointercancel", free);
  // The page changes as soon as the ray is in its place, a fifth of a second after the press. The next page is being fetched all the while.
  button.addEventListener("click", (e) => { if (!moves() || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return free(); press(); going = true; const wait = 200 - lock * 1000; if (wait > 15) { e.preventDefault(); setTimeout(() => { location.href = button.href; }, wait); } });
  addEventListener("pageshow", (e) => { if (e.persisted) { going = false; point = false; lock = -1; way = park; s.wake(); } }); onMoves(() => { measure(); way = park; s.paint(); s.wake(); });
}
document.querySelectorAll<HTMLElement>("[data-last]").forEach(lastRay);

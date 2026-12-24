/** On Home the emblem comes apart into eight pictures, three bars for each sector. Whoever points at a sector sees its bars turn over once. */
import { C, draw, emblem, fly, hop, type Place } from "./bars";
import { SECTORS, sectors, three } from "./sectors";
import { moves, onMoves, stage } from "./stage";

document.querySelectorAll<HTMLElement>("[data-sectors]").forEach((list) => {
  const links = [...list.querySelectorAll<HTMLElement>("a")], turn = links.map(() => 1); let places: Place[] = [], ring = { x: 0, y: 0, s: 1 }, p = -0.12, seen = false;
  const measure = () => { const b = list.getBoundingClientRect(); places = links.map((a) => { const r = a.querySelector("svg")!.getBoundingClientRect(); return { x: r.left - b.left + r.width / 2, y: r.top - b.top + r.height / 2, s: r.width / 2 }; }); ring = { x: b.width / 2, y: Math.min(b.height / 2, innerHeight * 0.4), s: Math.min(b.width * 0.42, b.height * 0.45, 210) }; };
  const s = stage(list.querySelector("canvas")!, (S, dt) => {
    if (!moves()) return false; if (seen) p = Math.min(1, p + dt / 1.5);
    const eye = { x: ring.x, y: ring.y, far: ring.s * 5 }; let busy = seen && p < 1;
    if (p < 1) draw(S.pen, fly(emblem(ring.x, ring.y, ring.s, C.fern), sectors(places), Math.max(0, p), ring, { order: (i) => ((i + 6) % 24) / 23, lift: 0.8 }), eye);
    else for (let k = 0; k < SECTORS; k++) { const u = places[k]; if (turn[k] < 1) { turn[k] = Math.min(1, turn[k] + dt / 0.62); busy ||= turn[k] < 1; } const t = turn[k], B = three(u, k); draw(S.pen, t < 1 ? B.map((b, j) => hop({ ...b, k: 1 }, b, Math.min(1, Math.max(0.0001, t * 1.5 - j * 0.25)), u.s * 0.5, 0.001, 2)) : B, { x: u.x, y: u.y, far: u.s * 5 }); }
    return busy;
  }, measure);
  new IntersectionObserver(([e], o) => { if (!e.isIntersecting) return; o.disconnect(); measure(); seen = true; s.wake(); }, { rootMargin: "0px 0px -35% 0px" }).observe(list);
  links.forEach((a, k) => { const go = () => { if (turn[k] >= 1 && p >= 1) { turn[k] = 0; s.wake(); } }; a.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") go(); }); a.addEventListener("focus", () => { if (a.matches(":focus-visible")) go(); }); });
  onMoves(() => { measure(); s.paint(); s.wake(); });
});

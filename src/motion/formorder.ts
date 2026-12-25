/** Beside the consultation request: every finished answer takes a part of the heap and puts it in order. The one thing to do first stands up when the request is sent. */
import { all, C, clamp, draw, type Bar } from "./bars";
import { finished } from "./fields";
import { BEST, heap, ranks, rise } from "./order";
import { moves, onMoves, stage } from "./stage";

const box = document.querySelector<HTMLElement>("[data-form-order]"), form = document.querySelector<HTMLFormElement>("form.consult");
if (box && form) {
  const p = all(() => 0); let goal = 0, sent = false, u = { x: 0, y: 0, s: 1 }, A: Bar[] = [], B: Bar[] = [];
  const s = stage(box.querySelector("canvas")!, (S, dt) => {
    const live = moves(); let busy = false; for (let i = 0; i < 24; i++) { const to = sent || (i < goal && i !== BEST) ? 1 : 0; if (p[i] === to) continue; if (live && i && to && p[i - 1] < 0.12) { busy = true; continue; } p[i] = live ? clamp(p[i] + (to ? dt / 0.85 : -dt / 0.6)) : to; busy = true; }
    S.pen.line([S.w * 0.08, S.h * 0.92, S.w * 0.92, S.h * 0.92], C.stone, 1, 1.5); draw(S.pen, all((i) => rise(A[i], B[i], p[i], u.s, i)), { x: u.x, y: u.y, far: u.s * 3.6 }); return busy && live;
  }, () => { const { w, h } = s; u = { x: w * 0.52, y: h * 0.46, s: Math.min(w / 2.9, h / 2.6) }; A = heap(u); B = ranks({ left: w * 0.08, right: w * 0.92, base: h * 0.92 - 1, top: h * 0.1 }); });
  setTimeout(() => finished(form, (done, of) => { goal = Math.round((24 * done) / of); s.paint(); s.wake(); }, () => true));
  form.addEventListener("sent", () => { sent = true; s.paint(); s.wake(); }); onMoves(() => s.paint());
}

/** Beside a form: every finished field lights two of the 24 rays. Nothing moves while somebody types: the rays light when they leave the field.
    Sending the message fires the ignition. */
import { all, back, C, clamp, draw, mod, ray, tint } from "./bars";
import { strike } from "./pictures";
import { moves, onMoves, stage } from "./stage";

const box = document.querySelector<HTMLElement>("[data-form-ring]"), form = box?.closest(".form-split")?.querySelector<HTMLFormElement>("form[data-inquiry]");
if (box && form) {
  const touched = new Set<string>(); let lit = 0, sent = false, born = -1; const since = all(() => 9);
  const fields = () => ([...form.elements] as HTMLInputElement[]).filter((e) => e.name && !e.disabled && e.type !== "hidden" && !e.closest(".trap,[hidden]")), full = (e: HTMLInputElement) => (e.type === "checkbox" ? e.checked : !!e.value.trim() && e.validity.valid && !(e.minLength > 0 && e.value.trim().length < e.minLength));
  const s = stage(box.querySelector("canvas")!, (S, dt) => {
    const x = S.w / 2, y = S.h / 2, r = Math.min(S.w, S.h) * 0.4, live = moves(), T = born; if (born >= 0) born += dt; const notch = T < 0 ? 0 : -15 * (1 - back((T - 1.45) / 0.55)); let busy = T >= 0 && T < 2.6;
    draw(S.pen, all((i) => {
      const n = mod(i + 6, 24), on = sent || n < lit; if (on && since[i] < 9) since[i] += dt; const t = since[i] - (n % 2) * 0.09, hit = on && live && t >= 0 && t < 0.6 ? Math.sin(Math.PI * clamp(t / 0.42)) : 0; if (on && since[i] < 0.8) busy = true;
      const b = ray(x, y, r, i * 15 + notch, on && (t >= 0 || !live) ? tint(C.emerald, C.ivory, hit) : C.moss, 1, { grow: 0.12 * hit }); if (T < 0 || !live) return b; b.c = C.emerald; return strike(b, T - 0.1 - n * 0.045, r, Math.hypot(S.w, S.h) * 0.6);
    }), { x, y, far: r * 3 });
    return busy && live;
  });
  const count = () => { const n = Math.min(24, 2 * new Set(fields().filter((e) => touched.has(e.name) && full(e)).map((e) => e.name)).size); if (n === lit) return; for (let i = 0; i < 24; i++) { const k = mod(i + 6, 24); if (k >= lit && k < n) since[i] = 0; } lit = n; s.paint(); s.wake(); };
  const touch = (e: Event) => { const f = e.target as HTMLInputElement; if (f.name) { touched.add(f.name); count(); } };
  form.addEventListener("focusout", touch); form.addEventListener("change", touch); if (location.search) for (const e of fields()) if (new URLSearchParams(location.search).get(e.name)) touched.add(e.name); count();
  form.addEventListener("sent", () => { sent = true; born = moves() ? 0 : -1; s.paint(); s.wake(); }); onMoves(() => s.paint());
}

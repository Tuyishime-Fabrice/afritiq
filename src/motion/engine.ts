/** The concept of the Recruitment Intelligence Engine, to try out. The visitor chooses what counts: 212 bars lie down or stand up, the list and the
    reasons follow, and the choice stays with the visitor. Nobody disappears: the last of the list can be read as easily as the first. */
import { chosenOf, COUNT, FIRST, found, met, number, proof, ranked } from "@/lib/engine";
import { all, back, C, corners, lerp } from "./bars";
import { grid, one, share } from "./field";
import { moves, onMoves, stage } from "./stage";

interface Say { asks: { yes: string[][]; no: string[][] }[]; one: string; many: string; nothing: string; who: string; why: string; met: string; yes: string; undo: string; shortlisted: string; declined: string; decides: string; bottom: string; top: string }
const root = document.querySelector<HTMLElement>("[data-engine]");
if (root) {
  const $ = <T extends HTMLElement>(q: string) => root.querySelector<T>(q)!, say = JSON.parse($("script[type]").textContent!) as Say;
  const boxes = [...root.querySelectorAll<HTMLInputElement>("[data-c]")], rows = [...root.querySelectorAll<HTMLButtonElement>("[data-four] button")], why = $("[data-why]"), yes = $<HTMLButtonElement>("[data-yes]"), no = $<HTMLButtonElement>("[data-no]"), state = $("[data-state]"), bottom = $<HTMLButtonElement>("[data-bottom]");
  let chosen = [...FIRST], at = +rows[0].dataset.i!, low = false; const said = new Map<number, "yes" | "no">();
  const from = all((i) => share(i, chosen), COUNT), goal = [...from]; let run = 9;

  const s = stage($<HTMLCanvasElement>("canvas"), (S, dt) => {
    if (!moves()) return false; run += dt; const g = grid(S.w, S.h);
    for (let i = 0; i < COUNT; i++) {
      const t = (run - (i % g.cols) * 0.014) / 0.42, b = one(i, t <= 0 ? from[i] : t >= 1 ? goal[i] : lerp(from[i], goal[i], back(t, 1.1)), g); if (said.get(i) === "yes") b.c = C.ivory; if (said.get(i) === "no") b.k = 0.4;
      S.pen.shape(corners(b), b.c, b.k); if (i === at) S.pen.line([b.x - g.cell * 0.47, b.y - g.cell * 0.47, b.x + g.cell * 0.47, b.y - g.cell * 0.47, b.x + g.cell * 0.47, b.y + g.cell * 0.47, b.x - g.cell * 0.47, b.y + g.cell * 0.47], C.ivory, 1, 1.5, true);
    }
    return run < 1.1;
  });
  function list() {
    const order = ranked(chosen), four = low ? order.slice(-4) : order.slice(0, 4), need = chosenOf(chosen); if (!four.includes(at)) at = low ? four[3] : four[0];
    rows.forEach((b, k) => { const i = four[k]; b.dataset.i = String(i); b.setAttribute("aria-pressed", String(i === at)); b.classList.toggle("on", i === at); b.firstElementChild!.textContent = say.who.replace("#", number(i)); b.lastElementChild!.textContent = say.met.replace("#", String(met(i, chosen))).replace("%", String(need)); });
    bottom.textContent = low ? say.top : say.bottom; read();
  }
  function read() {
    $("[data-who]").textContent = say.why.replace("#", number(at));
    why.replaceChildren(...chosen.map((on, c) => ({ c, on, ...proof(at, c) })).sort((a, b) => Number(b.on) - Number(a.on)).map((p) => { const li = document.createElement("li"), b = document.createElement("b"), w = document.createElement("span"), [what, where] = (p.ok ? say.asks[p.c].yes : say.asks[p.c].no)[p.k]; b.textContent = what; w.textContent = where; li.classList.toggle("gap", !p.ok); li.classList.toggle("off", !p.on); li.append(b, w); return li; }));
    const v = said.get(at); yes.textContent = v ? say.undo : say.yes; no.hidden = !!v; state.textContent = v === "yes" ? say.shortlisted : v === "no" ? say.declined : say.decides; s.paint();
  }
  boxes.forEach((b) => { b.checked = FIRST[+b.dataset.c!]; b.addEventListener("change", () => {
    chosen = boxes.map((o) => o.checked); const g = grid(s.w, s.h); for (let i = 0; i < COUNT; i++) { const t = (run - (i % g.cols) * 0.014) / 0.42; from[i] = t >= 1 ? goal[i] : t <= 0 ? from[i] : lerp(from[i], goal[i], back(t, 1.1)); goal[i] = share(i, chosen); } run = 0;
    const n = found(chosen); $("[data-found]").textContent = !chosenOf(chosen) ? say.nothing : n === 1 ? say.one : say.many.replace("#", String(n)); low = false; at = ranked(chosen)[0]; list(); s.wake();
  }); });
  rows.forEach((b) => { b.disabled = false; b.onclick = () => { at = +b.dataset.i!; list(); }; }); bottom.onclick = () => { low = !low; at = -1; list(); };
  yes.onclick = () => { if (said.has(at)) said.delete(at); else said.set(at, "yes"); read(); }; no.onclick = () => { said.set(at, "no"); read(); yes.focus(); };
  onMoves(() => s.paint());
}

/** The list of the twelve trainings with its filters. The emblem beside it lights two rays for every training that is left. */
import { all, C, clamp, draw, mod, ray, tint } from "./bars";
import { today } from "./days";
import { moves, onMoves, stage } from "./stage";

const root = document.querySelector<HTMLElement>("[data-list]");
if (root) {
  const form = root.querySelector<HTMLFormElement>(".filters")!, rows = [...root.querySelectorAll<HTMLElement>(".programmes>li")], count = root.querySelector<HTMLElement>("[data-count]")!, none = root.querySelector<HTMLElement>("[data-none]")!, find = form.elements.namedItem("find") as HTMLInputElement, dated = form.elements.namedItem("dated") as HTMLInputElement | null, W = JSON.parse(root.dataset.words!) as { one: string; many: string };
  const plain = (s: string) => s.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "").replace(/\b(\p{L})\s*&\s*(\p{L})\b/gu, "$1and$2").replace(/[^\p{L}\p{N}]+/gu, " "), text = rows.map((r) => ` ${plain(r.dataset.find!)}`), lit = rows.map(() => 1), field = () => (form.elements.namedItem("field") as RadioNodeList).value; let near = -1; const big = rows.map(() => 0);
  const s = stage(root.querySelector("canvas")!, (S, dt) => {
    const x = S.w / 2, y = S.h / 2, r = Math.min(x, y) / 1.13, live = moves(); let busy = false; const go = (a: number[], k: number, to: number) => { if (a[k] === to) return; a[k] = live ? (to > a[k] ? Math.min(to, a[k] + dt / 0.22) : Math.max(to, a[k] - dt / 0.22)) : to; busy = true; };
    rows.forEach((e, k) => { go(lit, k, e.hidden ? 0 : 1); go(big, k, near === k ? 1 : 0); });
    draw(S.pen, all((i) => { const k = mod(i + 6, 24) >> 1; return ray(x, y, r, i * 15, tint(C.stone, C.fern, clamp(lit[k])), 1, { grow: 0.13 * big[k] }); })); return busy && live;
  });
  const apply = (said = true) => {
    const words = plain(find.value).split(" ").filter(Boolean), f = field(); let n = 0; rows.forEach((r, i) => { r.hidden = !((!f || r.dataset.fields!.split(" ").includes(f)) && (!dated?.checked || (r.dataset.dated ?? "") >= today) && words.every((w) => text[i].includes(` ${w}`))); if (!r.hidden) n++; });
    const t = n === 1 ? W.one : W.many.replace("{n}", String(n)); if (count.textContent !== t) count.textContent = t; none.hidden = n > 0; if (!moves()) s.paint(); s.wake(); if (!said) return;
    const url = new URL(location.href); for (const [k, v] of [["field", f], ["find", find.value.trim()]]) if (v) url.searchParams.set(k, v); else url.searchParams.delete(k); history.replaceState(history.state, "", url);
  };
  const ask = new URLSearchParams(location.search), want = form.querySelector<HTMLInputElement>(`[name=field][value="${CSS.escape(ask.get("field") ?? "")}"]`); if (want) want.checked = true; if (ask.get("find")) find.value = ask.get("find")!;
  form.addEventListener("input", () => apply()); form.addEventListener("submit", (e) => e.preventDefault()); root.querySelector<HTMLButtonElement>("[data-clear]")!.onclick = () => { form.reset(); (form.querySelector("[name=field][value='']") as HTMLInputElement).checked = true; find.value = ""; apply(); find.focus(); };
  rows.forEach((r, k) => { const on = () => { near = k; s.wake(); }, off = () => { if (near === k) near = -1; s.wake(); }; r.addEventListener("pointerenter", on); r.addEventListener("pointerleave", off); r.addEventListener("focusin", on); r.addEventListener("focusout", off); });
  if (dated) dated.closest("label")!.hidden = !rows.some((r) => (r.dataset.dated ?? "") >= today); apply(false); onMoves(() => s.paint());
}

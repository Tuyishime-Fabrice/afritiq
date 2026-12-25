/** A small world and everything a visitor can do with it: pause it, play it again, drag the late task, steer the arm, turn the needle, run along the
    shelf. The dial and the page of every training use it. The markup is in src/components/World.astro. */
import { W } from "@/copy/live";
import { moves } from "./moves";
import { scene } from "./scene";
import { worlds } from "./worlds";

export function taking(root: HTMLElement) {
  const $ = <T extends HTMLElement>(q: string) => root.querySelector<T>(q)!, hint = $(".hint"), again = $<HTMLButtonElement>("[data-again]"), pull = $(".pull"), range = $<HTMLInputElement>(".pull input"), days = $<HTMLOutputElement>(".pull output"), steer = $(".steer");
  const late = (v: number) => { const n = Math.round(v * 10); range.value = String(n); days.value = n ? W.daysLate(n) : W.onTime; };
  const world = scene($(".world"), worlds(), { pull: late, state(s) { again.textContent = s === "plays" ? W.pause : s === "waits" ? W.goOn : W.again; } });
  again.onclick = () => { if (world.state === "plays") world.pause(true); else if (world.state === "waits") world.pause(false); else { late(0); world.replay(); } };
  range.oninput = () => world.pull(+range.value / 10);
  // steering with buttons and arrow keys: one press is one step, and a button that is held goes on
  const ways: Record<string, [number, number]> = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }, way = (e: Event) => (e.target as Element).closest<HTMLElement>("[data-way]")?.dataset.way; let press = 0; const loose = () => clearTimeout(press);
  steer.onclick = (e) => { const w = way(e); if (w) world.steer(...ways[w]); }; steer.onkeydown = (e) => { const w = ways[e.key]; if (w) { e.preventDefault(); world.steer(...w); } };
  steer.onpointerdown = (e) => { const w = way(e); if (!w) return; const on = () => { world.steer(...ways[w]); press = window.setTimeout(on, 110); }; loose(); press = window.setTimeout(on, 300); }; for (const t of ["pointerup", "pointercancel", "blur"]) addEventListener(t, loose);
  /** Shows the picture of training `k`, counted from 0, and the controls that belong to it. */
  return (k: number, first: boolean) => {
    world.show(k, first); const p = moves() ? world.world.part : undefined; hint.textContent = p ? W.part[world.world.id as keyof typeof W.part] ?? "" : "";
    pull.hidden = p?.by !== "pull"; steer.hidden = p?.by !== "plane" && p?.by !== "line"; steer.classList.toggle("line", p?.by === "line"); again.hidden = !moves(); root.classList.toggle("calm", !moves()); late(0);
  };
}

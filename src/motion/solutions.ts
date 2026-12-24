/** Starts the page AI solutions: the field behind the title, the lens, and the picture that rebuilds itself for each thing we build. */
import "./magnet";
import "./lens";
import { builds } from "./builds";
import { onMoves } from "./moves";
import { scene } from "./scene";

const root = document.querySelector<HTMLElement>("[data-making]")!, pic = root.querySelector<HTMLElement>(".making-pic")!, rows = [...root.querySelectorAll<HTMLDetailsElement>("details")], player = scene(pic, builds()); let now = Math.max(0, rows.findIndex((d) => d.open));
const show = (k: number, first = false) => { now = k; player.show(k, first); pic.setAttribute("aria-label", rows[k].dataset.picture!); }; show(now, true); onMoves(() => show(now, true));
rows.forEach((d, k) => d.addEventListener("toggle", () => { if (d.open && k !== now) show(k); }));

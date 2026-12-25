/** The training finder. After every answer the two rays of a training that fits grow, and the others go dark. */
import { rank, suggest } from "@/lib/finder";
import { REST, ring } from "./askring";
import { moves } from "./moves";

interface Training { id: string; name: string; who: string; sum: string; href: string }
interface Words { trainings: Training[]; questions: { q: string; o: Record<string, string> }[]; fits: string; also: string; because: string; see: string }
document.querySelectorAll<HTMLElement>("[data-finder]").forEach((root) => {
  const W = JSON.parse(root.querySelector("[data-finder-words]")!.textContent!) as Words, steps = [...root.querySelectorAll<HTMLElement>("[data-q]")], fits = root.querySelector<HTMLElement>("[data-fits]")!, again = root.querySelector<HTMLElement>("[data-again]")!, R = ring(root.querySelector("canvas")!); const and = new Intl.ListFormat(document.documentElement.lang, { type: "conjunction" }); let answers: string[] = [];
  const el = (tag: string, text = "", cls = "") => { const e = document.createElement(tag); e.textContent = text; if (cls) e.className = cls; return e; };
  const light = () => { const r = rank(answers), best = r[0]?.score ?? 1, last = answers.length === steps.length ? suggest(answers).map((f) => f.id) : null; R.set((n) => { const id = W.trainings[n >> 1].id, f = r.find((x) => x.id === id); return !answers.length ? REST : last ? (last.includes(id) ? 1 : 0.06) : f ? 0.35 + 0.6 * (f.score / best) : 0.06; }); };
  function show(focus = true) {
    const at = answers.length; steps.forEach((s, i) => { s.hidden = i !== at; s.querySelectorAll<HTMLElement>("[data-a]").forEach((b) => b.setAttribute("aria-pressed", "false")); }); const done = at === steps.length; fits.hidden = again.hidden = !done; light();
    if (done) fits.replaceChildren(...suggest(answers).map((f, i) => {
      const t = W.trainings.find((x) => x.id === f.id)!, a = el("article"), h = el("h3"), link = el("a", t.name) as HTMLAnchorElement, why = el("p", "", "small"), go = el("p"), see = el("a", W.see, i ? "go" : "btn") as HTMLAnchorElement; link.href = see.href = t.href; h.append(link); go.append(see);
      why.append(el("b", `${W.because} `), `${and.format(f.because.map((q) => `“${W.questions[q].o[answers[q]]}”`))}.`); a.append(el("p", i ? W.also : W.fits, "small muted"), h, el("p", `${t.who}. ${t.sum}`), why, go); return a;
    }));
    // On a phone the first question is long, so the next one starts above the screen.
    const seat = root.querySelector(matchMedia("(max-width:60rem)").matches ? ".ask-ring" : ".ask-box")!; if (focus && seat.getBoundingClientRect().top < 60) seat.scrollIntoView({ block: "start", behavior: moves() ? "smooth" : "auto" });
    if (focus) (done ? fits : steps[at].querySelector<HTMLElement>("h3")!).focus({ preventScroll: true });
  }
  root.addEventListener("click", (e) => {
    const b = (e.target as Element).closest<HTMLElement>("button"); if (!b) return;
    if (b.dataset.a) { b.setAttribute("aria-pressed", "true"); answers.push(b.dataset.a); root.dataset.used = ""; show(); } else if ("back" in b.dataset) { const was = answers.pop(); show(); steps[answers.length].querySelector(`[data-a="${was}"]`)?.setAttribute("aria-pressed", "true"); } else if (b.closest("[data-again]")) { answers = []; show(); }
  });
});

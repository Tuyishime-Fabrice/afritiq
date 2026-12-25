/** The training finder: three questions, one or two suggestions, no AI. Every answer gives points to the trainings it speaks for (by their scene).
    The one with the most points is suggested, and a second one if it comes close. */
type Points = Record<string, number>;
export const RULES: Record<string, Points>[] = [
  { money: { finance: 5, powerbi: 1 }, projects: { projects: 5, meal: 3 }, lead: { leaders: 5 }, numbers: { research: 3, powerbi: 4, data: 1 }, teach: { education: 5, research: 3 }, media: { content: 5 }, guests: { tourism: 5 }, build: { robotics: 6 }, start: { startups: 5 } },
  { new: { data: 4 }, some: {}, much: { research: 2, powerbi: 2, data: -3 } },
  { time: { finance: 1, projects: 1, tourism: 1, content: 1 }, trust: { powerbi: 3, meal: 2, research: 1 }, ideas: { startups: 3, robotics: 1, content: 1 }, rules: { leaders: 3 }, basics: { data: 3 } },
];
export interface Fit { id: string; score: number; /** the numbers of the answers that spoke for it */ because: number[] }
/** All trainings that got points from the answers so far, the best first. Between equals the daily work decides, which is the first question. */
export function rank(answers: readonly string[]): Fit[] {
  const fits = new Map<string, Fit>(), first = (f: Fit) => RULES[0][answers[0]]?.[f.id] ?? 0;
  answers.forEach((a, q) => { for (const [id, p] of Object.entries(RULES[q]?.[a] ?? {})) { const f = fits.get(id) ?? { id, score: 0, because: [] }; f.score += p; if (p > 0) f.because.push(q); fits.set(id, f); } });
  return [...fits.values()].filter((f) => f.score > 0).sort((a, b) => b.score - a.score || first(b) - first(a) || a.id.localeCompare(b.id));
}
/** One or two suggestions for three answers. */
export const suggest = (answers: readonly string[]): Fit[] => { const r = rank(answers); return r.slice(0, r[1] && r[1].score >= r[0].score * 0.6 ? 2 : 1); };

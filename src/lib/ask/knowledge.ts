/** What Ask AFRITIQ knows: the text of this website, page by page, and nothing else. The made-up examples on the pages are left out on purpose. */
import type { copy } from "../../copy/index";
type Texts = ReturnType<typeof copy>;
export interface Page { path: string; title: string; text: string }
interface Entry<D> { slug: string; data: D; body?: string }
interface Pair { name: string; detail: string }
export interface Sources {
  trainings: Entry<{ name: string; audience: string; audienceConfirmed: boolean; summary: string; outcomes: string[]; topics: string[]; contentConfirmed: boolean; format: string; length: string; fee: string }>[];
  products: Entry<{ name: string; tagline: string; summary: string; problem: string; capabilities: Pair[]; customers: string[]; benefits: Pair[]; stage: string; status: "development" | "pilot" | "launched" }>[];
  articles: Entry<{ title: string; summary: string }>[];
  legal: Entry<{ title: string }>[];
  dates: { training: string; starts: string; ends: string; format: string; place: string; open: boolean }[];
  site: { contact: Record<string, string>; departments: { type: string; email: string }[]; replyWithinWorkingDays: number };
}
const list = (h: string, items: readonly string[]) => `${h}:\n${items.map((i) => `- ${i}`).join("\n")}`, plain = (s = "") => s.replace(/<[^>]+>/g, " ").replace(/\[([^\]]+)\]\([^)]*\)/g, "$1").replace(/[*_`#>]+/g, "").replace(/\n{3,}/g, "\n\n").trim();

/** `t` holds the texts of one language. The result is the same for the same website, so that the provider can keep it ready between two questions. */
export function pages(t: Texts, s: Sources): Page[] {
  const c = t.common, sol = t.solutions, web = t.websites, con = t.consultancy, tr = t.training, ab = t.about, out: Page[] = [], add = (path: string, title: string, ...text: string[]) => out.push({ path, title, text: text.filter(Boolean).join("\n\n") });
  add("/", "Home", c.describe, c.tagline, list("Four services", ab.divisions.items.map((d) => `${d.name}: ${d.does}`)));
  add("/ai-solutions/", sol.title, sol.lead, list(sol.build.h, sol.build.items.map((i) => `${i.name}: ${i.summary} ${sol.build.example}: ${i.example} ${sol.build.receive}: ${i.receive}`)), list(`${sol.stages.h}. ${sol.stages.p}`, sol.stages.items.map((i) => `${i.h}: ${i.p} ${i.out}`)), sol.last.p);
  add("/ai-websites/", web.title, web.lead, list(web.does.h, web.does.items.map((i) => i.join(": "))), list(web.never.h, web.never.items.map((i) => i.join(" "))), `${web.form.h}: ${web.form.p}`, `${web.last.h} ${web.last.p}`);
  add("/consultancy/", con.title, con.lead, list(con.topics.h, con.topics.items.map((i) => `${i.name} (${i.q}): ${i.p} ${con.topics.receive}: ${i.receive}`)), list(con.steps.h, con.steps.items.map((i) => `${i.h}: ${i.p} ${i.out}`)), con.form.points.join(". "), con.last.p);
  add("/training/", tr.title, tr.lead, list(tr.list.h, s.trainings.map((e) => `${e.data.name}, ${tr.for(e.data.audience)}`)), s.dates.length ? "" : tr.board.empty, `${tr.teams.h}: ${tr.teams.lead}`, list(tr.teams.h, tr.teams.points), tr.register.p);
  for (const e of s.trainings) {
    const d = e.data, one = tr.one, draft = d.contentConfirmed ? "" : ` (${one.draft})`, own = s.dates.filter((x) => x.training === e.slug);
    add(`/training/${e.slug}/`, d.name, `${tr.for(d.audience)}${d.audienceConfirmed ? "" : ` ${c.confirm}`}. ${d.summary}`, list(one.able + draft, d.outcomes), list(one.topics + draft, d.topics), `${one.format}: ${d.format}. ${one.length}: ${d.length}. ${one.fee}: ${d.fee}. ${one.dates}: ${own.length ? own.map((x) => `${x.starts} to ${x.ends}, ${x.format}, ${x.place}${x.open ? "" : `, ${tr.board.full}`}`).join("; ") : `[${c.toCome}]`}.`);
  }
  add("/products/", t.products.title, t.products.lead, list(t.products.labels.h, Object.values(c.status).map((x) => `${x.name}: ${x.means}`)));
  for (const e of s.products) {
    const d = e.data, one = t.products.one, pair = (p: Pair) => `${p.name}: ${p.detail}`;
    add(`/products/${e.slug}/`, d.name, `${c.status[d.status].name}. ${c.status[d.status].means}`, `${d.tagline} ${d.summary}`, `${one.problem}: ${d.problem}`, list(d.status === "development" ? one.designed : one.does, d.capabilities.map(pair)), list(one.who, d.customers), list(d.status === "development" ? one.expect : one.changes, d.benefits.map(pair)), `${one.today}: ${d.stage}`, plain(e.body));
  }
  add("/industries/", t.industries.title, t.industries.lead, ...t.industries.items.map((i) => `${list(`${i.name}. ${i.summary} ${t.industries.uses}`, i.uses)}\n${t.industries.first}: ${i.first}`));
  add("/insights/", t.insights.title, t.insights.lead, list(t.insights.list, s.articles.map((e) => `${e.data.title}: ${e.data.summary}`)));
  for (const e of s.articles) add(`/insights/${e.slug}/`, e.data.title, e.data.summary, plain(e.body));
  add("/about/", ab.title, ...ab.lead, `${ab.vision.h}: ${ab.vision.p}`, `${ab.mission.h}: ${ab.mission.p}`, list(ab.values.h, ab.values.items.map((i) => i.join(": "))), ...ab.new.p, ...ab.belief.p, ...ab.words.p, list(`${ab.practice.h}. ${ab.practice.p}`, ab.practice.items));
  add("/contact/", t.contact.title, t.contact.lead, list(t.contact.direct, s.site.departments.map((d) => `${t.contact.departments[d.type]}: ${d.email}`)), list(t.contact.details, [s.site.contact.address, s.site.contact.phone, s.site.contact.hours, s.site.contact.registration.replace(/^(?!\[)/, `${c.foot.registration} `)]), s.site.replyWithinWorkingDays > 0 ? t.contact.reply(s.site.replyWithinWorkingDays).trim() : "");
  for (const e of s.legal) add(`/${e.slug}/`, e.data.title, plain(e.body));
  return out;
}
export const asText = (all: readonly Page[]) => all.map((p) => `<page address="${p.path}" title="${p.title.replaceAll('"', "'")}">\n${p.text}\n</page>`).join("\n\n");

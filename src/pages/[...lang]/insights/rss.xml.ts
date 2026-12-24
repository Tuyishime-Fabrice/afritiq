import rss from "@astrojs/rss";
import type { APIContext } from "astro";
import { copy, everyLanguage, to } from "@/copy";
import { articles } from "@/lib/content";
import { site } from "@/lib/site";
export const getStaticPaths = everyLanguage;
export async function GET(c: APIContext) {
  const lang = c.currentLocale ?? "en", t = copy(lang).insights;
  return rss({ title: `${site.name}: ${t.title}`, description: t.rss, site: c.site!, customData: `<language>${lang}</language>`, items: (await articles(lang)).map((p) => ({ title: p.data.title, description: p.data.summary, pubDate: p.data.date, link: to(lang, `/insights/${p.slug}/`), categories: [t.topics[p.data.topic]] })) });
}

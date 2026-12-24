import data from "../data/site.json";
export const site = data;
export const nav = [
  { href: "/solutions/", label: "AI solutions" }, { href: "/advisory/", label: "Advisory" }, { href: "/academy/", label: "Academy" }, { href: "/products/", label: "Products" },
  { href: "/industries/", label: "Industries" }, { href: "/insights/", label: "Insights" }, { href: "/about/", label: "About" },
];
/** Text such as "[Phone number]" marks a detail that still has to be supplied. */
export const isPlaceholder = (s: string) => /^\[.*\]$/.test(s.trim());
export const fmtDate = (d: Date) => new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(d);
export const readingMinutes = (text: string) => Math.max(2, Math.round(text.trim().split(/\s+/).length / 210));

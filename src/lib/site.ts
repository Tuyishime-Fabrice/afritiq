import data from "../data/site.json";
export const site = data;
/** The four services come first, in the order of the story on Home. */
export const nav = [
  { href: "/ai-solutions/", label: "AI solutions" }, { href: "/ai-websites/", label: "AI-powered websites" }, { href: "/consultancy/", label: "Consultancy" }, { href: "/training/", label: "Training" },
  { href: "/products/", label: "Products" }, { href: "/insights/", label: "Insights" }, { href: "/about/", label: "About" },
];
/** Text such as "[Phone number]" marks a detail that still has to be supplied. */
export const isPlaceholder = (s: string) => /^\[.*\]$/.test(s.trim());
export const fmtDate = (d: Date) => new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(d);
export const readingMinutes = (text: string) => Math.max(2, Math.round(text.trim().split(/\s+/).length / 210));
/** "NGOs, M&E officers ..." stays as it is, "Teachers, lecturers ..." starts with a small letter after "For". */
export const forWhom = (audience: string) => audience.replace(/^[A-Z](?=[a-z])/, (c) => c.toLowerCase());

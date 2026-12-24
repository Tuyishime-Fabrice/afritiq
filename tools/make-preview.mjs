/** Turns the built site into a folder of plain files with relative links, for sharing a click-through preview. Usage: npm run build && node tools/make-preview.mjs */
import { cpSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs"; import path from "node:path";
const src = "dist/client", out = "preview"; rmSync(out, { recursive: true, force: true }); cpSync(src, out, { recursive: true });
for (const x of ["admin", "robots.txt", "_headers", "sitemap-0.xml", "sitemap-index.xml", "insights/rss.xml", "og", "site.webmanifest", "icon-192.png", "icon-maskable-512.png", "brand/afritiq-primary-on-light.svg", "brand/afritiq-compact-on-light.svg", "brand/afritiq-advisory-on-dark.svg", "brand/afritiq-academy-on-dark.svg", "brand/afritiq-labs-on-light.svg", "brand/email"]) rmSync(path.join(out, x), { recursive: true, force: true });
const walk = (d) => readdirSync(d).flatMap((f) => { const p = path.join(d, f); return statSync(p).isDirectory() ? walk(p) : [p]; });
const note = `<script>(()=>{const real=window.fetch;window.fetch=(u,o)=>String(u).includes("api/inquiry")?Promise.resolve(new Response(JSON.stringify({ok:false,message:"This is a preview, so nothing was sent. The form delivers by email once the site is hosted."}))):real(u,o)})()</script>`;
for (const f of walk(out)) {
  const up = "../".repeat(path.relative(out, f).split(path.sep).length - 1) || "./";
  const rel = (u) => { const [, p, rest] = /^([^?#]*)(.*)$/.exec(u), q = p.slice(1); return up + (q === "" || q.endsWith("/") ? q + "index.html" : q) + rest.replace(/\?[^#]*/, ""); };
  if (f.endsWith(".html")) {
    let h = readFileSync(f, "utf8").replace(/<meta http-equiv="content-security-policy"[^>]*>/i, "").replace(/<link rel="(?:canonical|manifest|alternate)"[^>]*>/g, "").replace(/<meta property="og:image[^>]*>/g, "")
      .replace(/ href="https:\/\/academy\.afritiq\.com[^"]*"/g, ' role="link" aria-disabled="true" title="The Academy platform is a separate application and is not hosted yet"').replace(/\b(href|src|action)="(\/[^"]*)"/g, (_, a, u) => `${a}="${rel(u)}"`).replace("</head>", note + "</head>");
    if (f === path.join(out, "index.html")) h = h.replace("</title>", '</title><meta name="claude:search" content="Preview of the AFRITIQ Technologies corporate website: home, AI solutions, advisory, academy, products, industries, insights, about and contact. A visitor browses services, training programmes, the recruitment engine product page and articles. Dark forest green with an emerald radial emblem and ivory pages. Company website, technology firm site mock-up.">');
    writeFileSync(f, h);
  } else if (f.endsWith(".css")) writeFileSync(f, readFileSync(f, "utf8").replace(/url\((["']?)(\/[^)"']+)\1\)/g, (_, q, u) => `url(${up}${u.slice(1)})`));
}
console.log(walk(out).length, "files in", out);

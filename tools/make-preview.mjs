/** Turns the built site into a folder of plain files with relative links, for sharing a click-through preview. The site lies in `preview/site`, and
    `preview/index.html` shows it at computer and phone size. Usage: npm run build && node tools/make-preview.mjs */
import { copyFileSync, cpSync, existsSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs"; import path from "node:path";
const src = "dist/client", out = "preview", site = path.join(out, "site"); rmSync(out, { recursive: true, force: true }); cpSync(src, site, { recursive: true }); copyFileSync("tools/preview.html", path.join(out, "index.html"));
const walk = (d) => readdirSync(d).flatMap((f) => { const p = path.join(d, f); return statSync(p).isDirectory() ? walk(p) : [p]; });
// What a preview does not need: the editor, files for search engines, and the pages that only lead on from an old address.
for (const x of ["admin", "robots.txt", "_headers", "sitemap-0.xml", "sitemap-index.xml", "insights/rss.xml", "og", "site.webmanifest", "icon-192.png", "icon-512.png", "icon-maskable-512.png", "brand/email"]) rmSync(path.join(site, x), { recursive: true, force: true });
for (const f of walk(site)) if (f.endsWith(".html") && /http-equiv="refresh"/i.test(readFileSync(f, "utf8"))) rmSync(f);
const note = `<script>(()=>{const real=window.fetch;window.fetch=(u,o)=>String(u).includes("api/inquiry")?Promise.resolve(new Response(JSON.stringify({ok:false,message:"This is a preview, so nothing was sent. The form delivers by email once the site is hosted."}))):real(u,o);try{sessionStorage.removeItem("afritiq.opening")}catch{}})()</script><style>@media(max-width:40rem){html{scrollbar-width:none}}</style>`; // a phone shows no scrollbar
const missing = new Set();
for (const f of walk(site)) {
  const up = "../".repeat(path.relative(site, f).split(path.sep).length - 1) || "./";
  const rel = (u) => { const [, p, rest] = /^([^?#]*)(.*)$/.exec(u), to = p.slice(1), file = to === "" || to.endsWith("/") ? to + "index.html" : to; if (!u.startsWith("/api/") && !existsSync(path.join(site, file))) missing.add(u); return up + file + rest.replace(/\?[^#]*/, ""); };
  if (f.endsWith(".html")) writeFileSync(f, readFileSync(f, "utf8").replace(/<meta http-equiv="content-security-policy"[^>]*>/i, "").replace(/<link rel="(?:canonical|manifest|alternate)"[^>]*>/g, "").replace(/<meta property="og:image[^>]*>/g, "")
    .replace(/ href="https:\/\/academy\.afritiq\.com[^"]*"/g, ' role="link" aria-disabled="true" title="The Academy platform is a separate application and is not hosted yet"').replace(/ srcset="[^"]*,[^"]*"/g, "").replace(/\b(href|src|srcset|action)="(\/[^"]*)"/g, (_, a, u) => `${a}="${rel(u)}"`).replace("</head>", () => note + "</head>"));
  else if (f.endsWith(".css")) writeFileSync(f, readFileSync(f, "utf8").replace(/url\((["']?)(\/[^)"']+)\1\)/g, (_, _q, u) => `url(${up}${u.slice(1)})`));
}
// One size of each picture is enough here. Files that no page of the preview uses, such as other versions of the logo, stay out.
const text = walk(out).filter((f) => /\.(html|css|js)$/.test(f)).map((f) => readFileSync(f, "utf8")).join("\n");
for (const f of walk(site)) if (/[\\/]brand[\\/]|\.(webp|jpg|png)$/.test(f) && !text.includes(path.basename(f))) rmSync(f);
// Every page and every anchor that the preview itself names.
const own = readFileSync(path.join(out, "index.html"), "utf8"); for (const [, file, hash] of own.matchAll(/["/](?:site\/)?((?:[a-z0-9-]+\/)*[a-z0-9]+\.html)(?:#([\w-]+))?"/g)) { const f = path.join(site, file); if (!existsSync(f)) missing.add(file); else if (hash && !readFileSync(f, "utf8").includes(`id="${hash}"`)) missing.add(`${file}#${hash}`); }
if (missing.size) { console.error("Links that lead nowhere:", [...missing].join(", ")); process.exit(1); }
console.log(walk(out).length, "files in", out);

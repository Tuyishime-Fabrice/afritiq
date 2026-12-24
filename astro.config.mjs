import { defineConfig } from "astro/config";
import node from "@astrojs/node";
import sitemap from "@astrojs/sitemap";

// Settings come from .env on a computer and from the environment on a server. What is already set in the environment wins.
try { process.loadEnvFile(); } catch { /* there is no .env file */ }
const address = process.env.SITE_URL || "https://afritiq.com", host = new URL(address).hostname;

// Every page is prebuilt to plain HTML. Only the two form addresses under /api run on a server.
export default defineConfig({
  site: address,
  output: "static",
  trailingSlash: "always",
  adapter: node({ mode: "standalone" }),
  integrations: [sitemap({ filter: (page) => !page.includes("/admin") && !page.includes("/contact/sent") })],
  build: { inlineStylesheets: "never", assets: "assets" },
  // The addresses of the first version of this website keep working.
  redirects: { "/solutions": "/ai-solutions/", "/advisory": "/consultancy/", "/academy": "/training/", ...Object.fromEntries(["ai-for-leaders", "applied-data-science", "business-intelligence-dashboards", "data-analytics-foundations", "data-governance-essentials", "machine-learning-in-practice", "python-for-data-work", "working-with-generative-ai"].map((p) => [`/academy/${p}`, "/training/"])) },
  markdown: { syntaxHighlight: false },
  security: {
    checkOrigin: true,
    // Behind a proxy (Caddy, Nginx) the form is accepted only for these names, and the proxy's report of the visitor's address is trusted only for them.
    allowedDomains: [{ hostname: host }, { hostname: `www.${host}` }],
    csp: {
      directives: ["default-src 'self'", "img-src 'self' data:", "font-src 'self'", "connect-src 'self' https://plausible.io https://cloudflareinsights.com", "form-action 'self'", "base-uri 'self'", "object-src 'none'"],
      scriptDirective: { resources: ["'self'", "https://plausible.io", "https://static.cloudflareinsights.com"] },
    },
  },
});

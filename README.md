# AFRITIQ corporate website

The public site for AFRITIQ Technologies: company, Labs, Advisory, Academy, products, insights and contact.
29 pages, prebuilt to plain HTML. Only the form address (`/api/inquiry/`) runs on a server.

## Run it on your computer

You need Node.js 22.12 or newer.

```bash
npm ci
npm run dev          # http://localhost:4321, updates as you edit
npm run build        # makes dist/
npm start            # serves dist/ as on the server
```

In development, forms print the message in the terminal instead of sending it.

## Change the content

| What | Where |
|---|---|
| Articles | `src/content/insights/` |
| Products and their stage | `src/content/products/` |
| Academy programmes | `src/content/programmes/` |
| Training dates | `src/data/intakes.json` (empty until real dates are confirmed) |
| Contact details, social links | `src/data/site.json` |
| Services and industries | `src/data/services.json`, `src/data/industries.json` |

A product's `status` is `development`, `pilot` or `launched`. The site shows the matching label everywhere, so change it only when it is true.

People who do not write code can edit all of this except services and industries at `/admin/`. To switch the editor on:

1. Put this project in a private GitHub repository.
2. In `public/admin/config.yml`, replace `YOUR-ORGANIZATION/afritiq-website` with its name.
3. Each editor signs in with **Sign In Using Access Token**: a fine-grained GitHub token limited to this repository, with "Contents: read and write".
4. Each save is a commit. Rebuild the site after a commit (see Deploy).

Before you publish, fill in the text in [square brackets]. To find it: `grep -rn "\[[A-Z]" src/data src/pages`.
When the contact details are final, set `contactDetailsConfirmed` to `true` in `src/data/site.json`.

## Settings

Copy `.env.example` to `.env`. The important ones:

| Setting | Meaning |
|---|---|
| `SITE_URL` | The public address. Used **when building**: for search engines, sharing, and to decide which address the forms accept. A different domain needs a new build, and the addresses in `src/data/site.json` changed. |
| `MAIL_FROM` | Sender of form messages. The domain must be verified with the email service. |
| `RESEND_API_KEY` or `BREVO_API_KEY` | The email service. One of the two. |
| `MAIL_TO`, `MAIL_TO_<TYPE>` | Optional. Without them, messages go to the department addresses in `site.json`. |
| `PUBLIC_ANALYTICS`, `PUBLIC_ANALYTICS_ID` | Optional, when building: `plausible` or `cloudflare`. |

Without an email key the forms say plainly that they are not connected and show the email address. Nothing is lost silently.

## Tests

```bash
npm run check                               # types
npm test                                    # form rules
npm run build && npm run test:e2e           # in a real browser
```

The browser tests cover accessibility (axe, WCAG 2.2 AA), layout at 360, 768 and 1280 pixels, every internal link, all forms with and without JavaScript, delivery failures, the spam checks, and use behind an HTTPS proxy. They use Playwright's browser: `npx playwright install chromium`, or set `BROWSER_CHANNEL=chrome` to use an installed Chrome.

## Deploy

**With the Academy, on one server (recommended):** `09_TECHNICAL_DOCUMENTATION/deployment/`.

**On its own:** `docker build --build-arg SITE_URL=https://afritiq.com -t afritiq-website .` and run it behind a proxy that provides HTTPS and passes `Host`, `X-Forwarded-Proto` and `X-Forwarded-For`. Without those headers the site opens but the forms are refused.

`public/_headers` holds the security headers for hosts that read that file, such as Cloudflare Pages. On your own server, the Caddyfile in the deployment folder sends them.

## Good to know

- The form limit (20 messages in 10 minutes per visitor) is kept in memory. That is enough for one server.
- `public/admin/` contains Sveltia CMS 5.21.1. To update it, replace the files with those from the `dist` folder of the npm package `@sveltia/cms`, without the `.map` files.
- `preview/` is a static copy for sharing a look at the design. It is made by `tools/make-preview.mjs` and is not needed on the server.

Not tested yet, because they need your accounts: delivery through a live Resend or Brevo account (tested against a stand-in), saving from `/admin/` to GitHub (the editor opens and reads its configuration), and visitor statistics.

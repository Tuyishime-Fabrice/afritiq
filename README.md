# AFRITIQ corporate website

The public site for AFRITIQ Technologies: AI solutions, AI-powered websites, consultancy, twelve trainings, products, insights and contact.
34 pages, prebuilt to plain HTML. Only the form address (`/api/inquiry/`) runs on a server.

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
| The twelve trainings | `src/content/trainings/` |
| Training dates | `src/data/intakes.json` (empty until real dates are confirmed) |
| Contact details, social links | `src/data/site.json` |
| Services and industries | `src/data/services.json`, `src/data/industries.json` |

A product's `status` is `development`, `pilot` or `launched`. The site shows the matching label everywhere, so change it only when it is true.

There are always twelve trainings, because each one has two of the 24 rays and a picture of its own. Their texts can be edited, but the editor adds and removes none.

People who do not write code can edit all of this except services and industries at `/admin/`. To switch the editor on:

1. Put this project in a private GitHub repository.
2. In `public/admin/config.yml`, replace `YOUR-ORGANIZATION/afritiq-website` with its name.
3. Each editor signs in with **Sign In Using Access Token**: a fine-grained GitHub token limited to this repository, with "Contents: read and write".
4. Each save is a commit. Rebuild the site after a commit (see Deploy).

Before you publish, fill in the text in [square brackets]. `docs/open-points.md` lists it. To find it in the files: `grep -rn "\[[A-Z]" src/data src/pages src/content`.
When the contact details are final, set `contactDetailsConfirmed` to `true` in `src/data/site.json`.

## The movement

The 24 bars of the logo draw everything that moves. There is no animation library, and no picture is loaded for it.

| File in `src/motion/` | What it does |
|---|---|
| `bars.ts` | The engine: the exact rays of the logo, flight, depth, weight, colour |
| `pictures.ts` | The pictures of the story: network, website with its AI chatbot, chart, steps, clock, wheel |
| `worlds.ts` | One small scene for each training, in the order of the trainings |
| `story.ts` | Home: reads how far the page is scrolled and shows the bars for that place. It never moves the page |
| `dial.ts`, `scene.ts` | The training dial and the scene beside it |
| `stills.ts` | The still versions, drawn by the same code while the site is built |
| `stage.ts` | The canvas: draws only while something changes, sleeps off the screen, steps down on slow phones |
| `reader.ts`, `moves.ts` | The emblem in the corner, the icon in the browser tab, and the switch for movement |

Visitors who ask their device for less motion, very old browsers and browsers without scripts get the still versions. Everybody can change this at the foot of every page.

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
npm test                                    # form rules, and the emblem compared with the logo file
npm run build && npm run test:e2e           # in a real browser
```

The browser tests cover accessibility (axe, WCAG 2.2 AA), layout at 360, 768 and 1280 pixels, every internal link, all forms with and without JavaScript, delivery failures, the spam checks, and use behind an HTTPS proxy. They also scroll through the story on Home, turn the dial in every way a visitor can, switch movement off, and weigh the scripts of Home (at most 150 KB).

They run in five parts side by side. To run one part: `PART=motion npm run test:e2e` (`pages-1`, `pages-2`, `facts`, `forms` or `motion`). They use Playwright's browser: `npx playwright install chromium`, or set `BROWSER_CHANNEL=chrome` to use an installed Chrome, or `BROWSER_PATH` to name the program.

## Deploy

**With the Academy, on one server (recommended):** `09_TECHNICAL_DOCUMENTATION/deployment/`.

**On its own:** `docker build --build-arg SITE_URL=https://afritiq.com -t afritiq-website .` and run it behind a proxy that provides HTTPS and passes `Host`, `X-Forwarded-Proto` and `X-Forwarded-For`. Without those headers the site opens but the forms are refused.

`public/_headers` holds the security headers for hosts that read that file, such as Cloudflare Pages. On your own server, the Caddyfile in the deployment folder sends them.

## Good to know

- The form limit (20 messages in 10 minutes per visitor) is kept in memory. That is enough for one server.
- `public/admin/` contains Sveltia CMS 5.21.1. To update it, replace the files with those from the `dist` folder of the npm package `@sveltia/cms`, without the `.map` files.
- The addresses of the earlier website (`/solutions/`, `/advisory/`, `/academy/` and its eight programmes) lead on to the new pages. The list is in `astro.config.mjs`.
- `preview/` is a static copy for sharing a look at the design, at computer and phone size side by side. It is made by `npm run build && node tools/make-preview.mjs` and is not needed on the server.

Not tested yet, because they need your accounts: delivery through a live Resend or Brevo account (tested against a stand-in), saving from `/admin/` to GitHub (the editor opens and reads its configuration), and visitor statistics.

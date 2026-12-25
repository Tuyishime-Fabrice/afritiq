# AFRITIQ corporate website

The public website of AFRITIQ Technologies: AI solutions, AI-powered websites, consultancy, twelve trainings, products, industries, insights, about and contact.
34 pages, prebuilt to plain HTML. Only two addresses run on a server: `/api/inquiry/` for the forms and `/api/ask/` for the assistant Ask AFRITIQ.

What AFRITIQ still has to supply is listed in `docs/open-points.md`. How to add French is described in `docs/french.md`.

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
| Texts of the pages | `src/copy/en/`, one file for each page. `common.ts` has what stands on every page, `forms.ts` the forms |
| Words inside the moving pictures | `src/copy/live.ts` |
| Articles and their pictures | `src/content/insights/en/` |
| Products and their stage | `src/content/products/en/` |
| The twelve trainings | `src/content/trainings/en/` |
| Privacy, terms, accessibility | `src/content/legal/en/` |
| Training dates | `src/data/intakes.json` (empty until real dates are confirmed) |
| Contact details, social links, reply time | `src/data/site.json` |

**Facts that only AFRITIQ knows.** `docs/open-points.md` lists what is still missing. Answers from the page "AFRITIQ website facts" go in all at once: `node tools/put-facts.mjs answers.json`. It writes only what is answered, takes it off the list, and says what it left out.

**Products.** `status` is `development`, `pilot` or `launched`. The site shows the matching label everywhere, so change it only when it is true.

**Trainings.** There are always twelve, because each one has two of the 24 rays and a picture of its own. Their texts can be edited, but the editor adds and removes none. What people learn and the topics are marked as a draft until `contentConfirmed` is `true`.

**Training dates.** Add only confirmed dates. `training` is the name of the file of that training:

```json
{ "intakes": [
  { "training": "ai-for-meal", "starts": "2027-03-01", "ends": "2027-03-05", "format": "In person", "place": "[City]", "open": true }
] }
```

The date then stands on the departure board, in the list, on the page of that training and in the answers of Ask AFRITIQ. The day after it, the next date takes its place, or "Date to come". With `"open": false` the board says "Full".

**Articles.** An article can have a picture (`picture`, next to the text). `pictureText` says what it shows. `pictureMade: true` adds the note that it was made with AI, `false` takes it away. The six pictures that are there now are still lifes made with AI in Canva. They show no people and no places, because readers could take those for yours. Replace them with your own photographs when you have them.

People who do not write code can edit articles, products, trainings, dates and contact details at `/admin/`. To switch the editor on:

1. Put this project in a private GitHub repository.
2. In `public/admin/config.yml`, replace `YOUR-ORGANIZATION/afritiq-website` with its name.
3. Each editor signs in with **Sign In Using Access Token**: a fine-grained GitHub token limited to this repository, with "Contents: read and write".
4. Each save is a commit. Rebuild the site after a commit (see Deploy).

Before you publish, fill in the text in [square brackets]. `docs/open-points.md` lists every one of them, with its file.
When the contact details are final, set `contactDetailsConfirmed` to `true` in `src/data/site.json`.

## The movement

The 24 bars of the logo draw everything that moves. There is no animation library, and no picture is loaded for it. Home needs 27 KB of compressed script, all animations included.

| Files in `src/motion/` | What they do |
|---|---|
| `bars.ts` | The engine: the exact rays of the logo, flight, depth, weight, colour |
| `stage.ts` | The canvas: draws only while something changes, sleeps off the screen, steps down on slow phones |
| `stills.ts` | The still versions, drawn by the same code while the site is built |
| `reader.ts`, `moves.ts`, `lastray.ts` | On many pages: the emblem in the corner and the icon in the browser tab, the switch for movement, the last ray |
| `home.ts`, `story.ts`, `pictures.ts` | Home: the opening, the compass, the clock and the change from service to service. The page itself is never moved |
| `dial.ts`, `worlds.ts`, `scene.ts`, `taking.ts` | The training dial, the twelve small worlds, and what visitors can do with them |
| `board.ts`, `programmes.ts`, `days.ts`, `course.ts`, `sound.ts` | Training: the departure board, the list with filters, dates that have passed, the page of one training, the sound |
| `filings.ts`, `magnet.ts`, `lens.ts`, `builds.ts` | AI solutions: the field behind the title, the lens, the seven things we build |
| `builder.ts`, `fronts.ts`, `ask.ts`, `askring.ts`, `finder.ts` | AI-powered websites: the website that builds itself, Ask AFRITIQ, the training finder |
| `combing.ts`, `order.ts`, `topics.ts`, `topiclist.ts`, `formorder.ts` | Consultancy: the tangle, the six topics, the picture beside the request |
| `engine.ts`, `field.ts` | The product in development, as an example to try out |
| `sectors.ts`, `sectorlist.ts`, `sectorindex.ts`, `divisions.ts` | The eight sectors and the three divisions |
| `formring.ts`, `fields.ts` | The ring beside a form: two rays for every finished field |
| `missing.ts`, `search.ts` | The robot arm on "page not found" |

The iris between two pages is in `src/lib/live.ts`, because it has to run before the first paint.

Visitors who ask their device for less motion, very old browsers and browsers without scripts get the still versions. Everybody can change this at the foot of every page.

## Settings

Copy `.env.example` to `.env`. The important ones:

| Setting | Meaning |
|---|---|
| `SITE_URL` | The public address. Used **when building**: for search engines, sharing, and to decide which address the forms accept. A different domain needs a new build, and the addresses in `src/data/site.json` changed. |
| `MAIL_FROM` | Sender of form messages. The domain must be verified with the email service. |
| `RESEND_API_KEY` or `BREVO_API_KEY` | The email service. One of the two. |
| `MAIL_TO`, `MAIL_TO_<TYPE>` | Optional. Without them, messages go to the department addresses in `site.json`. |
| `ANTHROPIC_API_KEY` and `ASK_MODEL` | Switch Ask AFRITIQ on. Both are needed. |
| `ASK_DAILY_LIMIT_USD` | The most that Ask AFRITIQ may spend in a day, in US dollars. Without it: 2. |
| `ASK_PRICE_IN`, `ASK_PRICE_OUT` | The prices of the model for a million tokens. Without them high prices are assumed, so the limit is reached too early rather than too late. |
| `PUBLIC_ANALYTICS`, `PUBLIC_ANALYTICS_ID` | Optional, when building: `plausible` or `cloudflare`. |

Without an email key the forms say plainly that they are not connected and show the email address. Nothing is lost silently.

### Ask AFRITIQ

The assistant answers only from the text of this website, names the page it used and says that it is an AI. When it does not know, it offers the contact form. The key stays on the server. Questions are neither stored nor logged; only the day and the amount spent are kept, in `.data/ask-spending.json`. A conversation reaches a person only when the visitor sends it.

Without a key, or when the limit of the day is reached, the page shows the training finder: three questions, one or two suggestions, no AI. Set a spending limit with the AI provider as well. Two locks are better than one.

## Tests

```bash
npm run check                               # types
npm test                                    # rules for forms, assistant and finder, the emblem compared with the logo file, and no scene cut off at its edge
npm run build && npm run test:e2e           # in a real browser, about two minutes
```

The browser tests run in parts side by side. To run one part: `PART=forms npm run test:e2e`. To run only the checks with certain words in their name: `ONLY="the lens" npm run test:e2e`.

| Part | What it checks |
|---|---|
| `home`, `inner` | Every animation, with pointer, finger and keys, at computer and phone size |
| `still` | The same story with less motion, without scripts, and when the scripts do not arrive |
| `moving` | Every kind of page read from top to bottom: nothing jumps, the navigation stays in front, and the iris runs from and to every kind of page |
| `pages` | Every page: accessibility (axe, WCAG 2.2 AA) and layout from 1280 down to 320 pixels |
| `forms` | All forms with and without scripts, errors, failed delivery, spam checks, use behind an HTTPS proxy |
| `ask` | Ask AFRITIQ against a stand-in for the AI provider: answers, limits, failures, and that the key never leaves the server |
| `facts` | Every link, titles, structured data, sitemap, the label of the product, the list of open points, and the weight of the scripts (at most 150 KB) |

They use Playwright's browser: `npx playwright install chromium`, or set `BROWSER_CHANNEL=chrome` to use an installed Chrome, or `BROWSER_PATH` to name the program.

## Deploy

**With the Academy, on one server (recommended):** see `09_TECHNICAL_DOCUMENTATION/deployment/` in the company's own documents. That folder is not part of this repository.

**On its own:** `docker build --build-arg SITE_URL=https://afritiq.com -t afritiq-website .` and run it behind a proxy that provides HTTPS, compresses the files and passes `Host`, `X-Forwarded-Proto` and `X-Forwarded-For`. Without those headers the site opens but the forms are refused. Mount a volume at `/app/.data`, so that the daily limit of Ask AFRITIQ survives a new container.

`public/_headers` holds the security headers for hosts that read that file, such as Cloudflare Pages. On your own server, the Caddyfile in the deployment folder sends them.

## Good to know

- The limits for forms (20 messages in 10 minutes) and for Ask AFRITIQ (15 questions in 10 minutes per visitor) are kept in memory. That is enough for one server.
- `public/admin/` contains Sveltia CMS 5.21.1. To update it, replace the files with those from the `dist` folder of the npm package `@sveltia/cms`, without the `.map` files.
- The addresses of the earlier website (`/solutions/`, `/advisory/`, `/academy/` and its eight programmes) lead on to the new pages. The list is in `astro.config.mjs`.
- `preview/` is a static copy for sharing a look at the design, at computer and phone size side by side. It opens any page, and leads to each of the twelve animations. It is made by `npm run build && node tools/make-preview.mjs` and is not needed on the server.

Not tested yet, because they need your accounts or devices: delivery through a live Resend or Brevo account (tested against a stand-in), answers from a live AI provider (tested against a stand-in), saving from `/admin/` to GitHub (the editor opens and reads its configuration), visitor statistics, the Docker image as a whole (its steps were run one by one), and real phones, Safari and Firefox.

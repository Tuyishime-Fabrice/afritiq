# Adding French

English lies at `/training/`. French will lie at `/fr/training/`. The pages do not have to change: only texts are added.

This was tried out in a copy of the project with a made-up language whose texts are about 30 % longer than the English ones. All 32 pages were there, every link stayed in its language, no English text was left over, and no page broke at 360, 768 and 1280 pixels. The one thing that did not fit was the long French button in the header on a phone (see "Lengths" below).

## Steps

1. **Texts of the pages.** Copy the folder `src/copy/en` to `src/copy/fr`. Translate what stands between quotation marks. Leave addresses such as `"/training/"`, short names such as `id: "strategy"` and the names on the left of a colon as they are. In `src/copy/fr/index.ts`, change `export const en` to `export const fr`.
2. **Tell the website about them.** In `src/copy/index.ts`, add `import { fr } from "./fr";` and write `= { en, fr }`.
3. **Words in the pictures and on changing buttons.** In `src/copy/live.ts`, copy the block `const en = { … }` as `const fr: Words = { … }`, translate it, and write `= { en, fr }`.
4. **Trainings, products and legal pages.** Copy the files from `src/content/trainings/en` to `src/content/trainings/fr`, and do the same for `products` and `legal`. Keep the names of the files. What is not there yet appears in English, so no page is missing.
5. **Articles.** They appear only in the languages they are written in. A French article lies in `src/content/insights/fr` with the same file name as the English one. Its picture can stay where it is: `picture: ../en/door.jpg`.
6. **Switch French on.** In `src/copy/languages.mjs`, write `["en", "fr"]`.
7. **Check.** `npm run check` names every text that is still missing. `npm run build` and `npm run test:e2e` then visit every French page as well.
8. **Editor.** In `public/admin/config.yml`, copy the collections `insights`, `products` and `trainings` once more with new names (`insights_fr`) and the French folders.

## What happens by itself

- A switch between the languages at the foot of every page
- The note for search engines that a page exists in two languages, and the French pages in the sitemap
- French dates: 14 mars 2027
- Error messages and the confirmation email in the language of the page. The email to AFRITIQ stays in English
- Ask AFRITIQ answers in the language of the question and reads the French pages

## Lengths

| Text | Room |
|---|---|
| Button in the header (`common.start`) | 20 letters on a phone. "Démarrer une conversation" is too long, "Nous contacter" fits |
| The seven names in the header (`common.nav`) | About 75 letters together. "Solutions d'IA, Sites web avec IA, Conseil, Formations, Produits, Articles, À propos" fits |
| Short name of a training (`short`) | 28 letters, for the departure board |
| Lines of the conversation on Home (`chat` in `live.ts`) | About 20 letters each |

## What stays English

The page "not found" is one file for every wrong address, so it has one language.

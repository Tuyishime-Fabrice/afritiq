# What only AFRITIQ can supply

The website shows these texts in [square brackets] until they are filled in. Nothing else is missing, and nothing is made up. The list is complete: `npm run test:e2e` compares it with every page.

You can change most of them at `/admin/` too, without opening a file.

## Company

In `src/data/site.json`:

| Text on the website | Where it stands |
|---|---|
| [Phone number] | At the foot of every page, and on Contact |
| [Street address, city, country] | At the foot of every page, and on Contact |
| [Company registration number] | At the foot of every page, and on Contact |
| [Office hours] | Contact |

When these four are right, set `contactDetailsConfirmed` to `true` in the same file.

If you want to promise a reply time, set `replyWithinWorkingDays` to the number of days. While it is 0, the website says nothing about it.

## Trainings

In each of the twelve files in `src/content/trainings/en/`:

| Text on the website | Field |
|---|---|
| [Online, in person or both] | `format` |
| [To confirm], the length | `length` |
| [To confirm], the fee, for example "RWF 250,000" | `fee` |
| Draft [to confirm], beside "What you will be able to do" and "Topics" | Correct the drafts, then set `contentConfirmed` to `true` |
| [City or online], the place | Comes by itself with the first date |

Dates and places go into `src/data/intakes.json`. The README shows how. Until then the website says "Date to come".

These audiences are suggestions. Please confirm or change them (`audience`, then `audienceConfirmed: true`):

| Training | For whom (suggested) |
|---|---|
| 10. IoT and Robotics | Technicians, engineers, students and makers |
| 11. Power BI and data tools | Analysts, finance and reporting teams |
| 12. AI and Data | Beginners from any field |

The one-line summary of each training is also a draft.

## Legal pages

In `src/content/legal/en/privacy.md`:

| Text on the website | What it is |
|---|---|
| [provider name] | The email service that carries form messages |
| [country] | Where that service processes them, and once more for the AI provider |
| [AI provider name] | The AI provider behind Ask AFRITIQ |
| [retention period] | How long the AI provider keeps questions to prevent misuse |
| [12 months] | How long you keep messages that lead to no work together |
| [privacy contact email] | Who answers questions about personal data |
| [Name the authority where AFRITIQ is registered.] | The data protection authority |
| [date] | The day of the last change |

In `src/content/legal/en/terms.md`:

| Text on the website | What it is |
|---|---|
| [country of registration] | Whose law applies |
| [registered address] | The address in the company register |
| [company registration number] | The same number as above |

Both pages need a look from a lawyer before the website goes online. After that, take the line `notice:` out of both files: it says that they are drafts.

## Accounts and addresses

- Do the mailboxes info@, advisory@, academy@ and partnerships@afritiq.com exist? The forms write to them.
- An account with Resend or Brevo, for the delivery of form messages.
- A key from an AI provider, the name of a model and a daily limit in money, for Ask AFRITIQ. Without them the website shows the training finder instead.
- Is academy.afritiq.com online? The earlier website linked to it. The new one does not yet.
- The addresses of your social media pages. Without them no links are shown.

## Photographs

The six articles have still lifes made with AI, and the website says so. Everything else is drawn from the 24 bars of the logo. Your brand guidelines plan one day with a local photographer before launch: pictures of your own team, rooms and trainings belong on About and Training as soon as you have them.

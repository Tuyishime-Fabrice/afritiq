# What only AFRITIQ can supply

The website shows these texts in [square brackets] until they are filled in. Nothing else is missing or made up.

## Company

| Text on the website | File |
|---|---|
| [Phone number] | `src/data/site.json` |
| [Street address, city, country] | `src/data/site.json` |
| [Office hours] | `src/data/site.json` |
| [Company registration number] | `src/data/site.json` |

When these four are right, set `contactDetailsConfirmed` to `true` in the same file.

## Trainings

In each of the twelve files in `src/content/trainings/`:

| Text on the website | Field |
|---|---|
| [Online, in person or both] | `format` |
| [To confirm] | `length` |
| [To confirm] | `fee` |

Dates and places go into `src/data/intakes.json`. Until then the website says that dates are still to come.

These texts are suggestions. Please confirm or change them:

| Training | For whom (suggested) |
|---|---|
| 10. IoT and Robotics | Technicians, engineers, students and makers |
| 11. Power BI and data tools | Analysts, finance and reporting teams |
| 12. AI and Data | Beginners from any field |

The one-line summary of each training is also a draft.

## Legal pages

| Text on the website | File |
|---|---|
| [provider name], the email service that carries form messages | `src/pages/privacy.md` |
| [country], where that service processes them | `src/pages/privacy.md` |
| [12 months], how long messages are kept | `src/pages/privacy.md` |
| [privacy contact email] | `src/pages/privacy.md` |
| [Name the authority where AFRITIQ is registered.], the data protection authority | `src/pages/privacy.md` |
| [date], the day of the last update | `src/pages/privacy.md` |
| [country of registration] | `src/pages/terms.md` |
| [registered address] | `src/pages/terms.md` |
| [company registration number] | `src/pages/terms.md` |

Both pages need a look from a lawyer before the website goes online.

## Accounts and addresses

- Do the mailboxes info@, advisory@, academy@ and partnerships@afritiq.com exist? The forms write to them.
- An account with Resend or Brevo, for the delivery of form messages.
- A key from an AI provider and a daily limit in money, for Ask AFRITIQ. Without a key the website shows a training finder instead.
- Is academy.afritiq.com online? The earlier website linked to it. The new one does not yet.
- The addresses of the social media pages. Without them no links are shown.

---
title: African languages are a test of your system, not an edge case
summary: We tried 24 typefaces before choosing ours. Nineteen were missing letters needed for Hausa, Yoruba, Igbo, Akan or Ewe. The same gap runs through most software.
topic: African technology innovation
date: 2026-12-12
picture: ./type-case.jpg
pictureText: An old wooden type case with a small metal block in almost every compartment. Four compartments in the middle are empty.
pictureMade: true
---
While choosing typefaces for AFRITIQ, we ran a simple check. We took 24 good, freely licensed fonts and asked whether each had the letters needed to write a handful of African languages: the hooked **ɓ ɗ ƙ** of Hausa, the dotted **ẹ ọ ṣ** of Yoruba, the **ị ụ ṅ** of Igbo, the open vowels **ɛ ɔ** used in Akan, Ewe and Lingala.

Five passed. The other nineteen would have shown empty boxes, or quietly borrowed a letter from another font, in the middle of somebody's name.

A missing letter in a font is easy to spot. The same assumption is harder to see when it sits deeper in a system, and it usually does.

## Where it hides

**In forms.** A name field that rejects ẹ, or accepts it and stores a question mark, has just told a customer that their name is an error.

**In search.** People type with and without tone marks, often on a phone keyboard that doesn't offer them. A search that treats *Ọlá* and *Ola* as unrelated will lose records.

**In matching.** Software that compares names or addresses is usually tuned on English text. Clan names, day names and several spellings of the same place confuse it.

**In language models.** Current AI tools learned from the text available online, and most African languages have far less of it than English or French do. They can write fluent-looking sentences that a native speaker would never say. Fluency is not evidence of accuracy.

## What to do about it

Test early, with real names and real sentences from the people who will use the system. Ask a speaker of each language to read the output, and pay them for the work, because it is expert work. Decide openly which languages you support well, which partly, and which not yet, and say so on the screen.

None of this is charity or decoration. A system that cannot hold a person's name correctly will not hold their account, their medical appointment or their land record correctly either. Language is one of the quickest tests there is of whether something was built for the people using it.

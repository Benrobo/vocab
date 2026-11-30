---
name: vocabulary-library
description: "Add, write, repair, rebalance or rebuild entries in the app's English vocabulary library (apps/app/src/modules/vocabulary/data/words). Use whenever vocabulary content is created or changed: new words, meanings, example sentences, pronunciations, parts of speech or difficulty levels."
---

# Vocabulary library

The library is original content written for this project by AI agents following
this skill. It is not taken from any dictionary or external dataset. Until an
automated, AI-backed ingestion script exists, this skill is how the library is
grown and maintained.

## Where things live

| Path (under `apps/app/src/modules/vocabulary/`) | Role |
| --- | --- |
| `vocabulary.schema.ts` | `vocabularyWordSchema`: the authoritative contract for one entry. |
| `vocabulary.types.ts` | `VocabularyWord`, inferred from the schema. |
| `constants/vocabulary.ts` | Levels, parts of speech and length limits. |
| `data/words/<letter>.json` | One JSON file per starting letter: an array of entries. |
| `vocabulary-library.ts` | Combines every letter file into `vocabularyLibrary`. |

Read the schema before writing. If it and this skill ever disagree, the schema
wins; update this skill in the same change.

## Entry format

`data/words/q.json`:

```json
[
  {
    "id": "quaint",
    "word": "quaint",
    "pronunciation": "/kweɪnt/",
    "partOfSpeech": "adjective",
    "level": "intermediate",
    "meanings": [
      "Attractive in an unusual or charmingly old-fashioned way.",
      "Odd in a way that seems slightly amusing or out of date."
    ],
    "examples": [
      "We stayed in a quaint cottage with a thatched roof and tiny windows.",
      "Writing letters by hand now seems a little quaint to many teenagers."
    ]
  }
]
```

Keys appear in this order. Entries are sorted alphabetically. The file is plain
JSON: double quotes and no trailing commas or comments.

## Writing each field

- **word / id**: one lowercase word, letters a–z only; `id` equals `word`. No
  proper nouns, abbreviations, hyphenated or multi-word entries, slurs, or words
  whose main sense is vulgar. Use British spelling (colour, organise, analyse).
  One entry per word; skip spelling variants and near-duplicate word families.
- **pronunciation**: modern British (Standard Southern British) IPA between
  slashes, as in UK learner dictionaries. `ˈ` before the primary-stressed
  syllable, `ˌ` before secondary stress. Allowed symbols: iː ɪ e æ ɑː ɒ ɔː ʊ uː
  ʌ ɜː ə i u eɪ aɪ ɔɪ əʊ aʊ ɪə eə ʊə p b t d k g f v θ ð s z ʃ ʒ h tʃ dʒ m n ŋ l
  r j w. Use ASCII `g`, `e` and `r`. No syllabic marks: `/ˈteɪbl/`.
- **partOfSpeech**: the part of speech of every listed meaning. A word whose
  senses differ in part of speech gets the single most useful one.
- **meanings**: one to three distinct senses of that part of speech, most
  common first. Add a second or third only when it is genuinely common and
  different, not a rewording. Each is one plain sentence (4–28 words), starts
  with a capital, ends with a full stop, and never uses the headword or a word
  starting with it. Verbs start "To …"; nouns read as a noun phrase; adjectives
  describe a quality ("Feeling …", "Having …").
- **examples**: exactly two different sentences (6–26 words) that a fluent
  speaker would naturally say or write, and that make the meaning clear from
  context. Each contains the headword spelled exactly as listed; a suffix is
  fine only if the headword's spelling stays intact ("borrowed", not "applied"
  for "apply"). When there are several meanings, the examples may show
  different ones. Vary subjects and settings; no real people, brands or
  quotations.
- **level**: judge difficulty and how common the word is.
  - `beginner`: everyday words a CEFR A2–B1 learner meets (borrow, journey,
    polite, crowded, receipt). Not function words or the most basic words.
  - `intermediate`: common in news, work and non-fiction; known at B2
    (reluctant, vivid, inevitable, cautious, persuade).
  - `advanced`: C1–C2 words of quality journalism and literature (ubiquitous,
    ephemeral, pragmatic, meticulous, candid).
  - `professional`: rare, formal or specialist words from academic, legal,
    literary or professional writing (obsequious, fiduciary, recalcitrant,
    obfuscate, sinecure).
  Distribution follows the words. Across the library, beginner is the largest
  level and professional the smallest (roughly 34 / 31 / 23 / 12 per cent).

## Quality bar

Every sentence must read as natural, idiomatic English with a clear point: no
gibberish, filler, invented words, circular definitions, run-ons or templates
repeated across entries. Write meanings in your own words; never copy or closely
paraphrase a dictionary. Check facts that examples state. If unsure of a
pronunciation or sense, choose a different word rather than guess.

## Workflow

1. Work by letter. One agent owns one letter file at a time, so parallel agents
   never collide or duplicate words. Read the existing file first.
2. Write entries straight into the file. For a large letter, write the first 50
   with Write, then append batches of up to 50 by editing the final `]`.
   Keep the JSON valid after every step.
3. A new letter file must also be imported and added to `vocabularyLibrary` in
   `vocabulary-library.ts`.
4. Check one letter while working, from the repository root:
   `pnpm vocabulary:check -t "words/<letter>.json"`
   Fix exactly what it reports, then run `pnpm vocabulary:check` for the whole
   library and `pnpm type-check`.
5. Run `pnpm format` so the files match Biome's formatting.

Report what changed: entries added or edited per letter and the level split.

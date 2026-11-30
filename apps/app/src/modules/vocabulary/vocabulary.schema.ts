import { z } from "zod";
import {
  EXAMPLE_WORD_COUNT,
  MAX_MEANINGS_PER_WORD,
  MEANING_WORD_COUNT,
  PARTS_OF_SPEECH,
  VOCABULARY_LEVELS,
} from "@/modules/vocabulary/constants/vocabulary";

const HEADWORD_PATTERN = /^[a-z]+$/;
const PRONUNCIATION_PATTERN = /^\/[abdefghijklmnprstuvwzæɑɒɔəɜɪʊʌθðʃʒŋˈˌː]+\/$/;
const PROSE_CHARACTERS_PATTERN = /^[\p{L}\p{N} ,.;:!?'"’‘“”()\-–—]+$/u;
const MEANING_PATTERN = /^[A-Z].*[^.]\.$/;
const SENTENCE_PATTERN = /^["“‘]?[A-Z].*[.!?]["”’]?$/;
const REPEATED_WORD_PATTERN = /\b(\w+)\s+\1\b/i;

const headwordSchema = z
  .string()
  .regex(HEADWORD_PATTERN, "Use one lowercase word made only of letters a–z.");

const pronunciationSchema = z
  .string()
  .regex(
    PRONUNCIATION_PATTERN,
    "Write British IPA between slashes using the allowed symbols, such as /ˈwɜːd/."
  );

const meaningSchema = proseSchema(MEANING_WORD_COUNT).regex(
  MEANING_PATTERN,
  "Start a meaning with a capital letter and end it with one full stop."
);

const exampleSentenceSchema = proseSchema(EXAMPLE_WORD_COUNT).regex(
  SENTENCE_PATTERN,
  "Write a complete sentence that starts with a capital letter and ends with . ! or ?"
);

export const vocabularyWordSchema = z
  .strictObject({
    id: headwordSchema,
    word: headwordSchema,
    pronunciation: pronunciationSchema,
    partOfSpeech: z.enum(PARTS_OF_SPEECH),
    level: z.enum(VOCABULARY_LEVELS),
    meanings: z
      .tuple([meaningSchema], meaningSchema)
      .refine((meanings) => meanings.length <= MAX_MEANINGS_PER_WORD, {
        message: `Keep to at most ${MAX_MEANINGS_PER_WORD} meanings.`,
      }),
    examples: z.tuple([exampleSentenceSchema, exampleSentenceSchema]),
  })
  .superRefine((entry, context) => {
    if (entry.id !== entry.word) {
      context.addIssue({
        code: "custom",
        path: ["id"],
        message: "The id must match the word exactly.",
      });
    }

    const headwordPattern = new RegExp(`\\b${entry.word}`, "i");

    entry.meanings.forEach((meaning, index) => {
      if (headwordPattern.test(meaning)) {
        context.addIssue({
          code: "custom",
          path: ["meanings", index],
          message: "Explain the word without using it or its derivatives.",
        });
      }
    });

    if (new Set(entry.meanings).size !== entry.meanings.length) {
      context.addIssue({
        code: "custom",
        path: ["meanings"],
        message: "Each meaning must be different.",
      });
    }

    entry.examples.forEach((example, index) => {
      if (!example.toLowerCase().includes(entry.word)) {
        context.addIssue({
          code: "custom",
          path: ["examples", index],
          message: `Use "${entry.word}" spelled exactly as the headword.`,
        });
      }
    });

    if (entry.examples[0] === entry.examples[1]) {
      context.addIssue({
        code: "custom",
        path: ["examples"],
        message: "The two examples must be different sentences.",
      });
    }
  });

export type VocabularyWord = z.infer<typeof vocabularyWordSchema>;

export type VocabularyLevel = VocabularyWord["level"];

export const vocabularyWordShapeSchema = z.strictObject({
  id: z.string(),
  word: z.string(),
  pronunciation: z.string(),
  partOfSpeech: z.enum(PARTS_OF_SPEECH),
  level: z.enum(VOCABULARY_LEVELS),
  meanings: z.tuple([z.string()], z.string()),
  examples: z.tuple([z.string(), z.string()]),
});

export const vocabularyLibrarySchema = z
  .array(vocabularyWordSchema)
  .superRefine((entries, context) => {
    const seenIds = new Set<string>();
    const sentenceOwners = new Map<string, string>();

    entries.forEach((entry, index) => {
      if (seenIds.has(entry.id)) {
        context.addIssue({
          code: "custom",
          path: [index, "id"],
          message: `"${entry.id}" appears more than once in the library.`,
        });
      }

      seenIds.add(entry.id);

      for (const sentence of [...entry.meanings, ...entry.examples]) {
        const owner = sentenceOwners.get(sentence);

        if (owner && owner !== entry.id) {
          context.addIssue({
            code: "custom",
            path: [index],
            message: `"${entry.id}" repeats a sentence from "${owner}": ${sentence}`,
          });
        }

        sentenceOwners.set(sentence, entry.id);
      }
    });
  });

function proseSchema(wordCount: { min: number; max: number }) {
  return z
    .string()
    .regex(
      PROSE_CHARACTERS_PATTERN,
      "Use plain prose: letters, numbers and ordinary punctuation only."
    )
    .refine((text) => text === text.trim() && !text.includes("  "), {
      message: "Remove extra spaces.",
    })
    .refine((text) => !REPEATED_WORD_PATTERN.test(text), {
      message: "Remove the accidentally repeated word.",
    })
    .refine(
      (text) => {
        const count = text.split(" ").length;

        return count >= wordCount.min && count <= wordCount.max;
      },
      {
        message: `Use between ${wordCount.min} and ${wordCount.max} words.`,
      }
    );
}

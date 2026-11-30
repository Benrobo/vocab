export const VOCABULARY_LEVELS = [
  "beginner",
  "intermediate",
  "advanced",
  "professional",
] as const;

export const VOCABULARY_LEVEL_LABELS = {
  beginner: "Beginner",
  intermediate: "Intermediate",
  advanced: "Advanced",
  professional: "Professional",
} as const;

export const PARTS_OF_SPEECH = [
  "noun",
  "verb",
  "adjective",
  "adverb",
  "pronoun",
  "preposition",
  "conjunction",
  "determiner",
  "interjection",
] as const;

export const MAX_MEANINGS_PER_WORD = 3;

export const MEANING_WORD_COUNT = { min: 4, max: 28 } as const;

export const EXAMPLE_WORD_COUNT = { min: 6, max: 26 } as const;

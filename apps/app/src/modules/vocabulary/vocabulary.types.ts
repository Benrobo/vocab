import type { z } from "zod";
import type {
  PARTS_OF_SPEECH,
  VOCABULARY_LEVELS,
} from "@/modules/vocabulary/constants/vocabulary";
import type { vocabularyWordSchema } from "@/modules/vocabulary/vocabulary.schema";

export type VocabularyLevel = (typeof VOCABULARY_LEVELS)[number];

export type PartOfSpeech = (typeof PARTS_OF_SPEECH)[number];

export type VocabularyWord = z.infer<typeof vocabularyWordSchema>;

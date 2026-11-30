import { z } from "zod";
import {
  type VocabularyWord,
  vocabularyWordShapeSchema,
} from "@/modules/vocabulary/vocabulary.schema";

const wordFiles = import.meta.glob("./data/words/*.json", {
  eager: true,
  import: "default",
});

export const vocabularyLibrary: readonly VocabularyWord[] = z
  .array(vocabularyWordShapeSchema)
  .parse(Object.values(wordFiles).flat());

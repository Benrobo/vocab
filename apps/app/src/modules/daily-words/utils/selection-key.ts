import type { VocabularyWord } from "@/modules/vocabulary/vocabulary.types";

export function toSelectionKey(words: readonly VocabularyWord[]): string {
  return words.map((word) => word.id).join(" ");
}

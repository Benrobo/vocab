import { VocabularyLevelIndicator } from "@/modules/vocabulary/components/vocabulary-level-indicator";
import type { VocabularyWord } from "@/modules/vocabulary/vocabulary.types";

type VocabularyWordRowProps = {
  word: VocabularyWord;
};

export function VocabularyWordRow({ word }: VocabularyWordRowProps) {
  return (
    <span className="flex min-w-0 flex-1 items-center gap-3">
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="font-semibold text-[1.0625rem] text-foreground leading-[1.375rem] tracking-[-0.016em]">
          {word.word}
        </span>
        <span className="truncate text-muted-foreground text-sm leading-[1.1875rem]">
          {word.meanings[0]}
        </span>
      </span>
      <VocabularyLevelIndicator level={word.level} hasLabel={false} />
    </span>
  );
}

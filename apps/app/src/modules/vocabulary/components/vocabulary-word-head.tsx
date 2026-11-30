import type { ReactNode } from "react";
import { PronounceWordButton } from "@/modules/vocabulary/components/pronounce-word-button";
import { VocabularyLevelIndicator } from "@/modules/vocabulary/components/vocabulary-level-indicator";
import { VocabularyWordPronunciation } from "@/modules/vocabulary/components/vocabulary-word-pronunciation";
import { VocabularyWordTitle } from "@/modules/vocabulary/components/vocabulary-word-title";
import type { VocabularyWord } from "@/modules/vocabulary/vocabulary.types";
import { cn } from "@/utils/cn";

type VocabularyWordHeadProps = {
  word: VocabularyWord;
  actions?: ReactNode;
  isSplit?: boolean;
};

export function VocabularyWordHead({
  word,
  actions,
  isSplit = false,
}: VocabularyWordHeadProps) {
  return (
    <header className={cn("@container flex flex-col", isSplit && "flex-1")}>
      <div className="flex min-h-10 items-center justify-between gap-3">
        <VocabularyLevelIndicator level={word.level} />
        {actions ? (
          <div className="-mr-2 flex items-center gap-0.5">{actions}</div>
        ) : null}
      </div>
      <div
        className={cn(
          "flex items-center justify-between gap-3.5",
          isSplit ? "mt-auto pt-14" : "mt-7"
        )}
      >
        <VocabularyWordTitle
          word={word}
          className="tracking-[-0.032em] [--word-max:4.75rem] [--word-reserve:5.75rem]"
        />
        <PronounceWordButton word={word} />
      </div>
      <VocabularyWordPronunciation word={word} className="mt-1.5" />
    </header>
  );
}

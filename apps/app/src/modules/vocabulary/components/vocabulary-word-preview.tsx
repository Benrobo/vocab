import type { ReactNode } from "react";
import { PronounceWordButton } from "@/modules/vocabulary/components/pronounce-word-button";
import { VocabularyLevelChip } from "@/modules/vocabulary/components/vocabulary-level-chip";
import { VocabularyWordForms } from "@/modules/vocabulary/components/vocabulary-word-forms";
import { VocabularyWordTitle } from "@/modules/vocabulary/components/vocabulary-word-title";
import type { VocabularyWord } from "@/modules/vocabulary/vocabulary.types";
import { cn } from "@/utils/cn";

type VocabularyWordPreviewProps = {
  word: VocabularyWord;
  action?: ReactNode;
  details?: ReactNode;
  className?: string;
};

export function VocabularyWordPreview({
  word,
  action,
  details,
  className,
}: VocabularyWordPreviewProps) {
  const [firstMeaning, ...otherMeanings] = word.meanings;

  return (
    <article
      className={cn(
        "@container rounded-[1.5rem] bg-card px-4 pt-4 pb-3.5 shadow-card",
        className
      )}
    >
      <div className="flex items-center justify-between gap-3">
        <VocabularyLevelChip level={word.level} />
        {action}
      </div>
      <VocabularyWordTitle
        word={word}
        className="mt-3 leading-[1.133] tracking-[-0.03em] [--word-max:1.875rem] [--word-reserve:0px]"
      />
      <VocabularyWordForms word={word} className="mt-1.5" />
      <p className="mt-2.5 text-pretty text-base leading-5.5 tracking-[-0.014em]">
        {firstMeaning}
      </p>
      {otherMeanings.length > 0 ? (
        <p className="mt-1 text-muted-foreground text-sm">
          {otherMeanings.length === 1
            ? "+ 1 more meaning"
            : `+ ${otherMeanings.length} more meanings`}
        </p>
      ) : null}
      <div className="mt-3.5 flex items-center justify-between gap-2">
        <PronounceWordButton word={word} variant="compact" />
        {details}
      </div>
    </article>
  );
}

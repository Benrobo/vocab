import type { ReactNode } from "react";
import { VocabularyWordDetails } from "@/modules/vocabulary/components/vocabulary-word-details";
import { VocabularyWordHead } from "@/modules/vocabulary/components/vocabulary-word-head";
import type { VocabularyWord } from "@/modules/vocabulary/vocabulary.types";
import { cn } from "@/utils/cn";

type VocabularyWordCardProps = {
  word: VocabularyWord;
  actions?: ReactNode;
  isSplit?: boolean;
};

export function VocabularyWordCard({
  word,
  actions,
  isSplit = false,
}: VocabularyWordCardProps) {
  return (
    <article
      className={cn(
        "overflow-hidden rounded-2xl bg-card shadow-card",
        isSplit && "grid grid-cols-[minmax(0,1fr)_minmax(0,1.12fr)]"
      )}
    >
      <div
        className={cn("flex flex-col px-8 pt-6.5 pb-8", isSplit && "min-h-85")}
      >
        <VocabularyWordHead word={word} actions={actions} isSplit={isSplit} />
      </div>
      <div
        className={cn(
          "px-8.5 pt-7.5 pb-8.5",
          isSplit ? "border-l" : "border-t"
        )}
      >
        <VocabularyWordDetails word={word} size="large" />
      </div>
    </article>
  );
}

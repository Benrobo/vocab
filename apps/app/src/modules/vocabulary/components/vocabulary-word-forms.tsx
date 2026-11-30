import type { VocabularyWord } from "@/modules/vocabulary/vocabulary.types";
import { cn } from "@/utils/cn";

type VocabularyWordFormsProps = {
  word: VocabularyWord;
  className?: string;
};

export function VocabularyWordForms({
  word,
  className,
}: VocabularyWordFormsProps) {
  return (
    <p
      className={cn(
        "flex flex-wrap items-center gap-x-2.5 gap-y-2 text-muted-foreground",
        className
      )}
    >
      <span className="text-[1.0625rem] leading-5.5">
        <span className="sr-only">Pronunciation: </span>
        {word.pronunciation}
      </span>
      <span className="inline-flex h-6 items-center rounded-full bg-secondary px-2.5 font-semibold text-[0.8125rem] tracking-[-0.004em]">
        {word.partOfSpeech}
      </span>
    </p>
  );
}

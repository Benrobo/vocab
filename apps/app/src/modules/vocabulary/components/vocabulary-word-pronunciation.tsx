import type { VocabularyWord } from "@/modules/vocabulary/vocabulary.types";
import { cn } from "@/utils/cn";

type VocabularyWordPronunciationProps = {
  word: VocabularyWord;
  className?: string;
};

export function VocabularyWordPronunciation({
  word,
  className,
}: VocabularyWordPronunciationProps) {
  return (
    <p
      className={cn(
        "text-[length:--spacing(4.5)] text-muted-foreground leading-5.75 tracking-[-0.008em]",
        className
      )}
    >
      <span className="sr-only">Pronunciation: </span>
      <span>{word.pronunciation}</span>
      <span aria-hidden> · </span>
      <span className="sr-only">, </span>
      <span>{word.partOfSpeech}</span>
    </p>
  );
}

import type { CSSProperties } from "react";
import type { VocabularyWord } from "@/modules/vocabulary/vocabulary.types";
import { cn } from "@/utils/cn";

type VocabularyWordTitleProps = {
  word: VocabularyWord;
  className?: string;
};

export function VocabularyWordTitle({
  word,
  className,
}: VocabularyWordTitleProps) {
  const wordStyle: CSSProperties & { "--word-length": number } = {
    "--word-length": word.word.length,
  };

  return (
    <h2
      style={wordStyle}
      className={cn(
        "min-w-0 text-foreground text-word leading-[1.02]",
        className
      )}
    >
      {word.word}
    </h2>
  );
}

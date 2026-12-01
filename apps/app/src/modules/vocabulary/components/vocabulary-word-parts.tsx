import type { CSSProperties } from "react";
import {
  VOCABULARY_LEVEL_LABELS,
  VOCABULARY_LEVELS,
} from "@/modules/vocabulary/constants/vocabulary";
import type {
  VocabularyLevel,
  VocabularyWord,
} from "@/modules/vocabulary/vocabulary.schema";
import { cn } from "@/utils/cn";

const LEVEL_BAR_HEIGHTS: Record<VocabularyLevel, string> = {
  beginner: "h-[4.5px]",
  intermediate: "h-[7px]",
  advanced: "h-[9.5px]",
  professional: "h-3",
};

type VocabularyWordPartProps = {
  word: VocabularyWord;
  className?: string;
};

export function VocabularyWordTitle({
  word,
  className,
}: VocabularyWordPartProps) {
  const wordStyle: CSSProperties & { "--word-length": number } = {
    "--word-length": word.word.length,
  };

  return (
    <h2 style={wordStyle} className={cn("min-w-0 text-word", className)}>
      {word.word}
    </h2>
  );
}

export function VocabularyWordPronunciation({
  word,
  className,
}: VocabularyWordPartProps) {
  return (
    <p className={className}>
      <span className="sr-only">Pronunciation: </span>
      <span>{word.pronunciation}</span>
      <span aria-hidden> · </span>
      <span className="sr-only">, </span>
      <span>{word.partOfSpeech}</span>
    </p>
  );
}

export function VocabularyWordRow({ word }: { word: VocabularyWord }) {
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
      <VocabularyLevelBars level={word.level} />
      <span className="sr-only">
        Level: {VOCABULARY_LEVEL_LABELS[word.level]}
      </span>
    </span>
  );
}

export function VocabularyLevelChip({ level }: { level: VocabularyLevel }) {
  return (
    <span className="inline-flex h-7 shrink-0 items-center gap-1.75 whitespace-nowrap rounded-full bg-deck-chip pr-2.75 pl-2.25 font-semibold text-[0.8125rem] tracking-[-0.004em]">
      <VocabularyLevelBars level={level} />
      <span className="sr-only">Level: </span>
      {VOCABULARY_LEVEL_LABELS[level]}
    </span>
  );
}

export function VocabularyLevelBars({
  level,
  className,
}: {
  level: VocabularyLevel;
  className?: string;
}) {
  const levelIndex = VOCABULARY_LEVELS.indexOf(level);

  return (
    <span
      aria-hidden
      className={cn("inline-flex h-3 items-end gap-[1.5px]", className)}
    >
      {VOCABULARY_LEVELS.map((barLevel, index) => (
        <span
          key={barLevel}
          className={cn(
            "w-0.75 rounded-[1px]",
            LEVEL_BAR_HEIGHTS[barLevel],
            index <= levelIndex ? "bg-current" : "bg-current/32"
          )}
        />
      ))}
    </span>
  );
}

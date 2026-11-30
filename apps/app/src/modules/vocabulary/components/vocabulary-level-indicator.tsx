import {
  VOCABULARY_LEVEL_LABELS,
  VOCABULARY_LEVELS,
} from "@/modules/vocabulary/constants/vocabulary";
import type { VocabularyLevel } from "@/modules/vocabulary/vocabulary.types";
import { cn } from "@/utils/cn";

type VocabularyLevelIndicatorProps = {
  level: VocabularyLevel;
  hasLabel?: boolean;
};

export function VocabularyLevelIndicator({
  level,
  hasLabel = true,
}: VocabularyLevelIndicatorProps) {
  const levelRank = VOCABULARY_LEVELS.indexOf(level) + 1;
  const levelLabel = VOCABULARY_LEVEL_LABELS[level];

  return (
    <span className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap font-semibold text-[length:--spacing(3.25)] text-muted-foreground">
      <span aria-hidden className="inline-flex gap-0.75">
        {VOCABULARY_LEVELS.map((pipLevel, index) => (
          <span
            key={pipLevel}
            className={cn(
              "size-1.5 rounded-full",
              index < levelRank ? "bg-foreground" : "bg-input"
            )}
          />
        ))}
      </span>
      <span className="sr-only">Level: </span>
      <span className={cn(!hasLabel && "sr-only")}>{levelLabel}</span>
    </span>
  );
}

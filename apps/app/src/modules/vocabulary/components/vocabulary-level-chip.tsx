import {
  VOCABULARY_LEVEL_LABELS,
  VOCABULARY_LEVELS,
} from "@/modules/vocabulary/constants/vocabulary";
import type { VocabularyLevel } from "@/modules/vocabulary/vocabulary.types";
import { cn } from "@/utils/cn";

const BAR_HEIGHT_CLASSES: Record<VocabularyLevel, string> = {
  beginner: "h-[4.5px]",
  intermediate: "h-[7px]",
  advanced: "h-[9.5px]",
  professional: "h-3",
};

type VocabularyLevelChipProps = {
  level: VocabularyLevel;
};

export function VocabularyLevelChip({ level }: VocabularyLevelChipProps) {
  const levelIndex = VOCABULARY_LEVELS.indexOf(level);

  return (
    <span className="inline-flex h-7 shrink-0 items-center gap-1.75 whitespace-nowrap rounded-full bg-secondary pr-2.75 pl-2.25 font-semibold text-[0.8125rem] tracking-[-0.004em]">
      <span aria-hidden className="inline-flex h-3 items-end gap-[1.5px]">
        {VOCABULARY_LEVELS.map((barLevel, index) => (
          <span
            key={barLevel}
            className={cn(
              "w-0.75 rounded-[1px]",
              BAR_HEIGHT_CLASSES[barLevel],
              index <= levelIndex ? "bg-brand" : "bg-input"
            )}
          />
        ))}
      </span>
      <span className="sr-only">Level: </span>
      {VOCABULARY_LEVEL_LABELS[level]}
    </span>
  );
}

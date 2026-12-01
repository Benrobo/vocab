import { ShuffleIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { ChoiceCards } from "@/components/choice-cards";
import {
  LEARNING_LEVEL_LABELS,
  type LearningLevel,
} from "@/modules/preferences/learning-preferences";
import { VocabularyLevelBars } from "@/modules/vocabulary/components/vocabulary-word-parts";
import { VOCABULARY_LEVELS } from "@/modules/vocabulary/constants/vocabulary";

const LEVEL_NOTES = {
  beginner: "Everyday words",
  intermediate: "News and work words",
  advanced: "Less common words",
  professional: "Rare and formal words",
  mix: "Words from all levels",
} as const;

const LEVEL_CHOICES = [
  ...VOCABULARY_LEVELS.map((level) => ({
    value: level,
    badge: <VocabularyLevelBars level={level} className="scale-175" />,
    title: LEARNING_LEVEL_LABELS[level],
    note: LEVEL_NOTES[level],
  })),
  {
    value: "mix",
    badge: (
      <HugeiconsIcon icon={ShuffleIcon} strokeWidth={2} className="size-6" />
    ),
    title: LEARNING_LEVEL_LABELS.mix,
    note: LEVEL_NOTES.mix,
  },
] as const;

type DailyWordLevelChoicesProps = {
  value: LearningLevel | undefined;
  onChange: (level: LearningLevel) => void;
};

export function DailyWordLevelChoices({
  value,
  onChange,
}: DailyWordLevelChoicesProps) {
  return (
    <ChoiceCards
      label="Level"
      choices={LEVEL_CHOICES}
      value={value}
      onChange={onChange}
    />
  );
}

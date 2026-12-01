import { ArrowDown01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useState } from "react";
import { toast } from "sonner";
import { AdaptiveSheet } from "@/components/adaptive-sheet";
import { NumberStepper } from "@/components/number-stepper";
import { Button } from "@/components/ui/button";
import { useSound } from "@/hooks/use-sound";
import { useStorage } from "@/hooks/use-storage";
import { DailyWordLevelChoices } from "@/modules/daily-words/components/daily-word-level-choices";
import { saveForTomorrow } from "@/modules/daily-words/daily-words";
import { PreferenceRow } from "@/modules/preferences/components/preferences-section";
import {
  DAILY_WORD_COUNT_LIMITS,
  LEARNING_LEVEL_LABELS,
  LEARNING_PREFERENCES_KEY,
  type LearningLevel,
  learningPreferencesSchema,
} from "@/modules/preferences/learning-preferences";

export function DailyWordsSetting() {
  const [saved] = useStorage(
    LEARNING_PREFERENCES_KEY,
    learningPreferencesSchema
  );
  const [dailyWordCount, setDailyWordCount] = useState(saved.dailyWordCount);
  const [level, setLevel] = useState(saved.level);
  const [isLevelOpen, setIsLevelOpen] = useState(false);
  const playSound = useSound();
  const hasChanges =
    dailyWordCount !== saved.dailyWordCount || level !== saved.level;

  function chooseLevel(newLevel: LearningLevel) {
    setLevel(newLevel);
    setIsLevelOpen(false);
  }

  function save() {
    playSound("success");
    saveForTomorrow({ dailyWordCount, level });
    toast.success("Saved. This takes effect tomorrow.");
  }

  return (
    <>
      <PreferenceRow
        label="Words per day"
        control={
          <NumberStepper
            label="Words per day"
            value={dailyWordCount}
            min={DAILY_WORD_COUNT_LIMITS.min}
            max={DAILY_WORD_COUNT_LIMITS.max}
            onChange={setDailyWordCount}
          />
        }
      />
      <PreferenceRow
        label="Level"
        control={
          <AdaptiveSheet
            open={isLevelOpen}
            onOpenChange={setIsLevelOpen}
            title="Level"
            description="Change it whenever you like."
            trigger={
              <Button
                variant="secondary"
                size="xs"
                aria-label={`Level: ${LEARNING_LEVEL_LABELS[level]}`}
                className="h-8.5 gap-1 pr-2.5 pl-3.5 text-[0.9375rem]"
              >
                {LEARNING_LEVEL_LABELS[level]}
                <HugeiconsIcon
                  icon={ArrowDown01Icon}
                  strokeWidth={2}
                  className="size-4 text-muted-foreground"
                  aria-hidden
                />
              </Button>
            }
          >
            <div className="pt-5">
              <DailyWordLevelChoices value={level} onChange={chooseLevel} />
            </div>
          </AdaptiveSheet>
        }
      />
      {hasChanges ? (
        <div className="px-3.5 pt-1 pb-3.5 motion-safe:animate-fade-in">
          <Button onClick={save} className="w-full">
            Save
          </Button>
        </div>
      ) : null}
    </>
  );
}

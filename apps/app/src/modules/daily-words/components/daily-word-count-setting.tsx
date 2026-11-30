import { NumberStepper } from "@/components/number-stepper";
import { useDailyWords } from "@/modules/daily-words/hooks/use-daily-words";
import { PreferenceRow } from "@/modules/preferences/components/preferences-section";
import { DAILY_WORD_COUNT_LIMITS } from "@/modules/preferences/learning-preferences";

export function DailyWordCountSetting() {
  const { dailyWordCount, changeWordCount } = useDailyWords();

  return (
    <PreferenceRow
      label="Words per day"
      control={
        <NumberStepper
          label="Words per day"
          value={dailyWordCount}
          min={DAILY_WORD_COUNT_LIMITS.min}
          max={DAILY_WORD_COUNT_LIMITS.max}
          onChange={changeWordCount}
        />
      }
    />
  );
}

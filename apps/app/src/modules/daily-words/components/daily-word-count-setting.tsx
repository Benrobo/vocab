import { SparklesIcon } from "@hugeicons/core-free-icons";
import { useRouter } from "@tanstack/react-router";
import { NumberStepper } from "@/components/number-stepper";
import { showToast } from "@/components/toast-message";
import { changeDailyWordCount } from "@/modules/daily-words/daily-selection";
import { formatDailyWordsReady } from "@/modules/daily-words/utils/daily-word-copy";
import { PreferenceRow } from "@/modules/preferences/components/preferences-section";
import {
  DAILY_WORD_COUNT_LIMITS,
  useLearningPreferences,
} from "@/modules/preferences/learning-preferences";

export function DailyWordCountSetting() {
  const router = useRouter();
  const { dailyWordCount } = useLearningPreferences();

  function changeCount(count: number) {
    changeDailyWordCount(count);
    void router.invalidate();
    showToast(formatDailyWordsReady(count), SparklesIcon, {
      id: "daily-word-count",
    });
  }

  return (
    <PreferenceRow
      label="Words per day"
      control={
        <NumberStepper
          label="Words per day"
          value={dailyWordCount}
          min={DAILY_WORD_COUNT_LIMITS.min}
          max={DAILY_WORD_COUNT_LIMITS.max}
          onChange={changeCount}
        />
      }
    />
  );
}

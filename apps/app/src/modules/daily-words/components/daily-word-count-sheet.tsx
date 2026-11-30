import {
  ArrowDown01Icon,
  InformationCircleIcon,
  MinusSignIcon,
  PlusSignIcon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useState } from "react";
import { AdaptiveSheet } from "@/components/adaptive-sheet";
import { RollingNumber } from "@/components/rolling-number";
import { Button } from "@/components/ui/button";
import { useSound } from "@/hooks/use-sound";
import { useDailyWords } from "@/modules/daily-words/hooks/use-daily-words";
import { DAILY_WORD_COUNT_LIMITS } from "@/modules/preferences/learning-preferences";
import { cn } from "@/utils/cn";

const COUNT_SCALE = Array.from(
  { length: DAILY_WORD_COUNT_LIMITS.max },
  (_, index) => index + 1
);

const STEP_BUTTON_CLASS =
  "size-15 text-foreground [&_svg:not([class*='size-'])]:size-5.5";

export function DailyWordCountSheet() {
  const playSound = useSound();
  const { dailyWordCount, changeWordCount } = useDailyWords();
  const [isOpen, setIsOpen] = useState(false);
  const [draftCount, setDraftCount] = useState(dailyWordCount);
  const isUnchanged = draftCount === dailyWordCount;

  function changeOpen(open: boolean) {
    if (open) {
      setDraftCount(dailyWordCount);
    }

    setIsOpen(open);
  }

  function stepDraftCount(step: number) {
    playSound(step > 0 ? "increase" : "decrease");
    setDraftCount(draftCount + step);
  }

  function applyDraftCount() {
    setIsOpen(false);
    playSound(isUnchanged ? "close" : "success");

    if (!isUnchanged) {
      changeWordCount(draftCount);
    }
  }

  return (
    <AdaptiveSheet
      open={isOpen}
      onOpenChange={changeOpen}
      title="Words per day"
      description="Change it whenever you like."
      trigger={
        <Button
          variant="glass"
          size="sm"
          aria-label={formatDailyWordCount(dailyWordCount)}
          className="h-8 gap-0.75 pr-2 pl-3 text-sm"
        >
          {dailyWordCount} a day
          <HugeiconsIcon
            icon={ArrowDown01Icon}
            strokeWidth={2}
            className="size-4 text-muted-foreground"
            aria-hidden
          />
        </Button>
      }
    >
      <div className="flex items-center justify-between px-1.5 pt-6.5 pb-1">
        <Button
          variant="secondary"
          size="icon"
          aria-label="Fewer words"
          disabled={draftCount <= DAILY_WORD_COUNT_LIMITS.min}
          onClick={() => stepDraftCount(-1)}
          className={STEP_BUTTON_CLASS}
        >
          <HugeiconsIcon icon={MinusSignIcon} strokeWidth={2} aria-hidden />
        </Button>
        <output aria-live="polite" className="text-center">
          <RollingNumber
            value={draftCount}
            className="grid justify-items-center font-bold text-[5.25rem] leading-[5.5rem] tracking-[-0.045em]"
          />
          <span className="font-medium text-[0.9375rem] text-muted-foreground">
            {draftCount === 1 ? "word a day" : "words a day"}
          </span>
        </output>
        <Button
          variant="secondary"
          size="icon"
          aria-label="More words"
          disabled={draftCount >= DAILY_WORD_COUNT_LIMITS.max}
          onClick={() => stepDraftCount(1)}
          className={STEP_BUTTON_CLASS}
        >
          <HugeiconsIcon icon={PlusSignIcon} strokeWidth={2} aria-hidden />
        </Button>
      </div>
      <div aria-hidden className="mt-4.5 mb-5 flex justify-center gap-1.25">
        {COUNT_SCALE.map((step) => (
          <span
            key={step}
            className={cn(
              "h-1.5 w-5.5 rounded-full transition-colors duration-200",
              step <= draftCount ? "bg-foreground" : "bg-accent"
            )}
          />
        ))}
      </div>
      <p className="mt-2 mb-4 flex items-start gap-2.5 rounded-lg bg-brand-soft px-3.5 py-3 text-muted-foreground text-sm leading-[1.1875rem]">
        <HugeiconsIcon
          icon={InformationCircleIcon}
          strokeWidth={1.8}
          className="mt-px size-4.5 shrink-0 text-brand-ink"
          aria-hidden
        />
        This draws new words for today.
      </p>
      <Button onClick={applyDraftCount} className="w-full">
        {isUnchanged ? "Done" : `Switch to ${formatDailyWordCount(draftCount)}`}
      </Button>
    </AdaptiveSheet>
  );
}

function formatDailyWordCount(count: number): string {
  return count === 1 ? "1 word a day" : `${count} words a day`;
}

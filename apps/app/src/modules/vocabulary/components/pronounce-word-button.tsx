import { VolumeHighIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { cva } from "class-variance-authority";
import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { canSpeak, speak } from "@/lib/speech";
import { VocabularySoundWave } from "@/modules/vocabulary/components/vocabulary-sound-wave";
import type { VocabularyWord } from "@/modules/vocabulary/vocabulary.types";

const MIN_SPEAKING_FEEDBACK_MS = 1900;

const BUTTON_STYLES = {
  round: { variant: "default", size: "icon" },
  surface: { variant: "surface", size: "lg" },
  wide: { variant: "secondary", size: "lg" },
  compact: { variant: "secondary", size: "sm" },
} as const;

const pronounceButtonVariants = cva("relative", {
  variants: {
    variant: {
      round:
        "size-15 data-[speaking=true]:bg-brand data-[speaking=true]:text-brand-foreground [&_svg:not([class*='size-'])]:size-6",
      surface:
        "h-13 min-w-0 flex-1 justify-start gap-3 pr-4.5 pl-2 text-[length:--spacing(3.75)] text-brand-ink short:h-11 short:gap-2 short:pr-3.5 short:pl-1.5",
      wide: "h-13 w-full justify-start gap-3 bg-brand-soft pr-4.5 pl-2 text-[0.9375rem] text-brand-ink hover:bg-brand-soft [&_svg:not([class*='size-'])]:size-4.75",
      compact:
        "min-w-0 shrink justify-start gap-2.25 bg-brand-soft pr-3.5 pl-1.25 text-brand-ink hover:bg-brand-soft [&_svg:not([class*='size-'])]:size-4",
    },
  },
});

const speakerVariants = cva("grid place-items-center rounded-full", {
  variants: {
    variant: {
      round: "absolute inset-0",
      surface:
        "relative size-9 shrink-0 bg-brand text-brand-foreground shadow-knob short:size-8",
      wide: "relative size-9 shrink-0 bg-brand text-brand-foreground shadow-knob",
      compact:
        "relative size-7.5 shrink-0 bg-brand text-brand-foreground shadow-knob",
    },
  },
});

type PronounceWordButtonProps = {
  word: VocabularyWord;
  variant?: keyof typeof BUTTON_STYLES;
};

export function PronounceWordButton({
  word,
  variant = "round",
}: PronounceWordButtonProps) {
  const hasWave = variant !== "round";
  const hasLabel = variant === "surface" || variant === "wide";
  const [isSpeaking, setIsSpeaking] = useState(false);
  const latestPronunciationRef = useRef(0);

  if (!canSpeak()) {
    return null;
  }

  function pronounceWord() {
    const pronunciation = latestPronunciationRef.current + 1;
    const feedbackShown = new Promise((resolve) => {
      window.setTimeout(resolve, MIN_SPEAKING_FEEDBACK_MS);
    });
    const speechFinished = new Promise<void>((resolve) => {
      speak(word.word, resolve);
    });

    latestPronunciationRef.current = pronunciation;
    setIsSpeaking(true);

    void Promise.all([feedbackShown, speechFinished]).then(() => {
      if (latestPronunciationRef.current === pronunciation) {
        setIsSpeaking(false);
      }
    });
  }

  return (
    <Button
      {...BUTTON_STYLES[variant]}
      aria-label={`Listen to ${word.word}`}
      data-speaking={isSpeaking}
      onClick={pronounceWord}
      className={pronounceButtonVariants({ variant })}
    >
      <span className={speakerVariants({ variant })}>
        <span
          aria-hidden
          className="pointer-events-none absolute inset-0 rounded-full opacity-0 group-data-[speaking=true]/button:animate-speak-ring motion-reduce:group-data-[speaking=true]/button:animate-none"
        />
        <HugeiconsIcon
          icon={VolumeHighIcon}
          strokeWidth={2}
          className="[&_path:first-child]:fill-current group-data-[speaking=true]/button:[&_path:not(:first-child)]:animate-speak-waves motion-reduce:group-data-[speaking=true]/button:[&_path:not(:first-child)]:animate-none"
          aria-hidden
        />
      </span>
      {hasWave ? (
        <VocabularySoundWave word={word} isCompact={!hasLabel} />
      ) : null}
      {hasLabel ? "Listen" : null}
    </Button>
  );
}

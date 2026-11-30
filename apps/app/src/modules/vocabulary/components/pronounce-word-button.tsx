import { VolumeHighIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { Button } from "@/components/ui/button";
import { useSpeech } from "@/hooks/use-speech";
import type { VocabularyWord } from "@/modules/vocabulary/vocabulary.schema";

const BAR_COUNT = 56;
const TALLEST_BAR = 26;
const SHORTEST_BAR = 4;
const BAR_STAGGER_MS = 20;
const WAVE_PROFILE = [
  5, 8, 12, 17, 13, 9, 6, 10, 15, 21, 24, 19, 13, 9, 7, 11, 16, 20, 15, 10, 7,
  5, 8, 12, 9, 6,
] as const;
const WAVE_PROFILE_PEAK = 24;

export function PronounceWordButton({ word }: { word: VocabularyWord }) {
  const { status, downloadPercent, speak } = useSpeech();
  const isLoading = status === "loading";

  return (
    <Button
      variant="outline"
      aria-label={
        isLoading
          ? `Loading the voice for ${word.word}`
          : `Listen to ${word.word}`
      }
      aria-busy={isLoading}
      data-speaking={status === "speaking"}
      onClick={() => speak(word)}
      className="h-16 w-full justify-start gap-3 pr-4.5 pl-2.5 text-brand-ink shadow-control"
    >
      <span className="relative grid size-11 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground">
        <span
          aria-hidden
          className="pointer-events-none absolute inset-0 rounded-full opacity-0 group-data-[speaking=true]/button:animate-speak-ring motion-reduce:group-data-[speaking=true]/button:animate-none"
        />
        {downloadPercent === null ? (
          <HugeiconsIcon
            icon={VolumeHighIcon}
            strokeWidth={2}
            className="group-aria-busy/button:animate-pulse [&_path:first-child]:fill-current group-data-[speaking=true]/button:[&_path:not(:first-child)]:animate-speak-waves motion-reduce:group-aria-busy/button:animate-none motion-reduce:group-aria-busy/button:opacity-50 motion-reduce:group-data-[speaking=true]/button:[&_path:not(:first-child)]:animate-none"
            aria-hidden
          />
        ) : (
          <span className="font-semibold text-xs tabular-nums">
            {downloadPercent}%
          </span>
        )}
      </span>
      <span
        aria-hidden
        className="flex h-6.5 min-w-0 flex-1 items-center gap-[2.5px] overflow-hidden mask-r-from-[calc(100%-0.875rem)]"
      >
        {shapeSoundWave(word.word).map(({ position, height }) => (
          <span
            key={position}
            style={{ height, animationDelay: `${position * BAR_STAGGER_MS}ms` }}
            className="w-0.75 shrink-0 rounded-[2px] bg-current opacity-32 group-data-[speaking=true]/button:animate-speak-bar motion-reduce:group-data-[speaking=true]/button:animate-none motion-reduce:group-data-[speaking=true]/button:opacity-100"
          />
        ))}
      </span>
    </Button>
  );
}

function shapeSoundWave(text: string) {
  const seed = [...text].reduce(
    (total, letter) => total + letter.charCodeAt(0),
    0
  );

  return Array.from({ length: BAR_COUNT }, (_, position) => {
    const profileHeight =
      WAVE_PROFILE[(position * 2 + seed) % WAVE_PROFILE.length] ?? SHORTEST_BAR;
    const variation = ((seed * (position + 3)) % 5) - 2;
    const height = Math.round(
      ((profileHeight + variation) * TALLEST_BAR) / WAVE_PROFILE_PEAK
    );

    return {
      position,
      height: Math.min(TALLEST_BAR, Math.max(SHORTEST_BAR, height)),
    };
  });
}

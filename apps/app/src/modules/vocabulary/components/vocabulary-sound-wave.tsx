import { shapeSoundWave } from "@/modules/vocabulary/utils/shape-sound-wave";
import type { VocabularyWord } from "@/modules/vocabulary/vocabulary.types";
import { cn } from "@/utils/cn";

const FULL_WAVE = { barCount: 56, tallestBar: 26 } as const;
const COMPACT_WAVE = { barCount: 12, tallestBar: 18 } as const;
const PIXELS_PER_SPACING_UNIT = 4;
const BAR_STAGGER_MS = 20;

type VocabularySoundWaveProps = {
  word: VocabularyWord;
  isCompact: boolean;
};

export function VocabularySoundWave({
  word,
  isCompact,
}: VocabularySoundWaveProps) {
  const { barCount, tallestBar } = isCompact ? COMPACT_WAVE : FULL_WAVE;

  return (
    <span
      aria-hidden
      className={cn(
        "flex min-w-0 items-center",
        isCompact
          ? "h-4.5 w-15.5 justify-between"
          : "h-6.5 flex-1 gap-[--spacing(0.625)] overflow-hidden mask-r-from-[calc(100%-0.875rem)]"
      )}
    >
      {shapeSoundWave(word.word, barCount, tallestBar).map(
        ({ position, height }) => (
          <span
            key={position}
            style={{
              height: `calc(var(--spacing) * ${height / PIXELS_PER_SPACING_UNIT})`,
              animationDelay: `${position * BAR_STAGGER_MS}ms`,
            }}
            className="w-0.75 shrink-0 rounded-[2px] bg-current opacity-32 group-data-[speaking=true]/button:animate-speak-bar motion-reduce:group-data-[speaking=true]/button:animate-none motion-reduce:group-data-[speaking=true]/button:opacity-100"
          />
        )
      )}
    </span>
  );
}

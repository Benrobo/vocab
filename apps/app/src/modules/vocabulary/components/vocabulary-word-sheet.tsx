import { ArrowLeft01Icon, ArrowRight01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { type ReactNode, useRef, useState } from "react";
import { AdaptiveSheet } from "@/components/adaptive-sheet";
import { Button } from "@/components/ui/button";
import { useSound } from "@/lib/use-sound";
import { PronounceWordButton } from "@/modules/vocabulary/components/pronounce-word-button";
import { VocabularyLevelChip } from "@/modules/vocabulary/components/vocabulary-level-chip";
import { VocabularyWordDetails } from "@/modules/vocabulary/components/vocabulary-word-details";
import { VocabularyWordForms } from "@/modules/vocabulary/components/vocabulary-word-forms";
import { VocabularyWordTitle } from "@/modules/vocabulary/components/vocabulary-word-title";
import type { VocabularyWord } from "@/modules/vocabulary/vocabulary.types";
import { cn } from "@/utils/cn";

const PAGER_BUTTON_CLASS =
  "aria-disabled:opacity-30 [&_svg:not([class*='size-'])]:size-4.25";

type VocabularyWordSheetProps = {
  words: readonly VocabularyWord[];
  openingWordIndex: number;
  trigger: ReactNode;
  onOpenChange?: (isOpen: boolean) => void;
  renderActions: (word: VocabularyWord) => ReactNode;
};

type VocabularyWordPagerProps = {
  wordIndex: number;
  wordCount: number;
  onPageChange: (wordIndex: number) => void;
};

export function VocabularyWordSheet({
  words,
  openingWordIndex,
  trigger,
  onOpenChange,
  renderActions,
}: VocabularyWordSheetProps) {
  const pagesRef = useRef<HTMLDivElement>(null);
  const playSound = useSound();
  const [isOpen, setIsOpen] = useState(false);
  const [wordIndex, setWordIndex] = useState(openingWordIndex);
  const currentWord = words[wordIndex];

  function changeOpen(isNowOpen: boolean) {
    if (isNowOpen) {
      setWordIndex(openingWordIndex);
    }

    setIsOpen(isNowOpen);
    onOpenChange?.(isNowOpen);
  }

  function showWord(nextWordIndex: number) {
    if (!words[nextWordIndex]) {
      return;
    }

    playSound("tick");
    setWordIndex(nextWordIndex);
    pagesRef.current?.scrollTo({ top: 0 });
  }

  if (!currentWord) {
    return null;
  }

  return (
    <AdaptiveSheet
      size="large"
      open={isOpen}
      onOpenChange={changeOpen}
      title={currentWord.word}
      description="Its meanings and example sentences."
      trigger={trigger}
      leading={
        words.length > 1 ? (
          <VocabularyWordPager
            wordIndex={wordIndex}
            wordCount={words.length}
            onPageChange={showWord}
          />
        ) : (
          <span className="font-semibold text-[0.9375rem] text-muted-foreground">
            Word details
          </span>
        )
      }
    >
      <div
        ref={pagesRef}
        className="grid min-h-0 overflow-y-auto overscroll-contain px-5 pt-1.5 pb-5.5 scrollbar-none"
      >
        {words.map((word, index) => (
          <div
            key={word.id}
            aria-hidden={index !== wordIndex}
            className={cn(
              "@container min-w-0 [grid-area:1/1]",
              index !== wordIndex && "invisible"
            )}
          >
            <VocabularyLevelChip level={word.level} />
            <VocabularyWordTitle
              word={word}
              className="mt-4.5 leading-[1.04] tracking-[-0.034em] [--word-max:3rem] [--word-reserve:1.25rem]"
            />
            <VocabularyWordForms word={word} className="mt-2 mb-4.5" />
            <PronounceWordButton word={word} variant="wide" />
            <div className="mt-5.5 border-t pt-5">
              <VocabularyWordDetails word={word} size="sheet" />
            </div>
          </div>
        ))}
      </div>
      <div className="grid shrink-0 grid-cols-2 gap-2.5 border-t px-5 pt-3 pb-[max(1.25rem,calc(env(safe-area-inset-bottom)+0.375rem))]">
        {renderActions(currentWord)}
      </div>
    </AdaptiveSheet>
  );
}

function VocabularyWordPager({
  wordIndex,
  wordCount,
  onPageChange,
}: VocabularyWordPagerProps) {
  return (
    <div className="flex items-center gap-2.5 font-semibold text-muted-foreground text-sm tabular-nums">
      <Button
        variant="secondary"
        size="icon-xs"
        aria-label="Previous word"
        aria-disabled={wordIndex === 0}
        onClick={() => onPageChange(wordIndex - 1)}
        className={PAGER_BUTTON_CLASS}
      >
        <HugeiconsIcon icon={ArrowLeft01Icon} strokeWidth={2} aria-hidden />
      </Button>
      <span aria-live="polite">
        {wordIndex + 1} of {wordCount}
      </span>
      <Button
        variant="secondary"
        size="icon-xs"
        aria-label="Next word"
        aria-disabled={wordIndex === wordCount - 1}
        onClick={() => onPageChange(wordIndex + 1)}
        className={PAGER_BUTTON_CLASS}
      >
        <HugeiconsIcon icon={ArrowRight01Icon} strokeWidth={2} aria-hidden />
      </Button>
    </div>
  );
}

import { type ReactNode, useRef, useState } from "react";
import { MascotAvatar } from "@/components/mascot-avatar";
import { SegmentedProgress } from "@/components/segmented-progress";
import { useSound } from "@/lib/use-sound";
import { DailyWordCountSheet } from "@/modules/daily-words/components/daily-word-count-sheet";
import { DailyWordsSummary } from "@/modules/daily-words/components/daily-words-summary";
import type { DailyWords } from "@/modules/daily-words/load-daily-words";
import { formatDailyWordPage } from "@/modules/daily-words/utils/daily-word-copy";
import { toSelectionKey } from "@/modules/daily-words/utils/selection-key";
import { VocabularyWordDetails } from "@/modules/vocabulary/components/vocabulary-word-details";
import { VocabularyWordHero } from "@/modules/vocabulary/components/vocabulary-word-hero";
import type { VocabularyWord } from "@/modules/vocabulary/vocabulary.types";
import { formatShortUtcDay, formatUtcDay } from "@/utils/utc-day";

type DailyWordPagesProps = {
  dailyWords: DailyWords;
  renderWordActions: (word: VocabularyWord) => ReactNode;
};

type DailyWordPagerProps = {
  words: readonly VocabularyWord[];
  activePageIndex: number;
  onPageChange: (pageIndex: number) => void;
  renderWordActions: (word: VocabularyWord) => ReactNode;
};

export function DailyWordPages({
  dailyWords,
  renderWordActions,
}: DailyWordPagesProps) {
  const { utcDay, words } = dailyWords;
  const selectionKey = toSelectionKey(words);
  const [viewedPage, setViewedPage] = useState({ selectionKey, pageIndex: 0 });
  const activePageIndex =
    viewedPage.selectionKey === selectionKey ? viewedPage.pageIndex : 0;

  return (
    <div className="fixed inset-0 z-30 bg-tint">
      <h1 className="sr-only">Today’s words</h1>
      <DailyWordPager
        key={selectionKey}
        words={words}
        activePageIndex={activePageIndex}
        onPageChange={(pageIndex) => setViewedPage({ selectionKey, pageIndex })}
        renderWordActions={renderWordActions}
      />
      <header className="absolute inset-x-0 top-0 z-10 mx-auto flex max-w-xl items-center justify-between gap-2 px-4 pt-[calc(env(safe-area-inset-top)+1.75rem)] landscape:max-w-4xl">
        <div className="@container flex min-w-0 flex-1 items-center gap-2.5">
          <MascotAvatar className="hidden @min-[9rem]:flex" />
          <div className="min-w-0 tracking-[-0.01em]">
            <p className="truncate font-semibold text-[0.9375rem] leading-[1.1875rem]">
              {formatDailyWordPage(activePageIndex, words.length)}
            </p>
            <p className="truncate text-[0.8125rem] text-muted-foreground leading-[1.0625rem]">
              <span className="@min-[12.75rem]:hidden">
                {formatShortUtcDay(utcDay)}
              </span>
              <span className="hidden @min-[12.75rem]:inline">
                {formatUtcDay(utcDay)}
              </span>
            </p>
          </div>
        </div>
        <DailyWordCountSheet />
      </header>
    </div>
  );
}

function DailyWordPager({
  words,
  activePageIndex,
  onPageChange,
  renderWordActions,
}: DailyWordPagerProps) {
  const pagerRef = useRef<HTMLDivElement>(null);
  const playSound = useSound();
  const hasSeveralWords = words.length > 1;

  function showPage(pageIndex: number) {
    const pager = pagerRef.current;

    pager?.scrollTo({ left: pageIndex * pager.clientWidth });
  }

  function followScroll() {
    const pager = pagerRef.current;

    if (!pager || pager.clientWidth === 0) {
      return;
    }

    const pageIndex = Math.round(pager.scrollLeft / pager.clientWidth);

    if (pageIndex !== activePageIndex) {
      onPageChange(pageIndex);
      playSound("tick");
    }
  }

  return (
    <>
      <div
        ref={pagerRef}
        data-scroll-restoration-id={`daily-word-pages ${toSelectionKey(words)}`}
        onScroll={followScroll}
        className="absolute inset-0 flex snap-x snap-mandatory overflow-x-auto overflow-y-hidden overscroll-x-contain scroll-smooth scrollbar-none motion-reduce:scroll-auto"
      >
        {words.map((word, index) => (
          <DailyWordPage
            key={word.id}
            label={formatDailyWordPage(index, words.length)}
          >
            <div className="fluid-page flex min-h-0 flex-1 flex-col landscape:flex-row landscape:items-center">
              <div className="flex shrink-0 grow flex-col justify-center px-6 pt-2 pb-5.5 short:pb-3.5 landscape:w-1/2 landscape:grow-0 landscape:py-0">
                <VocabularyWordHero
                  word={word}
                  actions={renderWordActions(word)}
                />
              </div>
              <div className="mx-2.5 flex min-h-0 flex-col overflow-hidden rounded-3xl bg-card shadow-card landscape:max-h-full landscape:flex-1">
                <div className="min-h-0 overflow-y-auto overscroll-contain px-5 pt-4.5 pb-5 scrollbar-none mask-b-from-[calc(100%-(--spacing(5)))]">
                  <VocabularyWordDetails word={word} />
                </div>
              </div>
            </div>
          </DailyWordPage>
        ))}
        <DailyWordPage label={formatDailyWordPage(words.length, words.length)}>
          <DailyWordsSummary words={words} onShowWord={showPage} />
        </DailyWordPage>
      </div>
      {hasSeveralWords ? (
        <SegmentedProgress
          label="Today’s progress"
          segmentLabels={words.map((_, index) => `Word ${index + 1}`)}
          currentIndex={activePageIndex}
          onSelect={showPage}
          className="absolute inset-x-0 top-[calc(env(safe-area-inset-top)+0.125rem)] z-20 mx-auto max-w-xl px-4 landscape:max-w-4xl"
        />
      ) : null}
    </>
  );
}

function DailyWordPage({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <section
      aria-label={label}
      className="flex w-full shrink-0 snap-center snap-always justify-center"
    >
      <div className="flex w-full max-w-xl flex-col pt-[calc(env(safe-area-inset-top)+4.75rem)] landscape:max-w-4xl pb-[calc(max(0.75rem,env(safe-area-inset-bottom)-0.75rem)+5.5rem)]">
        {children}
      </div>
    </section>
  );
}

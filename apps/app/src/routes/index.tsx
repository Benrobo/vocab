import { BookOpen01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/components/page-header";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { useIsDesktopLayout } from "@/lib/use-is-desktop-layout";
import { DailyWordBrowser } from "@/modules/daily-words/components/daily-word-browser";
import { DailyWordChat } from "@/modules/daily-words/components/daily-word-chat";
import { DailyWordCountSheet } from "@/modules/daily-words/components/daily-word-count-sheet";
import { loadDailyWords } from "@/modules/daily-words/load-daily-words";
import { SaveWordButton } from "@/modules/favourites/components/save-word-button";
import { ShareWordButton } from "@/modules/vocabulary/components/share-word-button";
import type { VocabularyWord } from "@/modules/vocabulary/vocabulary.types";
import { formatUtcDay } from "@/utils/utc-day";

export const Route = createFileRoute("/")({
  head: () => ({ meta: [{ title: "Today · Vocab" }] }),
  loader: () => loadDailyWords(),
  codeSplitGroupings: [["loader", "component"]],
  component: TodayPage,
});

function TodayPage() {
  const dailyWords = Route.useLoaderData();
  const isDesktopLayout = useIsDesktopLayout();

  if (dailyWords.words.length === 0) {
    return (
      <>
        <PageHeader
          title="Today"
          description={formatUtcDay(dailyWords.utcDay)}
        />
        <Empty>
          <EmptyMedia variant="icon">
            <HugeiconsIcon
              icon={BookOpen01Icon}
              strokeWidth={1.6}
              aria-hidden
            />
          </EmptyMedia>
          <EmptyHeader>
            <EmptyTitle>No words to show yet</EmptyTitle>
            <EmptyDescription>
              The vocabulary library is empty, so there is nothing to choose
              from today.
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      </>
    );
  }

  if (!isDesktopLayout) {
    return (
      <DailyWordChat
        dailyWords={dailyWords}
        renderCardAction={renderChatCardAction}
        renderSheetActions={renderSheetActions}
      />
    );
  }

  return (
    <DailyWordBrowser
      header={
        <PageHeader
          title="Today"
          description={formatUtcDay(dailyWords.utcDay)}
          actions={<DailyWordCountSheet />}
        />
      }
      words={dailyWords.words}
      renderWordActions={renderWordActions}
    />
  );
}

function renderChatCardAction(word: VocabularyWord) {
  return (
    <SaveWordButton
      word={word}
      variant="secondary"
      size="icon-xs"
      className="[&_svg:not([class*='size-'])]:size-4.25"
    />
  );
}

function renderSheetActions(word: VocabularyWord) {
  return (
    <>
      <SaveWordButton word={word} hasLabel variant="outline" size="default" />
      <ShareWordButton word={word} hasLabel variant="default" size="default" />
    </>
  );
}

function renderWordActions(word: VocabularyWord) {
  return (
    <>
      <ShareWordButton word={word} />
      <SaveWordButton word={word} />
    </>
  );
}

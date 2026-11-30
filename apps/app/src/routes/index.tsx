import { BookOpen01Icon } from "@hugeicons/core-free-icons";
import { createFileRoute } from "@tanstack/react-router";
import { EmptyState } from "@/components/empty-state";
import { PageHeader } from "@/components/page-header";
import { DailyWordDeck } from "@/modules/daily-words/components/daily-word-deck";
import { loadDailyWords } from "@/modules/daily-words/daily-words";
import { useDailyWords } from "@/modules/daily-words/hooks/use-daily-words";
import { formatUtcDay } from "@/utils/date";

export const Route = createFileRoute("/")({
  head: () => ({ meta: [{ title: "Today · Vocab" }] }),
  loader: () => {
    loadDailyWords();
  },
  codeSplitGroupings: [["loader", "component"]],
  component: TodayPage,
});

function TodayPage() {
  const { utcDay, words } = useDailyWords();

  if (words.length === 0) {
    return (
      <>
        <PageHeader title="Today" description={formatUtcDay(utcDay)} />
        <EmptyState
          icon={BookOpen01Icon}
          title="No words to show yet"
          description="The vocabulary library is empty, so there is nothing to choose from today."
        />
      </>
    );
  }

  return <DailyWordDeck />;
}

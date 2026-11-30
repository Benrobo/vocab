import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/components/page-header";
import { HistoryEmptyState } from "@/modules/history/components/history-empty-state";

export const Route = createFileRoute("/history")({
  head: () => ({ meta: [{ title: "History · Vocab" }] }),
  component: HistoryPage,
});

function HistoryPage() {
  return (
    <>
      <PageHeader title="History" />
      <HistoryEmptyState />
    </>
  );
}

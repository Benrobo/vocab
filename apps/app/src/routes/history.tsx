import { createFileRoute } from "@tanstack/react-router";
import { EmptyState } from "@/components/empty-state";
import { Mascot } from "@/components/mascot";
import { PageHeader } from "@/components/page-header";

export const Route = createFileRoute("/history")({
  head: () => ({ meta: [{ title: "History · Vocab" }] }),
  component: HistoryPage,
});

function HistoryPage() {
  return (
    <>
      <PageHeader title="History" />
      <EmptyState
        picture={<Mascot holding="calendar" />}
        title="History is coming soon"
        description="Every day’s words will be kept here, so you can look back at them whenever you like."
      />
    </>
  );
}

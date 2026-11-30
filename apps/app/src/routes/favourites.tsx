import { createFileRoute } from "@tanstack/react-router";
import { EmptyState } from "@/components/empty-state";
import { Mascot } from "@/components/mascot";
import { PageHeader } from "@/components/page-header";

export const Route = createFileRoute("/favourites")({
  head: () => ({ meta: [{ title: "Favourites · Vocab" }] }),
  component: FavouritesPage,
});

function FavouritesPage() {
  return (
    <>
      <PageHeader title="Favourites" />
      <EmptyState
        picture={<Mascot holding="bookmark" />}
        title="Saving words is coming soon"
        description="Soon you’ll be able to keep the words you like here and come back to them any time."
      />
    </>
  );
}

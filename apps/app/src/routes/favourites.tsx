import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/components/page-header";
import { FavouritesEmptyState } from "@/modules/favourites/components/favourites-empty-state";

export const Route = createFileRoute("/favourites")({
  head: () => ({ meta: [{ title: "Favourites · Vocab" }] }),
  component: FavouritesPage,
});

function FavouritesPage() {
  return (
    <>
      <PageHeader title="Favourites" />
      <FavouritesEmptyState />
    </>
  );
}

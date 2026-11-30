import { Mascot } from "@/components/mascot";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";

export function FavouritesEmptyState() {
  return (
    <Empty>
      <EmptyMedia>
        <Mascot holding="bookmark" />
      </EmptyMedia>
      <EmptyHeader>
        <EmptyTitle>Saving words is coming soon</EmptyTitle>
        <EmptyDescription>
          Soon you’ll be able to keep the words you like here and come back to
          them any time.
        </EmptyDescription>
      </EmptyHeader>
    </Empty>
  );
}

import { Mascot } from "@/components/mascot";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";

export function HistoryEmptyState() {
  return (
    <Empty>
      <EmptyMedia>
        <Mascot holding="calendar" />
      </EmptyMedia>
      <EmptyHeader>
        <EmptyTitle>History is coming soon</EmptyTitle>
        <EmptyDescription>
          Every day’s words will be kept here, so you can look back at them
          whenever you like.
        </EmptyDescription>
      </EmptyHeader>
    </Empty>
  );
}

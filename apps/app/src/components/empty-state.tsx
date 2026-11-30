import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react";
import type { ReactNode } from "react";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";

type EmptyStateProps = {
  icon?: IconSvgElement;
  picture?: ReactNode;
  title: string;
  description: string;
  children?: ReactNode;
};

export function EmptyState({
  icon,
  picture,
  title,
  description,
  children,
}: EmptyStateProps) {
  return (
    <Empty>
      <EmptyMedia variant={icon ? "icon" : "default"}>
        {icon ? (
          <HugeiconsIcon icon={icon} strokeWidth={1.8} aria-hidden />
        ) : (
          picture
        )}
      </EmptyMedia>
      <EmptyHeader>
        <EmptyTitle>{title}</EmptyTitle>
        <EmptyDescription>{description}</EmptyDescription>
      </EmptyHeader>
      {children ? <EmptyContent>{children}</EmptyContent> : null}
    </Empty>
  );
}

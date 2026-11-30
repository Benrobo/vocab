import type { ReactNode } from "react";

type PageHeaderProps = {
  title: string;
  description?: ReactNode;
  actions?: ReactNode;
};

export function PageHeader({ title, description, actions }: PageHeaderProps) {
  return (
    <header className="flex flex-col gap-0.5 pb-5 lg:pb-7">
      <div className="flex min-h-11 items-center justify-between gap-3">
        <h1 className="text-foreground text-large-title lg:text-[2.5rem] lg:leading-[2.875rem] lg:tracking-[-0.03em]">
          {title}
        </h1>
        {actions}
      </div>
      {description ? (
        <p className="font-medium text-[0.9375rem] text-muted-foreground leading-5 lg:text-base">
          {description}
        </p>
      ) : null}
    </header>
  );
}

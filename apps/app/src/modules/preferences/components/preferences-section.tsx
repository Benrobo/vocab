import { type ReactNode, useId } from "react";

type PreferencesSectionProps = {
  title: string;
  footer?: string;
  children: ReactNode;
};

type PreferenceRowProps = {
  label: string;
  value?: ReactNode;
  control?: ReactNode;
};

export function PreferencesSection({
  title,
  footer,
  children,
}: PreferencesSectionProps) {
  const headingId = useId();

  return (
    <section aria-labelledby={headingId} className="mb-5.5">
      <h2
        id={headingId}
        className="mx-4 mb-2 font-semibold text-[0.8125rem] text-muted-foreground leading-[1.125rem]"
      >
        {title}
      </h2>
      <div className="overflow-hidden rounded-xl bg-card shadow-card">
        {children}
      </div>
      {footer ? (
        <p className="mx-4 mt-2 text-[0.8125rem] text-muted-foreground leading-[1.125rem]">
          {footer}
        </p>
      ) : null}
    </section>
  );
}

export function PreferenceRow({ label, value, control }: PreferenceRowProps) {
  return (
    <div className="relative flex min-h-14 items-center gap-3 py-2.5 pr-3.5 pl-4 not-first:before:absolute not-first:before:top-0 not-first:before:right-0 not-first:before:left-4 not-first:before:h-px not-first:before:bg-border">
      <span className="min-w-0 flex-1 text-[1.0625rem] text-foreground leading-[1.375rem] tracking-[-0.016em]">
        {label}
      </span>
      {value === undefined ? null : (
        <span className="text-[1.0625rem] text-muted-foreground tabular-nums">
          {value}
        </span>
      )}
      {control}
    </div>
  );
}

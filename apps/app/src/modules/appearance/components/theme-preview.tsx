import type { Appearance } from "@/modules/appearance/appearance";
import { cn } from "@/utils/cn";

type ThemePreviewProps = {
  appearance: Appearance;
};

type ThemeScreenProps = {
  scheme: "light" | "dark";
  className?: string;
};

export function ThemePreview({ appearance }: ThemePreviewProps) {
  return (
    <span className="relative block w-full overflow-hidden rounded-[1rem] transition-shadow duration-200 after:pointer-events-none after:absolute after:inset-0 after:rounded-[inherit] after:inset-ring after:inset-ring-border group-data-[state=on]/toggle:ring-[2.5px] group-data-[state=on]/toggle:ring-brand">
      <ThemeScreen scheme={appearance === "dark" ? "dark" : "light"} />
      {appearance === "system" ? (
        <ThemeScreen
          scheme="dark"
          className="absolute inset-0 [clip-path:inset(0_0_0_50%)]"
        />
      ) : null}
    </span>
  );
}

function ThemeScreen({ scheme, className }: ThemeScreenProps) {
  return (
    <span
      data-appearance={scheme}
      className={cn(
        "flex aspect-[3/4] flex-col gap-1.5 bg-background px-2.25 pt-3 pb-2.25",
        className
      )}
    >
      <span className="h-1.75 w-[52%] rounded-[0.25rem] bg-foreground" />
      <span className="relative flex-1 rounded-[0.5625rem] bg-card">
        <span className="absolute top-2.75 left-2 h-1.25 w-[40%] rounded-[0.25rem] bg-brand" />
      </span>
      <span className="mx-[14%] h-3 rounded-full bg-glass shadow-thumb" />
    </span>
  );
}

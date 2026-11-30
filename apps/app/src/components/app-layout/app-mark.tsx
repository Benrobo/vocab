import { Mascot } from "@/components/mascot";
import { cn } from "@/utils/cn";

type AppMarkProps = {
  className?: string;
};

export function AppMark({ className }: AppMarkProps) {
  return (
    <span
      aria-hidden
      className={cn(
        "grid shrink-0 place-items-center rounded-[22.37%] bg-brand shadow-knob [--color-mascot-mark:var(--color-brand-foreground)]",
        className
      )}
    >
      <Mascot className="mt-[8%] w-4/5" />
    </span>
  );
}

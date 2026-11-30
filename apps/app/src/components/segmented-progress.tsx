import { cn } from "@/utils/cn";

type SegmentedProgressProps = {
  label: string;
  segmentLabels: readonly string[];
  currentIndex: number;
  onSelect: (index: number) => void;
  className?: string;
};

export function SegmentedProgress({
  label,
  segmentLabels,
  currentIndex,
  onSelect,
  className,
}: SegmentedProgressProps) {
  return (
    <nav aria-label={label} className={cn("flex gap-1", className)}>
      {segmentLabels.map((segmentLabel, index) => (
        <button
          key={segmentLabel}
          type="button"
          aria-label={segmentLabel}
          aria-current={index === currentIndex ? "step" : undefined}
          onClick={() => onSelect(index)}
          className="flex h-6 min-w-0 flex-1 items-center"
        >
          <span
            className={cn(
              "h-[3px] w-full rounded-full transition-colors duration-300 motion-reduce:transition-none",
              index <= currentIndex ? "bg-foreground" : "bg-foreground/14"
            )}
          />
        </button>
      ))}
    </nav>
  );
}

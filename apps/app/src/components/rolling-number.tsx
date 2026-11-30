import { useState } from "react";
import { cn } from "@/utils/cn";

type RollDirection = "up" | "down";

type NumberRoll = {
  value: number;
  previousValue: number | null;
  direction: RollDirection | null;
  rollCount: number;
};

type RollingNumberProps = {
  value: number;
  className?: string;
};

export function RollingNumber({ value, className }: RollingNumberProps) {
  const [roll, setRoll] = useState<NumberRoll>({
    value,
    previousValue: null,
    direction: null,
    rollCount: 0,
  });

  if (roll.value !== value) {
    setRoll({
      value,
      previousValue: roll.value,
      direction: value > roll.value ? "up" : "down",
      rollCount: roll.rollCount + 1,
    });
  }

  function forgetPreviousValue() {
    setRoll((currentRoll) => ({ ...currentRoll, previousValue: null }));
  }

  return (
    <span
      data-roll={roll.direction ?? undefined}
      className={cn(
        "group/roll inline-grid overflow-hidden tabular-nums",
        className
      )}
    >
      {roll.previousValue === null ? null : (
        <span
          key={`previous-${roll.rollCount}`}
          aria-hidden
          onAnimationEnd={forgetPreviousValue}
          className="col-start-1 row-start-1 motion-reduce:hidden motion-safe:group-data-[roll=down]/roll:animate-roll-out-down motion-safe:group-data-[roll=up]/roll:animate-roll-out-up"
        >
          {roll.previousValue}
        </span>
      )}
      <span
        key={`current-${roll.rollCount}`}
        className="col-start-1 row-start-1 motion-safe:group-data-[roll=down]/roll:animate-roll-in-down motion-safe:group-data-[roll=up]/roll:animate-roll-in-up"
      >
        {value}
      </span>
    </span>
  );
}

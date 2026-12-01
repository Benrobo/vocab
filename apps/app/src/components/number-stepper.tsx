import { MinusSignIcon, PlusSignIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { RollingNumber } from "@/components/rolling-number";
import { Button } from "@/components/ui/button";
import { ButtonGroup } from "@/components/ui/button-group";
import { useSound } from "@/hooks/use-sound";

const STEP_BUTTON_CLASS =
  "h-8.5 w-11.5 rounded-none text-foreground hover:bg-accent hover:text-foreground focus-visible:-outline-offset-2";

type NumberStepperProps = {
  label: string;
  value: number;
  min: number;
  max: number;
  onChange: (value: number) => void;
};

export function NumberStepper({
  label,
  value,
  min,
  max,
  onChange,
}: NumberStepperProps) {
  const playSound = useSound();

  function stepValue(step: number) {
    playSound(step > 0 ? "increase" : "decrease");
    onChange(value + step);
  }

  return (
    <div className="flex items-center gap-3">
      <output
        aria-live="polite"
        className="text-[1.0625rem] text-muted-foreground"
      >
        <RollingNumber value={value} className="justify-items-end" />
      </output>
      <ButtonGroup
        aria-label={label}
        className="items-center overflow-hidden rounded-full bg-secondary"
      >
        <Button
          variant="ghost"
          size="icon-xs"
          aria-label={`Decrease ${label.toLowerCase()}`}
          disabled={value <= min}
          onClick={() => stepValue(-1)}
          className={STEP_BUTTON_CLASS}
        >
          <HugeiconsIcon icon={MinusSignIcon} strokeWidth={2} aria-hidden />
        </Button>
        <span aria-hidden className="h-4.5 w-px shrink-0 bg-accent" />
        <Button
          variant="ghost"
          size="icon-xs"
          aria-label={`Increase ${label.toLowerCase()}`}
          disabled={value >= max}
          onClick={() => stepValue(1)}
          className={STEP_BUTTON_CLASS}
        >
          <HugeiconsIcon icon={PlusSignIcon} strokeWidth={2} aria-hidden />
        </Button>
      </ButtonGroup>
    </div>
  );
}

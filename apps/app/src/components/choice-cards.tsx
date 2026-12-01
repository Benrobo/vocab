import type { ReactNode } from "react";
import {
  ToggleGroup,
  ToggleGroupCheck,
  ToggleGroupItem,
} from "@/components/ui/toggle-group";
import { useSound } from "@/hooks/use-sound";

type Choice<Value> = {
  value: Value;
  badge: ReactNode;
  title: string;
  note: string;
};

type ChoiceCardsProps<Value> = {
  label: string;
  choices: readonly Choice<Value>[];
  value: Value | undefined;
  onChange: (value: Value) => void;
};

export function ChoiceCards<Value extends string | number | boolean>({
  label,
  choices,
  value,
  onChange,
}: ChoiceCardsProps<Value>) {
  const playSound = useSound();

  function choose(newValue: string) {
    const choice = choices.find((option) => String(option.value) === newValue);

    if (choice) {
      playSound("select");
      onChange(choice.value);
    }
  }

  return (
    <ToggleGroup
      type="single"
      orientation="vertical"
      variant="card"
      size="auto"
      aria-label={label}
      value={String(value ?? "")}
      onValueChange={choose}
      className="flex w-full gap-2"
    >
      {choices.map((choice) => (
        <ToggleGroupItem
          key={choice.title}
          value={String(choice.value)}
          className="py-2.5 pr-4 pl-2.5 short:py-2"
        >
          <span
            aria-hidden
            className="grid size-12.5 shrink-0 place-items-center rounded-[1rem] bg-secondary font-bold text-[1.375rem] text-foreground tabular-nums transition-colors duration-200 group-data-[state=on]/toggle:bg-brand group-data-[state=on]/toggle:text-brand-foreground short:size-10"
          >
            {choice.badge}
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-[1.0625rem] text-foreground leading-5.5">
              {choice.title}
            </span>
            <span className="block font-normal text-muted-foreground leading-4.75">
              {choice.note}
            </span>
          </span>
          <ToggleGroupCheck className="size-6 text-background group-data-[state=on]/toggle:bg-foreground" />
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  );
}

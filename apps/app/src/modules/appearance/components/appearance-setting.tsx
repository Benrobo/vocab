import { Tick02Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { useSound } from "@/lib/use-sound";
import {
  chooseAppearance,
  useAppearance,
} from "@/modules/appearance/appearance";
import { ThemePreview } from "@/modules/appearance/components/theme-preview";

const APPEARANCE_OPTIONS = [
  { value: "system", label: "System" },
  { value: "light", label: "Light" },
  { value: "dark", label: "Dark" },
] as const;

export function AppearanceSetting() {
  const appearance = useAppearance();
  const playSound = useSound();

  function changeAppearance(value: string) {
    if (value !== "" && value !== appearance) {
      playSound("select");
    }

    chooseAppearance(value);
  }

  return (
    <ToggleGroup
      type="single"
      variant="tile"
      size="auto"
      aria-label="Appearance"
      value={appearance}
      onValueChange={changeAppearance}
      className="grid w-full grid-cols-3 p-3.5"
    >
      {APPEARANCE_OPTIONS.map((option) => (
        <ToggleGroupItem
          key={option.value}
          value={option.value}
          className="w-full"
        >
          <ThemePreview appearance={option.value} />
          <span className="inline-flex items-center gap-1.5">
            <span className="grid size-4.5 place-items-center rounded-full text-brand-foreground inset-ring-[1.5px] inset-ring-input transition-colors duration-200 group-data-[state=on]/toggle:bg-brand group-data-[state=on]/toggle:inset-ring-0">
              <HugeiconsIcon
                icon={Tick02Icon}
                strokeWidth={3}
                className="size-3 opacity-0 group-data-[state=on]/toggle:opacity-100"
                aria-hidden
              />
            </span>
            {option.label}
          </span>
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  );
}

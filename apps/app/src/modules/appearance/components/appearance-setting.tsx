import {
  ToggleGroup,
  ToggleGroupCheck,
  ToggleGroupItem,
} from "@/components/ui/toggle-group";
import { useSound } from "@/hooks/use-sound";
import {
  type Appearance,
  useAppearance,
  useSwitchAppearance,
} from "@/modules/appearance/hooks/use-appearance";
import { cn } from "@/utils/cn";

const APPEARANCE_OPTIONS = [
  { value: "system", label: "System" },
  { value: "light", label: "Light" },
  { value: "dark", label: "Dark" },
] as const;

type ThemeScreenProps = {
  scheme: "light" | "dark";
  className?: string;
};

export function AppearanceSetting() {
  const [appearance] = useAppearance();
  const switchAppearance = useSwitchAppearance();
  const playSound = useSound();

  function changeAppearance(newAppearance: Appearance, tile: HTMLElement) {
    if (newAppearance !== appearance) {
      playSound("select");
      switchAppearance(newAppearance, tile);
    }
  }

  return (
    <ToggleGroup
      type="single"
      variant="tile"
      size="auto"
      aria-label="Appearance"
      value={appearance}
      className="grid w-full grid-cols-3 p-3.5"
    >
      {APPEARANCE_OPTIONS.map((option) => (
        <ToggleGroupItem
          key={option.value}
          value={option.value}
          onClick={(event) =>
            changeAppearance(option.value, event.currentTarget)
          }
          className="w-full"
        >
          <ThemePreview appearance={option.value} />
          <span className="inline-flex items-center gap-1.5">
            <ToggleGroupCheck />
            {option.label}
          </span>
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  );
}

function ThemePreview({ appearance }: { appearance: Appearance }) {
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

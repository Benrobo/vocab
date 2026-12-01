import { Moon02Icon, Sun03Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import type { MouseEvent } from "react";
import { Button } from "@/components/ui/button";
import { useSound } from "@/hooks/use-sound";
import {
  useIsDarkMode,
  useSwitchAppearance,
} from "@/modules/appearance/hooks/use-appearance";
import { cn } from "@/utils/cn";

const ICON_CLASS =
  "col-start-1 row-start-1 transition-[rotate,scale] duration-700 ease-spring motion-reduce:transition-none";

export function AppearanceToggle({ className }: { className?: string }) {
  const isDarkMode = useIsDarkMode();
  const switchAppearance = useSwitchAppearance();
  const playSound = useSound();
  const newAppearance = isDarkMode ? "light" : "dark";

  function toggleAppearance(event: MouseEvent<HTMLButtonElement>) {
    playSound("select");
    switchAppearance(newAppearance, event.currentTarget);
  }

  return (
    <Button
      variant="secondary"
      size="icon"
      aria-label={`Switch to ${newAppearance} mode`}
      onClick={toggleAppearance}
      className={cn("grid place-items-center", className)}
    >
      <HugeiconsIcon
        icon={Moon02Icon}
        strokeWidth={2}
        className={cn(ICON_CLASS, isDarkMode && "rotate-90 scale-0")}
        aria-hidden
      />
      <HugeiconsIcon
        icon={Sun03Icon}
        strokeWidth={2}
        className={cn(ICON_CLASS, !isDarkMode && "-rotate-90 scale-0")}
        aria-hidden
      />
    </Button>
  );
}

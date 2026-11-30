import {
  InformationCircleIcon,
  Share03Icon,
  Tick02Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import type { ComponentProps } from "react";
import { showToast } from "@/components/toast-message";
import { Button } from "@/components/ui/button";
import { shareText } from "@/lib/share";
import { useSound } from "@/lib/use-sound";
import type { VocabularyWord } from "@/modules/vocabulary/vocabulary.types";

type ShareWordButtonProps = {
  word: VocabularyWord;
  hasLabel?: boolean;
} & Pick<ComponentProps<typeof Button>, "variant" | "size" | "className">;

export function ShareWordButton({
  word,
  hasLabel = false,
  variant = "ghost",
  size = "icon-sm",
  className,
}: ShareWordButtonProps) {
  const playSound = useSound();

  async function shareWord() {
    const outcome = await shareText(
      word.word,
      `${word.word} ${word.pronunciation}: ${word.meanings[0]}`
    );

    if (outcome === "copied") {
      playSound("success");
      showToast("Copied to clipboard", Tick02Icon);
    }

    if (outcome === "unavailable") {
      playSound("unavailable");
      showToast("Sharing isn’t available here", InformationCircleIcon);
    }
  }

  return (
    <Button
      variant={variant}
      size={size}
      aria-label={`Share ${word.word}`}
      onClick={shareWord}
      className={className}
    >
      <HugeiconsIcon icon={Share03Icon} strokeWidth={1.8} aria-hidden />
      {hasLabel ? "Share" : null}
    </Button>
  );
}

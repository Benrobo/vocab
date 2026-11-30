import { Bookmark01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import type { ComponentProps } from "react";
import { showToast } from "@/components/toast-message";
import { Button } from "@/components/ui/button";
import { useSound } from "@/lib/use-sound";
import type { VocabularyWord } from "@/modules/vocabulary/vocabulary.types";

type SaveWordButtonProps = {
  word: VocabularyWord;
  hasLabel?: boolean;
} & Pick<ComponentProps<typeof Button>, "variant" | "size" | "className">;

export function SaveWordButton({
  word,
  hasLabel = false,
  variant = "ghost",
  size = "icon-sm",
  className,
}: SaveWordButtonProps) {
  const playSound = useSound();

  function explainSavingIsComingSoon() {
    playSound("unavailable");
    showToast("Saving words is coming soon", Bookmark01Icon, {
      id: "saving-coming-soon",
    });
  }

  return (
    <Button
      variant={variant}
      size={size}
      aria-disabled="true"
      aria-label={`Save ${word.word}, coming soon`}
      onClick={explainSavingIsComingSoon}
      className={className}
    >
      <HugeiconsIcon icon={Bookmark01Icon} strokeWidth={1.8} aria-hidden />
      {hasLabel ? "Save" : null}
    </Button>
  );
}

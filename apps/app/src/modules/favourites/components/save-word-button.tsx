import { Bookmark01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useSound } from "@/hooks/use-sound";
import type { VocabularyWord } from "@/modules/vocabulary/vocabulary.schema";

type SaveWordButtonProps = {
  word: VocabularyWord;
  className?: string;
};

export function SaveWordButton({ word, className }: SaveWordButtonProps) {
  const playSound = useSound();

  function explainSavingIsComingSoon() {
    playSound("unavailable");
    toast.info("Saving words is coming soon", { id: "saving-coming-soon" });
  }

  return (
    <Button
      variant="ghost"
      size="icon-sm"
      aria-disabled="true"
      aria-label={`Save ${word.word}, coming soon`}
      onClick={explainSavingIsComingSoon}
      className={className}
    >
      <HugeiconsIcon icon={Bookmark01Icon} strokeWidth={1.8} aria-hidden />
    </Button>
  );
}

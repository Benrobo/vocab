import { Share03Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useSound } from "@/hooks/use-sound";
import type { VocabularyWord } from "@/modules/vocabulary/vocabulary.schema";

type ShareWordButtonProps = {
  word: VocabularyWord;
  className?: string;
};

export function ShareWordButton({ word, className }: ShareWordButtonProps) {
  const playSound = useSound();

  async function shareWord() {
    const outcome = await shareText(
      word.word,
      `${word.word} ${word.pronunciation}: ${word.meanings[0]}`
    );

    if (outcome === "copied") {
      playSound("success");
      toast.success("Copied to clipboard");
    }

    if (outcome === "unavailable") {
      playSound("unavailable");
      toast.error("Sharing isn’t available here");
    }
  }

  return (
    <Button
      variant="ghost"
      size="icon-sm"
      aria-label={`Share ${word.word}`}
      onClick={shareWord}
      className={className}
    >
      <HugeiconsIcon icon={Share03Icon} strokeWidth={1.8} aria-hidden />
    </Button>
  );
}

async function shareText(
  title: string,
  text: string
): Promise<"shared" | "copied" | "dismissed" | "unavailable"> {
  try {
    if (typeof navigator.share === "function") {
      await navigator.share({ title, text });
      return "shared";
    }

    await navigator.clipboard.writeText(text);
    return "copied";
  } catch (error) {
    return error instanceof DOMException && error.name === "AbortError"
      ? "dismissed"
      : "unavailable";
  }
}

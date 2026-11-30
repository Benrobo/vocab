import { Mascot } from "@/components/mascot";
import { Button } from "@/components/ui/button";
import { formatDailyWordsFinished } from "@/modules/daily-words/utils/daily-word-copy";
import type { VocabularyWord } from "@/modules/vocabulary/vocabulary.types";

type DailyWordsSummaryProps = {
  words: readonly VocabularyWord[];
  onShowWord: (wordIndex: number) => void;
};

export function DailyWordsSummary({
  words,
  onShowWord,
}: DailyWordsSummaryProps) {
  const hasSeveralWords = words.length > 1;

  return (
    <div className="flex flex-1 flex-col items-center justify-center px-8 text-center">
      <Mascot mood="sleepy" className="w-37.5" />
      <h2 className="mt-3.5 text-balance font-bold text-[1.75rem] leading-[2.125rem] tracking-[-0.026em]">
        {formatDailyWordsFinished(words.length)}
      </h2>
      <p className="mt-2 max-w-[28ch] text-pretty text-[1.0625rem] text-muted-foreground leading-6">
        {hasSeveralWords
          ? "A fresh set arrives at midnight UTC. Tap a word to read it again."
          : "A fresh one arrives at midnight UTC."}
      </p>
      {hasSeveralWords ? (
        <ul className="mt-5.5 flex flex-wrap justify-center gap-2">
          {words.map((word, index) => (
            <li key={word.id}>
              <Button
                variant="outline"
                size="xs"
                onClick={() => onShowWord(index)}
                className="h-8.5 px-3.5 text-sm shadow-none"
              >
                {word.word}
              </Button>
            </li>
          ))}
        </ul>
      ) : null}
      <Button
        variant="outline"
        onClick={() => onShowWord(0)}
        className="mt-6 h-13 px-6.5"
      >
        {hasSeveralWords ? "Back to the first word" : "Back to the word"}
      </Button>
    </div>
  );
}

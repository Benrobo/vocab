import type { ReactNode } from "react";
import { MascotAvatar } from "@/components/mascot-avatar";
import { DailyChatSession } from "@/modules/daily-words/components/daily-chat-session";
import { DailyWordCountSheet } from "@/modules/daily-words/components/daily-word-count-sheet";
import type { DailyWords } from "@/modules/daily-words/load-daily-words";
import { formatWordsForToday } from "@/modules/daily-words/utils/daily-word-copy";
import { toSelectionKey } from "@/modules/daily-words/utils/selection-key";
import type { VocabularyWord } from "@/modules/vocabulary/vocabulary.types";

type DailyWordChatProps = {
  dailyWords: DailyWords;
  renderCardAction: (word: VocabularyWord) => ReactNode;
  renderSheetActions: (word: VocabularyWord) => ReactNode;
};

export function DailyWordChat({
  dailyWords: { utcDay, words },
  renderCardAction,
  renderSheetActions,
}: DailyWordChatProps) {
  const chatKey = `${utcDay} ${toSelectionKey(words)}`;

  return (
    <div className="fixed inset-0 z-30 bg-background">
      <h1 className="sr-only">Today’s words</h1>
      <DailyChatSession
        key={chatKey}
        chatKey={chatKey}
        words={words}
        renderCardAction={renderCardAction}
        renderSheetActions={renderSheetActions}
      />
      <header className="absolute inset-x-0 top-0 bg-background/80 pt-[max(0.625rem,calc(env(safe-area-inset-top)+0.25rem))] pb-2.5 backdrop-blur-[20px] backdrop-saturate-[1.6]">
        <div className="mx-auto flex max-w-xl items-center justify-between gap-2 px-4">
          <div className="@container flex min-w-0 flex-1 items-center gap-2.5">
            <MascotAvatar size="lg" className="hidden @min-[9.25rem]:flex" />
            <div className="min-w-0 tracking-[-0.01em]">
              <p className="truncate font-semibold text-[0.9375rem] leading-[1.1875rem]">
                Vee
              </p>
              <p className="truncate text-[0.8125rem] text-muted-foreground leading-[1.0625rem]">
                {formatWordsForToday(words.length)}
              </p>
            </div>
          </div>
          <DailyWordCountSheet />
        </div>
      </header>
    </div>
  );
}

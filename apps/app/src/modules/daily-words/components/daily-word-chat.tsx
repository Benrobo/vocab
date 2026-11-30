import { type ReactNode, useRef } from "react";
import { MascotAvatar } from "@/components/mascot-avatar";
import { Button } from "@/components/ui/button";
import { DailyChatThread } from "@/modules/daily-words/components/daily-chat-thread";
import { DailyWordCountSheet } from "@/modules/daily-words/components/daily-word-count-sheet";
import { DAILY_CHAT_REPLY_LABELS } from "@/modules/daily-words/constants/daily-chat";
import type { DailyChatReply } from "@/modules/daily-words/daily-chat";
import { useDailyChat } from "@/modules/daily-words/hooks/use-daily-chat";
import type { DailyWords } from "@/modules/daily-words/load-daily-words";
import { formatWordsForToday } from "@/modules/daily-words/utils/daily-word-copy";
import type { VocabularyWord } from "@/modules/vocabulary/vocabulary.types";
import { cn } from "@/utils/cn";

type DailyWordChatProps = {
  dailyWords: DailyWords;
  renderCardAction: (word: VocabularyWord) => ReactNode;
  renderSheetActions: (word: VocabularyWord) => ReactNode;
};

type DailyChatRepliesProps = {
  options: readonly DailyChatReply[];
  isVeeTyping: boolean;
  onReply: (reply: DailyChatReply) => void;
};

export function DailyWordChat({
  dailyWords,
  renderCardAction,
  renderSheetActions,
}: DailyWordChatProps) {
  const { words } = dailyWords;
  const { chatKey, startedAt, messages, replyOptions, isVeeTyping, sendReply } =
    useDailyChat(dailyWords);

  return (
    <div className="fixed inset-0 z-30 bg-background">
      <h1 className="sr-only">Today’s words</h1>
      <DailyChatThread
        key={chatKey}
        chatKey={chatKey}
        words={words}
        startedAt={startedAt}
        messages={messages}
        isVeeTyping={isVeeTyping}
        renderCardAction={renderCardAction}
        renderSheetActions={renderSheetActions}
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[calc(env(safe-area-inset-bottom)+9.5rem)] bg-linear-to-b from-background/0 to-50% to-background"
      />
      <DailyChatReplies
        options={replyOptions}
        isVeeTyping={isVeeTyping}
        onReply={sendReply}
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

function DailyChatReplies({
  options,
  isVeeTyping,
  onReply,
}: DailyChatRepliesProps) {
  const advanceRef = useRef<HTMLButtonElement>(null);

  if (options.length === 0) {
    return null;
  }

  return (
    <fieldset
      aria-label="Your replies"
      className={cn(
        "absolute inset-x-0 bottom-[calc(max(0.75rem,env(safe-area-inset-bottom)-0.75rem)+4.75rem)] mx-auto flex max-w-xl flex-wrap justify-end gap-2 px-3.5 transition-[opacity,translate] duration-200 ease-out-soft motion-reduce:transition-none",
        isVeeTyping && "pointer-events-none translate-y-1.5 opacity-0"
      )}
    >
      {options.map((reply) =>
        reply === "examples" ? (
          <Button
            key="examples"
            variant="surface"
            size="sm"
            onClick={() => {
              advanceRef.current?.focus({ preventScroll: true });
              onReply(reply);
            }}
            className="h-10.5 px-4.5 shadow-glass"
          >
            {DAILY_CHAT_REPLY_LABELS[reply]}
          </Button>
        ) : (
          <Button
            key="advance"
            ref={advanceRef}
            size="sm"
            onClick={() => onReply(reply)}
            className="h-10.5 px-4.5"
          >
            {DAILY_CHAT_REPLY_LABELS[reply]}
          </Button>
        )
      )}
    </fieldset>
  );
}

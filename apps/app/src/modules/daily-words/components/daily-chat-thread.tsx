import { type ReactNode, useLayoutEffect, useRef, useState } from "react";
import type { Dayjs } from "@/lib/dayjs";
import { prefersReducedMotion } from "@/lib/prefers-reduced-motion";
import {
  DailyChatMessageRow,
  DailyChatTypingRow,
} from "@/modules/daily-words/components/daily-chat-message-row";
import type { DailyChatMessage } from "@/modules/daily-words/utils/create-daily-chat";
import type { VocabularyWord } from "@/modules/vocabulary/vocabulary.types";

const TYPING_ENTRY_ID = "typing";
const START_TIME_FORMAT = "H:mm";

type DailyChatThreadProps = {
  chatKey: string;
  words: readonly VocabularyWord[];
  startedAt: Dayjs;
  messages: readonly DailyChatMessage[];
  isVeeTyping: boolean;
  renderCardAction: (word: VocabularyWord) => ReactNode;
  renderSheetActions: (word: VocabularyWord) => ReactNode;
};

export function DailyChatThread({
  chatKey,
  words,
  startedAt,
  messages,
  isVeeTyping,
  renderCardAction,
  renderSheetActions,
}: DailyChatThreadProps) {
  const threadRef = useRef<HTMLDivElement>(null);
  const hasOpenedRef = useRef(false);
  const [earlierMessageCount] = useState(() =>
    messages.some((message) => message.sender === "reader")
      ? messages.length
      : 0
  );
  const latestEntryId = isVeeTyping ? TYPING_ENTRY_ID : messages.at(-1)?.id;

  useLayoutEffect(() => {
    const thread = threadRef.current;

    if (!thread || !latestEntryId) {
      return;
    }

    thread.scrollTo({
      top: thread.scrollHeight,
      behavior:
        hasOpenedRef.current && !prefersReducedMotion() ? "smooth" : "instant",
    });
    hasOpenedRef.current = true;
  }, [latestEntryId]);

  return (
    <div
      ref={threadRef}
      data-scroll-restoration-id={`daily-chat ${chatKey}`}
      className="absolute inset-0 overflow-y-auto overscroll-contain scrollbar-none"
    >
      <div className="mx-auto max-w-xl px-3.5 pt-[calc(max(0.625rem,calc(env(safe-area-inset-top)+0.25rem))+3.375rem)] pb-[calc(max(0.75rem,env(safe-area-inset-bottom)-0.75rem)+8.75rem)]">
        <p className="pt-2.5 pb-3.5 text-center font-semibold text-muted-foreground text-xs">
          Today {startedAt.format(START_TIME_FORMAT)}
        </p>
        <div role="log" aria-label="Chat with Vee" className="relative">
          <ol className="flex flex-col gap-1">
            {messages.map((message, index) => {
              const nextSender =
                messages[index + 1]?.sender ?? (isVeeTyping ? "vee" : null);

              return (
                <DailyChatMessageRow
                  key={message.id}
                  words={words}
                  message={message}
                  isFirstInGroup={
                    messages[index - 1]?.sender !== message.sender
                  }
                  isLastInGroup={nextSender !== message.sender}
                  isLatest={message.id === latestEntryId}
                  isNew={index >= earlierMessageCount}
                  renderCardAction={renderCardAction}
                  renderSheetActions={renderSheetActions}
                />
              );
            })}
            {isVeeTyping ? <DailyChatTypingRow /> : null}
          </ol>
        </div>
      </div>
    </div>
  );
}

import {
  type ReactNode,
  type TouchEvent,
  useEffect,
  useMemo,
  useState,
} from "react";
import type { Dayjs } from "@/lib/dayjs";
import { prefersReducedMotion } from "@/lib/prefers-reduced-motion";
import { DailyChatJumpButton } from "@/modules/daily-words/components/daily-chat-jump-button";
import {
  DailyChatAvatar,
  type DailyChatEntrance,
  DailyChatMessageRow,
  DailyChatTypingRow,
} from "@/modules/daily-words/components/daily-chat-message-row";
import {
  CHAT_OPENING_MESSAGE_COUNT,
  CHAT_TYPING_ROW_ID,
} from "@/modules/daily-words/constants/daily-chat";
import { useChatDelivery } from "@/modules/daily-words/hooks/use-chat-delivery";
import { useChatScroll } from "@/modules/daily-words/hooks/use-chat-scroll";
import {
  createDailyChat,
  type DailyChatMessage,
} from "@/modules/daily-words/utils/create-daily-chat";
import type { VocabularyWord } from "@/modules/vocabulary/vocabulary.types";
import { cn } from "@/utils/cn";

const START_TIME_FORMAT = "H:mm";

export type DailyChatThreadProps = {
  chatKey: string;
  words: readonly VocabularyWord[];
  startedAt: Dayjs;
  isReturning: boolean;
  renderCardAction: (word: VocabularyWord) => ReactNode;
  renderSheetActions: (word: VocabularyWord) => ReactNode;
};

export function DailyChatThread({
  chatKey,
  words,
  startedAt,
  isReturning,
  renderCardAction,
  renderSheetActions,
}: DailyChatThreadProps) {
  const [isLive] = useState(() => !isReturning && !prefersReducedMotion());
  const [isTouching, setIsTouching] = useState(false);
  const [isReadingDetails, setIsReadingDetails] = useState(false);
  const messages = useMemo(
    () => createDailyChat(words, startedAt),
    [words, startedAt]
  );
  const { arrivedMessages, isVeeTyping } = useChatDelivery(messages, {
    isLive,
    isPaused: isTouching || isReadingDetails,
  });
  const arrivedWords = arrivedMessages.flatMap((message) =>
    message.kind === "word" ? [message.word] : []
  );
  const latestMessage = arrivedMessages.at(-1);
  const { threadRef, isAway, newMessageCount, trackScroll, jumpToEnd } =
    useChatScroll({
      latestRowId: isVeeTyping ? CHAT_TYPING_ROW_ID : latestMessage?.id,
      messageCount: arrivedMessages.length,
      opensAtEnd: isReturning || isLive,
    });

  useEffect(() => {
    if (!isReturning) {
      threadRef.current?.focus({ preventScroll: true });
    }
  }, [isReturning, threadRef]);

  function trackTouch(event: TouchEvent) {
    setIsTouching(event.touches.length > 0);
  }

  return (
    <>
      <div
        ref={threadRef}
        tabIndex={-1}
        data-scroll-restoration-id={`daily-chat ${chatKey}`}
        onScroll={trackScroll}
        onTouchStart={trackTouch}
        onTouchEnd={trackTouch}
        onTouchCancel={trackTouch}
        className={cn(
          "absolute inset-0 overflow-y-auto overscroll-contain outline-none [overflow-anchor:none] scrollbar-none",
          !isReturning && "motion-safe:animate-fade-in"
        )}
      >
        <div className="mx-auto flex min-h-full max-w-xl flex-col justify-end px-3.5 pt-[calc(max(0.625rem,calc(env(safe-area-inset-top)+0.25rem))+3.375rem)] pb-[calc(max(0.75rem,env(safe-area-inset-bottom)-0.75rem)+5.5rem)]">
          <p
            data-chat-row="start"
            className="pt-2.5 pb-3.5 text-center font-semibold text-muted-foreground text-xs"
          >
            Today {startedAt.format(START_TIME_FORMAT)}
          </p>
          <div role="log" aria-label="Chat with Vee" className="relative">
            <ol className="flex flex-col gap-1">
              {arrivedMessages.map((message, index) => {
                const { sender } = message;
                const nextSender =
                  arrivedMessages[index + 1]?.sender ??
                  (isVeeTyping ? "vee" : null);

                return (
                  <DailyChatMessageRow
                    key={message.id}
                    words={arrivedWords}
                    message={message}
                    entrance={
                      isLive ? pickLiveEntrance(message, index) : "none"
                    }
                    isFirstInGroup={
                      arrivedMessages[index - 1]?.sender !== sender
                    }
                    isLastInGroup={nextSender !== sender}
                    hasAvatar={sender === "vee" && nextSender === "reader"}
                    onDetailsOpenChange={setIsReadingDetails}
                    renderCardAction={renderCardAction}
                    renderSheetActions={renderSheetActions}
                  />
                );
              })}
              {isVeeTyping ? (
                <DailyChatTypingRow
                  isFirstInGroup={latestMessage?.sender !== "vee"}
                />
              ) : null}
            </ol>
            {isVeeTyping || latestMessage?.sender === "vee" ? (
              <DailyChatAvatar
                className={cn(isLive && "motion-safe:animate-message-in")}
              />
            ) : null}
          </div>
        </div>
      </div>
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[calc(max(0.75rem,env(safe-area-inset-bottom)-0.75rem)+5.5rem)] bg-linear-to-b from-background/0 to-50% to-background"
      />
      <DailyChatJumpButton
        isVisible={isAway}
        newMessageCount={newMessageCount}
        onJump={jumpToEnd}
      />
    </>
  );
}

function pickLiveEntrance(
  message: DailyChatMessage,
  index: number
): DailyChatEntrance {
  return index < CHAT_OPENING_MESSAGE_COUNT || message.kind === "sticker"
    ? "pop"
    : "grow";
}

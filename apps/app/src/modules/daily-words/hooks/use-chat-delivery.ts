import { useEffect, useState } from "react";
import { useSound } from "@/lib/use-sound";
import { CHAT_OPENING_MESSAGE_COUNT } from "@/modules/daily-words/constants/daily-chat";
import type { DailyChatMessage } from "@/modules/daily-words/utils/create-daily-chat";

const TYPING_MS = 850;
const PAUSE_MS = 650;
const READING_MS_PER_CHARACTER = 12;

type ChatDeliveryOptions = {
  isLive: boolean;
  isPaused: boolean;
};

type ChatDelivery = {
  arrivedMessages: readonly DailyChatMessage[];
  isVeeTyping: boolean;
};

export function useChatDelivery(
  messages: readonly DailyChatMessage[],
  { isLive, isPaused }: ChatDeliveryOptions
): ChatDelivery {
  const playSound = useSound();
  const [isVeeTyping, setIsVeeTyping] = useState(false);
  const [arrivedCount, setArrivedCount] = useState(
    isLive ? CHAT_OPENING_MESSAGE_COUNT : messages.length
  );
  const latestMessage = messages[arrivedCount - 1];
  const nextMessage = messages[arrivedCount];

  useEffect(() => {
    if (!latestMessage || !nextMessage || isPaused) {
      return undefined;
    }

    const isSticker = nextMessage.kind === "sticker";
    const timer = window.setTimeout(
      () => {
        if (!isVeeTyping && !isSticker) {
          setIsVeeTyping(true);
          return;
        }

        setIsVeeTyping(false);
        setArrivedCount((count) => count + 1);
        playSound(isSticker ? "success" : "receive");
      },
      isVeeTyping ? TYPING_MS : getReadingMs(latestMessage)
    );

    return () => window.clearTimeout(timer);
  }, [latestMessage, nextMessage, isVeeTyping, isPaused, playSound]);

  return { arrivedMessages: messages.slice(0, arrivedCount), isVeeTyping };
}

function getReadingMs(message: DailyChatMessage): number {
  const firstMeaning = message.kind === "word" ? message.word.meanings[0] : "";

  return PAUSE_MS + (firstMeaning?.length ?? 0) * READING_MS_PER_CHARACTER;
}

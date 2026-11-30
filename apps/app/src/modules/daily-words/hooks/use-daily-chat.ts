import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { type Dayjs, dayjs } from "@/lib/dayjs";
import { prefersReducedMotion } from "@/lib/prefers-reduced-motion";
import { useSound } from "@/lib/use-sound";
import {
  addDailyChatReply,
  type DailyChatReply,
  startDailyChat,
  useDailyChatProgress,
} from "@/modules/daily-words/daily-chat";
import type { DailyWords } from "@/modules/daily-words/load-daily-words";
import {
  createDailyChat,
  type DailyChat,
} from "@/modules/daily-words/utils/create-daily-chat";
import { toSelectionKey } from "@/modules/daily-words/utils/selection-key";

const TYPING_MS = 800;

type DailyChatState = DailyChat & {
  chatKey: string;
  startedAt: Dayjs;
  isVeeTyping: boolean;
  sendReply: (reply: DailyChatReply) => void;
};

export function useDailyChat({ utcDay, words }: DailyWords): DailyChatState {
  const chatKey = `${utcDay} ${toSelectionKey(words)}`;
  const progress = useDailyChatProgress(chatKey);
  const playSound = useSound();
  const typingTimerRef = useRef<number | undefined>(undefined);
  const [openedAt] = useState(() => dayjs());
  const [typingChatKey, setTypingChatKey] = useState<string | null>(null);
  const isVeeTyping = typingChatKey === chatKey;
  const replies = progress?.replies ?? [];
  const startedAt = progress ? dayjs(progress.startedAt) : openedAt;
  const chat = createDailyChat(words, replies, startedAt);
  const lastReplyIndex = chat.messages.findLastIndex(
    (message) => message.sender === "reader"
  );

  useLayoutEffect(() => startDailyChat(chatKey, dayjs()), [chatKey]);

  useEffect(() => () => window.clearTimeout(typingTimerRef.current), []);

  function sendReply(reply: DailyChatReply) {
    if (isVeeTyping) {
      return;
    }

    playSound("select");

    if (prefersReducedMotion()) {
      addDailyChatReply(chatKey, reply);
      return;
    }

    setTypingChatKey(chatKey);
    addDailyChatReply(chatKey, reply);
    typingTimerRef.current = window.setTimeout(() => {
      setTypingChatKey(null);
      playSound(reply === "finish" ? "success" : "tick");
    }, TYPING_MS);
  }

  if (!isVeeTyping) {
    return { ...chat, chatKey, startedAt, isVeeTyping, sendReply };
  }

  return {
    ...createDailyChat(words, replies.slice(0, -1), startedAt),
    messages: chat.messages.slice(0, lastReplyIndex + 1),
    chatKey,
    startedAt,
    isVeeTyping,
    sendReply,
  };
}

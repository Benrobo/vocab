import type { Dayjs } from "@/lib/dayjs";
import { CHAT_START_LABEL } from "@/modules/daily-words/constants/daily-chat";
import {
  formatChatGoodbye,
  formatChatGreeting,
  formatChatOpening,
  formatChatQuestion,
} from "@/modules/daily-words/utils/daily-chat-copy";
import type { VocabularyWord } from "@/modules/vocabulary/vocabulary.types";

type DailyChatContent =
  | { kind: "text"; text: string }
  | { kind: "word"; word: VocabularyWord }
  | { kind: "sticker" };

export type DailyChatMessage = DailyChatContent & {
  id: string;
  sender: "vee" | "reader";
};

export function createDailyChat(
  words: readonly VocabularyWord[],
  startedAt: Dayjs
): DailyChatMessage[] {
  const wordCount = words.length;

  return [
    {
      id: "question",
      sender: "vee",
      kind: "text",
      text: `${formatChatGreeting(startedAt)}\n${formatChatQuestion(wordCount)}`,
    },
    { id: "answer", sender: "reader", kind: "text", text: CHAT_START_LABEL },
    {
      id: "opening",
      sender: "vee",
      kind: "text",
      text: formatChatOpening(wordCount),
    },
    ...words.map(createWordMessage),
    {
      id: "goodbye",
      sender: "vee",
      kind: "text",
      text: formatChatGoodbye(wordCount),
    },
    { id: "sticker", sender: "vee", kind: "sticker" },
  ];
}

function createWordMessage(word: VocabularyWord): DailyChatMessage {
  return { id: `word-${word.id}`, sender: "vee", kind: "word", word };
}

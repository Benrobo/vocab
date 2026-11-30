import type { Dayjs } from "@/lib/dayjs";
import { DAILY_CHAT_REPLY_LABELS } from "@/modules/daily-words/constants/daily-chat";
import type { DailyChatReply } from "@/modules/daily-words/daily-chat";
import type { VocabularyWord } from "@/modules/vocabulary/vocabulary.types";
import { toNumberWord } from "@/utils/number-word";

const AFTERNOON_START_HOUR = 12;
const EVENING_START_HOUR = 18;

type DailyChatContent =
  | { kind: "text"; text: string }
  | { kind: "word"; word: VocabularyWord }
  | { kind: "example"; word: VocabularyWord; sentence: string }
  | { kind: "sticker" };

export type DailyChatMessage = DailyChatContent & {
  id: string;
  sender: "vee" | "reader";
  order: number;
};

export type DailyChat = {
  messages: DailyChatMessage[];
  replyOptions: DailyChatReply[];
};

export function createDailyChat(
  words: readonly VocabularyWord[],
  replies: readonly DailyChatReply[],
  startedAt: Dayjs
): DailyChat {
  const messages = createVeeMessages("hello", [
    { kind: "text", text: formatGreeting(words.length, startedAt) },
    ...words.slice(0, 1).map(createWordContent),
  ]);
  let wordIndex = 0;
  let hasExamples = false;

  for (const [replyIndex, reply] of replies.entries()) {
    const word = words[wordIndex];

    if (
      !word ||
      !listReplyOptions(words, wordIndex, hasExamples).includes(reply)
    ) {
      continue;
    }

    messages.push({
      id: `reply-${replyIndex}`,
      sender: "reader",
      order: 0,
      kind: "text",
      text: DAILY_CHAT_REPLY_LABELS[reply],
    });

    if (reply === "examples") {
      hasExamples = true;
      messages.push(
        ...createVeeMessages(
          `answer-${replyIndex}`,
          word.examples.map((sentence) => ({ kind: "example", word, sentence }))
        )
      );
      continue;
    }

    wordIndex += 1;
    hasExamples = false;
    messages.push(
      ...createVeeMessages(
        `answer-${replyIndex}`,
        reply === "finish"
          ? [
              { kind: "text", text: formatGoodbye(words.length) },
              { kind: "sticker" },
            ]
          : [
              {
                kind: "text",
                text:
                  wordIndex === words.length - 1
                    ? "And here’s the last one."
                    : "Here’s the next one.",
              },
              ...words.slice(wordIndex, wordIndex + 1).map(createWordContent),
            ]
      )
    );
  }

  return {
    messages,
    replyOptions: listReplyOptions(words, wordIndex, hasExamples),
  };
}

function createVeeMessages(
  id: string,
  contents: DailyChatContent[]
): DailyChatMessage[] {
  return contents.map((content, order) => ({
    ...content,
    id: `${id}-${order}`,
    sender: "vee",
    order,
  }));
}

function createWordContent(word: VocabularyWord): DailyChatContent {
  return { kind: "word", word };
}

function listReplyOptions(
  words: readonly VocabularyWord[],
  wordIndex: number,
  hasExamples: boolean
): DailyChatReply[] {
  if (wordIndex >= words.length) {
    return [];
  }

  const advance = wordIndex === words.length - 1 ? "finish" : "next";

  return hasExamples ? [advance] : ["examples", advance];
}

function formatGreeting(wordCount: number, startedAt: Dayjs): string {
  const timeOfDay = nameTimeOfDay(startedAt);

  return wordCount === 1
    ? `${timeOfDay}! Here’s today’s word.`
    : `${timeOfDay}! You’ve got ${toNumberWord(wordCount)} words today. Here’s the first.`;
}

function nameTimeOfDay(moment: Dayjs): string {
  if (moment.hour() < AFTERNOON_START_HOUR) {
    return "Morning";
  }

  return moment.hour() < EVENING_START_HOUR ? "Afternoon" : "Evening";
}

function formatGoodbye(wordCount: number): string {
  if (wordCount === 1) {
    return "Lovely. That’s today done. Your next word arrives tomorrow.";
  }

  const finished =
    wordCount === 2 ? "That’s both" : `That’s all ${toNumberWord(wordCount)}`;

  return `Lovely. ${finished}. New words arrive tomorrow.`;
}

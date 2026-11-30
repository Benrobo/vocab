import type { Dayjs } from "@/lib/dayjs";
import { toNumberWord } from "@/utils/number-word";

const AFTERNOON_START_HOUR = 12;
const EVENING_START_HOUR = 18;

export function formatChatGreeting(moment: Dayjs): string {
  if (moment.hour() < AFTERNOON_START_HOUR) {
    return "Morning!";
  }

  return moment.hour() < EVENING_START_HOUR ? "Afternoon!" : "Evening!";
}

export function formatChatQuestion(wordCount: number): string {
  return wordCount === 1
    ? "Ready to see today’s word?"
    : "Ready to see today’s words?";
}

export function formatChatOpening(wordCount: number): string {
  return wordCount === 1 ? "Lovely! Here it comes." : "Lovely! Here they come.";
}

export function formatChatGoodbye(wordCount: number): string {
  if (wordCount === 1) {
    return "That’s today done.\nYour next word arrives tomorrow.";
  }

  const finished =
    wordCount === 2 ? "That’s both" : `That’s all ${toNumberWord(wordCount)}`;

  return `${finished}.\nNew words arrive tomorrow.`;
}

export function formatChatJump(newMessageCount: number): string {
  if (newMessageCount === 0) {
    return "Go to the latest message";
  }

  return newMessageCount === 1
    ? "Go to 1 new message"
    : `Go to ${newMessageCount} new messages`;
}

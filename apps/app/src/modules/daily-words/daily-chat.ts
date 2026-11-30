import { z } from "zod";
import type { Dayjs } from "@/lib/dayjs";
import { createLocalStore, useLocalStore } from "@/lib/local-store";

export const dailyChatReplySchema = z.enum(["examples", "next", "finish"]);

export const dailyChatProgressSchema = z.strictObject({
  chatKey: z.string().min(1),
  startedAt: z.iso.datetime(),
  replies: z.array(dailyChatReplySchema),
});

export type DailyChatReply = z.infer<typeof dailyChatReplySchema>;

export type DailyChatProgress = z.infer<typeof dailyChatProgressSchema>;

export const dailyChatStore = createLocalStore<DailyChatProgress | null>({
  key: "vocab:daily-chat",
  schema: dailyChatProgressSchema.nullable(),
  fallback: null,
});

export function useDailyChatProgress(
  chatKey: string
): DailyChatProgress | null {
  const progress = useLocalStore(dailyChatStore);

  return progress?.chatKey === chatKey ? progress : null;
}

export function startDailyChat(chatKey: string, startedAt: Dayjs): void {
  if (dailyChatStore.read()?.chatKey !== chatKey) {
    dailyChatStore.write({
      chatKey,
      startedAt: startedAt.toISOString(),
      replies: [],
    });
  }
}

export function addDailyChatReply(
  chatKey: string,
  reply: DailyChatReply
): void {
  const progress = dailyChatStore.read();

  if (progress?.chatKey === chatKey) {
    dailyChatStore.write({
      ...progress,
      replies: [...progress.replies, reply],
    });
  }
}

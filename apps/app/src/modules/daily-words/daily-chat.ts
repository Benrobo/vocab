import { z } from "zod";
import { type Dayjs, dayjs } from "@/lib/dayjs";
import { createLocalStore } from "@/lib/local-store";

export const dailyChatStartSchema = z.strictObject({
  chatKey: z.string().min(1),
  startedAt: z.iso.datetime(),
});

export type DailyChatStart = z.infer<typeof dailyChatStartSchema>;

export const dailyChatStore = createLocalStore<DailyChatStart | null>({
  key: "vocab:daily-chat",
  schema: dailyChatStartSchema.nullable(),
  fallback: null,
});

export function readDailyChatStart(chatKey: string): Dayjs | null {
  const start = dailyChatStore.read();

  return start?.chatKey === chatKey ? dayjs(start.startedAt) : null;
}

export function saveDailyChatStart(chatKey: string, startedAt: Dayjs): void {
  dailyChatStore.write({ chatKey, startedAt: startedAt.toISOString() });
}

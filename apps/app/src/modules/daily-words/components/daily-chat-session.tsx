import { useEffect, useState } from "react";
import { dayjs } from "@/lib/dayjs";
import { prefersReducedMotion } from "@/lib/prefers-reduced-motion";
import { useSound } from "@/lib/use-sound";
import {
  DailyChatThread,
  type DailyChatThreadProps,
} from "@/modules/daily-words/components/daily-chat-thread";
import { DailyChatWelcome } from "@/modules/daily-words/components/daily-chat-welcome";
import {
  readDailyChatStart,
  saveDailyChatStart,
} from "@/modules/daily-words/daily-chat";

const WELCOME_EXIT_MS = 340;

type DailyChatStage = "welcome" | "leaving" | "chat";

type DailyChatSessionProps = Omit<
  DailyChatThreadProps,
  "startedAt" | "isReturning"
>;

export function DailyChatSession(props: DailyChatSessionProps) {
  const { chatKey, words } = props;
  const playSound = useSound();
  const [savedStart] = useState(() => readDailyChatStart(chatKey));
  const [startedAt] = useState(() => savedStart ?? dayjs());
  const [stage, setStage] = useState<DailyChatStage>(
    savedStart ? "chat" : "welcome"
  );

  useEffect(() => {
    if (stage !== "leaving") {
      return undefined;
    }

    const timer = window.setTimeout(
      () => setStage("chat"),
      prefersReducedMotion() ? 0 : WELCOME_EXIT_MS
    );

    return () => window.clearTimeout(timer);
  }, [stage]);

  function startChat() {
    playSound("select");
    saveDailyChatStart(chatKey, startedAt);
    setStage("leaving");
  }

  return stage === "chat" ? (
    <DailyChatThread
      {...props}
      startedAt={startedAt}
      isReturning={savedStart !== null}
    />
  ) : (
    <DailyChatWelcome
      startedAt={startedAt}
      wordCount={words.length}
      isLeaving={stage === "leaving"}
      onStart={startChat}
    />
  );
}

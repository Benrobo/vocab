import { useRef, useState } from "react";
import { Mascot } from "@/components/mascot";
import { Button } from "@/components/ui/button";
import type { Dayjs } from "@/lib/dayjs";
import { useSound } from "@/lib/use-sound";
import { CHAT_START_LABEL } from "@/modules/daily-words/constants/daily-chat";
import {
  formatChatGreeting,
  formatChatQuestion,
} from "@/modules/daily-words/utils/daily-chat-copy";
import { cn } from "@/utils/cn";

type DailyChatWelcomeProps = {
  startedAt: Dayjs;
  wordCount: number;
  isLeaving: boolean;
  onStart: () => void;
};

export function DailyChatWelcome({
  startedAt,
  wordCount,
  isLeaving,
  onStart,
}: DailyChatWelcomeProps) {
  const startButtonRef = useRef<HTMLButtonElement>(null);
  const playSound = useSound();
  const [isResting, setIsResting] = useState(false);
  const isAsleep = isResting && !isLeaving;

  function rest() {
    playSound("close");
    startButtonRef.current?.focus({ preventScroll: true });
    setIsResting(true);
  }

  return (
    <div
      inert={isLeaving}
      className={cn(
        "absolute inset-0 mx-auto flex max-w-md flex-col gap-4 px-5 pt-[calc(max(0.625rem,calc(env(safe-area-inset-top)+0.25rem))+3.375rem)] pb-[calc(max(0.75rem,env(safe-area-inset-bottom)-0.75rem)+5.25rem)]",
        isLeaving && "motion-safe:animate-welcome-out"
      )}
    >
      <div className="flex min-h-0 flex-1 flex-col items-center justify-center pt-[6svh]">
        <div aria-live="polite" className="mb-2.5 max-w-full">
          {isResting ? (
            <WelcomeBubble
              key="resting"
              title="No rush."
              text="I’ll be here when you’re ready."
            />
          ) : (
            <WelcomeBubble
              key="asking"
              title={formatChatGreeting(startedAt)}
              text={formatChatQuestion(wordCount)}
              className="motion-safe:[animation-delay:420ms]"
            />
          )}
        </div>
        <div className="motion-safe:animate-vee-in">
          <Mascot
            isWaving
            mood={isAsleep ? "sleepy" : "happy"}
            className="w-[clamp(4rem,100svh-24.5rem,min(22rem,80vw))]"
          />
        </div>
      </div>
      <div
        className={cn(
          "grid transition-[grid-template-columns,gap] duration-500 ease-out-soft motion-safe:animate-message-in motion-safe:[animation-delay:640ms] motion-reduce:transition-none",
          isResting
            ? "grid-cols-[0fr_1fr] gap-0"
            : "grid-cols-[1fr_1fr] gap-2.5"
        )}
      >
        <Button
          variant="outline"
          inert={isResting}
          onClick={rest}
          className={cn(
            "min-w-0 px-2",
            isResting && "overflow-hidden px-0 opacity-0"
          )}
        >
          No, not yet
        </Button>
        <Button ref={startButtonRef} onClick={onStart} className="min-w-0 px-2">
          {CHAT_START_LABEL}
        </Button>
      </div>
    </div>
  );
}

function WelcomeBubble({
  title,
  text,
  className,
}: {
  title: string;
  text: string;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "relative origin-bottom rounded-[1.75rem] bg-card px-7 pt-5 pb-5.5 text-center shadow-card after:absolute after:-bottom-1.5 after:left-[40%] after:size-4.5 after:-translate-x-1/2 after:rotate-45 after:rounded-[0.3125rem] after:bg-card motion-safe:animate-message-in",
        className
      )}
    >
      <p className="font-bold text-[1.75rem] leading-8.5 tracking-[-0.03em]">
        {title}
      </p>
      <p className="mt-1 text-pretty text-muted-foreground leading-6">{text}</p>
    </div>
  );
}

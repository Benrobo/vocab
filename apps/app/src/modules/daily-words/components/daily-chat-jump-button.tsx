import { ArrowDown01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { Button } from "@/components/ui/button";
import { formatChatJump } from "@/modules/daily-words/utils/daily-chat-copy";
import { cn } from "@/utils/cn";

type DailyChatJumpButtonProps = {
  isVisible: boolean;
  newMessageCount: number;
  onJump: () => void;
};

export function DailyChatJumpButton({
  isVisible,
  newMessageCount,
  onJump,
}: DailyChatJumpButtonProps) {
  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-[calc(max(0.75rem,env(safe-area-inset-bottom)-0.75rem)+4.75rem)] mx-auto flex max-w-xl justify-end px-3.5">
      <Button
        variant="glass"
        size="icon"
        inert={!isVisible}
        aria-label={formatChatJump(newMessageCount)}
        onClick={onJump}
        className={cn(
          "pointer-events-auto relative",
          !isVisible && "scale-75 opacity-0"
        )}
      >
        <HugeiconsIcon icon={ArrowDown01Icon} strokeWidth={2} aria-hidden />
        {newMessageCount > 0 ? (
          <span
            aria-hidden
            className="absolute -top-1.5 -right-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-brand px-1.5 text-brand-foreground text-xs tabular-nums motion-safe:animate-message-in"
          >
            {newMessageCount}
          </span>
        ) : null}
      </Button>
    </div>
  );
}

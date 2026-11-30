import { type RefObject, useLayoutEffect, useRef, useState } from "react";
import { glideFrom } from "@/lib/glide";
import { prefersReducedMotion } from "@/lib/prefers-reduced-motion";

const END_TOLERANCE = 64;

type ChatScrollOptions = {
  latestRowId: string | undefined;
  messageCount: number;
  opensAtEnd: boolean;
};

type ChatScroll = {
  threadRef: RefObject<HTMLDivElement | null>;
  isAway: boolean;
  newMessageCount: number;
  trackScroll: () => void;
  jumpToEnd: () => void;
};

export function useChatScroll({
  latestRowId,
  messageCount,
  opensAtEnd,
}: ChatScrollOptions): ChatScroll {
  const threadRef = useRef<HTMLDivElement>(null);
  const isFollowingRef = useRef(opensAtEnd);
  const scrollTopRef = useRef(0);
  const firstRowTopRef = useRef<number | null>(null);
  const [leftAtCount, setLeftAtCount] = useState<number | null>(null);

  useLayoutEffect(() => {
    const thread = threadRef.current;
    const rows = Array.from(
      thread?.querySelectorAll<HTMLElement>("[data-chat-row]") ?? []
    );
    const firstRowTop = rows[0]?.offsetTop;

    if (!thread || firstRowTop === undefined) {
      return;
    }

    const previousScrollTop = thread.scrollTop;
    const previousFirstRowTop = firstRowTopRef.current ?? firstRowTop;
    const hasOpened = firstRowTopRef.current !== null;

    if (isFollowingRef.current) {
      thread.scrollTop = thread.scrollHeight;
    }

    scrollTopRef.current = thread.scrollTop;
    firstRowTopRef.current = firstRowTop;

    if (hasOpened) {
      const distance =
        previousFirstRowTop -
        firstRowTop +
        (thread.scrollTop - previousScrollTop);

      for (const row of rows) {
        if (row.dataset.chatRow !== latestRowId) {
          glideFrom(row, distance);
        }
      }
    }
  }, [latestRowId]);

  function trackScroll() {
    const thread = threadRef.current;

    if (!thread) {
      return;
    }

    const isMovingUp = thread.scrollTop < scrollTopRef.current;
    const isAtEnd =
      thread.scrollHeight - thread.scrollTop - thread.clientHeight <=
      END_TOLERANCE;

    scrollTopRef.current = thread.scrollTop;

    if (isAtEnd) {
      isFollowingRef.current = true;
      setLeftAtCount(null);
    } else if (isMovingUp) {
      isFollowingRef.current = false;
      setLeftAtCount((count) => count ?? messageCount);
    }
  }

  function jumpToEnd() {
    const thread = threadRef.current;

    isFollowingRef.current = true;
    setLeftAtCount(null);
    thread?.focus({ preventScroll: true });
    thread?.scrollTo({
      top: thread.scrollHeight,
      behavior: prefersReducedMotion() ? "instant" : "smooth",
    });
  }

  return {
    threadRef,
    isAway: leftAtCount !== null,
    newMessageCount: leftAtCount === null ? 0 : messageCount - leftAtCount,
    trackScroll,
    jumpToEnd,
  };
}

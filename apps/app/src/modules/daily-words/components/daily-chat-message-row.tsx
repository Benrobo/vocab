import { ArrowRight01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps, ReactNode } from "react";
import { Mascot } from "@/components/mascot";
import { MascotAvatar } from "@/components/mascot-avatar";
import { Button } from "@/components/ui/button";
import { CHAT_TYPING_ROW_ID } from "@/modules/daily-words/constants/daily-chat";
import type { DailyChatMessage } from "@/modules/daily-words/utils/create-daily-chat";
import { VocabularyWordPreview } from "@/modules/vocabulary/components/vocabulary-word-preview";
import { VocabularyWordSheet } from "@/modules/vocabulary/components/vocabulary-word-sheet";
import type { VocabularyWord } from "@/modules/vocabulary/vocabulary.types";
import { cn } from "@/utils/cn";

const TYPING_DOT_DELAYS_MS = [0, 150, 300] as const;

const rowVariants = cva("relative flex", {
  variants: {
    sender: { vee: "pl-9.5", reader: "justify-end" },
    isFirstInGroup: { true: "not-first:mt-2.5", false: "" },
  },
});

const entranceVariants = cva("", {
  variants: {
    sender: {
      vee: "origin-bottom-left",
      reader: "origin-bottom-right motion-safe:[animation-delay:260ms]",
    },
    entrance: {
      none: "",
      pop: "motion-safe:animate-message-in",
      grow: "motion-safe:animate-message-grow motion-safe:*:animate-message-reveal",
    },
  },
});

const bubbleVariants = cva(
  "max-w-[min(68vw,21rem)] text-pretty rounded-[1.25rem] px-3.5 pt-2.5 pb-2.75 text-base leading-5.5 tracking-[-0.014em] transition-[border-radius] duration-300",
  {
    variants: {
      sender: {
        vee: "bg-card",
        reader: "rounded-br-[0.4375rem] bg-brand text-brand-foreground",
      },
      isLastInGroup: { true: "", false: "" },
    },
    compoundVariants: [
      {
        sender: "vee",
        isLastInGroup: true,
        className: "rounded-bl-[0.4375rem]",
      },
    ],
  }
);

export type DailyChatEntrance = VariantProps<
  typeof entranceVariants
>["entrance"];

type DailyChatMessageRowProps = {
  words: readonly VocabularyWord[];
  message: DailyChatMessage;
  entrance: DailyChatEntrance;
  isFirstInGroup: boolean;
  isLastInGroup: boolean;
  hasAvatar: boolean;
  onDetailsOpenChange: (isOpen: boolean) => void;
  renderCardAction: (word: VocabularyWord) => ReactNode;
  renderSheetActions: (word: VocabularyWord) => ReactNode;
};

export function DailyChatMessageRow({
  message,
  isFirstInGroup,
  hasAvatar,
  ...contentProps
}: DailyChatMessageRowProps) {
  return (
    <li
      data-chat-row={message.id}
      className={rowVariants({ sender: message.sender, isFirstInGroup })}
    >
      {hasAvatar ? <DailyChatAvatar isStill /> : null}
      <DailyChatMessageContent message={message} {...contentProps} />
    </li>
  );
}

export function DailyChatTypingRow({
  isFirstInGroup,
}: {
  isFirstInGroup: boolean;
}) {
  return (
    <li
      aria-hidden
      data-chat-row={CHAT_TYPING_ROW_ID}
      className={rowVariants({ sender: "vee", isFirstInGroup })}
    >
      <div
        className={cn(
          bubbleVariants({ sender: "vee", isLastInGroup: true }),
          entranceVariants({ sender: "vee", entrance: "pop" }),
          "flex gap-1 px-4 py-3.75"
        )}
      >
        {TYPING_DOT_DELAYS_MS.map((delay) => (
          <span
            key={delay}
            style={{ animationDelay: `${delay}ms` }}
            className="size-1.75 rounded-full bg-faint motion-safe:animate-typing"
          />
        ))}
      </div>
    </li>
  );
}

export function DailyChatAvatar({
  isStill,
  className,
}: Pick<ComponentProps<typeof MascotAvatar>, "isStill" | "className">) {
  return (
    <MascotAvatar
      size="sm"
      isStill={isStill}
      className={cn(
        "absolute bottom-0 left-0 data-[size=sm]:size-7.5",
        className
      )}
    />
  );
}

function DailyChatMessageContent({
  words,
  message,
  entrance,
  isLastInGroup,
  onDetailsOpenChange,
  renderCardAction,
  renderSheetActions,
}: Omit<DailyChatMessageRowProps, "isFirstInGroup" | "hasAvatar">) {
  const { sender } = message;
  const entranceClass = entranceVariants({ sender, entrance });

  if (message.kind === "word") {
    return (
      <VocabularyWordPreview
        word={message.word}
        action={renderCardAction(message.word)}
        details={
          <VocabularyWordSheet
            words={words}
            openingWordIndex={words.indexOf(message.word)}
            trigger={<WordDetailsButton word={message.word} />}
            onOpenChange={onDetailsOpenChange}
            renderActions={renderSheetActions}
          />
        }
        className={cn(
          "w-[min(72vw,22rem)] min-w-62 transition-[border-radius] duration-300",
          isLastInGroup && "rounded-bl-sm",
          entranceClass
        )}
      />
    );
  }

  if (message.kind === "sticker") {
    return (
      <div className={entranceClass}>
        <Mascot mood="sleepy" className="w-26 pt-1" />
      </div>
    );
  }

  return (
    <p className={cn(bubbleVariants({ sender, isLastInGroup }), entranceClass)}>
      <span className="sr-only">{sender === "vee" ? "Vee: " : "You: "}</span>
      <span className="block whitespace-pre-line">{message.text}</span>
    </p>
  );
}

function WordDetailsButton({
  word,
  ...props
}: ComponentProps<typeof Button> & { word: VocabularyWord }) {
  return (
    <Button
      variant="secondary"
      size="sm"
      aria-label={`Details for ${word.word}`}
      {...props}
      className="ml-auto gap-0.5 pr-2 pl-3.5"
    >
      Details
      <HugeiconsIcon
        icon={ArrowRight01Icon}
        strokeWidth={2}
        className="size-4"
        aria-hidden
      />
    </Button>
  );
}

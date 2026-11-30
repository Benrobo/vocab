import { ArrowRight01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { cva } from "class-variance-authority";
import type { ComponentProps, ReactNode } from "react";
import { Mascot } from "@/components/mascot";
import { MascotAvatar } from "@/components/mascot-avatar";
import { Button } from "@/components/ui/button";
import type { DailyChatMessage } from "@/modules/daily-words/utils/create-daily-chat";
import { VocabularyExampleSentence } from "@/modules/vocabulary/components/vocabulary-example-sentence";
import { VocabularyWordPreview } from "@/modules/vocabulary/components/vocabulary-word-preview";
import { VocabularyWordSheet } from "@/modules/vocabulary/components/vocabulary-word-sheet";
import type { VocabularyWord } from "@/modules/vocabulary/vocabulary.types";
import { cn } from "@/utils/cn";

const MESSAGE_STAGGER_MS = 140;
const TYPING_DOT_DELAYS_MS = [0, 150, 300] as const;

const rowVariants = cva("flex items-end gap-2", {
  variants: {
    sender: {
      vee: "origin-bottom-left",
      reader: "origin-bottom-right justify-end",
    },
    isFirstInGroup: { true: "not-first:mt-2.5", false: "" },
    isNew: { true: "motion-safe:animate-message-in", false: "" },
  },
});

const bubbleVariants = cva(
  "max-w-[min(68vw,21rem)] text-pretty rounded-[1.25rem] px-3.5 pt-2.5 pb-2.75 text-base leading-5.5 tracking-[-0.014em]",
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

type DailyChatMessageRowProps = {
  words: readonly VocabularyWord[];
  message: DailyChatMessage;
  isFirstInGroup: boolean;
  isLastInGroup: boolean;
  isLatest: boolean;
  isNew: boolean;
  renderCardAction: (word: VocabularyWord) => ReactNode;
  renderSheetActions: (word: VocabularyWord) => ReactNode;
};

export function DailyChatMessageRow({
  words,
  message,
  isFirstInGroup,
  isLastInGroup,
  isLatest,
  isNew,
  renderCardAction,
  renderSheetActions,
}: DailyChatMessageRowProps) {
  const { sender } = message;

  return (
    <li
      style={{ animationDelay: `${message.order * MESSAGE_STAGGER_MS}ms` }}
      className={rowVariants({ sender, isFirstInGroup, isNew })}
    >
      {sender === "vee" ? (
        <VeeAvatarSlot isVisible={isLastInGroup} isStill={!isLatest} />
      ) : null}
      <DailyChatMessageContent
        words={words}
        message={message}
        isLastInGroup={isLastInGroup}
        renderCardAction={renderCardAction}
        renderSheetActions={renderSheetActions}
      />
    </li>
  );
}

export function DailyChatTypingRow() {
  return (
    <li
      className={rowVariants({
        sender: "vee",
        isFirstInGroup: true,
        isNew: true,
      })}
    >
      <VeeAvatarSlot isVisible isStill={false} />
      <div
        className={cn(
          bubbleVariants({ sender: "vee", isLastInGroup: true }),
          "flex gap-1 px-4 py-3.75"
        )}
      >
        <span className="sr-only">Vee is typing</span>
        {TYPING_DOT_DELAYS_MS.map((delay) => (
          <span
            key={delay}
            aria-hidden
            style={{ animationDelay: `${delay}ms` }}
            className="size-1.75 rounded-full bg-faint motion-safe:animate-typing"
          />
        ))}
      </div>
    </li>
  );
}

function DailyChatMessageContent({
  words,
  message,
  isLastInGroup,
  renderCardAction,
  renderSheetActions,
}: Pick<
  DailyChatMessageRowProps,
  | "words"
  | "message"
  | "isLastInGroup"
  | "renderCardAction"
  | "renderSheetActions"
>) {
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
            renderActions={renderSheetActions}
          />
        }
        className={cn(
          "w-[min(72vw,22rem)] min-w-62",
          isLastInGroup && "rounded-bl-sm"
        )}
      />
    );
  }

  if (message.kind === "sticker") {
    return <Mascot mood="sleepy" className="w-26 pt-1" />;
  }

  return (
    <p className={bubbleVariants({ sender: message.sender, isLastInGroup })}>
      <span className="sr-only">
        {message.sender === "vee" ? "Vee: " : "You: "}
      </span>
      {message.kind === "example" ? (
        <VocabularyExampleSentence
          word={message.word}
          sentence={message.sentence}
        />
      ) : (
        message.text
      )}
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

function VeeAvatarSlot({
  isVisible,
  isStill,
}: {
  isVisible: boolean;
  isStill: boolean;
}) {
  return isVisible ? (
    <MascotAvatar
      size="sm"
      isStill={isStill}
      className="data-[size=sm]:size-7.5"
    />
  ) : (
    <span aria-hidden className="size-7.5 shrink-0" />
  );
}

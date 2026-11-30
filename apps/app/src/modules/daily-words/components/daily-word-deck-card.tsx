import { LicenseIcon, Tick02Icon, UndoIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  type MotionValue,
  type PanInfo,
  useAnimate,
  useMotionValue,
  useMotionValueEvent,
  useTransform,
  type Variants,
} from "motion/react";
import * as m from "motion/react-m";
import { useState } from "react";
import type {
  DeckCard,
  SwipeDirection,
} from "@/modules/daily-words/daily-deck";
import { SaveWordButton } from "@/modules/favourites/components/save-word-button";
import { ShareWordButton } from "@/modules/vocabulary/components/share-word-button";
import { VocabularyWordDetails } from "@/modules/vocabulary/components/vocabulary-word-details";
import {
  FlowerDots,
  VocabularyWordFlower,
} from "@/modules/vocabulary/components/vocabulary-word-flower";
import {
  VocabularyLevelChip,
  VocabularyWordPronunciation,
  VocabularyWordTitle,
} from "@/modules/vocabulary/components/vocabulary-word-parts";
import type { VocabularyWord } from "@/modules/vocabulary/vocabulary.schema";
import { cn } from "@/utils/cn";

const SWIPE_DISTANCE = 112;
const FLICK_SPEED = 500;
const CARDS_WITH_FLOWERS = 3;

const DECK_POSES = [
  { y: 0, rotate: 0, scale: 1 },
  { y: 7, rotate: 5.6, scale: 0.975 },
  { y: 14, rotate: -6.6, scale: 0.95 },
];
const LAST_POSE = { y: 20, rotate: 6, scale: 0.92 };

const MOVE_UP = { duration: 0.28, ease: "easeOut" } as const;
const SPRING_BACK = { type: "spring", stiffness: 340, damping: 21 } as const;
const TURN = { type: "spring", duration: 0.76, bounce: 0.14 } as const;
const RETURN = { delay: 0.2, duration: 0.45, ease: "easeOut" } as const;
const LEAVE = { duration: 0.16, ease: "linear" } as const;

const CARD_VARIANTS: Variants = {
  leave: (direction: SwipeDirection) => ({
    x: window.innerWidth * (direction === "right" ? 1.25 : -1.25),
    transition: LEAVE,
  }),
};

const SIDE_CLASS =
  "absolute inset-0 isolate overflow-hidden rounded-[min(2.75rem,12cqh)] backface-hidden";
const CARD_BUTTON_CLASS =
  "bg-deck-chip text-deck-foreground hover:bg-deck-chip hover:text-deck-foreground";

type DailyWordDeckCardProps = {
  card: DeckCard;
  place: number;
  colourClass: string;
  isTurned: boolean;
  progress: MotionValue<number>;
  onTurn: () => void;
  onSwipe: (direction: SwipeDirection) => void;
};

type CardSideProps = {
  word: VocabularyWord;
  place: number;
  isTurned: boolean;
  onTurn: () => void;
};

type PullProps = {
  pull: MotionValue<number>;
};

export function DailyWordDeckCard({
  card,
  place,
  colourClass,
  isTurned,
  progress,
  onTurn,
  onSwipe,
}: DailyWordDeckCardProps) {
  const [, animate] = useAnimate();
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const pull = useTransform(x, [-SWIPE_DISTANCE, SWIPE_DISTANCE], [-1, 1]);
  const tilt = useTransform(x, [-400, 400], [-20, 20]);
  const sideProps = { word: card.word, place, isTurned, onTurn };

  function endDrag(_event: PointerEvent, { velocity }: PanInfo) {
    const direction = findSwipeDirection(progress.get(), velocity);

    if (direction) {
      onSwipe(direction);
      return;
    }

    for (const value of [x, y, progress]) {
      animate(value, 0, SPRING_BACK);
    }
  }

  return (
    <m.div
      inert={place > 0}
      initial={false}
      animate={DECK_POSES[place] ?? LAST_POSE}
      transition={MOVE_UP}
      style={{ zIndex: -card.id }}
      className="pointer-events-none absolute inset-0"
    >
      <m.article
        drag={isTurned ? "x" : true}
        dragDirectionLock={isTurned}
        dragMomentum={false}
        onDragStart={() => progress.stop()}
        onDrag={() => progress.set(pull.get())}
        onDragEnd={endDrag}
        onClickCapture={(event) => {
          if (x.get() !== 0 || y.get() !== 0) {
            event.stopPropagation();
          }
        }}
        initial={card.isReturning ? { x: -window.innerWidth } : false}
        animate={{ x: 0, transition: RETURN }}
        exit="leave"
        variants={CARD_VARIANTS}
        style={{ x, y, rotate: tilt }}
        className="pointer-events-auto absolute inset-0 cursor-grab active:cursor-grabbing"
      >
        <m.div
          initial={false}
          animate={{ rotateY: isTurned ? 180 : 0 }}
          transition={TURN}
          style={{ transformPerspective: 1500 }}
          className={cn("absolute inset-0 transform-3d", colourClass)}
        >
          <CardFront {...sideProps} pull={pull} />
          <CardBack {...sideProps} />
        </m.div>
      </m.article>
    </m.div>
  );
}

function CardFront({
  word,
  place,
  isTurned,
  onTurn,
  pull,
}: CardSideProps & PullProps) {
  return (
    <div
      inert={isTurned}
      className={cn(
        SIDE_CLASS,
        "flex flex-col bg-deck text-deck-foreground shadow-deck-card"
      )}
    >
      {place < CARDS_WITH_FLOWERS ? (
        <div className="absolute top-[37%] left-1/2 w-[112%] -translate-1/2 short-deck:top-[42%] short-deck:left-[72%] short-deck:w-[92%]">
          <VocabularyWordFlower
            word={word}
            className="motion-safe:animate-flower-turn group-has-data-[speaking=true]/deck:[&_path]:motion-safe:animate-petal-speak"
          />
        </div>
      ) : null}
      <div
        aria-hidden
        className="absolute inset-x-0 top-2/5 bottom-1 bg-linear-to-b from-deck/0 to-58% to-deck short-deck:top-[30%]"
      />
      <FlowerCentre pull={pull} />
      <div className="relative flex items-center justify-between pt-4.5 pr-4.5 pl-5">
        <VocabularyLevelChip level={word.level} />
        <div className="z-10 flex gap-2 short-deck:hidden">
          <ShareWordButton word={word} className={CARD_BUTTON_CLASS} />
          <SaveWordButton word={word} className={CARD_BUTTON_CLASS} />
        </div>
      </div>
      <div className="relative mt-auto px-6 pb-6 short-deck:px-5 short-deck:pb-4.5">
        <div className="@container">
          <VocabularyWordTitle
            word={word}
            className="text-deck-foreground leading-none tracking-[-0.045em] [--word-max:max(4rem,19cqi)] [--word-reserve:0px] short-deck:[--word-max:2.75rem]"
          />
        </div>
        <VocabularyWordPronunciation
          word={word}
          className="mt-2.25 font-medium text-[1.0625rem] text-deck-muted leading-5.5 short-deck:mt-1.5 short-deck:text-[0.9375rem]"
        />
        <span
          aria-hidden
          className="-ml-0.5 mt-4 inline-flex h-9.5 items-center gap-1.75 rounded-full bg-deck-chip pr-3.75 pl-3 font-semibold text-[0.90625rem] short-deck:hidden"
        >
          <HugeiconsIcon icon={LicenseIcon} size={18} strokeWidth={1.9} />
          {word.meanings.length > 1
            ? `Tap for ${word.meanings.length} meanings`
            : "Tap for the meaning"}
        </span>
      </div>
      <div
        aria-hidden
        className="deck-shine pointer-events-none absolute inset-0"
      />
      <TurnButton label={`Show what ${word.word} means`} onTurn={onTurn} />
    </div>
  );
}

function CardBack({ word, place, isTurned, onTurn }: CardSideProps) {
  return (
    <div
      inert={!isTurned}
      className={cn(SIDE_CLASS, "rotate-y-180 bg-card shadow-card")}
    >
      {place === 0 ? (
        <div className="absolute inset-0 touch-pan-y overflow-y-auto overscroll-contain scrollbar-none mask-b-from-[calc(100%-2.125rem)]">
          <div className="relative flex min-h-full flex-col">
            <header className="sticky top-0 flex grow flex-col justify-end overflow-hidden bg-deck px-6 pt-5 pb-4.5 text-deck-foreground short-deck:px-5 short-deck:pt-3.5 short-deck:pb-3">
              <VocabularyWordFlower
                word={word}
                hasCentre
                className="absolute top-[34%] left-[84%] w-[78%] -translate-1/2"
              />
              <div className="@container relative">
                <VocabularyWordTitle
                  word={word}
                  className="text-deck-foreground leading-[1.12] tracking-[-0.038em] [--word-max:2.125rem] [--word-reserve:0px] short-deck:[--word-max:1.625rem]"
                />
              </div>
              <VocabularyWordPronunciation
                word={word}
                className="relative mt-0.5 font-medium text-[0.9375rem] text-deck-muted leading-5"
              />
            </header>
            <div className="px-6 pt-5 pb-8.5 short-deck:px-5 short-deck:pt-3.5">
              <VocabularyWordDetails word={word} />
            </div>
            <TurnButton
              label={`Back to the front of ${word.word}`}
              onTurn={onTurn}
            />
          </div>
        </div>
      ) : null}
    </div>
  );
}

function FlowerCentre({ pull }: PullProps) {
  const [isArmed, setIsArmed] = useState(false);
  const strength = useTransform(() => Math.abs(pull.get()));
  const scale = useTransform(strength, [0, 1], [1, 1.42]);
  const dotsOpacity = useTransform(strength, [0, 0.28], [1, 0]);
  const rightOpacity = useTransform(pull, [0.2, 0.6], [0, 1]);
  const leftOpacity = useTransform(pull, [-0.6, -0.2], [1, 0]);

  useMotionValueEvent(strength, "change", (value) => setIsArmed(value === 1));

  return (
    <m.div
      aria-hidden
      style={{ scale }}
      className="absolute top-[37%] left-1/2 size-17.5 -translate-1/2 short-deck:top-[42%] short-deck:left-[72%]"
    >
      <div
        className={cn(
          "grid size-full place-items-center rounded-full bg-flower-core text-flower-eye transition-[scale] duration-420 ease-spring *:[grid-area:1/1] motion-reduce:transition-none",
          isArmed && "scale-114 bg-flower-eye text-flower-core"
        )}
      >
        <m.svg
          viewBox="-25 -25 50 50"
          style={{ opacity: dotsOpacity }}
          className="size-full fill-current"
        >
          <FlowerDots />
        </m.svg>
        <svg
          viewBox="0 0 100 100"
          aria-hidden="true"
          className="-rotate-90 size-15.5 overflow-visible fill-none stroke-current"
        >
          <m.circle
            cx="50"
            cy="50"
            r="47"
            strokeWidth={5.5}
            style={{ pathLength: strength }}
          />
        </svg>
        <m.span style={{ opacity: rightOpacity }}>
          <HugeiconsIcon icon={Tick02Icon} size={32} strokeWidth={2.6} />
        </m.span>
        <m.span style={{ opacity: leftOpacity }}>
          <HugeiconsIcon icon={UndoIcon} size={30} strokeWidth={2.4} />
        </m.span>
      </div>
    </m.div>
  );
}

function TurnButton({
  label,
  onTurn,
}: Pick<CardSideProps, "onTurn"> & { label: string }) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onTurn}
      className="-outline-offset-4 absolute inset-0 cursor-[inherit] rounded-[inherit]"
    />
  );
}

function findSwipeDirection(
  progress: number,
  velocity: PanInfo["velocity"]
): SwipeDirection | null {
  const isFarEnough = Math.abs(progress) === 1;
  const isFlicked =
    Math.abs(velocity.x) > FLICK_SPEED &&
    Math.sign(velocity.x) === Math.sign(progress);

  if (!isFarEnough && !isFlicked) {
    return null;
  }

  return progress > 0 ? "right" : "left";
}

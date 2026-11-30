import { Tick02Icon, UndoIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { cva } from "class-variance-authority";
import {
  AnimatePresence,
  domMax,
  LazyMotion,
  MotionConfig,
  type MotionValue,
  useAnimate,
  useMotionValue,
  useMotionValueEvent,
  useTransform,
} from "motion/react";
import * as m from "motion/react-m";
import { useState } from "react";
import { EmptyState } from "@/components/empty-state";
import { Mascot } from "@/components/mascot";
import { Button } from "@/components/ui/button";
import { usePrefersReducedMotion } from "@/hooks/use-media-query";
import { useSound } from "@/hooks/use-sound";
import { DailyWordCountSheet } from "@/modules/daily-words/components/daily-word-count-sheet";
import { DailyWordDeckCard } from "@/modules/daily-words/components/daily-word-deck-card";
import {
  loadDailyDeck,
  replayDailyDeck,
  type SwipeDirection,
  swipeTopCard,
} from "@/modules/daily-words/daily-deck";
import { useDailyWords } from "@/modules/daily-words/hooks/use-daily-words";
import { PronounceWordButton } from "@/modules/vocabulary/components/pronounce-word-button";
import { cn } from "@/utils/cn";
import { capitalise, toNumberWord } from "@/utils/text";

const CARD_COLOURS = [
  "deck-brand flower-white",
  "deck-ink flower-ember",
  "deck-paper flower-brand",
] as const;
const FEWEST_PETALS = 6;
const RESET_PROGRESS = { duration: 0.28, ease: "easeOut" } as const;
const SETTLING_MS = 460;

const swipeButtonVariants = cva(
  "grid size-16 place-items-center rounded-full transition-colors duration-180",
  {
    variants: {
      direction: {
        left: "bg-raised text-foreground shadow-control data-[armed=true]:bg-foreground data-[armed=true]:text-background",
        right: "bg-brand text-brand-foreground shadow-control-brand",
      },
    },
  }
);

type SwipeProgressProps = {
  progress: MotionValue<number>;
};

type SwipeButtonProps = SwipeProgressProps & {
  direction: SwipeDirection;
  onSwipe: (direction: SwipeDirection) => void;
};

export function DailyWordDeck() {
  const { words } = useDailyWords();
  const isMotionReduced = usePrefersReducedMotion();

  return (
    <div className="fixed inset-0 z-30 overflow-hidden bg-background lg:left-66">
      <MotionConfig reducedMotion="user" skipAnimations={isMotionReduced}>
        <LazyMotion features={domMax} strict>
          <Deck key={words.map((word) => word.id).join()} />
        </LazyMotion>
      </MotionConfig>
    </div>
  );
}

function Deck() {
  const { words } = useDailyWords();
  const [cards, setCards] = useState(loadDailyDeck);
  const [lastSwipe, setLastSwipe] = useState<SwipeDirection | null>(null);
  const [isTurned, setIsTurned] = useState(false);
  const [, animate] = useAnimate();
  const playSound = useSound();
  const progress = useMotionValue(0);
  const [topCard] = cards;

  function turn() {
    playSound(isTurned ? "close" : "open");
    setIsTurned(!isTurned);
  }

  function swipe(direction: SwipeDirection) {
    const doneSound = cards.length === 1 ? "success" : "increase";
    const sound = direction === "right" ? doneSound : "decrease";

    setCards(swipeTopCard(cards, direction));
    setLastSwipe(direction);
    setIsTurned(false);
    animate(progress, 0, RESET_PROGRESS);
    window.setTimeout(() => playSound(sound), SETTLING_MS);
  }

  return (
    <div className="group/deck absolute inset-0 flex select-none flex-col pt-[calc(env(safe-area-inset-top)+0.375rem)] pr-[env(safe-area-inset-right)] pb-[calc(max(0.75rem,env(safe-area-inset-bottom)-0.75rem)+4.625rem)] pl-[env(safe-area-inset-left)] lg:pt-6 lg:pb-7 short:landscape:grid short:landscape:grid-cols-2 short:landscape:grid-rows-[auto_minmax(0,1fr)]">
      <SwipeGlow progress={progress} />
      <header className="relative z-10 mx-auto flex h-10 w-full max-w-xl items-center gap-2.25 px-5">
        <ProgressFlower
          wordCount={words.length}
          doneCount={words.length - cards.length}
        />
        <h1
          aria-live="polite"
          className="mr-auto whitespace-nowrap font-semibold text-[1.0625rem] leading-6 tracking-[-0.02em]"
        >
          {formatDeckTitle(words.length, cards.length)}
        </h1>
        <DailyWordCountSheet />
      </header>
      <div className="relative mt-1.5 grid min-h-0 flex-1 place-items-center pt-15.5 pb-6 [container:deck/size] short:landscape:col-start-2 short:landscape:row-span-2 short:landscape:row-start-1">
        <div className="relative h-full max-h-184 w-[min(100cqw-3.625rem,150cqh,30rem)]">
          {topCard ? <PeekingVee progress={progress} /> : null}
          <div className="absolute inset-0 isolate">
            <AnimatePresence initial={false} custom={lastSwipe}>
              {cards.map((card, place) => (
                <DailyWordDeckCard
                  key={card.id}
                  card={card}
                  place={place}
                  colourClass={pickCardColour(words.indexOf(card.word))}
                  isTurned={isTurned && place === 0}
                  progress={progress}
                  onTurn={turn}
                  onSwipe={swipe}
                />
              ))}
            </AnimatePresence>
          </div>
          {topCard ? (
            <VeeHands progress={progress} isHolding={!isTurned} />
          ) : (
            <DeckFinished
              wordCount={words.length}
              onReplay={() => setCards(replayDailyDeck())}
            />
          )}
        </div>
      </div>
      <div
        className={cn(
          "relative mx-auto flex w-full max-w-105 items-start gap-3.5 px-7.25 pt-1 short:landscape:self-end",
          !topCard && "invisible"
        )}
      >
        <SwipeButton direction="left" progress={progress} onSwipe={swipe} />
        <div className="min-w-0 flex-1">
          {topCard ? (
            <PronounceWordButton key={topCard.word.id} word={topCard.word} />
          ) : null}
        </div>
        <SwipeButton direction="right" progress={progress} onSwipe={swipe} />
      </div>
    </div>
  );
}

function DeckFinished({
  wordCount,
  onReplay,
}: {
  wordCount: number;
  onReplay: () => void;
}) {
  const hasSeveralWords = wordCount > 1;

  return (
    <div className="absolute inset-0 grid place-items-center motion-safe:animate-fade-in">
      <EmptyState
        picture={<Mascot mood="sleepy" className="w-32" />}
        title="That’s all for today"
        description={
          hasSeveralWords
            ? "New words arrive at midnight UTC."
            : "A new word arrives at midnight UTC."
        }
      >
        <Button variant="outline" onClick={onReplay} className="mt-6 h-12 px-5">
          <HugeiconsIcon icon={UndoIcon} strokeWidth={2} aria-hidden />
          Replay
        </Button>
      </EmptyState>
    </div>
  );
}

function ProgressFlower({
  wordCount,
  doneCount,
}: {
  wordCount: number;
  doneCount: number;
}) {
  const petalsPerWord = Math.ceil(FEWEST_PETALS / wordCount);
  const petalCount = wordCount * petalsPerWord;
  const petalAngles = Array.from(
    { length: petalCount },
    (_, index) => (360 / petalCount) * index
  );

  return (
    <svg
      viewBox="-104 -104 208 208"
      role="img"
      aria-label={`${doneCount} of ${wordCount} done`}
      className="size-7.5 shrink-0"
    >
      {petalAngles.map((angle, index) => (
        <ellipse
          key={angle}
          cy="-62"
          rx={165 / petalCount}
          ry="40"
          transform={`rotate(${angle})`}
          className={cn(
            "transition-[fill] duration-300 motion-reduce:transition-none",
            index < doneCount * petalsPerWord ? "fill-brand" : "fill-input"
          )}
        />
      ))}
      <circle r="13" className="fill-brand" />
    </svg>
  );
}

function SwipeGlow({ progress }: SwipeProgressProps) {
  const rightOpacity = useTransform(progress, [0, 1], [0, 1]);
  const leftOpacity = useTransform(progress, [-1, 0], [1, 0]);

  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-0 overflow-hidden"
    >
      <m.div
        style={{ opacity: rightOpacity }}
        className="absolute top-[14%] left-[58%] aspect-square w-full rounded-full bg-radial-[closest-side] from-brand/58 to-brand/0"
      />
      <m.div
        style={{ opacity: leftOpacity }}
        className="absolute top-[14%] right-[58%] aspect-square w-full rounded-full bg-radial-[closest-side] from-foreground/34 to-foreground/0"
      />
    </div>
  );
}

function PeekingVee({ progress }: SwipeProgressProps) {
  const y = useTransform(progress, [-1, -0.5, 0, 0.5, 1], [0, 10, 0, 10, 0]);

  return (
    <m.div
      style={{ y }}
      className="-top-18 -translate-x-1/2 absolute left-1/2 w-31"
    >
      <Mascot isPeeking />
    </m.div>
  );
}

function VeeHands({
  progress,
  isHolding,
}: SwipeProgressProps & { isHolding: boolean }) {
  const opacity = useTransform(progress, [-0.1, 0, 0.1], [0, 1, 0]);

  return (
    <m.div
      aria-hidden
      style={{ opacity }}
      className="-top-2.5 -translate-x-1/2 pointer-events-none absolute left-1/2 w-28"
    >
      <div
        className={cn(
          "flex justify-between transition-opacity duration-200 motion-reduce:transition-none *:h-5 *:w-5.25 *:rounded-full *:border-3 *:border-mascot-ink *:bg-mascot-cream",
          !isHolding && "opacity-0"
        )}
      >
        <span />
        <span />
      </div>
    </m.div>
  );
}

function SwipeButton({ direction, progress, onSwipe }: SwipeButtonProps) {
  const isRight = direction === "right";
  const [isArmed, setIsArmed] = useState(false);
  const strength = useTransform(() => progress.get() * (isRight ? 1 : -1));
  const scale = useTransform(strength, [0, 1], [1, 1.12]);

  useMotionValueEvent(strength, "change", (value) => setIsArmed(value === 1));

  return (
    <button
      type="button"
      onClick={() => onSwipe(direction)}
      className="press grid shrink-0 justify-items-center gap-1.25 rounded-3xl font-semibold text-muted-foreground text-xs leading-3.75"
    >
      <m.span
        data-armed={isArmed}
        style={{ scale }}
        className={swipeButtonVariants({ direction })}
      >
        <HugeiconsIcon
          icon={isRight ? Tick02Icon : UndoIcon}
          size={28}
          strokeWidth={2.3}
          aria-hidden
        />
      </m.span>
      <span className="short:sr-only">{isRight ? "Got it" : "Again"}</span>
    </button>
  );
}

function pickCardColour(wordIndex: number): string {
  return CARD_COLOURS[wordIndex % CARD_COLOURS.length] ?? CARD_COLOURS[0];
}

function formatDeckTitle(wordCount: number, remainingCount: number): string {
  if (remainingCount === 0) {
    return "All done";
  }

  if (remainingCount === wordCount) {
    return "Today";
  }

  return remainingCount === 1
    ? "Last one"
    : `${capitalise(toNumberWord(remainingCount))} to go`;
}

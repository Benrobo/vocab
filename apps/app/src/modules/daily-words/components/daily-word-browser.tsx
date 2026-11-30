import {
  animateValue,
  domMin,
  LazyMotion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useTransform,
} from "motion/react";
import * as m from "motion/react-m";
import {
  type ReactNode,
  type RefObject,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { Mascot } from "@/components/mascot";
import { ProgressiveBlur } from "@/components/progressive-blur";
import { useSound } from "@/lib/use-sound";
import { toSelectionKey } from "@/modules/daily-words/utils/selection-key";
import { VocabularyWordCard } from "@/modules/vocabulary/components/vocabulary-word-card";
import { VocabularyWordRow } from "@/modules/vocabulary/components/vocabulary-word-row";
import type { VocabularyWord } from "@/modules/vocabulary/vocabulary.types";
import { cn } from "@/utils/cn";

const STACK_CARD_SELECTOR = "[data-stack-card]";
const RESTING_CARD_TRANSFORM = "scale(0.9)";
const CENTRED_CARD_TRANSFORM = "scale(1)";
const RESTING_CARD_OPACITY = 0.6;
const GLIDE_SPRING = {
  type: "spring",
  stiffness: 420,
  damping: 41,
  restDelta: 0.5,
} as const;

type DailyWordBrowserProps = {
  header: ReactNode;
  words: readonly VocabularyWord[];
  renderWordActions: (word: VocabularyWord) => ReactNode;
};

type DailyWordStackCardProps = {
  word: VocabularyWord;
  actions: ReactNode;
  stackRef: RefObject<HTMLDivElement | null>;
  isCentred: boolean;
  onSelect: () => void;
};

export function DailyWordBrowser({
  header,
  words,
  renderWordActions,
}: DailyWordBrowserProps) {
  const [firstWord] = words;

  if (!firstWord) {
    return header;
  }

  if (words.length === 1) {
    return (
      <>
        {header}
        <VocabularyWordCard
          word={firstWord}
          actions={renderWordActions(firstWord)}
          isSplit
        />
        <p className="mt-4.5 flex items-center justify-center gap-2 font-medium text-[0.8125rem] text-muted-foreground leading-[1.125rem]">
          <Mascot mood="sleepy" className="w-7.5 shrink-0" />
          Your next word arrives at midnight UTC.
        </p>
      </>
    );
  }

  return (
    <DailyWordStack
      key={toSelectionKey(words)}
      header={header}
      words={words}
      renderWordActions={renderWordActions}
    />
  );
}

function DailyWordStack({
  header,
  words,
  renderWordActions,
}: DailyWordBrowserProps) {
  const stackRef = useRef<HTMLDivElement>(null);
  const indexRef = useRef<HTMLOListElement>(null);
  const stopGlideRef = useRef<(() => void) | null>(null);
  const shouldReduceMotion = useReducedMotion();
  const playSound = useSound();
  const [centredIndex, setCentredIndex] = useState(0);
  const [isGliding, setIsGliding] = useState(false);
  const { scrollY } = useScroll({ container: stackRef });

  useLayoutEffect(() => {
    const stack = stackRef.current;
    const firstCardScrollTop = stack ? findCentringScrollTop(stack, 0) : null;

    if (stack && firstCardScrollTop !== null) {
      stack.scrollTop = firstCardScrollTop;
    }
  }, []);

  useMotionValueEvent(scrollY, "change", () => {
    const nextCentredIndex = stackRef.current
      ? findCentredCard(stackRef.current)
      : centredIndex;

    if (nextCentredIndex !== centredIndex) {
      setCentredIndex(nextCentredIndex);
      playSound("tick");
      indexRef.current?.children[nextCentredIndex]?.scrollIntoView({
        block: "nearest",
      });
    }
  });

  function stopGlide() {
    stopGlideRef.current?.();
    stopGlideRef.current = null;
    setIsGliding(false);
  }

  function glideToWord(wordIndex: number) {
    const stack = stackRef.current;
    const targetScrollTop = stack
      ? findCentringScrollTop(stack, wordIndex)
      : null;

    if (!stack || targetScrollTop === null) {
      return;
    }

    stopGlide();

    if (shouldReduceMotion) {
      stack.scrollTop = targetScrollTop;
      return;
    }

    setIsGliding(true);
    const glide = animateValue({
      ...GLIDE_SPRING,
      keyframes: [stack.scrollTop, targetScrollTop],
      onUpdate: (scrollTop) => {
        stack.scrollTop = scrollTop;
      },
      onComplete: () => setIsGliding(false),
    });
    stopGlideRef.current = () => glide.stop();
  }

  return (
    <div className="-mt-9 -mb-16 grid h-dvh min-h-120 grid-cols-[18.75rem_minmax(0,1fr)] gap-5">
      <div className="flex min-h-0 flex-col pt-9 pb-8">
        {header}
        <nav aria-label="Today’s words" className="-m-2 min-h-0 flex-1">
          <ol
            ref={indexRef}
            className="flex h-full flex-col gap-2 overflow-y-auto scroll-smooth p-2 scrollbar-none motion-reduce:scroll-auto"
          >
            {words.map((word, index) => (
              <li key={word.id}>
                <button
                  type="button"
                  aria-label={word.word}
                  aria-current={index === centredIndex}
                  onClick={() => glideToWord(index)}
                  className="group/row press relative flex w-full items-center gap-3 rounded-[1.25rem] bg-card px-4 py-3.5 text-left shadow-card aria-[current=true]:shadow-selected"
                >
                  <span className="grid size-7 shrink-0 place-items-center rounded-full bg-secondary font-bold text-[0.8125rem] transition-colors duration-200 group-aria-[current=true]/row:bg-brand group-aria-[current=true]/row:text-brand-foreground">
                    {index + 1}
                  </span>
                  <VocabularyWordRow word={word} />
                </button>
              </li>
            ))}
          </ol>
        </nav>
      </div>
      <div className="relative min-h-0">
        <div
          ref={stackRef}
          data-scroll-restoration-id={`daily-word-stack ${toSelectionKey(words)}`}
          onWheel={stopGlide}
          onPointerDown={stopGlide}
          className={cn(
            "relative -mx-3 flex h-full snap-y snap-mandatory flex-col gap-4 overflow-y-auto overscroll-contain px-3 scrollbar-none",
            isGliding && "snap-none"
          )}
        >
          <div aria-hidden className="h-1/2 shrink-0" />
          <LazyMotion features={domMin} strict>
            {words.map((word, index) => (
              <DailyWordStackCard
                key={word.id}
                word={word}
                actions={renderWordActions(word)}
                stackRef={stackRef}
                isCentred={index === centredIndex}
                onSelect={() => glideToWord(index)}
              />
            ))}
          </LazyMotion>
          <div aria-hidden className="h-1/2 shrink-0" />
        </div>
        <ProgressiveBlur edge="top" />
        <ProgressiveBlur edge="bottom" />
      </div>
    </div>
  );
}

function DailyWordStackCard({
  word,
  actions,
  stackRef,
  isCentred,
  onSelect,
}: DailyWordStackCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const shouldReduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({
    container: stackRef,
    target: cardRef,
    offset: ["start end", "end start"],
  });
  const transform = useTransform(
    scrollYProgress,
    [0, 0.5, 1],
    [RESTING_CARD_TRANSFORM, CENTRED_CARD_TRANSFORM, RESTING_CARD_TRANSFORM]
  );
  const opacity = useTransform(
    scrollYProgress,
    [0, 0.5, 1],
    [RESTING_CARD_OPACITY, 1, RESTING_CARD_OPACITY]
  );
  const originY = useTransform(scrollYProgress, (progress) =>
    progress < 0.5 ? 0 : 1
  );

  return (
    <m.div
      ref={cardRef}
      data-stack-card
      style={shouldReduceMotion ? undefined : { transform, opacity, originY }}
      className="relative shrink-0 snap-center"
    >
      <VocabularyWordCard word={word} actions={actions} />
      {isCentred ? null : (
        <button
          type="button"
          tabIndex={-1}
          aria-label={`Show ${word.word}`}
          onClick={onSelect}
          className="absolute inset-0 z-10 cursor-pointer rounded-2xl"
        />
      )}
    </m.div>
  );
}

function findCentredCard(stack: HTMLElement): number {
  const stackCentre = stack.scrollTop + stack.clientHeight / 2;
  let centredIndex = 0;
  let smallestDistance = Number.POSITIVE_INFINITY;

  stack
    .querySelectorAll<HTMLElement>(STACK_CARD_SELECTOR)
    .forEach((card, index) => {
      const distance = Math.abs(
        card.offsetTop + card.offsetHeight / 2 - stackCentre
      );

      if (distance < smallestDistance) {
        smallestDistance = distance;
        centredIndex = index;
      }
    });

  return centredIndex;
}

function findCentringScrollTop(
  stack: HTMLElement,
  cardIndex: number
): number | null {
  const card =
    stack.querySelectorAll<HTMLElement>(STACK_CARD_SELECTOR)[cardIndex];

  return card
    ? card.offsetTop - (stack.clientHeight - card.offsetHeight) / 2
    : null;
}

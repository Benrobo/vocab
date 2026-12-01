import {
  ArrowLeft02Icon,
  ArrowRight02Icon,
  VolumeHighIcon,
  VolumeOffIcon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useRouter } from "@tanstack/react-router";
import { type ReactNode, useEffect, useState } from "react";
import { ChoiceCards } from "@/components/choice-cards";
import { Mascot } from "@/components/mascot";
import { Button } from "@/components/ui/button";
import { useSound } from "@/hooks/use-sound";
import { AppearanceToggle } from "@/modules/appearance/components/appearance-toggle";
import { DailyWordLevelChoices } from "@/modules/daily-words/components/daily-word-level-choices";
import { finishOnboarding } from "@/modules/onboarding/onboarding";
import type { LearningLevel } from "@/modules/preferences/learning-preferences";
import { useSoundsEnabled } from "@/modules/sounds/hooks/use-sounds-enabled";
import { cn } from "@/utils/cn";

const WORD_COUNT_CHOICES = [
  { value: 1, badge: 1, title: "One word", note: "Calm and quick" },
  { value: 3, badge: 3, title: "Three words", note: "A steady habit" },
  { value: 5, badge: 5, title: "Five words", note: "For the curious" },
  { value: 10, badge: 10, title: "Ten words", note: "For a challenge" },
];

const SOUND_CHOICES = [
  {
    value: true,
    badge: (
      <HugeiconsIcon icon={VolumeHighIcon} strokeWidth={2} className="size-6" />
    ),
    title: "Sounds on",
    note: "Soft sounds as you swipe and choose",
  },
  {
    value: false,
    badge: (
      <HugeiconsIcon icon={VolumeOffIcon} strokeWidth={2} className="size-6" />
    ),
    title: "Sounds off",
    note: "You can still listen to words",
  },
];

export function OnboardingSteps() {
  const router = useRouter();
  const playSound = useSound();
  const [areSoundsEnabled, saveAreSoundsEnabled] = useSoundsEnabled();
  const [stepNumber, setStepNumber] = useState(0);
  const [dailyWordCount, setDailyWordCount] = useState<number>();
  const [level, setLevel] = useState<LearningLevel>();

  const steps = [
    {
      title: "How many words a day?",
      description: "Start small. You can change this any time in Preferences.",
      isAnswered: dailyWordCount !== undefined,
      choices: (
        <ChoiceCards
          label="Words a day"
          choices={WORD_COUNT_CHOICES}
          value={dailyWordCount}
          onChange={setDailyWordCount}
        />
      ),
    },
    {
      title: "What’s your level?",
      description: "Not sure? Choose Mix.",
      isAnswered: level !== undefined,
      choices: <DailyWordLevelChoices value={level} onChange={setLevel} />,
    },
    {
      title: "Would you like sounds?",
      description: "They’re short and quiet.",
      isAnswered: true,
      choices: (
        <ChoiceCards
          label="Sounds"
          choices={SOUND_CHOICES}
          value={areSoundsEnabled}
          onChange={saveAreSoundsEnabled}
        />
      ),
    },
  ];
  const step = steps[stepNumber - 1];
  const isLastStep = stepNumber === steps.length;

  useEffect(() => {
    router.loadRouteChunk(router.routesByPath["/"]);
  }, [router]);

  function finish() {
    if (dailyWordCount && level) {
      playSound("success");
      finishOnboarding({ dailyWordCount, level });
      router.navigate({ to: "/", replace: true });
    }
  }

  if (!step) {
    return (
      <OnboardingPage>
        <Welcome onStart={() => setStepNumber(1)} />
      </OnboardingPage>
    );
  }

  return (
    <OnboardingPage>
      <header className="flex items-center gap-3.5 pr-14.5 sm:pr-0">
        <Button
          variant="secondary"
          size="icon"
          aria-label="Back"
          onClick={() => setStepNumber(stepNumber - 1)}
        >
          <HugeiconsIcon icon={ArrowLeft02Icon} strokeWidth={2} aria-hidden />
        </Button>
        <div aria-hidden className="flex flex-1 gap-1.5">
          {steps.map(({ title }, index) => (
            <span
              key={title}
              className={cn(
                "h-1 flex-1 rounded-full transition-colors duration-300 motion-reduce:transition-none",
                index < stepNumber ? "bg-foreground" : "bg-accent"
              )}
            />
          ))}
        </div>
        <p className="font-medium text-[0.9375rem] text-muted-foreground tabular-nums">
          <span className="sr-only">Step </span>
          {stepNumber} of {steps.length}
        </p>
      </header>
      <section
        key={stepNumber}
        className="pt-6.5 motion-safe:animate-fade-in short:pt-4"
      >
        <h1
          ref={focusHeading}
          tabIndex={-1}
          className="text-balance font-bold text-3xl/9 tracking-[-0.03em] outline-none"
        >
          {step.title}
        </h1>
        <p className="mt-3 text-pretty text-muted-foreground leading-6 short:mt-1.5">
          {step.description}
        </p>
        <div className="mt-6 short:mt-4">{step.choices}</div>
      </section>
      <OnboardingFooter>
        <Button
          disabled={!step.isAnswered}
          onClick={isLastStep ? finish : () => setStepNumber(stepNumber + 1)}
          className="w-full"
        >
          {isLastStep ? (
            <>
              Start with {dailyWordCount}{" "}
              {dailyWordCount === 1 ? "word" : "words"}
              <HugeiconsIcon
                icon={ArrowRight02Icon}
                strokeWidth={2}
                aria-hidden
              />
            </>
          ) : (
            "Continue"
          )}
        </Button>
      </OnboardingFooter>
    </OnboardingPage>
  );
}

function Welcome({ onStart }: { onStart: () => void }) {
  return (
    <>
      <div className="grid flex-1 place-items-center pt-10 pb-6 short:pt-5 short:pb-2">
        <div className="relative grid aspect-square w-[clamp(5rem,100svh-27rem,17rem)] place-items-center rounded-full bg-brand-soft">
          <Mascot isWaving className="w-3/4" />
          <p className="-top-[9%] absolute left-[78%] rounded-lg rounded-bl-[0.375rem] bg-card px-3.5 py-2.25 font-semibold text-base/5 shadow-glass">
            Hello!
          </p>
        </div>
      </div>
      <h1 className="font-bold text-4xl/[2.5625rem] tracking-[-0.03em]">
        New words.
        <span className="block text-muted-foreground">Every single day.</span>
      </h1>
      <p className="mt-3 text-pretty text-muted-foreground leading-6">
        Hear how they sound, learn what they mean and see how people use them.
      </p>
      <OnboardingFooter>
        <Button onClick={onStart} className="w-full">
          Get started
        </Button>
        <p className="mt-3.5 text-center text-[0.8125rem] text-muted-foreground leading-4.5">
          Free and open source. No account needed.
        </p>
      </OnboardingFooter>
    </>
  );
}

function OnboardingPage({ children }: { children: ReactNode }) {
  return (
    <main className="relative isolate flex min-h-dvh flex-col justify-center px-6 pt-[calc(env(safe-area-inset-top)+0.75rem)]">
      <div className="-z-10 flowing-lines absolute inset-0 opacity-50" />
      <AppearanceToggle className="absolute top-[calc(env(safe-area-inset-top)+0.75rem)] right-[max(1.5rem,env(safe-area-inset-right))] z-10" />
      <div className="mx-auto flex w-full max-w-md flex-1 flex-col md:max-h-180">
        {children}
      </div>
    </main>
  );
}

function OnboardingFooter({ children }: { children: ReactNode }) {
  return (
    <div className="mt-auto short:sticky short:bottom-0 short:bg-linear-to-t short:from-80% short:from-background short:to-background/0 pt-6 short:pt-3 pb-[max(1.5rem,calc(env(safe-area-inset-bottom)+0.625rem))] short:pb-4">
      {children}
    </div>
  );
}

function focusHeading(heading: HTMLHeadingElement | null): void {
  heading?.focus();
}

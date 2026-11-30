import { useEffect, useId, useRef, useState } from "react";
import { watchPointer } from "@/lib/watch-pointer";
import { cn } from "@/utils/cn";

const BODY_PATH =
  "M60 18C84.3 18 104 35.9 104 58S84.3 98 60 98c-5.5 0-10.8-.9-15.7-2.6-4.8 5.2-11.3 9.1-18.3 10.6 3.2-4.5 5.4-10 6.2-15.7C22.1 83 16 71.2 16 58 16 35.9 35.7 18 60 18Z";
const FULL_VIEW_BOX = "0 0 120 120";
const CROPPED_VIEW_BOX = "11 3 98 98";
const OUTLINE_CLASS = "fill-none stroke-mascot-ink";
const LIMB_CLASS = "fill-none stroke-mascot-limb";
const FACE_CLASS =
  "transition-opacity duration-500 motion-reduce:transition-none";
const GAZE_CLASS = "transition-[translate] duration-400 ease-out-soft";
const LONGEST_BLINK_HEAD_START_SECONDS = 8;

type MascotProps = {
  mood?: "happy" | "sleepy";
  holding?: "bookmark" | "calendar";
  isWaving?: boolean;
  isCropped?: boolean;
  isStill?: boolean;
  className?: string;
};

export function Mascot({
  mood = "happy",
  holding,
  isWaving = false,
  isCropped = false,
  isStill = false,
  className,
}: MascotProps) {
  const figureRef = useRef<SVGSVGElement>(null);
  const clipId = `mascot-${useId().replace(/[^a-zA-Z0-9-]/g, "")}`;
  const isSleepy = mood === "sleepy";

  useEffect(
    () =>
      figureRef.current && !isSleepy && !isStill
        ? watchPointer(figureRef.current)
        : undefined,
    [isSleepy, isStill]
  );

  return (
    <svg
      ref={figureRef}
      viewBox={isCropped ? CROPPED_VIEW_BOX : FULL_VIEW_BOX}
      aria-hidden="true"
      className={cn(
        "block h-auto origin-bottom overflow-visible",
        !isStill && "motion-safe:animate-breathe",
        isSleepy && "motion-safe:[animation-duration:5.6s]",
        className
      )}
    >
      <defs>
        <clipPath id={clipId}>
          <path d={BODY_PATH} />
        </clipPath>
      </defs>
      <path d={BODY_PATH} className="fill-mascot-cream" />
      <ellipse
        cx="66"
        cy="102"
        rx="48"
        ry="22"
        clipPath={`url(#${clipId})`}
        className="fill-mascot-shade"
      />
      <path
        d={BODY_PATH}
        strokeWidth={3.2}
        strokeLinejoin="round"
        className={OUTLINE_CLASS}
      />
      <path
        d="M66 12.5 76.5 4"
        strokeWidth={5.5}
        strokeLinecap="round"
        className="fill-none stroke-mascot-mark"
      />
      <g className={cn(FACE_CLASS, isSleepy && "opacity-0")}>
        <HappyFace isStill={isStill || isSleepy} />
      </g>
      <g className={cn(FACE_CLASS, !isSleepy && "opacity-0")}>
        <SleepyFace />
      </g>
      {holding === "bookmark" ? <HeldBookmark /> : null}
      {holding === "calendar" ? <HeldCalendar /> : null}
      {holding ? <HoldingArms /> : null}
      {isWaving ? <WavingArms isLowered={isSleepy} /> : null}
      {isSleepy ? <SleepingLetters /> : null}
    </svg>
  );
}

function HappyFace({ isStill }: { isStill: boolean }) {
  const [blinkHeadStart] = useState(
    () => Math.random() * LONGEST_BLINK_HEAD_START_SECONDS
  );

  return (
    <>
      <g
        className={cn(
          GAZE_CLASS,
          "motion-safe:translate-x-[calc(var(--gaze-x,0)*4px)] motion-safe:translate-y-[calc(var(--gaze-y,0)*2px)]"
        )}
      >
        <Cheeks />
        <path
          d="M54.5 68c2.9 3.6 8.1 3.6 11 0"
          strokeWidth={2.9}
          strokeLinecap="round"
          className={OUTLINE_CLASS}
        />
      </g>
      <g
        className={cn(
          GAZE_CLASS,
          "motion-safe:translate-x-[calc(var(--gaze-x,0)*8px)] motion-safe:translate-y-[calc(var(--gaze-y,0)*6px)]"
        )}
      >
        <g
          style={{ animationDelay: `-${blinkHeadStart}s` }}
          className={cn(
            "origin-center [transform-box:fill-box]",
            !isStill && "motion-safe:animate-blink"
          )}
        >
          <ellipse
            cx="48.5"
            cy="57"
            rx="4.4"
            ry="5.9"
            className="fill-mascot-ink"
          />
          <ellipse
            cx="71.5"
            cy="57"
            rx="4.4"
            ry="5.9"
            className="fill-mascot-ink"
          />
          <circle cx="50.1" cy="54.5" r="1.6" className="fill-mascot-cream" />
          <circle cx="73.1" cy="54.5" r="1.6" className="fill-mascot-cream" />
        </g>
      </g>
    </>
  );
}

function Cheeks() {
  return (
    <g opacity={0.45} className="fill-mascot-blush">
      <ellipse cx="38.5" cy="67.5" rx="5.4" ry="3.3" />
      <ellipse cx="81.5" cy="67.5" rx="5.4" ry="3.3" />
    </g>
  );
}

function SleepyFace() {
  return (
    <>
      <Cheeks />
      <path
        d="M43.5 58c2.8 3 7.2 3 10 0M66.5 58c2.8 3 7.2 3 10 0"
        strokeWidth={3}
        strokeLinecap="round"
        className={OUTLINE_CLASS}
      />
      <ellipse cx="60" cy="70" rx="2.5" ry="2.2" className="fill-mascot-ink" />
    </>
  );
}

function SleepingLetters() {
  return (
    <g className="fill-muted-foreground font-extrabold motion-safe:animate-fade-in">
      <text
        x="94"
        y="34"
        fontSize="15"
        className="animate-doze [transform-box:fill-box]"
      >
        z
      </text>
      <text
        x="105"
        y="22"
        fontSize="11"
        className="animate-doze [animation-delay:0.7s] [transform-box:fill-box]"
      >
        z
      </text>
    </g>
  );
}

function HeldBookmark() {
  return (
    <path
      d="M48 73.5h24a2.5 2.5 0 0 1 2.5 2.5v28.2c0 .9-1 1.4-1.7.9L60 96l-12.8 9.1c-.7.5-1.7 0-1.7-.9V76a2.5 2.5 0 0 1 2.5-2.5Z"
      strokeWidth={2.8}
      strokeLinejoin="round"
      className="fill-brand stroke-mascot-ink"
    />
  );
}

function HeldCalendar() {
  return (
    <>
      <rect
        x="43"
        y="73"
        width="34"
        height="31"
        rx="6"
        strokeWidth={2.8}
        className="fill-mascot-cream stroke-mascot-ink"
      />
      <path
        d="M43 79a6 6 0 0 1 6-6h22a6 6 0 0 1 6 6v4H43Z"
        strokeWidth={2.8}
        strokeLinejoin="round"
        className="fill-brand stroke-mascot-ink"
      />
      <path
        d="M51 69.5v6.5M69 69.5v6.5M50.5 91h19M50.5 97.5h12"
        strokeWidth={2.6}
        strokeLinecap="round"
        className={OUTLINE_CLASS}
      />
    </>
  );
}

function WavingArms({ isLowered }: { isLowered: boolean }) {
  return (
    <>
      <g
        className={cn(
          "origin-bottom-left transition-[rotate] duration-700 ease-out-soft [transform-box:fill-box] motion-reduce:transition-none",
          isLowered ? "rotate-[130deg]" : "motion-safe:animate-wave"
        )}
      >
        <path
          d="M103.5 64c4-4.5 7-10.5 8-17"
          strokeWidth={3.2}
          strokeLinecap="round"
          className={LIMB_CLASS}
        />
        <Hand x={111.9} y={44.5} className="stroke-mascot-limb" />
      </g>
      <path
        d="M17.1 67c-4 3.6-6.8 8.6-7.8 14.5"
        strokeWidth={3.2}
        strokeLinecap="round"
        className={LIMB_CLASS}
      />
      <Hand x={9} y={84} className="stroke-mascot-limb" />
    </>
  );
}

function HoldingArms() {
  return (
    <>
      <path
        d="M21.5 70c3.5 6.5 10 10.5 18 11.5"
        strokeWidth={3.2}
        strokeLinecap="round"
        className={OUTLINE_CLASS}
      />
      <Hand x={42} y={82} />
      <path
        d="M98.5 70c-3.5 6.5-10 10.5-18 11.5"
        strokeWidth={3.2}
        strokeLinecap="round"
        className={OUTLINE_CLASS}
      />
      <Hand x={78} y={82} />
    </>
  );
}

function Hand({
  x,
  y,
  className,
}: {
  x: number;
  y: number;
  className?: string;
}) {
  return (
    <circle
      cx={x}
      cy={y}
      r="4.4"
      strokeWidth={2.8}
      className={cn("fill-mascot-cream stroke-mascot-ink", className)}
    />
  );
}

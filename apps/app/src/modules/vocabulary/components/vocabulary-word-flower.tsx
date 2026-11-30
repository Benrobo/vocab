import { type CSSProperties, memo, useId } from "react";
import type { VocabularyWord } from "@/modules/vocabulary/vocabulary.schema";
import { cn } from "@/utils/cn";

const ROUND_PETAL = "M0 0C25-12 36-86 0-100C-36-86-25-12 0 0Z";
const PETALS: Partial<Record<VocabularyWord["partOfSpeech"], string>> = {
  noun: ROUND_PETAL,
  verb: "M0 0C30-18 46-70 12-100C-14-86-22-34 0 0Z",
  adjective:
    "M0 0C16-14 36-62 25-88C19-102 5-101 0-89C-5-101-19-102-25-88C-36-62-16-14 0 0Z",
  adverb: "M0 0C13-30 17-66 0-100C-17-66-13-30 0 0Z",
};
const PETAL_RINGS = [
  { name: "outer", colour: "var(--petal)", opacity: [0.06, 0.44], size: 1 },
  { name: "middle", colour: "var(--petal)", opacity: [0.12, 0.62], size: 0.73 },
  {
    name: "inner",
    colour: "var(--petal-heart)",
    opacity: [0.5, 1],
    size: 0.48,
  },
] as const;
const FEWEST_PETALS_PER_RING = 12;
const VOWELS = "aeiou";
const CENTRE_DOT_ANGLES = [0, 45, 90, 135, 180, 225, 270, 315];

type VocabularyWordFlowerProps = {
  word: VocabularyWord;
  hasCentre?: boolean;
  className?: string;
};

type PetalStyle = CSSProperties & Record<`--petal-${string}`, string | number>;

export const VocabularyWordFlower = memo(function VocabularyWordFlower({
  word,
  hasCentre = false,
  className,
}: VocabularyWordFlowerProps) {
  const flowerId = `flower-${useId().replace(/[^a-zA-Z0-9-]/g, "")}`;
  const petals = shapePetals(word.word);

  return (
    <svg
      viewBox="-122 -122 244 244"
      aria-hidden="true"
      className={cn("block overflow-visible", className)}
    >
      <defs>
        {PETAL_RINGS.map(({ name, colour, opacity: [inside, outside] }) => (
          <radialGradient
            key={name}
            id={`${flowerId}-${name}`}
            gradientUnits="userSpaceOnUse"
            cx="0"
            cy="0"
            r="104"
          >
            <stop
              offset="0.12"
              stopOpacity={inside}
              style={{ stopColor: colour }}
            />
            <stop
              offset="1"
              stopOpacity={outside}
              style={{ stopColor: colour }}
            />
          </radialGradient>
        ))}
      </defs>
      {petals.map(({ id, ringName, style }) => (
        <path
          key={id}
          d={PETALS[word.partOfSpeech] ?? ROUND_PETAL}
          fill={`url(#${flowerId}-${ringName})`}
          strokeWidth={1}
          vectorEffect="non-scaling-stroke"
          style={style}
          className="petal stroke-petal-line"
        />
      ))}
      {hasCentre ? (
        <>
          <circle r="25" className="fill-flower-core" />
          <g className="fill-flower-eye">
            <FlowerDots />
          </g>
        </>
      ) : null}
    </svg>
  );
});

export function FlowerDots() {
  return (
    <>
      <circle r="6.5" />
      {CENTRE_DOT_ANGLES.map((angle) => (
        <circle key={angle} r="2.3" cy="-15.5" transform={`rotate(${angle})`} />
      ))}
    </>
  );
}

function shapePetals(text: string) {
  const letters = [...text];
  const repeats = Math.max(
    2,
    Math.ceil(FEWEST_PETALS_PER_RING / letters.length)
  );
  const petalCount = letters.length * repeats;
  const widthThatFits = Math.min(1.15, 15 / petalCount);

  return PETAL_RINGS.flatMap((ring) =>
    Array.from({ length: petalCount }, (_, index) => {
      const letterIndex = index % letters.length;
      const letter = letters[letterIndex] ?? "a";
      const turn = ring.name === "middle" ? 0.5 : 0;
      const width = VOWELS.includes(letter) ? 1.16 : 0.84;
      const style: PetalStyle = {
        "--petal-angle": `${(360 / petalCount) * (index + turn)}deg`,
        "--petal-width": width * ring.size * widthThatFits,
        "--petal-length": findPetalLength(letter) * ring.size,
        "--petal-letter": letterIndex,
      };

      return { id: `${ring.name}-${index}`, ringName: ring.name, style };
    })
  );
}

function findPetalLength(letter: string): number {
  const placeInAlphabet = letter.charCodeAt(0) - "a".charCodeAt(0);

  return 0.78 + (((placeInAlphabet * 7) % 26) / 25) * 0.36;
}

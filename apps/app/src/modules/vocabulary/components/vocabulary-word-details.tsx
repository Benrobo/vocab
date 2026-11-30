import { cva, type VariantProps } from "class-variance-authority";
import { useId } from "react";
import { VocabularyExampleSentence } from "@/modules/vocabulary/components/vocabulary-example-sentence";
import type { VocabularyWord } from "@/modules/vocabulary/vocabulary.types";

const SECTION_LABEL_CLASS =
  "mb-3 font-semibold text-[length:--spacing(3.25)] text-muted-foreground leading-4.5 tracking-[-0.004em]";

const meaningVariants = cva("text-pretty tracking-[-0.016em]", {
  variants: {
    size: {
      regular: "text-[length:--spacing(4.25)] leading-6",
      large: "text-xl leading-7",
      sheet: "text-[1.0625rem] leading-6",
    },
  },
  defaultVariants: {
    size: "regular",
  },
});

const meaningNumberVariants = cva(
  "shrink-0 text-muted-foreground tabular-nums",
  {
    variants: {
      size: {
        regular:
          "min-w-2.5 font-semibold text-[length:--spacing(3.75)] leading-6",
        large: "min-w-2.5 font-semibold text-[1.0625rem] leading-7",
        sheet:
          "mt-px grid size-5.5 place-items-center rounded-full bg-secondary font-bold text-xs",
      },
    },
    defaultVariants: {
      size: "regular",
    },
  }
);

const examplesSectionVariants = cva("", {
  variants: {
    size: {
      regular: "mt-5.5 border-t pt-5",
      large: "mt-7.5",
      sheet: "mt-5.5 border-t pt-5",
    },
  },
  defaultVariants: {
    size: "regular",
  },
});

const examplesVariants = cva("", {
  variants: {
    size: {
      regular: "rounded-lg bg-example px-4 py-0.5",
      large: "rounded-lg bg-example px-4 py-0.5",
      sheet: "grid justify-items-start gap-1",
    },
  },
  defaultVariants: {
    size: "regular",
  },
});

const exampleVariants = cva("text-pretty tracking-[-0.014em]", {
  variants: {
    size: {
      regular:
        "py-3 text-[length:--spacing(4)] leading-5.75 not-first:border-t",
      large: "py-3.5 text-lg leading-[1.625rem] not-first:border-t",
      sheet:
        "max-w-[96%] rounded-[1.25rem] bg-example px-3.5 pt-2.5 pb-2.75 text-base leading-5.5 not-last:rounded-bl-[0.4375rem] not-first:rounded-tl-[0.4375rem]",
    },
  },
  defaultVariants: {
    size: "regular",
  },
});

type VocabularyWordDetailsProps = {
  word: VocabularyWord;
} & VariantProps<typeof meaningVariants>;

export function VocabularyWordDetails({
  word,
  size,
}: VocabularyWordDetailsProps) {
  const meaningsHeadingId = useId();
  const examplesHeadingId = useId();
  const hasSeveralMeanings = word.meanings.length > 1;

  return (
    <div className="flex flex-col">
      <section aria-labelledby={meaningsHeadingId}>
        <h3 id={meaningsHeadingId} className={SECTION_LABEL_CLASS}>
          {hasSeveralMeanings ? "Meanings" : "Meaning"}
        </h3>
        <ol className="flex flex-col gap-3">
          {word.meanings.map((meaning, index) => (
            <li key={meaning} className="flex items-start gap-3">
              {hasSeveralMeanings ? (
                <span aria-hidden className={meaningNumberVariants({ size })}>
                  {index + 1}
                </span>
              ) : null}
              <p className={meaningVariants({ size })}>{meaning}</p>
            </li>
          ))}
        </ol>
      </section>
      <section
        aria-labelledby={examplesHeadingId}
        className={examplesSectionVariants({ size })}
      >
        <h3 id={examplesHeadingId} className={SECTION_LABEL_CLASS}>
          In a sentence
        </h3>
        <ul className={examplesVariants({ size })}>
          {word.examples.map((example) => (
            <li key={example} className={exampleVariants({ size })}>
              <VocabularyExampleSentence word={word} sentence={example} />
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

import { useId } from "react";
import type { VocabularyWord } from "@/modules/vocabulary/vocabulary.schema";

const HEADING_CLASS =
  "mb-3 font-semibold text-[0.8125rem] text-muted-foreground leading-4.5 tracking-[-0.004em]";

type SentencePart = {
  text: string;
  offset: number;
  isHeadword: boolean;
};

export function VocabularyWordDetails({ word }: { word: VocabularyWord }) {
  const meaningsHeadingId = useId();
  const examplesHeadingId = useId();
  const hasSeveralMeanings = word.meanings.length > 1;

  return (
    <div className="flex flex-col">
      <section aria-labelledby={meaningsHeadingId}>
        <h3 id={meaningsHeadingId} className={HEADING_CLASS}>
          {hasSeveralMeanings ? "Meanings" : "Meaning"}
        </h3>
        <ol className="flex flex-col gap-3">
          {word.meanings.map((meaning, index) => (
            <li key={meaning} className="flex items-start gap-3">
              {hasSeveralMeanings ? (
                <span
                  aria-hidden
                  className="mt-px grid size-5.5 shrink-0 place-items-center rounded-full bg-secondary font-bold text-muted-foreground text-xs tabular-nums"
                >
                  {index + 1}
                </span>
              ) : null}
              <p className="text-pretty text-[1.0625rem] leading-6 tracking-[-0.016em]">
                {meaning}
              </p>
            </li>
          ))}
        </ol>
      </section>
      <section
        aria-labelledby={examplesHeadingId}
        className="mt-5.5 border-t pt-5"
      >
        <h3 id={examplesHeadingId} className={HEADING_CLASS}>
          In a sentence
        </h3>
        <ul className="grid justify-items-start gap-1">
          {word.examples.map((example) => (
            <li
              key={example}
              className="max-w-[96%] text-pretty rounded-[1.25rem] bg-example px-3.5 pt-2.5 pb-2.75 text-base leading-5.5 tracking-[-0.014em] not-last:rounded-bl-[0.4375rem] not-first:rounded-tl-[0.4375rem]"
            >
              <ExampleSentence sentence={example} headword={word.word} />
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

function ExampleSentence({
  sentence,
  headword,
}: {
  sentence: string;
  headword: string;
}) {
  return splitByHeadword(sentence, headword).map(
    ({ text, offset, isHeadword }) =>
      isHeadword ? (
        <strong key={offset} className="font-[650] text-brand-ink">
          {text}
        </strong>
      ) : (
        <span key={offset}>{text}</span>
      )
  );
}

function splitByHeadword(sentence: string, headword: string): SentencePart[] {
  const headwordPattern = new RegExp(`\\b(${headword}\\w*)`, "gi");
  let offset = 0;

  return sentence.split(headwordPattern).flatMap((text, index) => {
    const part = { text, offset, isHeadword: index % 2 === 1 };
    offset += text.length;

    return text.length > 0 ? [part] : [];
  });
}

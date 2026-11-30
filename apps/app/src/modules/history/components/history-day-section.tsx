import { useId } from "react";
import { VocabularyWordRow } from "@/modules/vocabulary/components/vocabulary-word-row";
import type { VocabularyWord } from "@/modules/vocabulary/vocabulary.types";
import { formatUtcDay } from "@/utils/utc-day";

type HistoryDaySectionProps = {
  utcDay: string;
  words: readonly VocabularyWord[];
};

export function HistoryDaySection({ utcDay, words }: HistoryDaySectionProps) {
  const headingId = useId();

  return (
    <section aria-labelledby={headingId} className="mb-5.5">
      <h2
        id={headingId}
        className="mx-4 mb-2 font-bold text-[0.9375rem] text-foreground leading-[1.125rem] tracking-[-0.014em]"
      >
        {formatUtcDay(utcDay)}
      </h2>
      <ul className="overflow-hidden rounded-xl bg-card shadow-card">
        {words.map((word) => (
          <li
            key={word.id}
            className="relative flex min-h-15 items-center py-2.5 pr-3.5 pl-4 not-first:before:absolute not-first:before:top-0 not-first:before:right-0 not-first:before:left-4 not-first:before:h-px not-first:before:bg-border"
          >
            <VocabularyWordRow word={word} />
          </li>
        ))}
      </ul>
    </section>
  );
}

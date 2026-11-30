import type { ReactNode } from "react";
import { PronounceWordButton } from "@/modules/vocabulary/components/pronounce-word-button";
import { VocabularyLevelIndicator } from "@/modules/vocabulary/components/vocabulary-level-indicator";
import { VocabularyWordPronunciation } from "@/modules/vocabulary/components/vocabulary-word-pronunciation";
import { VocabularyWordTitle } from "@/modules/vocabulary/components/vocabulary-word-title";
import type { VocabularyWord } from "@/modules/vocabulary/vocabulary.types";

type VocabularyWordHeroProps = {
  word: VocabularyWord;
  actions?: ReactNode;
};

export function VocabularyWordHero({ word, actions }: VocabularyWordHeroProps) {
  return (
    <header className="@container flex flex-col">
      <VocabularyLevelIndicator level={word.level} />
      <VocabularyWordTitle
        word={word}
        className="mt-3.5 tracking-[-0.038em] [--word-max:--spacing(16)] [--word-reserve:0px] short:mt-2 short:[--word-max:--spacing(12)]"
      />
      <VocabularyWordPronunciation
        word={word}
        className="mt-2.5 short:mt-1.5"
      />
      <div className="mt-5.5 flex gap-2.5 short:mt-3.5">
        <PronounceWordButton word={word} variant="surface" />
        {actions}
      </div>
    </header>
  );
}

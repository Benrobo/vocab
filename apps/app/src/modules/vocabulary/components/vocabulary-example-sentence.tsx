import { splitSentenceByHeadword } from "@/modules/vocabulary/utils/split-sentence-by-headword";
import type { VocabularyWord } from "@/modules/vocabulary/vocabulary.types";

type VocabularyExampleSentenceProps = {
  word: VocabularyWord;
  sentence: string;
};

export function VocabularyExampleSentence({
  word,
  sentence,
}: VocabularyExampleSentenceProps) {
  return splitSentenceByHeadword(sentence, word.word).map((part) =>
    part.isHeadword ? (
      <strong key={part.offset} className="font-[650] text-brand-ink">
        {part.text}
      </strong>
    ) : (
      <span key={part.offset}>{part.text}</span>
    )
  );
}

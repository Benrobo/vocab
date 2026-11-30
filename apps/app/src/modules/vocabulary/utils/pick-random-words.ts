import type { VocabularyWord } from "@/modules/vocabulary/vocabulary.types";

export function pickRandomWords(
  words: readonly VocabularyWord[],
  count: number,
  random: () => number = Math.random
): VocabularyWord[] {
  const remainingWords = [...words];
  const pickedWords: VocabularyWord[] = [];
  const pickCount = Math.min(Math.max(count, 0), words.length);

  while (pickedWords.length < pickCount) {
    const pickIndex = Math.min(
      Math.floor(random() * remainingWords.length),
      remainingWords.length - 1
    );
    const [pickedWord] = remainingWords.splice(pickIndex, 1);

    if (pickedWord) {
      pickedWords.push(pickedWord);
    }
  }

  return pickedWords;
}

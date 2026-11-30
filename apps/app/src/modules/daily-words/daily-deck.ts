import {
  findWords,
  readDailySelection,
  saveDailySelection,
} from "@/modules/daily-words/daily-words";
import type { VocabularyWord } from "@/modules/vocabulary/vocabulary.schema";

export type SwipeDirection = "left" | "right";

export type DeckCard = {
  id: number;
  word: VocabularyWord;
  isReturning: boolean;
};

export function loadDailyDeck(): DeckCard[] {
  return createCards(readDailySelection()?.remainingWordIds ?? []);
}

export function replayDailyDeck(): DeckCard[] {
  const cards = createCards(readDailySelection()?.wordIds ?? []);

  saveCards(cards);

  return cards;
}

export function swipeTopCard(
  cards: readonly DeckCard[],
  direction: SwipeDirection
): DeckCard[] {
  const [topCard, ...remainingCards] = cards;

  if (topCard && direction === "left") {
    remainingCards.push({
      id: topCard.id + cards.length,
      word: topCard.word,
      isReturning: true,
    });
  }

  saveCards(remainingCards);

  return remainingCards;
}

function createCards(wordIds: readonly string[]): DeckCard[] {
  return findWords(wordIds).map((word, index) => ({
    id: index,
    word,
    isReturning: false,
  }));
}

function saveCards(cards: readonly DeckCard[]): void {
  const selection = readDailySelection();

  if (selection) {
    saveDailySelection({
      ...selection,
      remainingWordIds: cards.map((card) => card.word.id),
    });
  }
}

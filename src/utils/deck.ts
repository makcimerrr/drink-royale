export type Suit = "hearts" | "diamonds" | "clubs" | "spades";
export type Color = "red" | "black";

export interface Card {
  suit: Suit;
  rank: number; // 1 (Ace) to 13 (King)
  color: Color;
  label: string;
  symbol: string;
}

const SUIT_SYMBOLS: Record<Suit, string> = {
  hearts: "♥",
  diamonds: "♦",
  clubs: "♣",
  spades: "♠",
};

const RANK_LABELS: Record<number, string> = {
  1: "A",
  2: "2",
  3: "3",
  4: "4",
  5: "5",
  6: "6",
  7: "7",
  8: "8",
  9: "9",
  10: "10",
  11: "J",
  12: "Q",
  13: "K",
};

export function createDeck(): Card[] {
  const suits: Suit[] = ["hearts", "diamonds", "clubs", "spades"];
  const deck: Card[] = [];

  for (const suit of suits) {
    const color: Color =
      suit === "hearts" || suit === "diamonds" ? "red" : "black";
    for (let rank = 1; rank <= 13; rank++) {
      deck.push({
        suit,
        rank,
        color,
        label: RANK_LABELS[rank],
        symbol: SUIT_SYMBOLS[suit],
      });
    }
  }

  return deck;
}

export function shuffleDeck(deck: Card[]): Card[] {
  const shuffled = [...deck];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

export type BetType =
  | "rouge"
  | "noir"
  | "plus_haut"
  | "plus_bas"
  | "purple"
  | "contre_purple";

export function getMultiplier(bet: BetType): number {
  switch (bet) {
    case "rouge":
    case "noir":
      return 1.5;
    case "plus_haut":
    case "plus_bas":
      return 2.0;
    case "purple":
    case "contre_purple":
      return 3.0;
  }
}

export function evaluateBet(
  bet: BetType,
  currentCard: Card,
  nextCard: Card
): boolean {
  switch (bet) {
    case "rouge":
      return nextCard.color === "red";
    case "noir":
      return nextCard.color === "black";
    case "plus_haut":
      return nextCard.rank > currentCard.rank;
    case "plus_bas":
      return nextCard.rank < currentCard.rank;
    case "purple":
      return nextCard.color !== currentCard.color;
    case "contre_purple":
      return nextCard.color === currentCard.color;
  }
}

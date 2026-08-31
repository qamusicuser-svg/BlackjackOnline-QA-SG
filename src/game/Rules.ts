import { Card, Rank } from './Card';

export class Rules {
  static calculateScore(cards: Card[]): number {
    let score = 0;
    let aces = 0;

    for (const card of cards) {
      if (!card.faceUp) continue;
      score += card.value;
      if (card.rank === Rank.Ace) aces++;
    }

    while (score > 21 && aces > 0) {
      score -= 10;
      aces--;
    }

    return score;
  }

  static calculateScoreAll(cards: Card[]): number {
    let score = 0;
    let aces = 0;

    for (const card of cards) {
      score += card.value;
      if (card.rank === Rank.Ace) aces++;
    }

    while (score > 21 && aces > 0) {
      score -= 10;
      aces--;
    }

    return score;
  }

  static isBlackjack(cards: Card[]): boolean {
    return cards.length === 2 && this.calculateScore(cards) === 21;
  }

  static isBlackjackAll(cards: Card[]): boolean {
    return cards.length === 2 && this.calculateScoreAll(cards) === 21;
  }

  static isBust(cards: Card[]): boolean {
    return this.calculateScore(cards) > 21;
  }

  static shouldDealerHit(cards: Card[]): boolean {
    return this.calculateScore(cards) < 17;
  }

  static canDoubleDown(cards: Card[]): boolean {
    return cards.length === 2;
  }

  static canSplit(cards: Card[]): boolean {
    return cards.length === 2 && cards[0].rank === cards[1].rank;
  }

  static determineWinner(playerScore: number, dealerScore: number): 'win' | 'lose' | 'push' {
    if (playerScore > 21) return 'lose';
    if (dealerScore > 21) return 'win';
    if (playerScore > dealerScore) return 'win';
    if (dealerScore > playerScore) return 'lose';
    return 'push';
  }
}
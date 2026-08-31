import { Card } from './Card';
import { Rules } from './Rules';

export class Dealer {
  private cards: Card[] = [];

  get hand(): Card[] {
    return [...this.cards];
  }

  get visibleHand(): Card[] {
    return this.cards.filter((c) => c.faceUp);
  }

  get hiddenCard(): Card | undefined {
    return this.cards[1];
  }

  addCard(card: Card): void {
    this.cards.push(card);
  }

  clearHand(): void {
    this.cards = [];
  }

  revealHiddenCard(): void {
    if (this.cards.length > 1) {
      this.cards[1].faceUp = true;
    }
  }

  shouldHit(): boolean {
    return Rules.shouldDealerHit(this.cards);
  }
}
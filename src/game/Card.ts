export enum Suit {
  Hearts = 'Hearts',
  Diamonds = 'Diamonds',
  Clubs = 'Clubs',
  Spades = 'Spades',
}

export enum Rank {
  Two = '2',
  Three = '3',
  Four = '4',
  Five = '5',
  Six = '6',
  Seven = '7',
  Eight = '8',
  Nine = '9',
  Ten = '10',
  Jack = 'J',
  Queen = 'Q',
  King = 'K',
  Ace = 'A',
}

export class Card {
  private static nextId = 0;
  public readonly id: string;

  constructor(
    public readonly suit: Suit,
    public readonly rank: Rank,
    public faceUp: boolean = true
  ) {
    this.id = `card-${Card.nextId++}`;
  }

  get value(): number {
    switch (this.rank) {
      case Rank.Ace:
        return 11;
      case Rank.Jack:
      case Rank.Queen:
      case Rank.King:
        return 10;
      default:
        return parseInt(this.rank, 10);
    }
  }

  get displayName(): string {
    return `${this.rank} of ${this.suit}`;
  }

  get color(): 'red' | 'black' {
    return this.suit === Suit.Hearts || this.suit === Suit.Diamonds ? 'red' : 'black';
  }

  clone(): Card {
    return new Card(this.suit, this.rank, this.faceUp);
  }
}
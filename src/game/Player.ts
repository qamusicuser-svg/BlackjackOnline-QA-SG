import { Card } from './Card';

export interface PlayerStats {
  gamesPlayed: number;
  wins: number;
  losses: number;
  draws: number;
  blackjacks: number;
  currentStreak: number;
  highestStreak: number;
}

export class Player {
  private hands: Card[][] = [[]];
  private _activeHandIndex = 0;
  private _balance = 1000;
  private _currentBet = 0;
  private handBets: number[] = [];
  private stats: PlayerStats = {
    gamesPlayed: 0,
    wins: 0,
    losses: 0,
    draws: 0,
    blackjacks: 0,
    currentStreak: 0,
    highestStreak: 0,
  };

  get hand(): Card[] {
    return this.activeHand;
  }

  get activeHand(): Card[] {
    return [...(this.hands[this._activeHandIndex] || [])];
  }

  get activeHandIndex(): number {
    return this._activeHandIndex;
  }

  get allHands(): Card[][] {
    return this.hands.map((h) => [...h]);
  }

  get numberOfHands(): number {
    return this.hands.length;
  }

  getHand(index: number): Card[] {
    return [...(this.hands[index] || [])];
  }

  addCard(card: Card, handIndex?: number): void {
    const idx = handIndex ?? this._activeHandIndex;
    if (!this.hands[idx]) this.hands[idx] = [];
    this.hands[idx].push(card);
  }

  clearHand(): void {
    this.hands = [[]];
    this._activeHandIndex = 0;
  }

  placeBet(amount: number): boolean {
    if (amount <= 0 || amount > this._balance || this._currentBet > 0) return false;
    this._currentBet = amount;
    this.handBets = [amount];
    this._balance -= amount;
    return true;
  }

  addToBet(amount: number): boolean {
    if (amount <= 0 || amount > this._balance) return false;
    this._currentBet += amount;
    this.handBets[0] = (this.handBets[0] || 0) + amount;
    this._balance -= amount;
    return true;
  }

  resetBet(): void {
    this._currentBet = 0;
    this.handBets = [];
  }

  clearBet(): void {
    this._balance += this.handBets.reduce((a, b) => a + b, 0);
    this._currentBet = 0;
    this.handBets = [];
  }

  split(): boolean {
    if (this.hands.length !== 1 || this.hands[0].length !== 2) return false;
    if (this.hands[0][0].rank !== this.hands[0][1].rank) return false;
    if (this._balance < this._currentBet) return false;

    const card1 = this.hands[0][0];
    const card2 = this.hands[0][1];

    this._balance -= this._currentBet;
    this.hands = [[card1], [card2]];
    this.handBets = [this._currentBet, this._currentBet];
    this._activeHandIndex = 0;
    return true;
  }

  nextHand(): boolean {
    if (this._activeHandIndex < this.hands.length - 1) {
      this._activeHandIndex++;
      return true;
    }
    return false;
  }

  get balance(): number {
    return this._balance;
  }

  get currentBet(): number {
    return this._currentBet;
  }

  get totalBet(): number {
    return this.handBets.reduce((a, b) => a + b, 0);
  }

  getBet(handIndex: number): number {
    return this.handBets[handIndex] || 0;
  }

  getActiveBet(): number {
    return this.handBets[this._activeHandIndex] || 0;
  }

  doubleDownActiveHand(): boolean {
    const bet = this.getActiveBet();
    if (bet <= 0 || this._balance < bet) return false;
    this._balance -= bet;
    this.handBets[this._activeHandIndex] += bet;
    return true;
  }

  get statistics(): PlayerStats {
    return { ...this.stats };
  }

  winHand(_handIndex: number, payout: number): void {
    this._balance += Number.isFinite(payout) ? payout : this.handBets[_handIndex] || 0;
    this.stats.wins++;
    this.stats.currentStreak++;
    if (this.stats.currentStreak > this.stats.highestStreak) {
      this.stats.highestStreak = this.stats.currentStreak;
    }
  }

  loseHand(_handIndex: number): void {
    this.stats.losses++;
    this.stats.currentStreak = 0;
  }

  pushHand(_handIndex: number): void {
    this._balance += this.handBets[_handIndex] || 0;
    this.stats.draws++;
  }

  blackjack(): void {
    const bet = this.handBets[0] || 0;
    this._balance += bet * 2.5;
    this.stats.blackjacks++;
    this.stats.wins++;
    this.stats.currentStreak++;
    if (this.stats.currentStreak > this.stats.highestStreak) {
      this.stats.highestStreak = this.stats.currentStreak;
    }
  }

  recordGamePlayed(): void {
    this.stats.gamesPlayed++;
  }

  resetStats(): void {
    this.stats = {
      gamesPlayed: 0,
      wins: 0,
      losses: 0,
      draws: 0,
      blackjacks: 0,
      currentStreak: 0,
      highestStreak: 0,
    };
  }
}
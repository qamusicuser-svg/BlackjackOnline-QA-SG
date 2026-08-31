import { Deck } from './Deck';
import { Player, PlayerStats } from './Player';
import { Dealer } from './Dealer';
import { Rules } from './Rules';
import { GameState, RoundResult } from './GameState';
import { Card } from './Card';

export interface GameCallbacks {
  onStateChange: (state: GameState) => void;
  onCardDealt: (target: 'player' | 'dealer', card: Card, index: number, handIndex?: number) => void;
  onDealerReveal: () => void;
  onRoundEnd: (resultType: 'win' | 'lose' | 'push', message: string) => void;
  onBalanceChange: (balance: number) => void;
  onBetChange: (bet: number) => void;
  onSound: (sound: string) => void;
  onSplit?: (hand0: Card[], hand1: Card[]) => void;
  onHandChange?: (activeHand: number) => void;
}

export class BlackjackGame {
  private deck: Deck;
  private player: Player;
  private dealer: Dealer;
  private _state: GameState = GameState.Idle;
  private callbacks: GameCallbacks;

  constructor(callbacks: GameCallbacks) {
    this.deck = new Deck();
    this.player = new Player();
    this.dealer = new Dealer();
    this.callbacks = callbacks;
  }

  get state(): GameState {
    return this._state;
  }

  get playerHand(): Card[] {
    return this.player.hand;
  }

  get playerHands(): Card[][] {
    return this.player.allHands;
  }

  get playerActiveHand(): number {
    return this.player.activeHandIndex;
  }

  get playerNumberOfHands(): number {
    return this.player.numberOfHands;
  }

  getPlayerHand(index: number): Card[] {
    return this.player.getHand(index);
  }

  get dealerHand(): Card[] {
    return this.dealer.hand;
  }

  get playerScore(): number {
    return Rules.calculateScore(this.player.hand);
  }

  get dealerScore(): number {
    return Rules.calculateScore(this.dealer.hand);
  }

  get dealerVisibleScore(): number {
    return Rules.calculateScore(this.dealer.hand);
  }

  get balance(): number {
    return this.player.balance;
  }

  get currentBet(): number {
    return this.player.totalBet;
  }

  get statistics(): PlayerStats {
    return this.player.statistics;
  }

  setState(state: GameState): void {
    this._state = state;
    this.callbacks.onStateChange(state);
  }

  placeBet(amount: number): boolean {
    if (this._state !== GameState.Idle && this._state !== GameState.Betting) return false;
    if (!this.player.placeBet(amount)) return false;
    this.callbacks.onBetChange(this.player.totalBet);
    this.callbacks.onBalanceChange(this.player.balance);
    this.callbacks.onSound('chip');
    return true;
  }

  async startRound(): Promise<void> {
    if (this.player.currentBet <= 0) return;

    this.setState(GameState.Dealing);
    this.player.clearHand();
    this.dealer.clearHand();

    await this.dealCard('player', 0, true);
    await this.delay(300);
    await this.dealCard('dealer', undefined, true);
    await this.delay(300);
    await this.dealCard('player', 0, true);
    await this.delay(300);
    await this.dealCard('dealer', undefined, false);

    if (Rules.isBlackjackAll(this.player.hand)) {
      if (Rules.isBlackjackAll(this.dealer.hand)) {
        this.dealer.revealHiddenCard();
        this.callbacks.onDealerReveal();
        this.finishRound([{ result: RoundResult.Push, message: 'Both have Blackjack! Push.', handIndex: 0 }]);
      } else {
        this.finishRound([{ result: RoundResult.PlayerBlackjack, message: 'Blackjack! You win 3:2!', handIndex: 0 }]);
      }
      return;
    }

    if (Rules.isBlackjackAll(this.dealer.hand)) {
      this.dealer.revealHiddenCard();
      this.callbacks.onDealerReveal();
      this.finishRound([{ result: RoundResult.DealerBlackjack, message: 'Dealer has Blackjack! You lose.', handIndex: 0 }]);
      return;
    }

    this.setState(GameState.PlayerTurn);
  }

  private async dealCard(target: 'player' | 'dealer', handIndex?: number, faceUp: boolean = true): Promise<void> {
    let card = this.deck.draw();
    if (!card) {
      this.deck.reset();
      card = this.deck.draw();
    }
    if (!card) return;
    card.faceUp = faceUp;

    if (target === 'player') {
      const hIdx = handIndex ?? this.player.activeHandIndex;
      this.player.addCard(card, hIdx);
      this.callbacks.onCardDealt('player', card, this.player.getHand(hIdx).length - 1, hIdx);
    } else {
      this.dealer.addCard(card);
      this.callbacks.onCardDealt('dealer', card, this.dealer.hand.length - 1);
    }
    this.callbacks.onSound('card-draw');
  }

  hit(): void {
    if (this._state !== GameState.PlayerTurn) return;
    this.dealCard('player', this.player.activeHandIndex);
    if (Rules.isBust(this.player.hand)) {
      this.advanceHandOrDealer();
    }
  }

  stand(): void {
    if (this._state !== GameState.PlayerTurn) return;
    this.advanceHandOrDealer();
  }

  doubleDown(): void {
    if (this._state !== GameState.PlayerTurn) return;
    if (!Rules.canDoubleDown(this.player.hand)) return;
    if (this.player.balance < this.player.getActiveBet()) return;

    this.player.doubleDownActiveHand();
    this.callbacks.onBetChange(this.player.totalBet);
    this.callbacks.onBalanceChange(this.player.balance);
    this.callbacks.onSound('chip');

    this.dealCard('player', this.player.activeHandIndex);
    this.advanceHandOrDealer();
  }

  async split(): Promise<void> {
    if (this._state !== GameState.PlayerTurn) return;
    if (!Rules.canSplit(this.player.hand)) return;
    if (!this.player.split()) return;

    this.callbacks.onBetChange(this.player.totalBet);
    this.callbacks.onBalanceChange(this.player.balance);
    this.callbacks.onSound('chip');

    const hands = this.player.allHands;
    if (hands.length === 2 && this.callbacks.onSplit) {
      this.callbacks.onSplit(hands[0], hands[1]);
    }

    await this.delay(200);
    await this.dealCard('player', 0, true);
    await this.delay(300);
    await this.dealCard('player', 1, true);
    await this.delay(300);
  }

  private advanceHandOrDealer(): void {
    if (this.player.nextHand()) {
      this.callbacks.onHandChange?.(this.player.activeHandIndex);
    } else {
      this.startDealerTurn();
    }
  }

  private async startDealerTurn(): Promise<void> {
    this.setState(GameState.DealerTurn);
    this.dealer.revealHiddenCard();
    this.callbacks.onDealerReveal();
    this.callbacks.onSound('card-flip');
    await this.delay(600);

    while (this.dealer.shouldHit()) {
      await this.delay(800);
      await this.dealCard('dealer');
    }

    await this.delay(500);
    this.resolveRound();
  }

  private resolveRound(): void {
    const dealerScore = this.dealerScore;
    const results: Array<{ result: RoundResult; message: string; handIndex: number }> = [];

    for (let i = 0; i < this.player.numberOfHands; i++) {
      const hand = this.player.getHand(i);
      const playerScore = Rules.calculateScore(hand);

      if (Rules.isBust(hand)) {
        results.push({ result: RoundResult.PlayerBust, message: `Hand ${i + 1}: Bust!`, handIndex: i });
      } else if (Rules.isBust(this.dealer.hand)) {
        results.push({ result: RoundResult.DealerBust, message: `Hand ${i + 1}: Dealer busts! You win!`, handIndex: i });
      } else {
        const outcome = Rules.determineWinner(playerScore, dealerScore);
        if (outcome === 'win') {
          results.push({ result: RoundResult.PlayerWin, message: `Hand ${i + 1}: You win! ${playerScore} beats ${dealerScore}.`, handIndex: i });
        } else if (outcome === 'lose') {
          results.push({ result: RoundResult.DealerWin, message: `Hand ${i + 1}: Dealer wins! ${dealerScore} beats ${playerScore}.`, handIndex: i });
        } else {
          results.push({ result: RoundResult.Push, message: `Hand ${i + 1}: Push! Both have ${playerScore}.`, handIndex: i });
        }
      }
    }

    const wins = results.filter((r) => r.result === RoundResult.PlayerWin || r.result === RoundResult.DealerBust).length;
    const losses = results.filter((r) => r.result === RoundResult.PlayerBust || r.result === RoundResult.DealerWin || r.result === RoundResult.DealerBlackjack).length;

    let netResult: 'win' | 'lose' | 'push' = 'push';
    if (wins > losses) netResult = 'win';
    else if (losses > wins) netResult = 'lose';
    else netResult = 'push';

    const overallMessage = results.map((r) => r.message).join('  |  ');

    for (const res of results) {
      switch (res.result) {
        case RoundResult.PlayerBlackjack:
          this.player.blackjack();
          break;
        case RoundResult.PlayerWin:
        case RoundResult.DealerBust:
          this.player.winHand(res.handIndex, this.player.getBet(res.handIndex) * 2);
          break;
        case RoundResult.Push:
          this.player.pushHand(res.handIndex);
          break;
        default:
          this.player.loseHand(res.handIndex);
          break;
      }
    }

    this.player.recordGamePlayed();
    this.callbacks.onBalanceChange(this.player.balance);
    this.setState(GameState.RoundEnd);

    const blackjacks = results.filter((r) => r.result === RoundResult.PlayerBlackjack).length;
    if (blackjacks > 0) this.callbacks.onSound('blackjack');
    else if (wins > 0 && losses === 0) this.callbacks.onSound('win');
    else if (losses > 0 && wins === 0) this.callbacks.onSound('lose');
    else this.callbacks.onSound('push');

    this.callbacks.onRoundEnd(netResult, overallMessage);
  }

  private finishRound(results: Array<{ result: RoundResult; message: string; handIndex: number }>): void {
    this.resolveRoundFromResults(results);
  }

  private resolveRoundFromResults(results: Array<{ result: RoundResult; message: string; handIndex: number }>): void {
    const wins = results.filter((r) => r.result === RoundResult.PlayerWin || r.result === RoundResult.DealerBust || r.result === RoundResult.PlayerBlackjack).length;
    const losses = results.filter((r) => r.result === RoundResult.PlayerBust || r.result === RoundResult.DealerWin || r.result === RoundResult.DealerBlackjack).length;

    let netResult: 'win' | 'lose' | 'push' = 'push';
    if (wins > losses) netResult = 'win';
    else if (losses > wins) netResult = 'lose';
    else netResult = 'push';

    const overallMessage = results.map((r) => r.message).join('  |  ');

    for (const res of results) {
      switch (res.result) {
        case RoundResult.PlayerBlackjack:
          this.player.blackjack();
          break;
        case RoundResult.PlayerWin:
        case RoundResult.DealerBust:
          this.player.winHand(res.handIndex, this.player.getBet(res.handIndex) * 2);
          break;
        case RoundResult.Push:
          this.player.pushHand(res.handIndex);
          break;
        default:
          this.player.loseHand(res.handIndex);
          break;
      }
    }

    this.player.recordGamePlayed();
    this.callbacks.onBalanceChange(this.player.balance);
    this.setState(GameState.RoundEnd);

    if (results.some((r) => r.result === RoundResult.PlayerBlackjack)) this.callbacks.onSound('blackjack');
    else if (netResult === 'win') this.callbacks.onSound('win');
    else if (netResult === 'lose') this.callbacks.onSound('lose');
    else this.callbacks.onSound('push');

    this.callbacks.onRoundEnd(netResult, overallMessage);
  }

  restart(): void {
    this.player.resetBet();
    this.callbacks.onBetChange(0);
    this.callbacks.onBalanceChange(this.player.balance);
    this.setState(GameState.Betting);
  }

  resetGame(): void {
    this.player = new Player();
    this.dealer = new Dealer();
    this.deck.reset();
    this.setState(GameState.Idle);
    this.callbacks.onBetChange(0);
    this.callbacks.onBalanceChange(this.player.balance);
  }

  private delay(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
}
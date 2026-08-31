import { BlackjackGame } from '../game/BlackjackGame';
import { CardRenderer } from './CardRenderer';
import { AnimationManager } from './AnimationManager';
import { Card } from '../game/Card';
import { GameState } from '../game/GameState';
import { Rules } from '../game/Rules';

interface RenderCard {
  card: Card;
  handIndex: number;
  id: string;
  x: number;
  y: number;
}

export class Renderer {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private cardRenderer: CardRenderer;
  private animationManager: AnimationManager;
  private game: BlackjackGame | null = null;
  private playerCards: RenderCard[] = [];
  private dealerCards: RenderCard[] = [];
  private winParticles: Array<{
    x: number;
    y: number;
    vx: number;
    vy: number;
    life: number;
    color: string;
  }> = [];
  private animationFrameId = 0;
  private cssWidth = 0;
  private cssHeight = 0;
  private resizeHandler = () => this.resize();

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d')!;
    this.cardRenderer = new CardRenderer(this.ctx);
    this.animationManager = new AnimationManager();
    this.resize();
    window.addEventListener('resize', this.resizeHandler);
  }

  setGame(game: BlackjackGame): void {
    this.game = game;
  }

  private resize(): void {
    const parent = this.canvas.parentElement;
    if (!parent) return;
    const dpr = window.devicePixelRatio || 1;
    const rect = parent.getBoundingClientRect();
    this.cssWidth = rect.width;
    this.cssHeight = rect.height;
    this.canvas.width = rect.width * dpr;
    this.canvas.height = rect.height * dpr;
    this.canvas.style.width = `${rect.width}px`;
    this.canvas.style.height = `${rect.height}px`;
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  addPlayerCard(card: Card, _cardIndex: number, handIndex: number = 0): void {
    const rc: RenderCard = {
      card,
      handIndex,
      id: card.id,
      x: this.cssWidth / 2,
      y: this.cssHeight * 0.58,
    };
    this.playerCards.push(rc);
    this.animatePlayerCards();
  }

  addDealerCard(card: Card, index: number): void {
    const cardW = this.cardWidth;
    const cardH = this.cardHeight;
    const spacing = cardW * 0.35;
    const total = this.dealerCards.length + 1;
    const totalW = (total - 1) * spacing + cardW;
    const startX = (this.cssWidth - totalW) / 2;
    const targetX = startX + index * spacing;
    const targetY = this.cssHeight * 0.15;

    const rc: RenderCard = {
      card,
      handIndex: 0,
      id: card.id,
      x: targetX,
      y: targetY,
    };

    this.dealerCards.push(rc);

    this.animationManager.animatePosition(
      rc.id,
      { x: this.cssWidth / 2 - cardW / 2, y: -cardH },
      { x: targetX, y: targetY },
      400
    );
  }

  handleSplit(hand0Cards: Card[], hand1Cards: Card[] = []): void {
    const hand0Ids = new Set(hand0Cards.map((card) => card.id));
    const hand1Ids = new Set(hand1Cards.map((card) => card.id));

    this.playerCards.forEach((rc) => {
      rc.handIndex = hand0Ids.has(rc.card.id) ? 0 : hand1Ids.has(rc.card.id) ? 1 : rc.handIndex;
    });
    this.animatePlayerCards();
  }

  revealDealerCard(): void {
    if (this.dealerCards.length > 1) {
      const holeCard = this.dealerCards[1];
      holeCard.card.faceUp = true;
      this.animationManager.animateFlip(holeCard.id, 300);
    }
  }

  clearTable(): void {
    this.playerCards = [];
    this.dealerCards = [];
    this.winParticles = [];
    this.animationManager.clear();
  }

  triggerWinEffect(): void {
    for (let i = 0; i < 60; i++) {
      this.winParticles.push({
        x: this.cssWidth / 2,
        y: this.cssHeight / 2,
        vx: (Math.random() - 0.5) * 12,
        vy: (Math.random() - 0.5) * 12,
        life: 1,
        color: `hsl(${Math.random() * 60 + 30}, 100%, 55%)`,
      });
    }
  }

  startRenderLoop(): void {
    const loop = () => {
      this.render();
      this.animationFrameId = requestAnimationFrame(loop);
    };
    loop();
  }

  stopRenderLoop(): void {
    cancelAnimationFrame(this.animationFrameId);
  }

  destroy(): void {
    this.stopRenderLoop();
    window.removeEventListener('resize', this.resizeHandler);
  }

  private render(): void {
    const ctx = this.ctx;
    const w = this.cssWidth;
    const h = this.cssHeight;

    ctx.clearRect(0, 0, w, h);
    this.drawTable(w, h);
    this.drawDeck(w, h);
    this.drawDealerArea(w, h);
    this.drawPlayerArea(w, h);
    this.drawBetIndicator(w, h);
    this.drawCards();
    this.drawScores(w, h);
    this.drawParticles();
  }

  private drawTable(w: number, h: number): void {
    const ctx = this.ctx;
    ctx.fillStyle = '#0a0a0a';
    ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = '#0d5c3b';
    ctx.beginPath();
    ctx.ellipse(w / 2, h / 2, w * 0.48, h * 0.45, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#c9a227';
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.strokeStyle = '#8b6914';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.ellipse(w / 2, h / 2, w * 0.46, h * 0.43, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  private drawDeck(w: number, h: number): void {
    const cardW = this.cardWidth;
    const cardH = this.cardHeight;
    const x = w - cardW - 30;
    const y = h / 2 - cardH / 2;

    for (let i = 0; i < 3; i++) {
      const faceDownCard = new Card({} as any, {} as any, false);
      this.cardRenderer.drawCard(faceDownCard, x - i * 2, y - i * 2, cardW, cardH);
    }
  }

  private drawDealerArea(w: number, h: number): void {
    const ctx = this.ctx;
    ctx.fillStyle = 'rgba(0, 0, 0, 0.2)';
    ctx.beginPath();
    ctx.ellipse(w / 2, h * 0.22, w * 0.2, h * 0.08, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#c9a227';
    ctx.font = 'bold 14px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('DEALER', w / 2, h * 0.08);
  }

  private drawPlayerArea(w: number, h: number): void {
    const ctx = this.ctx;
    ctx.fillStyle = 'rgba(0, 0, 0, 0.2)';
    ctx.beginPath();
    ctx.ellipse(w / 2, h * 0.62, w * 0.2, h * 0.08, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#c9a227';
    ctx.font = 'bold 14px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('PLAYER', w / 2, h * 0.48);
  }

  private drawBetIndicator(w: number, h: number): void {
    if (!this.game || this.game.currentBet <= 0) return;
    const ctx = this.ctx;
    const x = w / 2;
    const y = h * 0.42;

    ctx.save();
    ctx.fillStyle = '#e74c3c';
    ctx.beginPath();
    ctx.arc(x, y, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 2;
    ctx.setLineDash([4, 4]);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.fillStyle = '#fff';
    ctx.font = 'bold 12px Arial';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`$${this.game.currentBet}`, x, y);
    ctx.restore();
  }

  private animatePlayerCards(): void {
    const cardW = this.cardWidth;
    const cardH = this.cardHeight;
    const spacing = cardW * 0.35;

    const handsMap = new Map<number, RenderCard[]>();
    this.playerCards.forEach((rc) => {
      if (!handsMap.has(rc.handIndex)) handsMap.set(rc.handIndex, []);
      handsMap.get(rc.handIndex)!.push(rc);
    });

    const totalHands = handsMap.size;
    const sectionWidth = this.cssWidth / Math.max(totalHands, 1);

    handsMap.forEach((cards, handIdx) => {
      const handWidth = (cards.length - 1) * spacing + cardW;
      const sectionCenter = sectionWidth * handIdx + sectionWidth / 2;
      const startX = sectionCenter - handWidth / 2;
      const y = this.cssHeight * 0.58;

      cards.forEach((rc, i) => {
        const targetX = startX + i * spacing;
        rc.x = targetX;
        rc.y = y;
        const currentPos = this.animationManager.getPosition(rc.id);
        const fromX = currentPos ? currentPos.x : this.cssWidth / 2 - cardW / 2;
        const fromY = currentPos ? currentPos.y : -cardH;

        this.animationManager.animatePosition(
          rc.id,
          { x: fromX, y: fromY },
          { x: targetX, y },
          300
        );
      });
    });
  }

  private drawCards(): void {
    const cardW = this.cardWidth;
    const cardH = this.cardHeight;

    const dealerCards = [...this.dealerCards].sort((a, b) => (Number(a.card.faceUp) - Number(b.card.faceUp)));
    dealerCards.forEach((rc) => {
      const pos = this.animationManager.getPosition(rc.id);
      const x = pos ? pos.x : rc.x;
      const y = pos ? pos.y : rc.y;
      const flipProgress = this.animationManager.getFlipProgress(rc.id);
      this.cardRenderer.drawCard(rc.card, x, y, cardW, cardH, flipProgress);
    });

    const playerCards = [...this.playerCards].sort((a, b) => (Number(a.card.faceUp) - Number(b.card.faceUp)));
    playerCards.forEach((rc) => {
      const pos = this.animationManager.getPosition(rc.id);
      const x = pos ? pos.x : rc.x;
      const y = pos ? pos.y : rc.y;
      const flipProgress = this.animationManager.getFlipProgress(rc.id);
      this.cardRenderer.drawCard(rc.card, x, y, cardW, cardH, flipProgress);
    });
  }

  private drawScores(w: number, h: number): void {
    if (!this.game) return;
    const ctx = this.ctx;

    if (this.game.state === GameState.Idle || this.game.state === GameState.Betting) return;

    ctx.shadowColor = 'rgba(0,0,0,0.8)';
    ctx.shadowBlur = 4;

    if (this.game.state === GameState.DealerTurn || this.game.state === GameState.RoundEnd) {
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 18px Arial';
      ctx.textAlign = 'center';
      ctx.fillText(`${this.game.dealerScore}`, w / 2, h * 0.12);
    } else {
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 18px Arial';
      ctx.textAlign = 'center';
      ctx.fillText(`${this.game.dealerVisibleScore}`, w / 2, h * 0.12);
    }

    const numHands = this.game.playerNumberOfHands;
    const sectionWidth = w / Math.max(numHands, 1);

    for (let i = 0; i < numHands; i++) {
      const hand = this.game.getPlayerHand(i);
      const score = Rules.calculateScore(hand);
      const x = sectionWidth * i + sectionWidth / 2;
      const y = h * 0.52;

      if (this.game.state === GameState.PlayerTurn && i === this.game.playerActiveHand) {
        ctx.fillStyle = '#f1c40f';
        ctx.font = 'bold 22px Arial';
      } else {
        ctx.fillStyle = '#fff';
        ctx.font = 'bold 18px Arial';
      }
      ctx.textAlign = 'center';
      ctx.fillText(`${score}`, x, y);
    }

    ctx.shadowBlur = 0;
  }

  private drawParticles(): void {
    const ctx = this.ctx;
    this.winParticles = this.winParticles.filter((p) => {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.2;
      p.life -= 0.015;

      if (p.life <= 0) return false;

      ctx.globalAlpha = p.life;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
      return true;
    });
  }

  private get cardWidth(): number {
    return Math.min(90, this.cssWidth / 7);
  }

  private get cardHeight(): number {
    return this.cardWidth * 1.4;
  }
}
import { Card, Suit } from '../game/Card';

export class CardRenderer {
  private cardBackPattern: CanvasPattern | null = null;

  constructor(private ctx: CanvasRenderingContext2D) {
    this.createCardBackPattern();
  }

  private createCardBackPattern(): void {
    const canvas = document.createElement('canvas');
    canvas.width = 20;
    canvas.height = 20;
    const c = canvas.getContext('2d')!;
    c.fillStyle = '#1a5276';
    c.fillRect(0, 0, 20, 20);
    c.strokeStyle = '#2e86c1';
    c.lineWidth = 1;
    c.beginPath();
    c.moveTo(0, 0);
    c.lineTo(20, 20);
    c.moveTo(20, 0);
    c.lineTo(0, 20);
    c.stroke();
    this.cardBackPattern = this.ctx.createPattern(canvas, 'repeat');
  }

  drawCard(
    card: Card,
    x: number,
    y: number,
    width: number,
    height: number,
    flipProgress: number = 1
  ): void {
    const ctx = this.ctx;

    if (flipProgress < 1) {
      const scale = Math.abs(Math.cos(flipProgress * Math.PI));
      ctx.save();
      ctx.translate(x + width / 2, y + height / 2);
      ctx.scale(scale, 1);

      if (flipProgress < 0.5) {
        this.drawCardBack(-width / 2, -height / 2, width, height);
      } else {
        this.drawCardFace(card, -width / 2, -height / 2, width, height);
      }
      ctx.restore();
    } else if (!card.faceUp) {
      this.drawCardBack(x, y, width, height);
    } else {
      this.drawCardFace(card, x, y, width, height);
    }
  }

  public drawCardBack(x: number, y: number, w: number, h: number): void {
    const ctx = this.ctx;
    ctx.save();
    ctx.fillStyle = this.cardBackPattern || '#1a5276';
    this.roundRect(x, y, w, h, 8);
    ctx.fill();
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();
  }

  private drawCardFace(card: Card, x: number, y: number, w: number, h: number): void {
    const ctx = this.ctx;
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.38)';
    ctx.shadowBlur = 10;
    ctx.shadowOffsetY = 5;

    ctx.fillStyle = '#fff';
    this.roundRect(x, y, w, h, 8);
    ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.strokeStyle = '#d1d5db';
    ctx.lineWidth = 2;
    ctx.stroke();

    const color = card.color === 'red' ? '#c0392b' : '#2c3e50';
    ctx.fillStyle = color;
    ctx.font = `bold ${w * 0.22}px Arial`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    ctx.fillText(card.rank, x + w * 0.15, y + h * 0.12);

    ctx.save();
    ctx.translate(x + w * 0.85, y + h * 0.88);
    ctx.rotate(Math.PI);
    ctx.fillText(card.rank, 0, 0);
    ctx.restore();

    const suitSymbol = this.getSuitSymbol(card.suit);
    ctx.font = `${w * 0.4}px Arial`;
    ctx.fillText(suitSymbol, x + w / 2, y + h / 2);

    ctx.restore();
  }

  private getSuitSymbol(suit: Suit): string {
    switch (suit) {
      case Suit.Hearts:
        return '♥';
      case Suit.Diamonds:
        return '♦';
      case Suit.Clubs:
        return '♣';
      case Suit.Spades:
        return '♠';
    }
  }

  private roundRect(x: number, y: number, w: number, h: number, r: number): void {
    const ctx = this.ctx;
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }
}
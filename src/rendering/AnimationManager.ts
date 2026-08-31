interface PositionAnim {
  id: string;
  fromX: number;
  fromY: number;
  toX: number;
  toY: number;
  startTime: number;
  duration: number;
  onComplete?: () => void;
}

interface FlipAnim {
  id: string;
  startTime: number;
  duration: number;
  onComplete?: () => void;
}

export class AnimationManager {
  private positionAnims: Map<string, PositionAnim> = new Map();
  private flipAnims: Map<string, FlipAnim> = new Map();

  animatePosition(
    id: string,
    from: { x: number; y: number },
    to: { x: number; y: number },
    duration: number
  ): Promise<void> {
    return new Promise((resolve) => {
      this.positionAnims.set(id, {
        id,
        fromX: from.x,
        fromY: from.y,
        toX: to.x,
        toY: to.y,
        startTime: performance.now(),
        duration,
        onComplete: resolve,
      });
    });
  }

  animateFlip(id: string, duration: number): Promise<void> {
    return new Promise((resolve) => {
      this.flipAnims.set(id, {
        id,
        startTime: performance.now(),
        duration,
        onComplete: resolve,
      });
    });
  }

  getPosition(id: string): { x: number; y: number } | null {
    const anim = this.positionAnims.get(id);
    if (!anim) return null;
    const elapsed = performance.now() - anim.startTime;
    const progress = Math.min(elapsed / anim.duration, 1);
    const eased = this.easeOutCubic(progress);

    if (progress >= 1) {
      const cb = anim.onComplete;
      this.positionAnims.delete(id);
      cb?.();
    }

    return {
      x: anim.fromX + (anim.toX - anim.fromX) * eased,
      y: anim.fromY + (anim.toY - anim.fromY) * eased,
    };
  }

  getFlipProgress(id: string): number {
    const anim = this.flipAnims.get(id);
    if (!anim) return 1;
    const elapsed = performance.now() - anim.startTime;
    const progress = Math.min(elapsed / anim.duration, 1);
    if (progress >= 1) {
      const cb = anim.onComplete;
      this.flipAnims.delete(id);
      cb?.();
    }
    return progress;
  }

  clear(): void {
    this.positionAnims.clear();
    this.flipAnims.clear();
  }

  private easeOutCubic(t: number): number {
    return 1 - Math.pow(1 - t, 3);
  }
}
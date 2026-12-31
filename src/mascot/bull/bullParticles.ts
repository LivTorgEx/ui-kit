export const MAX_PARTICLES = 64;
/** Paint index of a dust puff; confetti take 0..3 (long, short, funding, brand). */
export const DUST_PAINT = 4;
/** A particle's opacity rides on its paint index (`paint + opacity`), below 1. */
const MAX_TONE_ALPHA = 0.999;
const DUST = 0;
const CONFETTI = 1;
const TURN = Math.PI * 2;

/**
 * Landing dust and celebration confetti in world space (m, y up), in fixed typed arrays: bursts,
 * steps and writes allocate nothing. Drawn on Bull's canvas, which follows the body, so
 * particles fade out near its edges instead of being cut.
 */
export class BullParticles {
  private readonly x = new Float64Array(MAX_PARTICLES);
  private readonly y = new Float64Array(MAX_PARTICLES);
  private readonly vx = new Float64Array(MAX_PARTICLES);
  private readonly vy = new Float64Array(MAX_PARTICLES);
  private readonly age = new Float64Array(MAX_PARTICLES);
  private readonly life = new Float64Array(MAX_PARTICLES);
  private readonly size = new Float64Array(MAX_PARTICLES);
  private readonly angle = new Float64Array(MAX_PARTICLES);
  private readonly spin = new Float64Array(MAX_PARTICLES);
  private readonly kind = new Uint8Array(MAX_PARTICLES);
  private readonly paint = new Uint8Array(MAX_PARTICLES);
  count = 0;

  constructor(private readonly random: () => number) {}

  clear(): void {
    this.count = 0;
  }

  /** A puff of dust at the hooves for a landing at `speed` (m/s). */
  dust(x: number, y: number, speed: number): void {
    const strength = Math.min(1, speed / 4);
    const n = 5 + Math.round(strength * 5);
    for (let i = 0; i < n; i += 1) {
      const side = i % 2 === 0 ? -1 : 1;
      this.spawn(
        DUST,
        x + side * (0.02 + this.random() * 0.05),
        y + 0.005,
        side * (0.15 + this.random() * 0.55) * (0.5 + strength),
        0.04 + this.random() * 0.16,
        0.38 + this.random() * 0.3,
        0.014 + this.random() * 0.012,
      );
    }
  }

  /** Confetti thrown up from above the head. */
  confetti(x: number, y: number): void {
    for (let i = 0; i < 14; i += 1) {
      this.spawn(
        CONFETTI,
        x + (this.random() - 0.5) * 0.08,
        y,
        (this.random() - 0.5) * 2.2,
        1.6 + this.random() * 1.4,
        1.1 + this.random() * 0.5,
        0.008 + this.random() * 0.006,
      );
    }
  }

  step(dt: number, gravity: number): void {
    let i = 0;
    while (i < this.count) {
      this.age[i] += dt;
      if (this.age[i] >= this.life[i]) {
        this.remove(i);
        continue;
      }
      if (this.kind[i] === DUST) {
        // Puffs drift out, slow down in the air and rise a little; they grow as they spread.
        const drag = Math.exp(-5 * dt);
        this.vx[i] *= drag;
        this.vy[i] = this.vy[i] * drag + 0.05 * dt;
        this.size[i] += 0.05 * dt;
      } else {
        // Paper flutters: strong drag, a quarter of gravity at terminal speed.
        const drag = Math.exp(-2.6 * dt);
        this.vx[i] = this.vx[i] * drag + Math.sin(this.angle[i] * 1.3) * 0.6 * dt;
        this.vy[i] = this.vy[i] * drag - gravity * 0.35 * dt;
        this.angle[i] += this.spin[i] * dt;
      }
      this.x[i] += this.vx[i] * dt;
      this.y[i] += this.vy[i] * dt;
      i += 1;
    }
  }

  /**
   * Writes the particles in view for a canvas whose top-left corner is (`left`, `top`) viewport
   * px and whose CSS size is `width` × `height` (`viewportHeight` converts world y to px):
   * `particle` gets x, y (m from the anchor at (`originX`, `originY`) canvas CSS px, y up), size
   * (m) and turn; `tone` the paint index plus the opacity. Returns how many were written.
   */
  write(
    particle: Float32Array,
    tone: Float32Array,
    ppm: number,
    viewportHeight: number,
    left: number,
    top: number,
    width: number,
    height: number,
    originX: number,
    originY: number,
  ): number {
    let written = 0;
    const fade = Math.min(width, height) * 0.12;
    for (let i = 0; i < this.count; i += 1) {
      const px = this.x[i] * ppm - left;
      const py = viewportHeight - this.y[i] * ppm - top;
      const edge = Math.min(px, py, width - px, height - py);
      if (edge <= 0) continue;
      const t = this.age[i] / this.life[i];
      let alpha = Math.min(1, edge / fade);
      let paint = this.paint[i];
      if (this.kind[i] === DUST) {
        alpha *= 0.42 * (1 - t) * (1 - t) * Math.min(1, t * 8);
        paint = DUST_PAINT;
      } else {
        alpha *= t > 0.7 ? (1 - t) / 0.3 : 1;
      }
      const k = written * 4;
      particle[k] = (px - originX) / ppm;
      particle[k + 1] = (originY - py) / ppm;
      particle[k + 2] = this.size[i];
      particle[k + 3] = this.angle[i];
      tone[written] = paint + Math.min(Math.max(alpha, 0), MAX_TONE_ALPHA);
      written += 1;
    }
    return written;
  }

  private spawn(
    kind: number,
    x: number,
    y: number,
    vx: number,
    vy: number,
    life: number,
    size: number,
  ): void {
    // A full pool recycles its oldest slot.
    let i = this.count;
    if (i >= MAX_PARTICLES) {
      i = 0;
      for (let j = 1; j < MAX_PARTICLES; j += 1) {
        if (this.age[j] / this.life[j] > this.age[i] / this.life[i]) i = j;
      }
    } else {
      this.count += 1;
    }
    this.kind[i] = kind;
    this.x[i] = x;
    this.y[i] = y;
    this.vx[i] = vx;
    this.vy[i] = vy;
    this.age[i] = 0;
    this.life[i] = life;
    this.size[i] = size;
    this.angle[i] = this.random() * TURN;
    this.spin[i] = (this.random() - 0.5) * 18;
    this.paint[i] = Math.floor(this.random() * 4) % 4;
  }

  private remove(i: number): void {
    const last = this.count - 1;
    if (i !== last) {
      this.kind[i] = this.kind[last];
      this.x[i] = this.x[last];
      this.y[i] = this.y[last];
      this.vx[i] = this.vx[last];
      this.vy[i] = this.vy[last];
      this.age[i] = this.age[last];
      this.life[i] = this.life[last];
      this.size[i] = this.size[last];
      this.angle[i] = this.angle[last];
      this.spin[i] = this.spin[last];
      this.paint[i] = this.paint[last];
    }
    this.count = last;
  }
}

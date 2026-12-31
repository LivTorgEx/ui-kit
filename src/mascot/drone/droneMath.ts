/**
 * Length of a 2D vector. The hot paths use this instead of `Math.hypot`, which V8 does not
 * inline: every `Math.hypot` call allocates a heap number, and the per-step code must not
 * allocate.
 */
export function length2(x: number, y: number): number {
  return Math.sqrt(x * x + y * y);
}

/** Deterministic pseudo random numbers in [0, 1) (xorshift32), so simulations repeat. */
export class DroneRandom {
  private state: number;

  constructor(seed: number) {
    this.state = seed >>> 0 || 1;
  }

  next(): number {
    let x = this.state;
    x ^= x << 13;
    x ^= x >>> 17;
    x ^= x << 5;
    this.state = x >>> 0;
    return this.state / 4294967296;
  }
}

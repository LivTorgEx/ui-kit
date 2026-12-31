/** A damped spring for secondary motion (ears, horns, tail, squash, lean). */
export class BullSpring {
  value: number;
  velocity = 0;

  constructor(value: number) {
    this.value = value;
  }

  /** Semi-implicit Euler step toward `target`, with an extra external `force`. */
  step(target: number, stiffness: number, damping: number, force: number, dt: number): void {
    const accel = -stiffness * (this.value - target) - damping * this.velocity + force;
    this.velocity += accel * dt;
    this.value += this.velocity * dt;
  }

  /** Keeps the spring inside a range and stops it at the edge. */
  limit(min: number, max: number): void {
    if (this.value < min) {
      this.value = min;
      if (this.velocity < 0) this.velocity = 0;
    } else if (this.value > max) {
      this.value = max;
      if (this.velocity > 0) this.velocity = 0;
    }
  }

  reset(value: number): void {
    this.value = value;
    this.velocity = 0;
  }
}

import { NUDGE_WANDER_SECONDS, STANDBY_AFTER, WANDER_AFTER } from "./constants";
import type { MascotWorld } from "./world";

/** What the idle behaviour wants to start now. */
export type MascotIdleIntent = "wander" | "standby" | null;

/**
 * Purposeful idle behaviour shared by every mascot: after a quiet spell it visits another
 * element (a "check" of the dashboard; free mode only), and after a long one it goes to standby by
 * itself.
 * Quiet means no command, no pointer contact, the app's `idle` state and no speech.
 */
export class IdleDirector {
  /** The mascot went to standby by itself (the app's `sleep` state is separate). */
  autoStandby = false;
  private quiet = 0;
  private nextWander = WANDER_AFTER;
  private lastWanderId: string | null = null;
  private nudged = false;

  constructor(private readonly random: () => number) {}

  /** One step; `canWander` false (home mode) leaves only the standby. */
  tick(dt: number, quiet: boolean, canWander: boolean): MascotIdleIntent {
    if (!quiet) {
      this.quiet = 0;
      this.nudged = false;
      return null;
    }
    this.quiet += dt;
    if (!this.autoStandby && this.quiet >= STANDBY_AFTER) {
      this.autoStandby = true;
      return "standby";
    }
    if (canWander && !this.autoStandby && this.quiet >= this.nextWander) {
      this.nextWander = this.quiet + WANDER_AFTER * (1 + this.random());
      return "wander";
    }
    return null;
  }

  /** Contact, a command or a state change: leave the own standby and restart the quiet spell. */
  wake(): boolean {
    const was = this.autoStandby;
    this.autoStandby = false;
    this.quiet = 0;
    this.nudged = false;
    this.nextWander = WANDER_AFTER * (0.6 + 0.8 * this.random());
    return was;
  }

  /**
   * The body rests over a control: the next visit comes within `NUDGE_WANDER_SECONDS`, once per
   * quiet spell. Standby stays where it is.
   */
  nudge(): void {
    if (this.autoStandby || this.nudged) return;
    this.nudged = true;
    this.nextWander = Math.min(this.nextWander, this.quiet + NUDGE_WANDER_SECONDS);
  }

  /** A standable element to visit, not the last one; null when there is none. */
  pickWanderTarget(world: MascotWorld): string | null {
    const platforms = world.platforms;
    let count = 0;
    for (const platform of platforms) {
      if (platform.standable && platform.id !== this.lastWanderId) count += 1;
    }
    if (count === 0) return null;
    let index = Math.floor(this.random() * count);
    for (const platform of platforms) {
      if (!platform.standable || platform.id === this.lastWanderId) continue;
      if (index === 0) {
        this.lastWanderId = platform.id;
        return platform.id;
      }
      index -= 1;
    }
    return null;
  }
}

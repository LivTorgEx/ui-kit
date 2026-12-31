import { FIXED_DT, MAX_FRAME_SECONDS, MAX_SUBSTEPS } from "./constants";
import { FrameStats } from "./frameStats";

/** Frame source of the loop; the browser one uses requestAnimationFrame. */
export interface FrameScheduler {
  /** Milliseconds, monotonic. */
  now(): number;
  request(callback: (time: number) => void): number;
  cancel(handle: number): void;
}

export interface FixedStepCallbacks {
  /** Once per rendered frame before the steps (re-read layout, rebuild the world). */
  prepare(frameSeconds: number): void;
  /** One fixed physics step of exactly `dt` (FIXED_DT) seconds. */
  step(dt: number): void;
  /**
   * One rendered frame after the steps. `alpha` (0..1) is the leftover fraction of a step, for
   * interpolating between the previous and the current physics state; `frameSeconds` is the
   * real time since the previous rendered frame.
   */
  frame(alpha: number, frameSeconds: number): void;
  /** Minimum milliseconds between rendered frames, read every frame (0: every frame). */
  frameInterval(): number;
}

export function browserFrameScheduler(): FrameScheduler {
  return {
    now: () => performance.now(),
    request: (callback) => requestAnimationFrame(callback),
    cancel: (handle) => cancelAnimationFrame(handle),
  };
}

/**
 * Fixed-step simulation (1/120 s) with interpolated rendering. At most MAX_SUBSTEPS steps run per
 * frame; a longer stall drops the backlog. Throttled frames (standby, docked) skip the work but
 * keep sampling the frame cadence, so `stats.frameMs` always shows the page's real frame rate.
 */
export class FixedStepLoop {
  readonly stats = new FrameStats();
  /** Simulated seconds since the loop was created. */
  time = 0;
  steps = 0;
  throttled = false;
  private running = false;
  private handle = 0;
  private lastCallback = -1;
  private lastRender = -1;
  private accumulator = 0;

  constructor(
    private readonly callbacks: FixedStepCallbacks,
    private readonly scheduler: FrameScheduler,
  ) {}

  get isRunning(): boolean {
    return this.running;
  }

  start(): void {
    if (this.running) return;
    this.running = true;
    this.lastCallback = -1;
    this.lastRender = -1;
    this.handle = this.scheduler.request(this.tick);
  }

  stop(): void {
    if (!this.running) return;
    this.running = false;
    this.scheduler.cancel(this.handle);
    this.handle = 0;
  }

  /** Runs the fixed steps for `seconds` of real time, then renders one frame. */
  advance(seconds: number): void {
    this.callbacks.prepare(seconds);
    this.accumulator += Math.min(Math.max(seconds, 0), MAX_FRAME_SECONDS);
    let substeps = 0;
    while (this.accumulator >= FIXED_DT - 1e-9 && substeps < MAX_SUBSTEPS) {
      this.time += FIXED_DT;
      this.steps += 1;
      this.callbacks.step(FIXED_DT);
      this.accumulator -= FIXED_DT;
      substeps += 1;
    }
    if (this.accumulator >= FIXED_DT) this.accumulator %= FIXED_DT;
    const alpha = Math.min(Math.max(this.accumulator / FIXED_DT, 0), 0.999999);
    this.callbacks.frame(alpha, seconds);
  }

  private readonly tick = (now: number): void => {
    this.handle = this.scheduler.request(this.tick);
    if (this.lastCallback >= 0) this.stats.recordFrame(now - this.lastCallback);
    this.lastCallback = now;
    const interval = this.callbacks.frameInterval();
    this.throttled = interval > 0;
    if (this.lastRender >= 0 && interval > 0 && now - this.lastRender < interval - 2) return;
    const started = this.scheduler.now();
    const seconds = this.lastRender < 0 ? FIXED_DT : (now - this.lastRender) / 1000;
    this.lastRender = now;
    this.advance(seconds);
    this.stats.recordCpu(this.scheduler.now() - started);
  };
}

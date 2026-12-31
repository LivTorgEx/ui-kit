import { createHit, type MascotHit } from "./characterTypes";
import {
  CLICK_SUPPRESS_MS,
  GRAB_HOLD_MS,
  MAX_THROW_PX_PER_S,
  POKE_MS,
  POKE_SLOP_PX,
  THROW_WINDOW_MS,
} from "./constants";

/** What the gesture layer drives (viewport CSS px, y down; velocities px/s). */
export interface PointerGestureTarget {
  hitTest(x: number, y: number, out: MascotHit): boolean;
  /** Grabbing is off in the docked still pose (a poke still works). */
  canGrab(): boolean;
  pointerMoved(x: number, y: number, hoverable: boolean): void;
  /** A press on the silhouette began: the capture element moves under it (touch too). */
  pressStarted(x: number, y: number): void;
  grabStarted(hit: MascotHit, x: number, y: number): void;
  grabMoved(x: number, y: number): void;
  grabEnded(vx: number, vy: number): void;
  poked(hit: MascotHit): void;
}

/** Throw velocity output, px/s. */
export interface PointerVelocity {
  x: number;
  y: number;
}

const SAMPLES = 16;

/** Recent pointer samples in a fixed ring (no allocations while dragging). */
export class PointerTrack {
  private readonly t = new Float64Array(SAMPLES);
  private readonly x = new Float64Array(SAMPLES);
  private readonly y = new Float64Array(SAMPLES);
  private head = 0;
  private count = 0;

  reset(): void {
    this.head = 0;
    this.count = 0;
  }

  add(t: number, x: number, y: number): void {
    this.t[this.head] = t;
    this.x[this.head] = x;
    this.y[this.head] = y;
    this.head = (this.head + 1) % SAMPLES;
    if (this.count < SAMPLES) this.count += 1;
  }

  /** Velocity over the last THROW_WINDOW_MS before the newest sample; zero when it was still. */
  velocity(now: number, out: PointerVelocity): PointerVelocity {
    out.x = 0;
    out.y = 0;
    if (this.count < 2) return out;
    const newest = (this.head - 1 + SAMPLES) % SAMPLES;
    const tn = this.t[newest];
    if (now - tn > THROW_WINDOW_MS) return out;
    let oldest = newest;
    for (let i = 1; i < this.count; i += 1) {
      const index = (newest - i + SAMPLES) % SAMPLES;
      if (tn - this.t[index] > THROW_WINDOW_MS) break;
      oldest = index;
    }
    const dt = (tn - this.t[oldest]) / 1000;
    if (dt < 0.008) return out;
    out.x = (this.x[newest] - this.x[oldest]) / dt;
    out.y = (this.y[newest] - this.y[oldest]) / dt;
    const speed = Math.hypot(out.x, out.y);
    if (speed > MAX_THROW_PX_PER_S) {
      out.x *= MAX_THROW_PX_PER_S / speed;
      out.y *= MAX_THROW_PX_PER_S / speed;
    }
    return out;
  }
}

type Phase = "none" | "pressing" | "grabbing";

/**
 * Pointer handling over the page. The overlay passes every event through except at the grab
 * handle over the silhouette (`hitTest`). A press there is captured on the handle: a quick click
 * is a poke, a move or a hold
 * grabs the body at the pressed point, and the release velocity of the last ~90 ms is the throw.
 * Clicks right after a grab or a poke are swallowed so the element underneath never fires.
 */
export class PointerGestures {
  private phase: Phase = "none";
  private pointerId = -1;
  private readonly hit = createHit();
  private readonly track = new PointerTrack();
  private readonly velocity: PointerVelocity = { x: 0, y: 0 };
  private downX = 0;
  private downY = 0;
  private downT = 0;
  private lastX = 0;
  private lastY = 0;
  private suppressClickUntil = -1;

  constructor(
    private readonly target: PointerGestureTarget,
    private readonly captureElement: () => HTMLElement | null,
  ) {}

  get active(): boolean {
    return this.phase !== "none";
  }

  get grabbing(): boolean {
    return this.phase === "grabbing";
  }

  /**
   * Listens on `view`. `trackOnly` (home mode): the pointer is only followed (wake, look); presses
   * are `MascotStage`'s, and no press, poke, grab or click on the page is touched.
   */
  attach(view: Window, trackOnly: boolean): () => void {
    if (trackOnly) {
      view.addEventListener("pointermove", this.onTrack, { capture: true, passive: true });
      return () => view.removeEventListener("pointermove", this.onTrack, { capture: true });
    }
    view.addEventListener("pointerdown", this.onDown, { capture: true });
    view.addEventListener("pointermove", this.onMove, { capture: true, passive: true });
    view.addEventListener("pointerup", this.onUp, { capture: true });
    view.addEventListener("pointercancel", this.onCancel, { capture: true });
    view.addEventListener("click", this.onClick, { capture: true });
    view.addEventListener("touchmove", this.onTouchMove, { capture: true, passive: false });
    view.addEventListener("contextmenu", this.onContextMenu, { capture: true });
    return () => {
      view.removeEventListener("pointerdown", this.onDown, { capture: true });
      view.removeEventListener("pointermove", this.onMove, { capture: true });
      view.removeEventListener("pointerup", this.onUp, { capture: true });
      view.removeEventListener("pointercancel", this.onCancel, { capture: true });
      view.removeEventListener("click", this.onClick, { capture: true });
      view.removeEventListener("touchmove", this.onTouchMove, { capture: true });
      view.removeEventListener("contextmenu", this.onContextMenu, { capture: true });
      this.cancel();
    };
  }

  /** Per frame: a press held still long enough becomes a grab. */
  update(now: number): void {
    if (this.phase === "pressing" && now - this.downT >= GRAB_HOLD_MS && this.target.canGrab()) {
      this.beginGrab();
    }
  }

  /** Ends any gesture without a throw (unmount, docking). */
  cancel(): void {
    if (this.phase === "grabbing") this.target.grabEnded(0, 0);
    this.release();
  }

  private readonly onTrack = (event: PointerEvent): void => {
    this.target.pointerMoved(event.clientX, event.clientY, false);
  };

  private readonly onDown = (event: PointerEvent): void => {
    if (this.phase !== "none") return;
    if (event.pointerType === "mouse" && event.button !== 0) return;
    if (!this.target.hitTest(event.clientX, event.clientY, this.hit)) return;
    event.preventDefault();
    event.stopPropagation();
    this.phase = "pressing";
    this.pointerId = event.pointerId;
    this.downX = event.clientX;
    this.downY = event.clientY;
    this.downT = event.timeStamp;
    this.lastX = event.clientX;
    this.lastY = event.clientY;
    this.track.reset();
    this.track.add(event.timeStamp, event.clientX, event.clientY);
    this.target.pressStarted(event.clientX, event.clientY);
    const element = this.captureElement();
    if (element !== null) {
      try {
        element.setPointerCapture(event.pointerId);
      } catch {
        // The pointer may already be gone (a tap ended within the same task): nothing to capture.
      }
    }
  };

  private readonly onMove = (event: PointerEvent): void => {
    if (this.phase !== "none" && event.pointerId === this.pointerId) {
      this.lastX = event.clientX;
      this.lastY = event.clientY;
      this.track.add(event.timeStamp, event.clientX, event.clientY);
      if (this.phase === "pressing") {
        const moved = Math.hypot(event.clientX - this.downX, event.clientY - this.downY);
        if (moved > POKE_SLOP_PX && this.target.canGrab()) this.beginGrab();
      }
      if (this.phase === "grabbing") this.target.grabMoved(event.clientX, event.clientY);
      return;
    }
    this.target.pointerMoved(event.clientX, event.clientY, event.pointerType !== "touch");
  };

  private readonly onUp = (event: PointerEvent): void => {
    if (this.phase === "none" || event.pointerId !== this.pointerId) return;
    event.preventDefault();
    event.stopPropagation();
    this.track.add(event.timeStamp, event.clientX, event.clientY);
    if (this.phase === "pressing") {
      const moved = Math.hypot(event.clientX - this.downX, event.clientY - this.downY);
      if (moved <= POKE_SLOP_PX && event.timeStamp - this.downT <= POKE_MS) {
        this.target.poked(this.hit);
      }
    } else {
      const v = this.track.velocity(event.timeStamp, this.velocity);
      this.target.grabEnded(v.x, v.y);
    }
    this.suppressClickUntil = event.timeStamp + CLICK_SUPPRESS_MS;
    this.release();
  };

  private readonly onCancel = (event: PointerEvent): void => {
    if (this.phase === "none" || event.pointerId !== this.pointerId) return;
    this.cancel();
  };

  private readonly onClick = (event: MouseEvent): void => {
    if (this.suppressClickUntil < 0 || event.timeStamp > this.suppressClickUntil) return;
    this.suppressClickUntil = -1;
    event.preventDefault();
    event.stopPropagation();
  };

  private readonly onTouchMove = (event: TouchEvent): void => {
    // A touch that grabbed the mascot must not scroll the page.
    if (this.phase !== "none") event.preventDefault();
  };

  private readonly onContextMenu = (event: MouseEvent): void => {
    if (this.phase !== "none") event.preventDefault();
  };

  private beginGrab(): void {
    this.phase = "grabbing";
    this.target.grabStarted(this.hit, this.downX, this.downY);
    if (this.lastX !== this.downX || this.lastY !== this.downY) {
      this.target.grabMoved(this.lastX, this.lastY);
    }
  }

  private release(): void {
    const element = this.captureElement();
    if (element !== null && this.pointerId >= 0) {
      try {
        if (element.hasPointerCapture(this.pointerId))
          element.releasePointerCapture(this.pointerId);
      } catch {
        // Capture already ended with the pointer.
      }
    }
    this.phase = "none";
    this.pointerId = -1;
  }
}

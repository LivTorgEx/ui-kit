import { MASCOT_DRAG_SLOP_PX, MASCOT_LONG_PRESS_MS } from "./constants";
import type { MascotMenuSource, MascotPoint } from "./types";

/** What the stage's pointer handle drives (viewport CSS px). */
export interface StageGestureTarget {
  dragStarted(x: number, y: number): void;
  dragMoved(x: number, y: number): void;
  dragEnded(): void;
  activate(): void;
  menu(point: MascotPoint, source: MascotMenuSource): void;
}

/** `held`: a long press opened the menu; the release does nothing. */
type Phase = "none" | "pressing" | "dragging" | "held";

/** A native `contextmenu` this soon after a long press opened the menu is the same gesture, ms. */
const LONG_PRESS_ECHO_MS = 1000;

/**
 * One resolver for every pointer gesture on the mascot (home mode). It listens on the handle that
 * covers the drawn body:
 *
 * - a press that moves `MASCOT_DRAG_SLOP_PX` before `MASCOT_LONG_PRESS_MS` drags the mascot, and
 *   no click follows;
 * - a press held `MASCOT_LONG_PRESS_MS` without moving opens the menu (any pointer type), and
 *   its release is no click;
 * - a quicker release without moving is a click;
 * - a right-click opens the menu; the native menu never shows, and the `contextmenu` a touch
 *   browser fires after a long press opens nothing more.
 *
 * Presses never move focus, so a focused field keeps it.
 */
export class StageGestures {
  private element: HTMLElement | null = null;
  private phase: Phase = "none";
  private pointerId = -1;
  private downX = 0;
  private downY = 0;
  private pressTimer: ReturnType<typeof setTimeout> | null = null;
  private longPressAt = Number.NEGATIVE_INFINITY;

  constructor(private readonly target: StageGestureTarget) {}

  get dragging(): boolean {
    return this.phase === "dragging";
  }

  attach(element: HTMLElement): () => void {
    this.element = element;
    element.addEventListener("pointermove", this.onMove);
    element.addEventListener("pointerdown", this.onDown);
    element.addEventListener("pointerup", this.onUp);
    element.addEventListener("pointercancel", this.onCancel);
    element.addEventListener("lostpointercapture", this.onCancel);
    element.addEventListener("contextmenu", this.onContextMenu);
    return () => {
      element.removeEventListener("pointermove", this.onMove);
      element.removeEventListener("pointerdown", this.onDown);
      element.removeEventListener("pointerup", this.onUp);
      element.removeEventListener("pointercancel", this.onCancel);
      element.removeEventListener("lostpointercapture", this.onCancel);
      element.removeEventListener("contextmenu", this.onContextMenu);
      this.cancel();
      if (this.element === element) this.element = null;
    };
  }

  /** Ends any gesture: a running drag ends where it is (unmount, hidden, the body went away). */
  cancel(): void {
    this.clearPress();
    const dragging = this.phase === "dragging";
    this.releaseCapture();
    this.phase = "none";
    if (dragging) this.target.dragEnded();
  }

  private readonly onMove = (event: PointerEvent): void => {
    if (this.phase === "none" || event.pointerId !== this.pointerId) return;
    if (this.phase === "pressing") {
      const moved = Math.hypot(event.clientX - this.downX, event.clientY - this.downY);
      if (moved < MASCOT_DRAG_SLOP_PX) return;
      this.clearPress();
      this.phase = "dragging";
      this.target.dragStarted(this.downX, this.downY);
    }
    if (this.phase === "dragging") this.target.dragMoved(event.clientX, event.clientY);
  };

  private readonly onDown = (event: PointerEvent): void => {
    if (this.phase !== "none" || !event.isPrimary) return;
    if (event.pointerType === "mouse" && event.button !== 0) return;
    // No focus change, no text selection, no compatibility mouse events for the page.
    event.preventDefault();
    this.phase = "pressing";
    this.pointerId = event.pointerId;
    this.downX = event.clientX;
    this.downY = event.clientY;
    try {
      this.element?.setPointerCapture(event.pointerId);
    } catch {
      // The pointer may already be gone (a tap ended within the same task): nothing to capture.
    }
    this.pressTimer = setTimeout(this.onLongPress, MASCOT_LONG_PRESS_MS);
  };

  private readonly onLongPress = (): void => {
    this.pressTimer = null;
    if (this.phase !== "pressing") return;
    this.openPressMenu();
  };

  private readonly onUp = (event: PointerEvent): void => {
    if (this.phase === "none" || event.pointerId !== this.pointerId) return;
    event.preventDefault();
    const phase = this.phase;
    this.clearPress();
    this.releaseCapture();
    this.phase = "none";
    if (phase === "pressing") this.target.activate();
    else if (phase === "dragging") this.target.dragEnded();
  };

  private readonly onCancel = (event: PointerEvent): void => {
    if (this.phase === "none" || event.pointerId !== this.pointerId) return;
    const dragging = this.phase === "dragging";
    this.clearPress();
    this.releaseCapture();
    this.phase = "none";
    if (dragging) this.target.dragEnded();
  };

  private readonly onContextMenu = (event: MouseEvent): void => {
    event.preventDefault();
    if (this.phase === "pressing") {
      // The touch browser's own long press came first: the same menu, once.
      this.openPressMenu();
      return;
    }
    if (this.phase !== "none") return;
    if (event.timeStamp - this.longPressAt < LONG_PRESS_ECHO_MS) return;
    this.target.menu({ x: event.clientX, y: event.clientY }, "context");
  };

  private openPressMenu(): void {
    this.clearPress();
    this.phase = "held";
    this.longPressAt = typeof performance === "undefined" ? 0 : performance.now();
    this.target.menu({ x: this.downX, y: this.downY }, "long_press");
  }

  private clearPress(): void {
    if (this.pressTimer === null) return;
    clearTimeout(this.pressTimer);
    this.pressTimer = null;
  }

  private releaseCapture(): void {
    const element = this.element;
    if (element !== null && this.pointerId >= 0) {
      try {
        if (element.hasPointerCapture(this.pointerId))
          element.releasePointerCapture(this.pointerId);
      } catch {
        // Capture already ended with the pointer.
      }
    }
    this.pointerId = -1;
  }
}

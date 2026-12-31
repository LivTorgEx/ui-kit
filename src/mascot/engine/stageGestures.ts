import { MASCOT_DRAG_SLOP_PX, MASCOT_HOVER_MENU_MS, MASCOT_LONG_PRESS_MS } from "./constants";
import type { MascotMenuSource, MascotPoint } from "./types";

/** What the stage's pointer handle drives (viewport CSS px). */
export interface StageGestureTarget {
  /** A resting pointer may open the menu now (drawn, not dragged, no command flight). */
  hoverAllowed(): boolean;
  dragStarted(x: number, y: number): void;
  dragMoved(x: number, y: number): void;
  dragEnded(): void;
  activate(): void;
  menu(point: MascotPoint, source: MascotMenuSource): void;
  /** The pointer left the mascot after a hover opened the menu, and is not over the menu. */
  hoverEnded(): void;
}

/** `held`: a long press opened the menu; the release does nothing. */
type Phase = "none" | "pressing" | "dragging" | "held";

/** A native `contextmenu` this soon after a long press opened the menu is the same gesture, ms. */
const LONG_PRESS_ECHO_MS = 1000;

/**
 * One resolver for every pointer gesture on the mascot (home mode). It listens on the handle that
 * covers the drawn body:
 *
 * - a mouse or pen resting `MASCOT_HOVER_MENU_MS` on it opens the menu; leaving first cancels it;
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
  private hovering = false;
  private hoverX = 0;
  private hoverY = 0;
  private hoverTimer: ReturnType<typeof setTimeout> | null = null;
  private pressTimer: ReturnType<typeof setTimeout> | null = null;
  /** A hover opened the menu: leaving the mascot and the menu reports `hoverEnded`. */
  private hoverMenu = false;
  /** No hover menu until the pointer leaves: it opened one, or pressed the mascot. */
  private hoverSpent = false;
  private watching = false;
  private longPressAt = Number.NEGATIVE_INFINITY;

  constructor(private readonly target: StageGestureTarget) {}

  get dragging(): boolean {
    return this.phase === "dragging";
  }

  attach(element: HTMLElement): () => void {
    this.element = element;
    element.addEventListener("pointerenter", this.onEnter);
    element.addEventListener("pointerleave", this.onLeave);
    element.addEventListener("pointermove", this.onMove);
    element.addEventListener("pointerdown", this.onDown);
    element.addEventListener("pointerup", this.onUp);
    element.addEventListener("pointercancel", this.onCancel);
    element.addEventListener("lostpointercapture", this.onCancel);
    element.addEventListener("contextmenu", this.onContextMenu);
    return () => {
      element.removeEventListener("pointerenter", this.onEnter);
      element.removeEventListener("pointerleave", this.onLeave);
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
    this.clearHover();
    this.clearPress();
    this.stopWatching();
    this.hovering = false;
    this.hoverMenu = false;
    this.hoverSpent = false;
    const dragging = this.phase === "dragging";
    this.releaseCapture();
    this.phase = "none";
    if (dragging) this.target.dragEnded();
  }

  private readonly onEnter = (event: PointerEvent): void => {
    if (event.pointerType === "touch") return;
    this.hovering = true;
    this.hoverX = event.clientX;
    this.hoverY = event.clientY;
    this.stopWatching();
    this.armHover(event);
  };

  private readonly onLeave = (event: PointerEvent): void => {
    if (event.pointerType === "touch") return;
    this.hovering = false;
    this.hoverSpent = false;
    this.clearHover();
    if (!this.hoverMenu) return;
    this.hoverMenu = false;
    this.startWatching();
  };

  private readonly onMove = (event: PointerEvent): void => {
    if (this.phase === "none") {
      if (event.pointerType === "touch") return;
      this.hovering = true;
      this.hoverX = event.clientX;
      this.hoverY = event.clientY;
      this.armHover(event);
      return;
    }
    if (event.pointerId !== this.pointerId) return;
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
    this.clearHover();
    this.stopWatching();
    // A press closes a menu the hover opened (the menu's outside press does); a hover opens
    // one again only after the pointer leaves and rests on the mascot again.
    this.hoverMenu = false;
    this.hoverSpent = true;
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
    this.clearHover();
    this.hoverSpent = true;
    this.target.menu({ x: event.clientX, y: event.clientY }, "context");
  };

  private openPressMenu(): void {
    this.clearPress();
    this.phase = "held";
    this.longPressAt = typeof performance === "undefined" ? 0 : performance.now();
    this.target.menu({ x: this.downX, y: this.downY }, "long_press");
  }

  private armHover(event: PointerEvent): void {
    if (this.hoverTimer !== null || this.hoverSpent || event.buttons !== 0) return;
    if (!this.target.hoverAllowed()) return;
    this.hoverTimer = setTimeout(this.onHoverTimer, MASCOT_HOVER_MENU_MS);
  }

  private readonly onHoverTimer = (): void => {
    this.hoverTimer = null;
    if (!this.hovering || this.phase !== "none" || !this.target.hoverAllowed()) return;
    this.hoverMenu = true;
    this.hoverSpent = true;
    this.target.menu({ x: this.hoverX, y: this.hoverY }, "hover");
  };

  /** After a hover menu: report `hoverEnded` once the pointer is over neither it nor the mascot. */
  private startWatching(): void {
    const view = this.element?.ownerDocument.defaultView;
    if (view === null || view === undefined || this.watching) return;
    this.watching = true;
    view.addEventListener("pointermove", this.onWatch, { capture: true, passive: true });
    view.addEventListener("pointerdown", this.onWatchDown, { capture: true, passive: true });
  }

  private stopWatching(): void {
    if (!this.watching) return;
    this.watching = false;
    const view = this.element?.ownerDocument.defaultView;
    if (view === null || view === undefined) return;
    view.removeEventListener("pointermove", this.onWatch, { capture: true });
    view.removeEventListener("pointerdown", this.onWatchDown, { capture: true });
  }

  private readonly onWatch = (event: PointerEvent): void => {
    const over = event.target;
    const element = this.element;
    if (over instanceof Node && element !== null && element.contains(over)) return;
    if (over instanceof Element && over.closest('[role="menu"]') !== null) return;
    this.stopWatching();
    this.target.hoverEnded();
  };

  /** A press anywhere ends the watch: the menu's own outside press closes it. */
  private readonly onWatchDown = (): void => {
    this.stopWatching();
  };

  private clearHover(): void {
    if (this.hoverTimer === null) return;
    clearTimeout(this.hoverTimer);
    this.hoverTimer = null;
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

"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
} from "react";
import {
  floatingPanelDockAt,
  floatingPanelResizeKeyDelta,
  movedFloatingPanelRect,
  resizedFloatingPanelLayout,
  resizedFloatingPanelRect,
  sameFloatingPanelRect,
  undockedFloatingPanelRect,
  type FloatingPanelBounds,
  type FloatingPanelDockSide,
  type FloatingPanelLayout,
  type FloatingPanelLimits,
  type FloatingPanelPoint,
  type FloatingPanelRect,
  type FloatingPanelResizeEdge,
} from "./floatingPanelGeometry";

/** The pointer handlers of a drag surface (the header or a resize handle). */
export interface FloatingPanelPointerBindings {
  onPointerDown: (event: PointerEvent<HTMLElement>) => void;
  onPointerMove: (event: PointerEvent<HTMLElement>) => void;
  onPointerUp: (event: PointerEvent<HTMLElement>) => void;
  onPointerCancel: (event: PointerEvent<HTMLElement>) => void;
  onLostPointerCapture: (event: PointerEvent<HTMLElement>) => void;
}

export interface FloatingPanelGestureOptions {
  /** The layout in effect. */
  layout: FloatingPanelLayout;
  /** The box the panel shows for it. */
  shown: FloatingPanelRect;
  bounds: FloatingPanelBounds;
  limits: FloatingPanelLimits;
  docks: readonly FloatingPanelDockSide[];
  /** How near an edge the pointer docks the panel, in pixels. */
  snapDistance: number;
  /** Receives the new layout when a move or a resize ends. */
  onCommit: (layout: FloatingPanelLayout) => void;
  /** A press on the header that did not move the panel. */
  onHeaderClick: () => void;
}

/** What a running gesture shows. */
export interface FloatingPanelGestureView {
  kind: "move" | "resize";
  rect: FloatingPanelRect;
  /** The edge the panel docks to when a move ends here. */
  dock: FloatingPanelDockSide | null;
  /** The handle a resize runs from. */
  edge: FloatingPanelResizeEdge | null;
}

export interface FloatingPanelGesture {
  /** The running gesture, or `null`. */
  view: FloatingPanelGestureView | null;
  header: FloatingPanelPointerBindings;
  resize: (edge: FloatingPanelResizeEdge) => FloatingPanelPointerBindings;
  /** Arrow keys, Home and End on a resize separator. */
  resizeByKey: (edge: FloatingPanelResizeEdge, event: KeyboardEvent<HTMLElement>) => void;
}

interface SessionBase {
  pointerId: number;
  element: HTMLElement;
  from: FloatingPanelPoint;
}

type Session =
  | (SessionBase & { kind: "press" })
  | (SessionBase & {
      kind: "move";
      start: FloatingPanelRect;
      latest: FloatingPanelRect;
      dock: FloatingPanelDockSide | null;
    })
  | (SessionBase & {
      kind: "resize";
      edge: FloatingPanelResizeEdge;
      start: FloatingPanelRect;
      latest: FloatingPanelRect;
    });

/** Pointer travel before a press on the header becomes a move, so a click stays a click. */
const MOVE_THRESHOLD = 4;
/** Keyboard resize steps in pixels: arrows, and arrows with Shift. */
const KEY_STEP = 16;
const KEY_STEP_LARGE = 64;
/** Controls inside the header that keep their own pointer handling. */
const INTERACTIVE =
  "button, a[href], input, select, textarea, [role='button'], [role='menuitem'], [contenteditable='true']";

const ORIGIN: FloatingPanelPoint = { x: 0, y: 0 };

function pointOf(event: PointerEvent<HTMLElement>): FloatingPanelPoint {
  return { x: event.clientX, y: event.clientY };
}

function release(session: Session) {
  if (session.element.hasPointerCapture(session.pointerId)) {
    session.element.releasePointerCapture(session.pointerId);
  }
}

/**
 * Move and resize of a `FloatingPanel` with pointer capture. A press on the header becomes a
 * move after a few pixels (a docked panel leaves its edge then); the panel follows the pointer,
 * and the edge it would dock to is shown. Resize handles change the size from their side. The
 * layout is reported once, when the gesture ends; a cancelled gesture goes back. While a move or
 * a resize runs, Escape cancels it wherever focus is (a header press does not move focus into
 * the panel), and the key goes to nothing else. Nothing is measured while a gesture runs.
 */
export function useFloatingPanelGesture({
  layout,
  shown,
  bounds,
  limits,
  docks,
  snapDistance,
  onCommit,
  onHeaderClick,
}: FloatingPanelGestureOptions): FloatingPanelGesture {
  const session = useRef<Session | null>(null);
  const [view, setView] = useState<FloatingPanelGestureView | null>(null);
  const running = view !== null;

  /** Ends a running move or resize without a change; `true` if one was running. */
  const cancel = useCallback(() => {
    const current = session.current;
    if (current === null || current.kind === "press") return false;
    session.current = null;
    release(current);
    setView(null);
    return true;
  }, []);

  // On the window in the capture phase: before the page's and the panel's own Escape handlers,
  // so Escape during a drag neither minimizes the panel nor closes what is under it.
  useEffect(() => {
    if (!running) return;
    const onKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key !== "Escape" || event.isComposing || !cancel()) return;
      event.preventDefault();
      event.stopPropagation();
    };
    window.addEventListener("keydown", onKeyDown, true);
    return () => window.removeEventListener("keydown", onKeyDown, true);
  }, [running, cancel]);

  const finish = (event: PointerEvent<HTMLElement>, commit: boolean) => {
    const current = session.current;
    if (current === null || current.pointerId !== event.pointerId) return;
    session.current = null;
    release(current);
    setView(null);
    if (!commit) return;
    switch (current.kind) {
      case "press":
        onHeaderClick();
        return;
      case "move":
        onCommit({
          ...layout,
          dock: current.dock ?? "floating",
          position: { x: current.latest.x, y: current.latest.y },
        });
        return;
      case "resize":
        if (!sameFloatingPanelRect(current.latest, current.start)) {
          onCommit(resizedFloatingPanelLayout(layout, current.latest));
        }
        return;
    }
  };

  const ending = {
    onPointerUp: (event: PointerEvent<HTMLElement>) => finish(event, true),
    onPointerCancel: (event: PointerEvent<HTMLElement>) => finish(event, false),
    onLostPointerCapture: (event: PointerEvent<HTMLElement>) => finish(event, false),
  };

  const header: FloatingPanelPointerBindings = {
    ...ending,
    onPointerDown: (event) => {
      if (event.button !== 0 || session.current !== null) return;
      const target = event.target;
      // Presses in portalled content (a header menu) and on header controls are not drags.
      if (!(target instanceof Element) || !event.currentTarget.contains(target)) return;
      const control = target.closest(INTERACTIVE);
      if (control !== null && event.currentTarget.contains(control)) return;
      // No text selection and no focus move: the header is not a control.
      event.preventDefault();
      event.currentTarget.setPointerCapture(event.pointerId);
      session.current = {
        kind: "press",
        pointerId: event.pointerId,
        element: event.currentTarget,
        from: pointOf(event),
      };
    },
    onPointerMove: (event) => {
      const current = session.current;
      if (current === null || current.pointerId !== event.pointerId) return;
      const point = pointOf(event);
      if (current.kind === "press") {
        const travel = Math.hypot(point.x - current.from.x, point.y - current.from.y);
        if (travel < MOVE_THRESHOLD) return;
        const start =
          layout.dock === "floating"
            ? shown
            : undockedFloatingPanelRect(shown, layout, current.from, bounds, limits);
        const latest = movedFloatingPanelRect(start, current.from, point, bounds);
        const dock = floatingPanelDockAt(point, bounds, docks, snapDistance);
        session.current = { ...current, kind: "move", start, latest, dock };
        setView({ kind: "move", rect: latest, dock, edge: null });
        return;
      }
      if (current.kind !== "move") return;
      const latest = movedFloatingPanelRect(current.start, current.from, point, bounds);
      const dock = floatingPanelDockAt(point, bounds, docks, snapDistance);
      session.current = { ...current, latest, dock };
      setView({ kind: "move", rect: latest, dock, edge: null });
    },
  };

  const resize = (edge: FloatingPanelResizeEdge): FloatingPanelPointerBindings => ({
    ...ending,
    onPointerDown: (event) => {
      if (event.button !== 0 || session.current !== null) return;
      event.preventDefault();
      event.currentTarget.setPointerCapture(event.pointerId);
      session.current = {
        kind: "resize",
        pointerId: event.pointerId,
        element: event.currentTarget,
        from: pointOf(event),
        edge,
        start: shown,
        latest: shown,
      };
      setView({ kind: "resize", rect: shown, dock: null, edge });
    },
    onPointerMove: (event) => {
      const current = session.current;
      if (current === null || current.pointerId !== event.pointerId || current.kind !== "resize") {
        return;
      }
      const latest = resizedFloatingPanelRect(
        current.start,
        current.edge,
        current.from,
        pointOf(event),
        bounds,
        limits,
      );
      session.current = { ...current, latest };
      setView({ kind: "resize", rect: latest, dock: null, edge: current.edge });
    },
  });

  const resizeByKey = (edge: FloatingPanelResizeEdge, event: KeyboardEvent<HTMLElement>) => {
    if (session.current !== null) return;
    const delta = floatingPanelResizeKeyDelta(
      edge,
      event.key,
      event.shiftKey ? KEY_STEP_LARGE : KEY_STEP,
    );
    if (delta === null) return;
    event.preventDefault();
    const rect = resizedFloatingPanelRect(shown, edge, ORIGIN, delta, bounds, limits);
    if (!sameFloatingPanelRect(rect, shown)) onCommit(resizedFloatingPanelLayout(layout, rect));
  };

  return { view, header, resize, resizeByKey };
}

"use client";

import {
  useContext,
  useEffect,
  useId,
  useRef,
  useState,
  useSyncExternalStore,
  type KeyboardEvent,
  type ReactNode,
  type RefObject,
} from "react";
import { createPortal } from "react-dom";
import { OverlayInsetsContext } from "../../context/OverlayInsetsContext";
import { PortalContainerContext } from "../../context/PortalContainerContext";
import { FloatingPanelDockMenu, type FloatingPanelDockMenuLabels } from "./FloatingPanelDockMenu";
import { FloatingPanelHeader } from "./FloatingPanelHeader";
import { FloatingPanelResizeHandle } from "./FloatingPanelResizeHandle";
import {
  DEFAULT_FLOATING_PANEL_LAYOUT,
  floatingPanelRect,
  floatingPanelResizeHandles,
  floatingPanelResizeOrientation,
  floatingPanelSizeRange,
  type FloatingPanelBounds,
  type FloatingPanelDock,
  type FloatingPanelDockSide,
  type FloatingPanelLayout,
  type FloatingPanelLimits,
} from "./floatingPanelGeometry";
import {
  floatingPanelBodyVariants,
  floatingPanelDockPreviewVariants,
  floatingPanelVariants,
} from "./floatingPanelVariants";
import { useFloatingPanelGesture } from "./useFloatingPanelGesture";
import { useViewportSize } from "./useViewportSize";

/** What Escape does while focus is inside the panel. */
export type FloatingPanelEscapeAction = "minimize" | "close" | "none";

export interface FloatingPanelLabels extends FloatingPanelDockMenuLabels {
  minimize: string;
  restore: string;
  close: string;
  /** The separator that changes the width. */
  resizeWidth: string;
  /** The separator that changes the height. */
  resizeHeight: string;
}

const DEFAULT_FLOATING_PANEL_LABELS: FloatingPanelLabels = {
  minimize: "Minimize panel",
  restore: "Restore panel",
  close: "Close panel",
  resizeWidth: "Resize panel width",
  resizeHeight: "Resize panel height",
  position: "Panel position",
  float: "Float",
  dockLeft: "Dock left",
  dockRight: "Dock right",
  dockBottom: "Dock bottom",
};

const ALL_DOCKS: readonly FloatingPanelDockSide[] = ["left", "right", "bottom"];

export interface FloatingPanelProps {
  /** Renders the panel; `false` removes it (an uncontrolled layout is kept for the next open). */
  open: boolean;
  /** The close button, and Escape with `escapeAction="close"`. */
  onClose: () => void;
  /** Header text; it names the panel unless `ariaLabel` is set. */
  title: ReactNode;
  /** Accessible name instead of the title. */
  ariaLabel?: string;
  /** Header buttons before minimize and close, such as a menu or "New chat". */
  actions?: ReactNode;
  /** The body: a flex column the content fills (for example `ChatThread` and `ChatComposer`). */
  children: ReactNode;
  /** Controlled layout; pair it with `onLayoutChange`. */
  layout?: FloatingPanelLayout;
  /** Initial layout when uncontrolled; missing fields take the defaults (380 x 560, floating). */
  defaultLayout?: Partial<FloatingPanelLayout>;
  /**
   * Called once per change: a move or a resize when it ends, a dock, minimize and restore. Store
   * the layout to restore the panel later. Keeping the panel inside a smaller viewport changes
   * nothing here: the panel returns to its layout when there is room again.
   */
  onLayoutChange?: (layout: FloatingPanelLayout) => void;
  /** Smallest size in pixels; a smaller viewport wins. */
  minWidth?: number;
  minHeight?: number;
  /** Largest size in pixels; the viewport caps it too. */
  maxWidth?: number;
  maxHeight?: number;
  /**
   * Edges a drag or the position menu can dock the panel to (all three by default; `[]` keeps it
   * floating and hides the menu while it floats).
   */
  docks?: readonly FloatingPanelDockSide[];
  /** How near an edge the pointer docks the panel when a drag ends, in pixels. */
  snapDistance?: number;
  /** Escape inside the panel minimizes it (default), closes it, or does nothing. */
  escapeAction?: FloatingPanelEscapeAction;
  /** Element focused when the panel opens; without it focus stays where it is. */
  initialFocusRef?: RefObject<HTMLElement | null>;
  /**
   * When the panel closes with focus inside it, focus the element that had focus before it
   * opened.
   */
  restoreFocus?: boolean;
  labels?: Partial<FloatingPanelLabels>;
}

/** `useSyncExternalStore` subscription for a value that never changes after hydration. */
function subscribeToNothing() {
  return () => {};
}

function initialLayout(defaults: Partial<FloatingPanelLayout> | undefined): FloatingPanelLayout {
  return {
    position: defaults?.position ?? DEFAULT_FLOATING_PANEL_LAYOUT.position,
    size: defaults?.size ?? DEFAULT_FLOATING_PANEL_LAYOUT.size,
    dock: defaults?.dock ?? DEFAULT_FLOATING_PANEL_LAYOUT.dock,
    minimized: defaults?.minimized ?? DEFAULT_FLOATING_PANEL_LAYOUT.minimized,
  };
}

/**
 * A non-modal floating surface over the page, such as an assistant chat: no backdrop, and the
 * page stays usable. Drag the header to move it; released with the pointer near the left, right
 * or bottom viewport edge it docks there (an outline shows where), anywhere else it floats. The
 * header's position menu docks it or floats it again without a drag (keyboard and single click).
 * Resize it from its sides and bottom corners (a docked panel from its inner edge) between the
 * min and max size; it always stays inside the viewport, also when the window shrinks, and
 * inside the app bars of `OverlayInsetsProvider`. Minimize collapses it to the header (a click
 * on the header restores it), with the content kept mounted.
 *
 * `role="dialog"` with `aria-modal="false"`, named by the title. Escape inside it minimizes or
 * closes it (`escapeAction`); during a move or a resize, Escape anywhere cancels it. The header
 * buttons, the position menu and the resize separators work from the keyboard. The panel renders
 * through a portal into `document.body` (inside a `Dialog`, into the dialog).
 */
export function FloatingPanel({
  open,
  onClose,
  title,
  ariaLabel,
  actions,
  children,
  layout,
  defaultLayout,
  onLayoutChange,
  minWidth = 300,
  minHeight = 240,
  maxWidth = 960,
  maxHeight = 1200,
  docks = ALL_DOCKS,
  snapDistance = 24,
  escapeAction = "minimize",
  initialFocusRef,
  restoreFocus = false,
  labels,
}: FloatingPanelProps) {
  const text: FloatingPanelLabels = { ...DEFAULT_FLOATING_PANEL_LABELS, ...labels };
  const titleId = useId();
  const bodyId = useId();
  const panelRef = useRef<HTMLDivElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const minimizeButtonRef = useRef<HTMLButtonElement>(null);
  /** The element `restoreFocus` returns focus to. */
  const returnFocusRef = useRef<HTMLElement | null>(null);
  const portalTarget = useContext(PortalContainerContext);
  const insets = useContext(OverlayInsetsContext);
  const isClient = useSyncExternalStore(
    subscribeToNothing,
    () => true,
    () => false,
  );
  const viewport = useViewportSize();
  const [uncontrolledLayout, setUncontrolledLayout] = useState(() => initialLayout(defaultLayout));
  const current = layout ?? uncontrolledLayout;

  const bounds: FloatingPanelBounds = {
    left: insets.left ?? 0,
    top: insets.top ?? 0,
    right: viewport.width - (insets.right ?? 0),
    bottom: viewport.height - (insets.bottom ?? 0),
  };
  const limits: FloatingPanelLimits = { minWidth, minHeight, maxWidth, maxHeight };
  const shown = floatingPanelRect(current, bounds, limits);
  const range = floatingPanelSizeRange(limits, bounds);

  const commit = (next: FloatingPanelLayout) => {
    if (layout === undefined) setUncontrolledLayout(next);
    onLayoutChange?.(next);
  };

  const setMinimized = (minimized: boolean) => {
    if (minimized === current.minimized) return;
    // The body turns inert: focus inside it moves to the restore button instead of the page.
    if (minimized && bodyRef.current?.contains(document.activeElement)) {
      minimizeButtonRef.current?.focus();
    }
    commit({ ...current, minimized });
  };

  const setDock = (dock: FloatingPanelDock) => {
    if (dock !== current.dock) commit({ ...current, dock });
  };

  const gesture = useFloatingPanelGesture({
    layout: current,
    shown,
    bounds,
    limits,
    docks,
    snapDistance,
    onCommit: commit,
    onHeaderClick: () => {
      if (current.minimized) setMinimized(false);
    },
  });
  const view = gesture.view;
  const moving = view !== null && view.kind === "move";
  const rect = view === null ? shown : view.rect;
  const previewDock = view === null ? null : view.dock;
  const preview =
    previewDock === null
      ? null
      : floatingPanelRect({ ...current, dock: previewDock }, bounds, limits);

  useEffect(() => {
    const panel = panelRef.current;
    if (!open || panel === null) return;
    // A StrictMode re-run finds focus inside the panel already and keeps the saved element.
    const active = document.activeElement;
    if (active instanceof HTMLElement && !panel.contains(active)) returnFocusRef.current = active;
    initialFocusRef?.current?.focus();
    return () => {
      // Closed or unmounted: the panel has left the document (a StrictMode re-run keeps it).
      if (panel.isConnected) return;
      const target = returnFocusRef.current;
      returnFocusRef.current = null;
      if (!restoreFocus || target === null || !target.isConnected) return;
      const focused = document.activeElement;
      if (focused === null || focused === document.body) target.focus();
    };
  }, [open, isClient, initialFocusRef, restoreFocus]);

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== "Escape" || event.defaultPrevented || event.nativeEvent.isComposing) return;
    // Keys from portalled content (a menu opened from the panel) belong to that content.
    const target = event.target;
    if (!(target instanceof Node) || !event.currentTarget.contains(target)) return;
    switch (escapeAction) {
      case "minimize":
        if (current.minimized) return;
        event.preventDefault();
        setMinimized(true);
        return;
      case "close":
        event.preventDefault();
        onClose();
        return;
      case "none":
        return;
    }
  };

  if (!open || !isClient) return null;

  return createPortal(
    <>
      {preview !== null ? (
        <div
          aria-hidden="true"
          className={floatingPanelDockPreviewVariants()}
          style={{
            transform: `translate3d(${preview.x}px, ${preview.y}px, 0)`,
            width: preview.width,
            height: preview.height,
          }}
        />
      ) : null}
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="false"
        aria-label={ariaLabel}
        aria-labelledby={ariaLabel === undefined ? titleId : undefined}
        tabIndex={-1}
        className={floatingPanelVariants({ moving: view !== null })}
        style={{
          transform: `translate3d(${rect.x}px, ${rect.y}px, 0)`,
          width: rect.width,
          height: rect.height,
        }}
        onKeyDown={handleKeyDown}
      >
        <FloatingPanelHeader
          title={title}
          titleId={titleId}
          actions={actions}
          dockMenu={
            docks.length > 0 || current.dock !== "floating" ? (
              <FloatingPanelDockMenu
                dock={current.dock}
                docks={docks}
                labels={text}
                onDockChange={setDock}
              />
            ) : null
          }
          minimized={current.minimized}
          moving={moving}
          bodyId={bodyId}
          minimizeLabel={text.minimize}
          restoreLabel={text.restore}
          closeLabel={text.close}
          onToggleMinimized={() => setMinimized(!current.minimized)}
          onClose={onClose}
          drag={gesture.header}
          minimizeButtonRef={minimizeButtonRef}
        />
        <div
          ref={bodyRef}
          id={bodyId}
          inert={current.minimized}
          className={floatingPanelBodyVariants({ minimized: current.minimized })}
        >
          {children}
        </div>
        {/* While moved, a docked panel already floats under the pointer: no handles. */}
        {moving
          ? null
          : floatingPanelResizeHandles(current.dock, current.minimized).map(
              ({ edge, keyboard }) => {
                const vertical = floatingPanelResizeOrientation(edge) === "vertical";
                return (
                  <FloatingPanelResizeHandle
                    key={edge}
                    edge={edge}
                    active={view !== null && view.edge === edge}
                    drag={gesture.resize(edge)}
                    keyboard={
                      keyboard
                        ? {
                            label: vertical ? text.resizeWidth : text.resizeHeight,
                            value: vertical ? rect.width : rect.height,
                            min: vertical ? range.minWidth : range.minHeight,
                            max: vertical ? range.maxWidth : range.maxHeight,
                            onKeyDown: (event) => gesture.resizeByKey(edge, event),
                          }
                        : undefined
                    }
                  />
                );
              },
            )}
      </div>
    </>,
    portalTarget ?? document.body,
  );
}

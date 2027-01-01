"use client";

import {
  useContext,
  useEffect,
  useEffectEvent,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";

import { OverlayInsetsContext } from "../../context/OverlayInsetsContext";
import { PortalContainerContext } from "../../context/PortalContainerContext";
import { publishSpotlightPlace } from "../../context/spotlightPlaceStore";
import { useMediaQuery } from "../../hooks/useMediaQuery";
import { useVisualViewportBounds } from "../../hooks/useVisualViewportBounds";
import { SpotlightHint, type SpotlightLabels } from "./SpotlightHint";
import {
  spotlightDockPosition,
  spotlightHintPosition,
  spotlightRing,
  type SpotlightRect,
} from "./spotlightPlacement";
import { spotlightRingVariants, spotlightVariants } from "./spotlightVariants";

const DEFAULT_SPOTLIGHT_LABELS: SpotlightLabels = {
  region: "Guide step",
  next: "Next",
  back: "Back",
  done: "Done",
  end: "End",
  close: "Close",
};

const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

/**
 * What the Spotlight frames: an element, or a place the app computes in viewport px (for
 * example a chart point or a drawing). A getter is read every frame, so the ring follows
 * scrolling and zooming; it returns null while the place cannot be shown.
 */
export type SpotlightTarget = HTMLElement | (() => SpotlightRect | null);

export interface SpotlightProps {
  /** The element or place to frame; `null` shows nothing. */
  target: SpotlightTarget | null;
  /** The step text in the hint bubble, for example a guide step. */
  hint?: ReactNode;
  /** A short label above the hint, for example "Step 2 of 4" or "2/4". */
  step?: ReactNode;
  /**
   * A field that only the user may touch, such as a key or a password: the ring frames it and no
   * hint bubble shows.
   */
  secret?: boolean;
  /** Shows Next in the bubble. */
  onNext?: () => void;
  /** Shows Back in the bubble (a tour after its first stop). */
  onBack?: () => void;
  /** Shows Done in the bubble (the last step). */
  onDone?: () => void;
  /** Shows End in the bubble: leaves a tour before its last stop. */
  onEnd?: () => void;
  /** Shows a close button; Escape inside the bubble calls it too. */
  onClose?: () => void;
  labels?: Partial<SpotlightLabels>;
  /**
   * The bubble while the target has no place (gone, no size, or its getter returns null): `hide`
   * (the default) hides it with the ring; `dock` hides only the ring and keeps the bubble, with
   * its hint and all its buttons, at the bottom left corner of the viewport (inside the app's
   * fixed bars and the visual viewport), until the target shows again and it goes back beside
   * the ring. A secret target has no bubble either way.
   */
  whenHidden?: "hide" | "dock";
}

/** `useSyncExternalStore` subscription for a value that never changes after hydration. */
function subscribeToNothing() {
  return () => {};
}

/** Writes a box's place and size straight to its element: it follows the target every frame. */
function placeBox(
  element: HTMLElement,
  left: number,
  top: number,
  width?: number,
  height?: number,
) {
  element.style.transform = `translate3d(${left}px, ${top}px, 0)`;
  if (width !== undefined) element.style.width = `${width}px`;
  if (height !== undefined) element.style.height = `${height}px`;
}

/** The target's rect now; null while it is gone, has no size, or its getter has no place. */
function readTarget(target: SpotlightTarget): SpotlightRect | null {
  if (typeof target === "function") return target();
  if (!target.isConnected) return null;
  const rect = target.getBoundingClientRect();
  return rect.width > 0 || rect.height > 0 ? rect : null;
}

/**
 * Points the user at one element or place: an emerald ring around it and, beside it, a hint
 * bubble with the step text and the step's buttons (Back, Next, Done, End, close). The ring
 * follows the target every frame (scrolling, a moving window, a resize, a zoomed chart) and
 * hides while the target is gone or has no size; the bubble sits below the target, or above it
 * without room, inside the viewport, the app's fixed bars and the visual viewport (above a soft
 * keyboard). The bubble hides with the ring, or with `whenHidden="dock"` waits at the bottom left
 * corner of that room with its buttons. An element is scrolled into view when it becomes the
 * target. The ring never takes the pointer, so the element stays usable; nothing takes focus.
 * The ring and bubble rects are published to `spotlightPlaceStore`, so the assistant's column
 * keeps clear of them.
 *
 * Render it inside `AssistantLayer`, so it shows above drawers and inside an open dialog. It
 * renders into the nearest kit portal container (`document.body` outside one, above the page at
 * the layer's z order; inside a container it keeps the container's order). It fades in, at once
 * with reduced motion. Square corners.
 */
export function Spotlight({
  target,
  hint,
  step,
  secret = false,
  onNext,
  onBack,
  onDone,
  onEnd,
  onClose,
  labels,
  whenHidden = "hide",
}: SpotlightProps) {
  const text: SpotlightLabels = { ...DEFAULT_SPOTLIGHT_LABELS, ...labels };
  const container = useContext(PortalContainerContext);
  const insets = useContext(OverlayInsetsContext);
  const visual = useVisualViewportBounds();
  const isClient = useSyncExternalStore(
    subscribeToNothing,
    () => true,
    () => false,
  );
  const reducedMotion = useMediaQuery(REDUCED_MOTION_QUERY, false);
  const [owner] = useState(() => Symbol("spotlight"));
  const ringRef = useRef<HTMLDivElement>(null);
  const hintRef = useRef<HTMLElement>(null);
  /** The latest target: a getter may be a new function every render without restarting. */
  const targetRef = useRef(target);
  const element = target === null || typeof target === "function" ? null : target;
  const kind = target === null ? "none" : element === null ? "place" : "element";
  const showHint = !secret && target !== null;

  useLayoutEffect(() => {
    targetRef.current = target;
  });

  const scrollToTarget = useEffectEvent((node: HTMLElement) => {
    node.scrollIntoView({
      block: "nearest",
      inline: "nearest",
      behavior: reducedMotion ? "auto" : "smooth",
    });
  });
  useEffect(() => {
    if (element !== null) scrollToTarget(element);
  }, [element]);

  // Placed before the first paint, then every frame while something moved; a hidden tab pauses
  // the frames.
  useLayoutEffect(() => {
    if (kind === "none" || !isClient) return;
    let frame = 0;
    let last = "";
    const follow = () => {
      frame = window.requestAnimationFrame(follow);
      const ring = ringRef.current;
      const current = targetRef.current;
      if (ring === null || current === null) return;
      const bubble = hintRef.current;
      const rect = readTarget(current);
      const viewport = document.documentElement;
      const key = [
        rect === null ? "none" : `${rect.left},${rect.top},${rect.right},${rect.bottom}`,
        viewport.clientWidth,
        viewport.clientHeight,
        bubble?.offsetWidth ?? 0,
        bubble?.offsetHeight ?? 0,
      ].join(",");
      if (key === last) return;
      last = key;

      ring.toggleAttribute("data-hidden", rect === null);
      const box = rect === null ? null : spotlightRing(rect);
      if (box !== null) {
        placeBox(ring, box.left, box.top, box.right - box.left, box.bottom - box.top);
      }
      // While the target has no place, a hiding bubble goes with the ring and a docking one stays.
      const hideBubble = box === null && whenHidden === "hide";
      bubble?.toggleAttribute("data-hidden", hideBubble);
      if (bubble === null || hideBubble) {
        publishSpotlightPlace(owner, box === null ? null : { ring: box, hint: null });
        return;
      }
      const bounds: SpotlightRect = {
        left: insets.left ?? 0,
        top: Math.max(insets.top ?? 0, visual.top),
        right: viewport.clientWidth - (insets.right ?? 0),
        bottom: viewport.clientHeight - Math.max(insets.bottom ?? 0, visual.bottom),
      };
      const width = bubble.offsetWidth;
      const height = bubble.offsetHeight;
      const at =
        box === null
          ? spotlightDockPosition(height, bounds)
          : spotlightHintPosition(box, width, height, bounds);
      placeBox(bubble, at.x, at.y);
      const hintBox: SpotlightRect = {
        left: at.x,
        top: at.y,
        right: at.x + width,
        bottom: at.y + height,
      };
      publishSpotlightPlace(
        owner,
        box === null ? { ring: null, hint: hintBox } : { ring: box, hint: hintBox },
      );
    };
    follow();
    return () => {
      window.cancelAnimationFrame(frame);
      publishSpotlightPlace(owner, null);
    };
  }, [kind, element, isClient, insets, visual, showHint, whenHidden, owner]);

  if (target === null || !isClient) return null;

  return createPortal(
    <div className={spotlightVariants({ layer: container === null ? "body" : "contained" })}>
      <div ref={ringRef} aria-hidden="true" className={spotlightRingVariants()} />
      {showHint ? (
        <SpotlightHint
          ref={hintRef}
          step={step}
          hint={hint}
          onNext={onNext}
          onBack={onBack}
          onDone={onDone}
          onEnd={onEnd}
          onClose={onClose}
          labels={text}
        />
      ) : null}
    </div>,
    container ?? document.body,
  );
}

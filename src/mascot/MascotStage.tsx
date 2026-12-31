"use client";

import { useCallback, useEffect, useRef, useSyncExternalStore } from "react";
import type { ContextMenuPoint } from "../components/ContextMenu/ContextMenu";
import type { MascotDefinition } from "./engine/characterTypes";
import type { MascotMenuSource, MascotSpot } from "./engine/types";
import { MascotSpeechBubble } from "./MascotSpeechBubble";
import {
  mascotHandleVariants,
  mascotLayerVariants,
  mascotStageHandleVariants,
  mascotStageVariants,
} from "./mascotVariants";
import { useMascotRuntime } from "./useMascotRuntime";

const NO_OP = (): void => undefined;

export interface MascotStageProps {
  /**
   * The mascot to draw (for example the drone from `MASCOT_LOADERS.drone`); null
   * draws nothing until it is there.
   */
  mascot: MascotDefinition | null;
  /** A click (a quick press without moving) on the drawn mascot. */
  onActivate: () => void;
  /** Hover intent, a right-click or a long press on the drawn mascot asks for the menu. */
  onMenu: (point: ContextMenuPoint, source: MascotMenuSource) => void;
  /**
   * The drag gesture ended with a drop at `spot`, for UI reactions (for example closing the
   * menu). The same drop reaches `MascotProvider`'s `onRestSpotChange`, the one place to keep
   * and persist the rest spot; do not persist it here too.
   */
  onDragEnd: (spot: MascotSpot) => void;
  /** The pointer left the mascot and the menu after a hover opened the menu. */
  onHoverEnd?: () => void;
}

/**
 * The drawn mascot: its canvas and, in home mode, a pointer handle that follows the drawn body.
 * Only the handle takes the pointer, so the page around the mascot stays usable. Render it inside
 * `AssistantLayer` (home mode); mounting it starts the runtime (loop, layout tracking, the
 * character), unmounting releases everything.
 */
export function MascotStage({
  mascot,
  onActivate,
  onMenu,
  onDragEnd,
  onHoverEnd,
}: MascotStageProps) {
  const runtime = useMascotRuntime();
  const layerRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const ui = useSyncExternalStore(
    runtime.ui.subscribe,
    runtime.ui.getSnapshot,
    runtime.ui.getServerSnapshot,
  );
  const free = ui.mode === "free";

  // The runtime positions these elements every frame without re-rendering.
  const bubbleRef = useCallback(
    (node: HTMLDivElement | null) => runtime.bindBubble(node),
    [runtime],
  );
  const handleRef = useCallback(
    (node: HTMLDivElement | null) => runtime.bindHandle(node),
    [runtime],
  );
  const stageHandleRef = useCallback(
    (node: HTMLDivElement | null) => runtime.bindStageHandle(node),
    [runtime],
  );

  useEffect(() => {
    runtime.setStageHandlers({ onActivate, onMenu, onDragEnd, onHoverEnd: onHoverEnd ?? NO_OP });
    return () => runtime.setStageHandlers(null);
  }, [runtime, onActivate, onMenu, onDragEnd, onHoverEnd]);

  useEffect(() => {
    runtime.setDefinition(mascot);
  }, [runtime, mascot]);

  useEffect(() => {
    const layer = layerRef.current;
    const stage = stageRef.current;
    if (layer === null || stage === null) return undefined;
    return runtime.mount(layer, stage);
  }, [runtime]);

  return (
    <div
      ref={layerRef}
      className={mascotLayerVariants({ mode: free ? "free" : "home" })}
      data-mascot={mascot?.id}
      data-mascot-renderer={ui.renderer}
    >
      <div ref={stageRef} className={mascotStageVariants()} />
      {free ? (
        <div ref={handleRef} className={mascotHandleVariants()} aria-hidden="true" />
      ) : (
        <div
          ref={stageHandleRef}
          className={mascotStageHandleVariants()}
          aria-hidden="true"
          tabIndex={-1}
          data-shown="false"
        />
      )}
      {free && ui.bubble ? (
        <MascotSpeechBubble
          key={ui.bubble.id}
          ref={bubbleRef}
          bubble={ui.bubble}
          labels={runtime.getLabels()}
        />
      ) : null}
    </div>
  );
}

"use client";

import { useSyncExternalStore } from "react";

/**
 * The layout-viewport pixels the visual viewport hides, px: `top` above it (`offsetTop`) and
 * `bottom` below it (`innerHeight − offsetTop − height`), such as the part a phone's soft
 * keyboard covers, also while the page scrolls under it.
 */
export interface VisualViewportBounds {
  top: number;
  bottom: number;
}

const NONE: VisualViewportBounds = { top: 0, bottom: 0 };
let snapshot: VisualViewportBounds = NONE;

function subscribe(onChange: () => void): () => void {
  const viewport = window.visualViewport;
  window.addEventListener("resize", onChange);
  viewport?.addEventListener("resize", onChange);
  viewport?.addEventListener("scroll", onChange);
  return () => {
    window.removeEventListener("resize", onChange);
    viewport?.removeEventListener("resize", onChange);
    viewport?.removeEventListener("scroll", onChange);
  };
}

/** The current bounds; the same object until a value changes. */
function read(): VisualViewportBounds {
  const viewport = window.visualViewport;
  if (viewport === null || viewport === undefined) return NONE;
  const top = Math.max(0, Math.round(viewport.offsetTop));
  const bottom = Math.max(0, Math.round(window.innerHeight - viewport.offsetTop - viewport.height));
  if (snapshot.top !== top || snapshot.bottom !== bottom) snapshot = { top, bottom };
  return snapshot;
}

function readOnServer(): VisualViewportBounds {
  return NONE;
}

/**
 * What the visual viewport hides of the layout viewport at its top and bottom (see
 * `VisualViewportBounds`), following its resize and scroll. Fixed surfaces subtract it from
 * their bounds so they stay above a soft keyboard. `{ top: 0, bottom: 0 }` on the server, in
 * the hydrating render and without the Visual Viewport API. Re-renders only when a value
 * changes.
 */
export function useVisualViewportBounds(): VisualViewportBounds {
  return useSyncExternalStore(subscribe, read, readOnServer);
}

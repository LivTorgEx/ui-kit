"use client";

import { useSyncExternalStore } from "react";

/** The viewport's client size in CSS pixels (without classic scrollbars). */
export interface ViewportSize {
  readonly width: number;
  readonly height: number;
}

const SERVER_VIEWPORT: ViewportSize = { width: 0, height: 0 };

// One measured snapshot for every panel. It is read once and then only on `resize`, never while
// a panel renders, so a gesture's re-renders force no layout.
let snapshot: ViewportSize = SERVER_VIEWPORT;

function measure() {
  const root = document.documentElement;
  const width = root.clientWidth;
  const height = root.clientHeight;
  if (width !== snapshot.width || height !== snapshot.height) snapshot = { width, height };
}

function subscribe(onChange: () => void) {
  const update = () => {
    measure();
    onChange();
  };
  // The viewport may have changed while no panel listened; React reads the snapshot again after
  // subscribing.
  measure();
  window.addEventListener("resize", update);
  return () => window.removeEventListener("resize", update);
}

function getSnapshot() {
  if (snapshot === SERVER_VIEWPORT) measure();
  return snapshot;
}

function getServerSnapshot() {
  return SERVER_VIEWPORT;
}

/** The viewport size, updated on window resize. `{ 0, 0 }` on the server. */
export function useViewportSize(): ViewportSize {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

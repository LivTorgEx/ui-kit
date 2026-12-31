"use client";

import { useSyncExternalStore } from "react";

/** Refresh interval of the countdown clock. */
const TICK_MS = 1_000;

const listeners = new Set<() => void>();
let current = Date.now();
let intervalId: ReturnType<typeof setInterval> | undefined;

function tick() {
  current = Date.now();
  listeners.forEach((listener) => listener());
}

// One interval serves every countdown: it starts with the first and stops after the last. A
// background tab slows the interval down, so the clock also refreshes when the tab shows again.
function subscribe(listener: () => void) {
  listeners.add(listener);
  if (intervalId === undefined) {
    intervalId = setInterval(tick, TICK_MS);
    document.addEventListener("visibilitychange", tick);
  }
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0 && intervalId !== undefined) {
      clearInterval(intervalId);
      intervalId = undefined;
      document.removeEventListener("visibilitychange", tick);
    }
  };
}

function subscribeNever() {
  return () => {};
}

function getSnapshot() {
  // Without a running interval nothing refreshes the clock, so refresh it when it is older than
  // one tick. The value stays stable between ticks, as `useSyncExternalStore` requires.
  if (intervalId === undefined && Date.now() - current >= TICK_MS) current = Date.now();
  return current;
}

/**
 * Current time in epoch milliseconds, shared by every countdown and refreshed every second while
 * `live` is true (the 30 s `useNow` clock is too slow for a countdown).
 */
export function useSecondClock(live: boolean): number {
  return useSyncExternalStore(live ? subscribe : subscribeNever, getSnapshot, getSnapshot);
}

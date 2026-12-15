"use client";

import { useSyncExternalStore } from "react";

/** Refresh interval of the shared clock. */
const TICK_MS = 30_000;

const listeners = new Set<() => void>();
let current = Date.now();
let intervalId: ReturnType<typeof setInterval> | undefined;

function tick() {
  current = Date.now();
  listeners.forEach((listener) => listener());
}

// One interval serves every subscriber: it starts with the first and stops after the last.
function subscribe(listener: () => void) {
  listeners.add(listener);
  if (intervalId === undefined) intervalId = setInterval(tick, TICK_MS);
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0 && intervalId !== undefined) {
      clearInterval(intervalId);
      intervalId = undefined;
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
 * Current time in epoch milliseconds, shared by all callers and refreshed every 30 s while
 * `live` is true. Non-blocking: one `setInterval` and `useSyncExternalStore`, no locks.
 */
export function useNow(live: boolean): number {
  return useSyncExternalStore(live ? subscribe : subscribeNever, getSnapshot, getSnapshot);
}

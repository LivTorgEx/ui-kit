"use client";

import { useSyncExternalStore } from "react";
import type { SpotlightRect } from "../components/Spotlight/spotlightPlacement";
import { useMascotRuntime } from "./useMascotRuntime";

/**
 * Where the mascot rests, viewport px: the drawn body at the home slot or the user's spot, else
 * the home button. It never follows a flight; a drop moves it. The server render gives a zero
 * rect.
 */
export function useMascotAnchor(): SpotlightRect {
  const runtime = useMascotRuntime();
  return useSyncExternalStore(runtime.subscribeAnchor, runtime.getAnchor, runtime.getServerAnchor);
}

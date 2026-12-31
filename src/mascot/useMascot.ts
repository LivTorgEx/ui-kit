"use client";

import type { MascotApi } from "./engine/types";
import { useMascotRuntime } from "./useMascotRuntime";

/** The mascot's app API: pointAt, pointAtRect, goHome, getTarget, getStats. */
export function useMascot(): MascotApi {
  return useMascotRuntime();
}

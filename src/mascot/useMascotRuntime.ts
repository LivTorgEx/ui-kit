"use client";

import { use } from "react";
import { MascotContext } from "./MascotContext";
import type { MascotRuntime } from "./engine/mascotRuntime";

/** The provider's runtime (registry, world, the playground API); apps use `useMascot`. */
export function useMascotRuntime(): MascotRuntime {
  const runtime = use(MascotContext);
  if (runtime === null) throw new Error("Mascot hooks must be used inside MascotProvider");
  return runtime;
}

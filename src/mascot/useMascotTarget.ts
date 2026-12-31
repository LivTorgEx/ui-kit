"use client";

import { useCallback, useEffect, useRef, type RefCallback } from "react";
import type { MascotTargetOptions } from "./engine/types";
import { useMascotRuntime } from "./useMascotRuntime";

/**
 * Registers an element the mascot may point at; attach the returned ref to it. Unregistered
 * elements are never touched; `secret` ones are pointed at from a distance only.
 */
export function useMascotTarget(
  id: string,
  options: MascotTargetOptions = {},
): RefCallback<HTMLElement> {
  const runtime = useMascotRuntime();
  const optionsRef = useRef(options);
  useEffect(() => {
    optionsRef.current = options;
  });
  return useCallback(
    (element: HTMLElement | null) => {
      if (element === null) return undefined;
      return runtime.registry.register(id, element, () => optionsRef.current);
    },
    [runtime, id],
  );
}

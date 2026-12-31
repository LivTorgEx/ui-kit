import { useCallback, useEffect, useRef, type RefCallback } from "react";
import type { MascotTargetBehaviour } from "../engine/types";
import { useMascotRuntime } from "../useMascotRuntime";

/**
 * Registers a playground element with its full behaviour (pressable, draggable, secret); attach
 * the returned ref to it.
 */
export function useDemoTarget(
  id: string,
  options: MascotTargetBehaviour = {},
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

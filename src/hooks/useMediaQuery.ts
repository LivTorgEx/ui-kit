"use client";

import { useCallback, useSyncExternalStore } from "react";

/**
 * Whether the CSS media `query` matches, following changes (resize, rotation, a changed system
 * setting). The server render and the hydrating client render return `serverValue`, so markup
 * chosen by a query never mismatches; the next render has the real value.
 */
export function useMediaQuery(query: string, serverValue: boolean): boolean {
  const subscribe = useCallback(
    (onChange: () => void) => {
      const media = window.matchMedia(query);
      media.addEventListener("change", onChange);
      return () => media.removeEventListener("change", onChange);
    },
    [query],
  );
  const getSnapshot = useCallback(() => window.matchMedia(query).matches, [query]);
  const getServerSnapshot = useCallback(() => serverValue, [serverValue]);
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

import type { SpotlightRect } from "../components/Spotlight/spotlightPlacement";

/**
 * Where the shown `Spotlight` is, viewport px: its ring, and its hint bubble (null for a secret
 * target, which has no bubble); or only its docked bubble, with no ring, while a
 * `whenHidden="dock"` target has no place. Null while no Spotlight shows anything. The
 * assistant's `MascotColumn` reads it to keep clear of both.
 */
export type SpotlightPlace =
  | { ring: SpotlightRect; hint: SpotlightRect | null }
  | { ring: null; hint: SpotlightRect }
  | null;

/**
 * The place of the shown Spotlight. A module store like `modalSurfaceStore`, so every reader
 * sees it without a provider. One Spotlight shows at a time: the last one placed owns the place,
 * and only its owner clears it. It changes only from effects and animation frames, never on the
 * server.
 */
let place: SpotlightPlace = null;
let owner: symbol | null = null;
const listeners = new Set<() => void>();

function sameRect(a: SpotlightRect | null, b: SpotlightRect | null): boolean {
  if (a === null || b === null) return a === b;
  return a.left === b.left && a.top === b.top && a.right === b.right && a.bottom === b.bottom;
}

function samePlace(a: SpotlightPlace, b: SpotlightPlace): boolean {
  if (a === null || b === null) return a === b;
  return sameRect(a.ring, b.ring) && sameRect(a.hint, b.hint);
}

/**
 * Sets the place of the Spotlight `by`. Null clears it only when `by` placed the current one,
 * so a Spotlight that hides never clears the place of another that is shown.
 */
export function publishSpotlightPlace(by: symbol, next: SpotlightPlace): void {
  if (next === null && owner !== by) return;
  if (owner === by && samePlace(place, next)) return;
  owner = next === null ? null : by;
  place = next;
  listeners.forEach((listener) => listener());
}

export function subscribeSpotlightPlace(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** The current place; the same object until it changes. */
export function spotlightPlaceSnapshot(): SpotlightPlace {
  return place;
}

/** The server render and hydration: no Spotlight shows. */
export function serverSpotlightPlaceSnapshot(): SpotlightPlace {
  return null;
}

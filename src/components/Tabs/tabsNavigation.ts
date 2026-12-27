import type { TabsOrientation } from "./tabClasses";

/**
 * The index of the tab a key moves to in a list of `count` tabs, or `null` for any other key.
 * The arrows follow the orientation and wrap: Left/Right in a horizontal list, Up/Down in a
 * vertical one. Home and End go to the first and last tab.
 */
export function tabMoveIndex(
  key: string,
  orientation: TabsOrientation,
  current: number,
  count: number,
): number | null {
  const next = (current + 1) % count;
  const previous = (current - 1 + count) % count;
  switch (key) {
    case "ArrowRight":
      return orientation === "horizontal" ? next : null;
    case "ArrowLeft":
      return orientation === "horizontal" ? previous : null;
    case "ArrowDown":
      return orientation === "vertical" ? next : null;
    case "ArrowUp":
      return orientation === "vertical" ? previous : null;
    case "Home":
      return 0;
    case "End":
      return count - 1;
    default:
      return null;
  }
}

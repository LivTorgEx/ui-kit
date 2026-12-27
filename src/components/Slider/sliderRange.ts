/** The two thumbs of a range slider: `[from, to]`, with `from <= to`. */
export type SliderRangeValue = readonly [number, number];

/** One thumb of a range slider. */
export type SliderRangeThumb = "from" | "to";

/** A `[from, to]` pair in order, clamped to `[min, max]`. */
export function orderedRange(
  [first, second]: SliderRangeValue,
  min: number,
  max: number,
): SliderRangeValue {
  const clamp = (value: number) => Math.min(max, Math.max(min, value));
  return [clamp(Math.min(first, second)), clamp(Math.max(first, second))];
}

/**
 * The range after `thumb` moves to `position`. A thumb stops at the other one, so the thumbs
 * never cross. `null` when the range does not change.
 */
export function movedRange(
  [from, to]: SliderRangeValue,
  thumb: SliderRangeThumb,
  position: number,
): SliderRangeValue | null {
  const next: SliderRangeValue =
    thumb === "from" ? [Math.min(position, to), to] : [from, Math.max(position, from)];
  return next[0] === from && next[1] === to ? null : next;
}

/**
 * The thumb drawn on top, which takes the pointer where the thumbs meet: the one with more room
 * to move (the from thumb in the upper half of the track, else the to thumb).
 */
export function raisedThumb([from]: SliderRangeValue, min: number, max: number): SliderRangeThumb {
  return from >= min + (max - min) / 2 ? "from" : "to";
}

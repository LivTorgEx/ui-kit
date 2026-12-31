import { smoothstep } from "./bullMath";

/** Letters in flight at once, and the time one takes to rise and fade, s. */
export const LETTER_COUNT = 3;
const CYCLE = 2.4;
/** Opacity of a letter at the top of its fade. */
const LETTER_ALPHA = 0.85;

/**
 * The sleeping "z z z" relative to the head: they drift out from beside the head and rise while
 * Bull sits in standby, and vanish the moment it stops (a grab, a command), so they never hang
 * in the air where Bull used to be. Allocation free.
 */
export class BullSleepLetters {
  /**
   * Writes the letters for the head top at (`x`, `y`) canvas CSS px (y down); `size` is Bull's
   * height in CSS px, `side` the drift direction (-1 left, 1 right). `out` gets per letter its
   * centre x, y (canvas CSS px), em size (CSS px) and clockwise tilt (rad); `alpha` its opacity.
   */
  write(
    out: Float64Array,
    alpha: Float32Array,
    clock: number,
    x: number,
    y: number,
    size: number,
    side: number,
  ): number {
    for (let i = 0; i < LETTER_COUNT; i += 1) {
      const t = (clock / CYCLE + i / LETTER_COUNT) % 1;
      // Out to the side at head height, starting past the horn tip, rising only in the second
      // half: they stay under the bottom of the speech bubble over the head (also one pushed
      // sideways by a viewport edge) until they are past its side.
      const rise = Math.max(0, t - 0.5);
      const k = i * 4;
      out[k] = x + side * (0.42 + 0.5 * t) * size;
      out[k + 1] = y - (0.9 * rise * rise - 0.08) * size + Math.sin(t * 7 + i) * 0.012 * size;
      out[k + 2] = (0.1 + 0.08 * t) * size;
      out[k + 3] = side * (0.25 - 0.15 * t);
      alpha[i] = smoothstep(0, 0.15, t) * (1 - smoothstep(0.65, 1, t)) * LETTER_ALPHA;
    }
    return LETTER_COUNT;
  }
}

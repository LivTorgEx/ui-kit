import type { MascotDefinition } from "../engine/characterTypes";
import { clamp } from "../engine/math";
import {
  BULL_DEFAULT_HEIGHT_PX,
  BULL_HEIGHT,
  BULL_MAX_HEIGHT_PX,
  BULL_MIN_HEIGHT_PX,
} from "./constants";
import { MascotWebglView } from "../engine/webgl/webglView";
import { BullCharacter } from "./bullCharacter";
import { BULL_PROGRAM } from "./bullShader";
import { BullView } from "./bullView";

export interface BullMascotOptions {
  readonly id: string;
  readonly label: string;
  /** On-screen height, CSS px (120–240); the world scale follows from Bull's real 0.45 m. */
  readonly heightPx: number;
}

/**
 * A Bull definition for `MascotProvider`. Create it once at module level: a new object
 * identity is a new mascot, and the provider swaps to it in place. Bull draws with WebGL2 on the
 * shared core: without it `create` returns null and the kit's static fallback shows; commands
 * still resolve.
 */
export function createBullMascot(options: BullMascotOptions): MascotDefinition {
  const heightPx = clamp(options.heightPx, BULL_MIN_HEIGHT_PX, BULL_MAX_HEIGHT_PX);
  const pxPerMeter = heightPx / BULL_HEIGHT;
  return {
    id: options.id,
    label: options.label,
    pxPerMeter,
    create: (host) => {
      const view = MascotWebglView.create(host, BULL_PROGRAM);
      if (view === null) return null;
      return new BullCharacter(host, new BullView(host, view), pxPerMeter);
    },
  };
}

/** Bull at its default 150 px. */
export const bullMascot: MascotDefinition = createBullMascot({
  id: "bull",
  label: "Bull",
  heightPx: BULL_DEFAULT_HEIGHT_PX,
});

/** Bull at 220 px, near the top of the sizes the art is tuned for. */
export const bullLargeMascot: MascotDefinition = createBullMascot({
  id: "bull-large",
  label: "Bull (large)",
  heightPx: 220,
});

import type { MascotRenderStats } from "../engine/characterTypes";
import type { BullParticles } from "./bullParticles";
import type { BullPose } from "./bullPose";

/** What the character hands the view each frame (world metres, y up). */
export class BullFrame {
  /** The root (roll pivot) and the screen-plane turn around it. */
  rootX = 0;
  rootY = 0;
  roll = 0;
  /** Sideways screen shake, CSS px. */
  tremble = 0;
  /** Height of the surface under Bull (NaN for none) and the shadow strength there, 0..1. */
  shadowY = Number.NaN;
  shadowAlpha = 0;
  /** Sleep letters on, their animation clock and the side they drift to. */
  sleeping = false;
  letterClock = 0;
  letterSide = 1;
}

/**
 * What draws Bull: the WebGL canvas that follows it. The character drives it once per rendered
 * frame; the silhouette of the last frame answers the pointer and the head top anchors the
 * speech bubble (viewport CSS px).
 */
export interface BullDisplay {
  render(pose: BullPose, frame: BullFrame, particles: BullParticles): void;
  hitTest(x: number, y: number): boolean;
  headX(): number;
  headY(): number;
  readStats(out: MascotRenderStats): void;
  dispose(): void;
}

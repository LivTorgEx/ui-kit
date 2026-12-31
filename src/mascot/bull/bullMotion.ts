import type { MascotState } from "../engine/types";

/** What Bull's body is doing; picks the base pose. */
export type BullActivity =
  | "stand"
  | "walk"
  | "run"
  | "crouch"
  | "air"
  | "held"
  | "tumble"
  | "getup"
  | "dizzy"
  | "stomp"
  | "tap"
  | "butt"
  | "grip"
  | "carry"
  | "point"
  | "sit"
  | "wake";

/** A short reaction on top of the activity. */
export type BullReaction = "none" | "cheer" | "refuse" | "poke";

/**
 * What the body and the behaviour tell the animator each step, in SI units (m, m/s, y up).
 * One instance is filled in place every step.
 */
export class BullMotion {
  activity: BullActivity = "stand";
  mood: MascotState = "idle";
  reaction: BullReaction = "none";
  /** 0..1 progress of the reaction. */
  reactionProgress = 0;
  vx = 0;
  vy = 0;
  /** Desired facing: -1 left, 0 toward the viewer, 1 right. */
  facing = 0;
  /** 0..1 progress of timed activities (stomp, tap, getup, wake; a butt: 1 once it hit). */
  progress = 0;
  /** From the head to what Bull looks at, m. */
  look = false;
  lookX = 0;
  lookY = 0;
  /** From the shoulder to what the hooves point at or hold, m. */
  point = false;
  pointX = 0;
  pointY = 0;
  talking = false;
  /** Sitting on an element edge with the legs hanging over it (else on the floor). */
  dangle = false;
  /** Downward speed of a landing in this step, m/s (0 without one). */
  landed = 0;
  /** Thrown, the body rolls, slides or lies on a surface (the limbs fold in against it). */
  touching = false;
}

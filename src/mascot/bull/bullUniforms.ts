import type { WebglUniformNames, WebglUniforms } from "../engine/webgl/webglUniforms";
import { STAR_COUNT } from "./bullModel";
import { MAX_PARTICLES } from "./bullParticles";
import { LETTER_COUNT } from "./bullSleepLetters";

/** Tail slots: the joints (root to end, with each segment's radius), the tassel, a bound. */
export const TAIL_JOINTS = 5;
export const TAIL_TASSEL = TAIL_JOINTS;
export const TAIL_BOUND = TAIL_JOINTS + 1;
export const TAIL_SLOTS = TAIL_JOINTS + 2;
/** Front legs: the left leg end and hoof, then the right leg end and hoof. */
export const ARM_SLOTS = 4;
/** Particle paints and opacities, four particles per vector. */
export const TONE_SLOTS = MAX_PARTICLES / 4;

export type BullVec4Uniform =
  | "u_view"
  | "u_rootOrigin"
  | "u_body"
  | "u_ears"
  | "u_horns"
  | "u_legs"
  | "u_arms"
  | "u_tail"
  | "u_eyes"
  | "u_style"
  | "u_fx"
  | "u_stars"
  | "u_sweat"
  | "u_shadow"
  | "u_letters"
  | "u_letterAlpha"
  | "u_particle"
  | "u_particleTone";

export type BullVec3Uniform =
  | "u_long"
  | "u_short"
  | "u_volume"
  | "u_funding"
  | "u_brand"
  | "u_foreground";

/** View -> model (root frame), and body -> head (the head's turn around the neck). */
export type BullMat3Uniform = "u_root" | "u_head";

export const BULL_UNIFORM_NAMES: WebglUniformNames<
  BullVec4Uniform,
  BullVec3Uniform,
  BullMat3Uniform
> = {
  vec4: [
    "u_view",
    "u_rootOrigin",
    "u_body",
    "u_ears",
    "u_horns",
    "u_legs",
    "u_arms",
    "u_tail",
    "u_eyes",
    "u_style",
    "u_fx",
    "u_stars",
    "u_sweat",
    "u_shadow",
    "u_letters",
    "u_letterAlpha",
    "u_particle",
    "u_particleTone",
  ],
  vec3: ["u_long", "u_short", "u_volume", "u_funding", "u_brand", "u_foreground"],
  mat3: ["u_root", "u_head"],
};

/** Every per-frame shader input of Bull; the arrays are reused frame to frame (no allocation). */
export type BullUniforms = WebglUniforms<BullVec4Uniform, BullVec3Uniform, BullMat3Uniform>;

export function createBullUniforms(): BullUniforms {
  return {
    vec4: {
      u_view: new Float32Array(4),
      u_rootOrigin: new Float32Array(4),
      u_body: new Float32Array(4),
      u_ears: new Float32Array([1, 0, 1, 0]),
      u_horns: new Float32Array([1, 0, 1, 0]),
      u_legs: new Float32Array(4),
      u_arms: new Float32Array(ARM_SLOTS * 4),
      u_tail: new Float32Array(TAIL_SLOTS * 4),
      u_eyes: new Float32Array(4),
      u_style: new Float32Array(4),
      u_fx: new Float32Array(4),
      u_stars: new Float32Array(STAR_COUNT * 4),
      u_sweat: new Float32Array([0, 0, 1, 1]),
      u_shadow: new Float32Array([0, 0, 1, 0]),
      u_letters: new Float32Array(LETTER_COUNT * 4),
      u_letterAlpha: new Float32Array(4),
      u_particle: new Float32Array(MAX_PARTICLES * 4),
      u_particleTone: new Float32Array(TONE_SLOTS * 4),
    },
    vec3: {
      u_long: new Float32Array([0.204, 0.827, 0.6]),
      u_short: new Float32Array([0.973, 0.443, 0.443]),
      u_volume: new Float32Array([0.376, 0.647, 0.98]),
      u_funding: new Float32Array([0.984, 0.749, 0.141]),
      u_brand: new Float32Array([0.078, 0.722, 0.651]),
      u_foreground: new Float32Array([0.976, 0.98, 0.984]),
    },
    mat3: {
      u_root: new Float32Array([1, 0, 0, 0, 1, 0, 0, 0, 1]),
      u_head: new Float32Array([1, 0, 0, 0, 1, 0, 0, 0, 1]),
    },
    res: new Float32Array(2),
    origin: new Float32Array(2),
    upp: 1 / 300,
  };
}

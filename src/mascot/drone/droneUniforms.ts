import type { WebglUniformNames, WebglUniforms } from "../engine/webgl/webglUniforms";

export type DroneVec4Uniform =
  | "u_time"
  | "u_eyes"
  | "u_eyeColor"
  | "u_mouthA"
  | "u_mouthB"
  | "u_mouthStyle"
  | "u_thrust"
  | "u_podA"
  | "u_podB"
  | "u_lens"
  | "u_beam"
  | "u_tractor"
  | "u_fx"
  | "u_fxTime"
  | "u_shadow";

export type DroneVec3Uniform = "u_brand" | "u_long" | "u_short" | "u_volume" | "u_axis";

/** World -> body rotation. */
export type DroneMat3Uniform = "u_body";

export const DRONE_UNIFORM_NAMES: WebglUniformNames<
  DroneVec4Uniform,
  DroneVec3Uniform,
  DroneMat3Uniform
> = {
  vec4: [
    "u_time",
    "u_eyes",
    "u_eyeColor",
    "u_mouthA",
    "u_mouthB",
    "u_mouthStyle",
    "u_thrust",
    "u_podA",
    "u_podB",
    "u_lens",
    "u_beam",
    "u_tractor",
    "u_fx",
    "u_fxTime",
    "u_shadow",
  ],
  vec3: ["u_brand", "u_long", "u_short", "u_volume", "u_axis"],
  mat3: ["u_body"],
};

/** Every per-frame shader input; the arrays are reused frame to frame (no allocation). */
export type DroneUniforms = WebglUniforms<DroneVec4Uniform, DroneVec3Uniform, DroneMat3Uniform>;

export function createDroneUniforms(): DroneUniforms {
  return {
    vec4: {
      u_time: new Float32Array(4),
      u_eyes: new Float32Array([1, 1, 0, 0]),
      u_eyeColor: new Float32Array([0, 0.5, 0.4, 1]),
      u_mouthA: new Float32Array(4),
      u_mouthB: new Float32Array(4),
      u_mouthStyle: new Float32Array(4),
      u_thrust: new Float32Array(4),
      u_podA: new Float32Array(4),
      u_podB: new Float32Array(4),
      u_lens: new Float32Array([0, -0.17, 0, -1]),
      u_beam: new Float32Array(4),
      u_tractor: new Float32Array(4),
      u_fx: new Float32Array(4),
      u_fxTime: new Float32Array(4),
      u_shadow: new Float32Array(4),
    },
    vec3: {
      u_brand: new Float32Array(3),
      u_long: new Float32Array(3),
      u_short: new Float32Array(3),
      u_volume: new Float32Array(3),
      u_axis: new Float32Array(3),
    },
    mat3: {
      u_body: new Float32Array([1, 0, 0, 0, 1, 0, 0, 0, 1]),
    },
    res: new Float32Array(2),
    origin: new Float32Array(2),
    upp: 1 / 300,
  };
}

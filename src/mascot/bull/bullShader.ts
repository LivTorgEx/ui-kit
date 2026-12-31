import {
  FULLSCREEN_VERTEX_SHADER,
  GLSL_OP_UNION,
  GLSL_SD_BEZIER2,
  GLSL_SD_BOX2,
  GLSL_SD_CAPSULE,
  GLSL_SD_ELLIPSOID,
  GLSL_SD_ROUND_CONE,
  GLSL_SD_SEGMENT,
  GLSL_SD_TORUS_Z,
  GLSL_SDF_NORMAL,
  GLSL_SMIN,
  GLSL_TOON_LIGHT,
  glslSdfMarch,
} from "../engine/webgl/glslLibrary";
import { glslFloat, glslVec3 } from "../engine/webgl/glsl";
import type { WebglMascotProgram } from "../engine/webgl/webglUniforms";
import { UNIT } from "./constants";
import {
  ARM_RADIUS,
  BAND_AT,
  BAND_SEGMENT,
  BAND_WIDTH,
  BELLY,
  BELLY_CHART,
  BELLY_CHART_COUNT,
  BODY,
  CHEEK_RX,
  CHEEK_RY,
  CLEFT_HALF_WIDTH,
  CHEEKS,
  CHEST,
  EAR_OFFSET,
  EAR_ROOT_X,
  EAR_ROOT_Y,
  EAR_ROOT_Z,
  EAR_RX,
  EAR_RY,
  EAR_RZ,
  EAR_TURN,
  EYE_RX,
  EYE_RY,
  EYE_RZ,
  EYE_SINK,
  EYES,
  HAND_REACH,
  HAND_RX,
  HAND_RY,
  HAND_RZ,
  HEAD,
  HIP_X,
  HIP_Y,
  HIP_Z,
  HOOF_DROP,
  HOOF_FORWARD,
  HOOF_RX,
  HOOF_RY,
  HOOF_RZ,
  HORN_PIVOT_X,
  HORN_PIVOT_Y,
  HORN_PIVOT_Z,
  HORN_TIP_SEGMENTS,
  HORN_UP,
  HUMP,
  INNER_EAR_ALONG,
  INNER_EAR_RX,
  INNER_EAR_RY,
  LEG_RADIUS,
  MOUTH_Y,
  MUZZLE,
  NECK_Y,
  NECK_Z,
  NOSTRIL_RX,
  NOSTRIL_RY,
  NOSTRILS,
  PUPIL_RX,
  PUPIL_RY,
  RING_RADIUS,
  RING_WIDTH,
  RING_Y,
  SHOULDER_X,
  SHOULDER_Y,
  SHOULDER_Z,
  TAIL_TUFT_RX,
  TAIL_TUFT_RY,
  TAIL_TUFT_RZ,
  TALK_DEPTH,
  TALK_HALF_WIDTH,
  TORSO_BLEND,
  TUFT_ROLL,
  TUFT_RX,
  TUFT_RY,
  TUFT_RZ,
  TUFT_X,
  TUFT_Y,
  TUFT_Z,
  WICK_RADIUS,
  STAR_COUNT,
  type EllipsoidShape,
  type HornShape,
  type SurfacePoint,
} from "./bullModel";
import {
  BULL_ART,
  BULL_SURFACES,
  CONTOUR_TINT,
  FAR_LIMB_SHADE,
  GLINT_RADIUS,
  LIGHT,
  LIGHT_HALF,
  RIM_COLOR,
  RIM_STRENGTH,
  SHADOW_TINT,
  SWEAT_EDGE,
  SWEAT_LIGHTEN,
  rgb,
  type BullSurface,
} from "./bullPalette";
import {
  ARM_SLOTS,
  BULL_UNIFORM_NAMES,
  TAIL_BOUND,
  TAIL_JOINTS,
  TAIL_SLOTS,
  TAIL_TASSEL,
  TONE_SLOTS,
  type BullMat3Uniform,
  type BullVec3Uniform,
  type BullVec4Uniform,
} from "./bullUniforms";
import { DUST_PAINT, MAX_PARTICLES } from "./bullParticles";
import { LETTER_COUNT } from "./bullSleepLetters";

/** Sphere-tracing steps: enough for grazing rays through the legs at the largest size. */
const MARCH_STEPS = 80;
/** Margin of the bound spheres around the parts they hold, units. */
const BOUND_PAD = 2;
/** The mirrored ears, horns and eyes keep at least this far from the middle plane, units. */
const MIRROR_GAP = 24;
const EYE_GAP = 8;
/** A depth edge on one part needs this much depth behind the graze, units (no line on a fold). */
const SAME_PART_GAP = 10;

/** Model units as a GLSL float in metres. */
function metres(units: number): string {
  return glslFloat(units * UNIT);
}

function metres3(x: number, y: number, z: number): string {
  return glslVec3([x * UNIT, y * UNIT, z * UNIT]);
}

function units3(x: number, y: number, z: number): string {
  return glslVec3([x, y, z]);
}

function colour(color: number): string {
  return glslVec3(rgb(color));
}

/** A surface's light as `vec4(ambient, diffuse, specular, outline)`. */
function light(s: BullSurface): string {
  return `vec4(${glslFloat(s.ambient)}, ${glslFloat(s.diffuse)}, ${glslFloat(s.specular)}, ${glslFloat(s.outline)})`;
}

function centre(s: EllipsoidShape): string {
  return metres3(s.cx, s.cy, s.cz);
}

function radii(s: EllipsoidShape): string {
  return metres3(s.rx, s.ry, s.rz);
}

/** A point on the horn's axis (horn frame, units) and the horn radius there. */
interface HornPoint {
  readonly x: number;
  readonly y: number;
  readonly z: number;
  readonly r: number;
}

/** The right horn's axis from the root to the tip, with the radius at each point. */
function hornAxis(horn: HornShape): readonly HornPoint[] {
  const count = horn.path.length / 3;
  const out: HornPoint[] = [];
  for (let i = 0; i < count; i += 1) {
    out.push({
      x: horn.path[i * 3],
      y: horn.path[i * 3 + 1],
      z: horn.path[i * 3 + 2],
      r: i < horn.radii.length ? horn.radii[i] : WICK_RADIUS,
    });
  }
  out.push({ x: 0, y: horn.wickTop, z: horn.tipZ, r: WICK_RADIUS });
  return out;
}

const HORN = hornAxis(HORN_UP);
const HORN_SEGMENTS = HORN.length - 1;
/** The two halves of the horn, each behind its own bound. */
const HORN_SPLIT = Math.floor(HORN_SEGMENTS / 2);

function segmentLength(i: number): number {
  const a = HORN[i];
  const b = HORN[i + 1];
  return Math.hypot(b.x - a.x, b.y - a.y, b.z - a.z);
}

/** A sphere around parts: centre and radius, units. */
interface BoundSphere {
  readonly x: number;
  readonly y: number;
  readonly z: number;
  readonly r: number;
}

/** The sphere around the horn axis points `from..to` with their radii, padded (units). */
function hornSphere(from: number, to: number): BoundSphere {
  let minX = Infinity;
  let minY = Infinity;
  let minZ = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  let maxZ = -Infinity;
  for (let i = from; i <= to; i += 1) {
    const p = HORN[i];
    minX = Math.min(minX, p.x);
    minY = Math.min(minY, p.y);
    minZ = Math.min(minZ, p.z);
    maxX = Math.max(maxX, p.x);
    maxY = Math.max(maxY, p.y);
    maxZ = Math.max(maxZ, p.z);
  }
  const x = (minX + maxX) / 2;
  const y = (minY + maxY) / 2;
  const z = (minZ + maxZ) / 2;
  let r = 0;
  for (let i = from; i <= to; i += 1) {
    const p = HORN[i];
    r = Math.max(r, Math.hypot(p.x - x, p.y - y, p.z - z) + p.r);
  }
  return { x, y, z, r: r + BOUND_PAD };
}

const HORN_HALVES: readonly BoundSphere[] = [
  hornSphere(0, HORN_SPLIT),
  hornSphere(HORN_SPLIT, HORN_SEGMENTS),
];
/** A hind leg within this distance of the hip-hoof segment, units (the hoof hangs off the foot). */
const LEG_REACH =
  Math.max(LEG_RADIUS + Math.hypot(HOOF_DROP, HOOF_FORWARD), HOOF_RX, HOOF_RY, HOOF_RZ) + BOUND_PAD;
/** A front leg within this distance of the shoulder-hoof segment, units. */
const ARM_REACH = Math.max(ARM_RADIUS + HAND_REACH, HAND_RX, HAND_RY, HAND_RZ) + BOUND_PAD;

/** GLSL: on side `sx` (its turn `cs`), the most any horn half's sphere passes the ray. */
function hornHalvesPass(): string {
  return HORN_HALVES.map((h, i) => {
    const k = metres3(h.x, h.y, h.z);
    return `  vec3 k${i} = ${k};
  vec3 v${i} = HORN_PIVOT + vec3(cs.x * k${i}.x - cs.y * k${i}.y, cs.y * k${i}.x + cs.x * k${i}.y, k${i}.z);
  float pass${i} = passBound(ro, rd, rootOfHead(vec3(sx * v${i}.x, v${i}.y, v${i}.z)), ${metres(h.r)}).w;`;
  }).join("\n");
}

/** The distance from the horn-frame point `k` to the bound of horn half `half` (m). */
function hornBound(half: number): string {
  const h = HORN_HALVES[half];
  return `length(k - ${metres3(h.x, h.y, h.z)}) - ${metres(h.r)}`;
}

/** Round cones along the horn axis from point `from` to point `to` (metres). */
function hornCones(from: number, to: number): string {
  const lines: string[] = [];
  for (let i = from; i < to; i += 1) {
    const a = HORN[i];
    const b = HORN[i + 1];
    lines.push(
      `    d = min(d, sdRoundCone(k, ${metres3(a.x, a.y, a.z)}, ${metres3(b.x, b.y, b.z)}, ${metres(a.r)}, ${metres(b.r)}));`,
    );
  }
  return lines.join("\n");
}

/** The nearest horn segment and the share along it, as `segment + share` (units). */
function hornAlongSteps(): string {
  const lines: string[] = [];
  for (let i = 0; i < HORN_SEGMENTS; i += 1) {
    const a = HORN[i];
    const b = HORN[i + 1];
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const dz = b.z - a.z;
    const inverse = 1 / (dx * dx + dy * dy + dz * dz);
    lines.push(`  {
    vec3 pa = k - ${units3(a.x, a.y, a.z)};
    vec3 ba = ${units3(dx, dy, dz)};
    float h = clamp(dot(pa, ba) * ${glslFloat(inverse)}, 0.0, 1.0);
    float d = length(pa - ba * h) - ${glslFloat(a.r)} - ${glslFloat(b.r - a.r)} * h;
    if (d < best) {
      best = d;
      along = ${glslFloat(i)} + h;
    }
  }`);
  }
  return lines.join("\n");
}

/** Constants of a decal frame on the right side: point, tangent, bitangent, normal (units). */
function frameConstants(name: string, s: SurfacePoint): string {
  const b = s.basis;
  return [
    `const vec3 ${name}_P = ${units3(s.point.x, s.point.y, s.point.z)};`,
    `const vec3 ${name}_T = ${glslVec3([b.m00, b.m10, b.m20])};`,
    `const vec3 ${name}_B = ${glslVec3([b.m01, b.m11, b.m21])};`,
    `const vec3 ${name}_N = ${glslVec3([b.m02, b.m12, b.m22])};`,
  ].join("\n");
}

/** The belly chart as segments in the body's xy plane (units). */
function chartSegments(): string {
  const parts: string[] = [];
  for (let i = 0; i + 1 < BELLY_CHART_COUNT; i += 1) {
    const a = `vec2(${glslFloat(BELLY_CHART[i * 3])}, ${glslFloat(BELLY_CHART[i * 3 + 1])})`;
    const b = `vec2(${glslFloat(BELLY_CHART[i * 3 + 3])}, ${glslFloat(BELLY_CHART[i * 3 + 4])})`;
    parts.push(
      i === 0 ? `  float d = sdSeg(c, ${a}, ${b});` : `  d = min(d, sdSeg(c, ${a}, ${b}));`,
    );
  }
  return parts.join("\n");
}

const EYE = EYES[1];
const EYE_CENTRE = units3(
  EYE.point.x - EYE.basis.m02 * EYE_SINK,
  EYE.point.y - EYE.basis.m12 * EYE_SINK,
  EYE.point.z - EYE.basis.m22 * EYE_SINK,
);

/** Uniforms, constants and materials of the Bull shader. */
const BULL_HEADER = `#version 300 es
precision highp float;

uniform vec2 u_res;
uniform vec2 u_origin;      // the pivot the rig is measured from, device px
uniform float u_upp;        // metres per device pixel
uniform mat3 u_root;        // view (m from the pivot) -> root frame (model m)
uniform mat3 u_head;        // body -> head (the head's turn around the neck)
uniform vec4 u_view;        // front z, back z (view m), contour width (m), particle count
uniform vec4 u_rootOrigin;  // root-frame point under the pivot (m), bob (m)
uniform vec4 u_body;        // muzzle centre y, muzzle radius y, ring z (head m), eye-white opening
uniform vec4 u_ears;        // folded ear turn: left cos sin, right cos sin
uniform vec4 u_horns;       // folded horn turn: left cos sin, right cos sin
uniform vec4 u_legs;        // hind leg ends: left y z, right y z (root m)
uniform vec4 u_arms[${ARM_SLOTS}];     // front legs (body m): left end (w: bound), left hoof, right end, right hoof
uniform vec4 u_tail[${TAIL_SLOTS}];     // joints (w: segment radius), tassel, bound (w: radius)
uniform vec4 u_eyes;        // gaze x y (m), pupil size, sparkles on
uniform vec4 u_style;       // eye style, brow style, mouth style, mouth opening
uniform vec4 u_fx;          // blush, sweat, stars, star radius (m)
uniform vec4 u_stars[${STAR_COUNT}];    // centre (view m from the pivot), turn
uniform vec4 u_sweat;       // round bottom centre xy (m from the pivot), its radius, height to the point (m)
uniform vec4 u_shadow;      // centre xy (m from the pivot), half width (m), opacity
uniform vec4 u_letters[${LETTER_COUNT}];  // centre xy (m from the pivot), em (m), turn
uniform vec4 u_letterAlpha; // opacity of each letter
uniform vec4 u_particle[${MAX_PARTICLES}]; // centre xy (m from the pivot), size (m), turn
uniform vec4 u_particleTone[${TONE_SLOTS}]; // paint index + opacity, four particles per vector
uniform vec3 u_long;
uniform vec3 u_short;
uniform vec3 u_volume;
uniform vec3 u_funding;
uniform vec3 u_brand;
uniform vec3 u_foreground;

out vec4 outColor;

const float U = ${glslFloat(UNIT)};
const vec3 LIGHT = ${glslVec3(LIGHT)};
const vec3 LIGHT_HALF = ${glslVec3(LIGHT_HALF)};
const vec3 SHADOW_TINT = ${colour(SHADOW_TINT)};
const vec3 RIM_COLOR = ${colour(RIM_COLOR)};
const float RIM_STRENGTH = ${glslFloat(RIM_STRENGTH)};
const float GLINT_RADIUS = ${glslFloat(GLINT_RADIUS)};
const vec3 CONTOUR_TINT = ${glslVec3(CONTOUR_TINT)};
const float SAME_PART_GAP = ${metres(SAME_PART_GAP)};
const float MIRROR_GAP = ${metres(MIRROR_GAP)};
const float EYE_GAP = ${metres(EYE_GAP)};

const float M_TORSO = 1.0;
const float M_BELLY = 2.0;
const float M_HEAD = 3.0;
const float M_MUZZLE = 4.0;
const float M_TUFT = 5.0;
const float M_EYE = 6.0;
const float M_RING = 7.0;
const float M_EAR = 8.0;
const float M_HORN = 9.0;
const float M_LEG = 10.0;
const float M_ARM = 11.0;
const float M_TAIL = 12.0;
const float M_TASSEL = 13.0;
const float M_HOOF = 14.0;

const vec3 C_FUR = ${colour(BULL_ART.fur)};
const vec3 C_FUR_DARK = ${colour(BULL_ART.furDark)};
const vec3 C_HOOF = ${colour(BULL_ART.hoof)};
const vec3 C_CLEFT = ${colour(BULL_ART.cleft)};
const vec3 C_MUZZLE = ${colour(BULL_ART.muzzle)};
const vec3 C_BELLY = ${colour(BULL_ART.belly)};
const vec3 C_BROWN = ${colour(BULL_ART.brown)};
const vec3 C_MOUTH = ${colour(BULL_ART.mouth)};
const vec3 C_TONGUE = ${colour(BULL_ART.tongue)};
const vec3 C_EYE_WHITE = ${colour(BULL_ART.eyeWhite)};
const vec3 C_PUPIL = ${colour(BULL_ART.pupil)};
const vec3 C_CHEEK = ${colour(BULL_ART.cheek)};
const vec3 C_INNER_EAR = ${colour(BULL_ART.innerEar)};
const vec3 C_HORN = ${colour(BULL_ART.horn)};
const vec3 C_HORN_TIP = ${colour(BULL_ART.hornTip)};
const vec3 C_INK = ${colour(BULL_ART.ink)};
const vec3 C_RING = ${colour(BULL_ART.ring)};
const vec3 C_DUST = ${colour(BULL_ART.dust)};

const vec4 L_FUR = ${light(BULL_SURFACES.fur)};
const vec4 L_FUR_DARK = ${light(BULL_SURFACES.furDark)};
const vec4 L_HOOF = ${light(BULL_SURFACES.hoof)};
const vec4 L_MUZZLE = ${light(BULL_SURFACES.muzzle)};
const vec4 L_BELLY = ${light(BULL_SURFACES.belly)};
const vec4 L_BROWN = ${light(BULL_SURFACES.brown)};
const vec4 L_EYE_WHITE = ${light(BULL_SURFACES.eyeWhite)};
const vec4 L_PUPIL = ${light(BULL_SURFACES.pupil)};
const vec4 L_INNER_EAR = ${light(BULL_SURFACES.innerEar)};
const vec4 L_HORN = ${light(BULL_SURFACES.horn)};
const vec4 L_HORN_TIP = ${light(BULL_SURFACES.hornTip)};
const vec4 L_RING = ${light(BULL_SURFACES.ring)};
// The candle bands: matte (ambient, diffuse; no highlight, no contour).
const vec4 L_BAND = vec4(0.58, 0.55, 0.0, 0.0);

// Rest geometry (metres; the head parts in the head frame, the rest in the body frame).
const vec3 NECK = ${metres3(0, NECK_Y, NECK_Z)};
const vec3 TORSO_C = ${metres3(0, 65, -3)};
const float TORSO_R = ${metres(54)};
const vec3 BODY_C = ${centre(BODY)};
const vec3 BODY_R = ${radii(BODY)};
const vec3 CHEST_C = ${centre(CHEST)};
const vec3 CHEST_R = ${radii(CHEST)};
const vec3 HUMP_C = ${centre(HUMP)};
const vec3 HUMP_R = ${radii(HUMP)};
const float TORSO_K = ${metres(TORSO_BLEND)};
const vec3 BELLY_C = ${centre(BELLY)};
const vec3 BELLY_R = ${radii(BELLY)};
const vec3 HEAD_BC = ${metres3(0, 125, 12)};
const float HEAD_BR = ${metres(58)};
const vec3 HEAD_C = ${centre(HEAD)};
const vec3 HEAD_R = ${radii(HEAD)};
const float MUZZLE_CZ = ${metres(MUZZLE.cz)};
const float MUZZLE_RX = ${metres(MUZZLE.rx)};
const float MUZZLE_RZ = ${metres(MUZZLE.rz)};
const vec3 TUFT_L = ${metres3(-TUFT_X, TUFT_Y, TUFT_Z)};
const vec3 TUFT_R = ${metres3(TUFT_X, TUFT_Y, TUFT_Z)};
const vec3 TUFT_RAD = ${metres3(TUFT_RX, TUFT_RY, TUFT_RZ)};
const float TUFT_C = ${glslFloat(Math.cos(TUFT_ROLL))};
const float TUFT_S = ${glslFloat(Math.sin(TUFT_ROLL))};
const float RING_Y = ${metres(RING_Y)};
const vec2 RING_T = vec2(${metres(RING_RADIUS)}, ${metres(RING_WIDTH / 2)});
const vec3 EAR_ROOT = ${metres3(EAR_ROOT_X, EAR_ROOT_Y, EAR_ROOT_Z)};
const float EAR_BOUND = ${metres(EAR_OFFSET + EAR_RX + BOUND_PAD)};
const vec3 EAR_C = ${metres3(EAR_OFFSET, 0, 0)};
const vec3 EAR_RAD = ${metres3(EAR_RX, EAR_RY, EAR_RZ)};
const float EAR_TC = ${glslFloat(Math.cos(EAR_TURN))};
const float EAR_TS = ${glslFloat(Math.sin(EAR_TURN))};
const vec3 HORN_PIVOT = ${metres3(HORN_PIVOT_X, HORN_PIVOT_Y, HORN_PIVOT_Z)};
const vec3 EYE_C = ${metres3(
  EYE.point.x - EYE.basis.m02 * EYE_SINK,
  EYE.point.y - EYE.basis.m12 * EYE_SINK,
  EYE.point.z - EYE.basis.m22 * EYE_SINK,
)};
const float EYE_RX = ${metres(EYE_RX)};
const float EYE_RY = ${metres(EYE_RY)};
const float EYE_RZ = ${metres(EYE_RZ)};
const float HIP_X = ${metres(HIP_X)};
const float HIP_Y = ${metres(HIP_Y)};
const float HIP_Z = ${metres(HIP_Z)};
const float LEG_R = ${metres(LEG_RADIUS)};
const float LEG_PAD = ${metres(HOOF_RZ + BOUND_PAD)};
const float LEG_REACH = ${metres(LEG_REACH)};
const vec3 HOOF_SHIFT = ${metres3(0, -HOOF_DROP, HOOF_FORWARD)};
const vec3 HOOF_RAD = ${metres3(HOOF_RX, HOOF_RY, HOOF_RZ)};
const vec3 SHOULDER_L = ${metres3(-SHOULDER_X, SHOULDER_Y, SHOULDER_Z)};
const vec3 SHOULDER_R = ${metres3(SHOULDER_X, SHOULDER_Y, SHOULDER_Z)};
const float ARM_R = ${metres(ARM_RADIUS)};
const float ARM_REACH = ${metres(ARM_REACH)};
const vec3 HAND_RAD = ${metres3(HAND_RX, HAND_RY, HAND_RZ)};
const float CLEFT_HALF = ${metres(CLEFT_HALF_WIDTH)};
const float FAR_LIMB_SHADE = ${glslFloat(FAR_LIMB_SHADE)};
const vec3 TASSEL_RAD = ${metres3(TAIL_TUFT_RX, TAIL_TUFT_RY, TAIL_TUFT_RZ)};

// Decals (units; mirrored decals on the right side).
const vec3 EYE_CU = ${EYE_CENTRE};
${frameConstants("EYE", EYE)}
${frameConstants("CHEEK", CHEEKS[1])}
${frameConstants("NOSTRIL", NOSTRILS[1])}
const vec2 PUPIL_RAD = vec2(${glslFloat(PUPIL_RX)}, ${glslFloat(PUPIL_RY)});
const vec2 CHEEK_RAD = vec2(${glslFloat(CHEEK_RX)}, ${glslFloat(CHEEK_RY)});
const vec2 NOSTRIL_RAD = vec2(${glslFloat(NOSTRIL_RX)}, ${glslFloat(NOSTRIL_RY)});
const float HEAD_CZU = ${glslFloat(HEAD.cz)};
const float MUZZLE_CZU = ${glslFloat(MUZZLE.cz)};
const float BELLY_CZU = ${glslFloat(BELLY.cz)};
const float MOUTH_Y = ${glslFloat(MOUTH_Y)};
const float TALK_HALF = ${glslFloat(TALK_HALF_WIDTH)};
const float TALK_DEPTH = ${glslFloat(TALK_DEPTH)};
const vec2 INNER_EAR_C = vec2(${glslFloat(EAR_OFFSET * INNER_EAR_ALONG)}, 0.0);
const vec2 INNER_EAR_RAD = vec2(${glslFloat(INNER_EAR_RX)}, ${glslFloat(INNER_EAR_RY)});
const float TIP_FROM = ${glslFloat(HORN_SEGMENTS - HORN_TIP_SEGMENTS)};
const float TIP_LENGTH = ${glslFloat(segmentLength(Math.floor(HORN_SEGMENTS - HORN_TIP_SEGMENTS)))};
const float BAND_SEGMENT = ${glslFloat(BAND_SEGMENT)};
const float BAND_AT = ${glslFloat(BAND_AT)};
const float BAND_LENGTH = ${glslFloat(segmentLength(BAND_SEGMENT))};
const float BAND_HALF = ${glslFloat(BAND_WIDTH / 2)};

// Screen-space effects.
const float SHADOW_FLAT = 0.24;
const float SWEAT_LIGHTEN = ${glslFloat(SWEAT_LIGHTEN)};
const float SWEAT_EDGE = ${glslFloat(SWEAT_EDGE)};`;

const BULL_PARTS = `// Hard union that also keeps the nearest part of another material (x, y: nearest
// distance and material; z, w: the nearest other material), for the contour between parts.
vec4 keep2(vec4 a, float d, float m) {
  if (abs(m - a.y) < 0.5) {
    a.x = min(a.x, d);
    return a;
  }
  if (d < a.x) return vec4(d, m, a.x, a.y);
  if (abs(m - a.w) < 0.5) {
    a.z = min(a.z, d);
    return a;
  }
  if (d < a.z) {
    a.z = d;
    a.w = m;
  }
  return a;
}

// The right horn in its own frame (m): round cones along the axis, two halves behind bounds.
// A half whose bound is farther than near stands in by its bound.
float hornDist(vec3 k, float best, float near) {
  float d = best;
  float bound = ${hornBound(0)};
  if (bound < d) {
    if (bound > near) {
      d = bound;
    } else {
${hornCones(0, HORN_SPLIT)}
    }
  }
  bound = ${hornBound(1)};
  if (bound < d) {
    if (bound > near) {
      d = bound;
    } else {
${hornCones(HORN_SPLIT, HORN_SEGMENTS)}
    }
  }
  return d;
}

// A folded head point (x >= 0) in the frame of its ear (before the ear's own offset), m.
vec3 earFrame(vec3 h) {
  vec3 v = vec3(abs(h.x), h.y, h.z) - EAR_ROOT;
  vec2 cs = h.x < 0.0 ? u_ears.xy : u_ears.zw;
  vec3 r = vec3(cs.x * v.x + cs.y * v.y, -cs.y * v.x + cs.x * v.y, v.z);
  return vec3(EAR_TC * r.x - EAR_TS * r.z, r.y, EAR_TS * r.x + EAR_TC * r.z);
}

// A folded head point (x >= 0) in the frame of its horn, m.
vec3 hornFrame(vec3 h) {
  vec3 v = vec3(abs(h.x), h.y, h.z) - HORN_PIVOT;
  vec2 cs = h.x < 0.0 ? u_horns.xy : u_horns.zw;
  return vec3(cs.x * v.x + cs.y * v.y, -cs.y * v.x + cs.x * v.y, v.z);
}

vec3 headFrame(vec3 b) {
  return u_head * (b - NECK) + NECK;
}

// A front hoof at q from its centre: a disc whose short axis runs along its leg (ax: the leg end
// to the hoof centre), so a raised or pointing leg ends in a hoof sole, not a ball.
float sdFrontHoof(vec3 q, vec3 ax) {
  vec3 a = normalize(ax);
  float along = dot(q, a);
  return sdEllipsoid(vec3(length(q - a * along), along, 0.0), HAND_RAD);
}

// Per pixel: the bound spheres of the part groups (centre in the root frame, m; radius) that
// the view ray passes within gNear of; a group the ray misses gets the radius OFF and drops
// out of every bound test. A group farther than gNear from a point stands in by its bound in
// map: the scene distance stays exact wherever it is below gNear, which is all the hit,
// fill, contour and graze tests read. gT0..gT1 is the ray's span over the bounds it passes.
const float OFF = -1e4;
vec4 gTorso;
vec4 gHead;
vec4 gHindL;
vec4 gHindR;
vec4 gArmL;
vec4 gArmR;
vec4 gTail;
bool gEars;
bool gHorns;
float gNear;
float gT0;
float gT1;

// The bound sphere (c, r; root m) if the ray passes within gNear of it, else radius OFF.
vec4 passBound(vec3 ro, vec3 rd, vec3 c, float r) {
  vec3 o = c - ro;
  float along = dot(o, rd);
  float reach = r + gNear;
  float h = reach * reach - (dot(o, o) - along * along);
  if (h < 0.0) return vec4(c, OFF);
  h = sqrt(h);
  gT0 = min(gT0, along - h);
  gT1 = max(gT1, along + h);
  return vec4(c, r);
}

// A head-frame point in the root frame (m).
vec3 rootOfHead(vec3 h) {
  return (h - NECK) * u_head + NECK + vec3(0.0, u_rootOrigin.w, 0.0);
}

// Both mirrored spheres around a folded head-frame centre: does the ray pass either?
bool passMirrored(vec3 ro, vec3 rd, vec3 c, float r) {
  float left = passBound(ro, rd, rootOfHead(vec3(-c.x, c.y, c.z)), r).w;
  float right = passBound(ro, rd, rootOfHead(c), r).w;
  return max(left, right) > 0.0;
}

// The horn on side sx (-1 left, 1 right) with its turn cs: does the ray pass either half?
bool passHorn(vec3 ro, vec3 rd, vec2 cs, float sx) {
${hornHalvesPass()}
  return max(pass0, pass1) > 0.0;
}

// The sphere s around a limb if the ray passes within gNear of the capsule a-b of radius r.
vec4 passLimb(vec3 ro, vec3 rd, vec3 a, vec3 b, float r, vec4 s) {
  float ta = dot(a - ro, rd);
  float tb = dot(b - ro, rd);
  vec3 pa = a - ro - rd * ta;
  vec3 ab = b - ro - rd * tb - pa;
  float h = clamp(-dot(pa, ab) / max(dot(ab, ab), 1e-12), 0.0, 1.0);
  float reach = r + gNear;
  if (length(pa + ab * h) > reach) return vec4(s.xyz, OFF);
  gT0 = min(gT0, min(ta, tb) - reach);
  gT1 = max(gT1, max(ta, tb) + reach);
  return s;
}

// The groups the ray from ro along rd passes, for this pixel's map calls.
void passBounds(vec3 ro, vec3 rd, float near) {
  gNear = near;
  gT0 = 1e3;
  gT1 = -1e3;
  vec3 lift = vec3(0.0, u_rootOrigin.w, 0.0);
  gTorso = passBound(ro, rd, TORSO_C + lift, TORSO_R);
  gHead = passBound(ro, rd, rootOfHead(HEAD_BC), HEAD_BR);
  float hipY = HIP_Y + u_rootOrigin.w;
  vec3 hip = vec3(-HIP_X, hipY, HIP_Z);
  vec3 hoof = vec3(-HIP_X, u_legs.xy) + HOOF_SHIFT;
  gHindL = passLimb(ro, rd, hip, hoof, LEG_REACH, vec4((hip + hoof) * 0.5, length(hoof - hip) * 0.5 + LEG_PAD));
  hip = vec3(HIP_X, hipY, HIP_Z);
  hoof = vec3(HIP_X, u_legs.zw) + HOOF_SHIFT;
  gHindR = passLimb(ro, rd, hip, hoof, LEG_REACH, vec4((hip + hoof) * 0.5, length(hoof - hip) * 0.5 + LEG_PAD));
  vec3 shoulder = SHOULDER_L + lift;
  hoof = u_arms[1].xyz + lift;
  gArmL = passLimb(ro, rd, shoulder, hoof, ARM_REACH, vec4((shoulder + hoof) * 0.5, u_arms[0].w));
  shoulder = SHOULDER_R + lift;
  hoof = u_arms[3].xyz + lift;
  gArmR = passLimb(ro, rd, shoulder, hoof, ARM_REACH, vec4((shoulder + hoof) * 0.5, u_arms[2].w));
  gTail = passBound(ro, rd, u_tail[${TAIL_BOUND}].xyz + lift, u_tail[${TAIL_BOUND}].w);
  gEars = passMirrored(ro, rd, EAR_ROOT, EAR_BOUND);
  bool hornL = passHorn(ro, rd, u_horns.xy, -1.0);
  bool hornR = passHorn(ro, rd, u_horns.zw, 1.0);
  gHorns = hornL || hornR;
}`;

/**
 * The scene distance in the root frame (m). Each group is behind its bound from `passBounds`;
 * `map` lets a group farther than `gNear` stand in by its bound. `detail` evaluates every
 * group it reaches and also keeps the nearest part of another material (`keep2`); bounds
 * then test against that second distance.
 */
function sceneFunction(name: string, detail: boolean): string {
  const type = detail ? "vec4" : "vec2";
  const far = detail ? "acc.z" : "acc.x";
  const near = detail ? "1e3" : "gNear";
  const add = (d: string, m: string): string =>
    detail ? `acc = keep2(acc, ${d}, ${m});` : `acc = opU(acc, vec2(${d}, ${m}));`;
  // A group behind the bound sphere `g` (root frame): its parts, or the bound in their place.
  const group = (g: string, m: string, parts: string): string =>
    detail
      ? `  bound = length(p - ${g}.xyz) - ${g}.w;
  if (bound < ${far}) {
  ${parts}
  }`
      : `  bound = length(p - ${g}.xyz) - ${g}.w;
  if (bound < ${far}) {
    if (bound > ${near}) {
      ${add("bound", m)}
    } else {
${parts}
    }
  }`;
  const hindLeg = (side: string, foot: string): string =>
    group(
      side === "-" ? "gHindL" : "gHindR",
      "M_LEG",
      `      vec3 foot = vec3(${side}HIP_X, ${foot});
      ${add(`sdCapsule(p, vec3(${side}HIP_X, hipY, HIP_Z), foot, LEG_R)`, "M_LEG")}
      ${add("sdEllipsoid(p - foot - HOOF_SHIFT, HOOF_RAD)", "M_HOOF")}`,
    );
  const frontLeg = (g: string, shoulder: string, end: number): string =>
    group(
      g,
      "M_ARM",
      `      ${add(`sdCapsule(b, ${shoulder}, u_arms[${end}].xyz, ARM_R)`, "M_ARM")}
      ${add(`sdFrontHoof(b - u_arms[${end + 1}].xyz, u_arms[${end + 1}].xyz - u_arms[${end}].xyz)`, "M_HOOF")}`,
    );
  const tail: string[] = [];
  for (let i = 0; i + 1 < TAIL_JOINTS; i += 1) {
    const segment = `sdCapsule(b, u_tail[${i}].xyz, u_tail[${i + 1}].xyz, u_tail[${i}].w)`;
    tail.push(i === 0 ? `      float t = ${segment};` : `      t = min(t, ${segment});`);
  }
  return `${type} ${name}(vec3 p) {
  ${type} acc = ${detail ? "vec4(1e3, 0.0, 1e3, 0.0)" : "vec2(1e3, 0.0)"};
  vec3 b = p - vec3(0.0, u_rootOrigin.w, 0.0);
  float bound = 0.0;
  // Torso: body, chest and hump blended into one, and the belly on it.
${group(
  "gTorso",
  "M_TORSO",
  `      float body = sdEllipsoid(b - BODY_C, BODY_R);
      body = smin(body, sdEllipsoid(b - CHEST_C, CHEST_R), TORSO_K);
      body = smin(body, sdEllipsoid(b - HUMP_C, HUMP_R), TORSO_K);
      ${add("body", "M_TORSO")}
      ${add("sdEllipsoid(b - BELLY_C, BELLY_R)", "M_BELLY")}`,
)}
  // Head with the muzzle, forelock, nose ring and eyes.
  vec3 h = headFrame(b);
${group(
  "gHead",
  "M_HEAD",
  `      ${add("sdEllipsoid(h - HEAD_C, HEAD_R)", "M_HEAD")}
      ${add("sdEllipsoid(h - vec3(0.0, u_body.x, MUZZLE_CZ), vec3(MUZZLE_RX, u_body.y, MUZZLE_RZ))", "M_MUZZLE")}
      vec3 tl = h - TUFT_L;
      vec3 tr = h - TUFT_R;
      float tuft = sdEllipsoid(vec3(TUFT_C * tl.x + TUFT_S * tl.y, -TUFT_S * tl.x + TUFT_C * tl.y, tl.z), TUFT_RAD);
      tuft = min(tuft, sdEllipsoid(vec3(TUFT_C * tr.x - TUFT_S * tr.y, TUFT_S * tr.x + TUFT_C * tr.y, tr.z), TUFT_RAD));
      ${add("tuft", "M_TUFT")}
      ${add("sdTorusZ(h - vec3(0.0, RING_Y, u_body.z), RING_T)", "M_RING")}
      if (u_body.w > 0.0) {
        vec3 v = vec3(abs(h.x), h.y, h.z) - EYE_C;
        vec3 l = vec3(dot(v, EYE_T), dot(v, EYE_B), dot(v, EYE_N));
        float eye = sdEllipsoid(l, vec3(EYE_RX, EYE_RY * u_body.w, EYE_RZ));
        ${add("min(eye, abs(h.x) + EYE_GAP)", "M_EYE")}
      }`,
)}
  // Hind legs (root frame) and front legs (body frame).
  float hipY = HIP_Y + u_rootOrigin.w;
${hindLeg("-", "u_legs.xy")}
${hindLeg("", "u_legs.zw")}
${frontLeg("gArmL", "SHOULDER_L", 0)}
${frontLeg("gArmR", "SHOULDER_R", 2)}
  // Tail and tassel.
${group(
  "gTail",
  "M_TAIL",
  `${tail.join("\n")}
      ${add("t", "M_TAIL")}
      ${add(`sdEllipsoid(b - u_tail[${TAIL_TASSEL}].xyz, TASSEL_RAD)`, "M_TASSEL")}`,
)}
  // Ears and horns, mirrored onto the right side.
  if (gEars) {
    vec3 e = earFrame(h);
    bound = length(e) - EAR_BOUND;
    if (bound < ${far}) {
      ${add(`bound > ${near} ? bound : min(sdEllipsoid(e - EAR_C, EAR_RAD), abs(h.x) + MIRROR_GAP)`, "M_EAR")}
    }
  }
  if (gHorns) {
    float horn = hornDist(hornFrame(h), ${far}, ${near});
    if (horn < ${far}) {
      ${add("min(horn, abs(h.x) + MIRROR_GAP)", "M_HORN")}
    }
  }
  return acc;
}`;
}

const BULL_SHADE = `vec3 albedoOf(float m) {
  if (m < 1.5) return C_FUR;
  if (m < 2.5) return C_BELLY;
  if (m < 3.5) return C_FUR;
  if (m < 4.5) return C_MUZZLE;
  if (m < 5.5) return C_BROWN;
  if (m < 6.5) return C_EYE_WHITE;
  if (m < 7.5) return C_RING;
  if (m < 8.5) return C_FUR_DARK;
  if (m < 9.5) return C_HORN;
  if (m < 12.5) return C_FUR_DARK;
  if (m < 13.5) return C_BROWN;
  return C_HOOF;
}

// Ambient, diffuse, highlight and contour opacity of a material.
vec4 lightOf(float m) {
  if (m < 1.5) return L_FUR;
  if (m < 2.5) return L_BELLY;
  if (m < 3.5) return L_FUR;
  if (m < 4.5) return L_MUZZLE;
  if (m < 5.5) return L_BROWN;
  if (m < 6.5) return L_EYE_WHITE;
  if (m < 7.5) return L_RING;
  if (m < 8.5) return L_FUR_DARK;
  if (m < 9.5) return L_HORN;
  if (m < 12.5) return L_FUR_DARK;
  if (m < 13.5) return L_BROWN;
  return L_HOOF;
}

// Coverage of a pixel by a shape at signed distance d (units or m, like pu).
float cover(float d, float pu) {
  return clamp(0.5 - d / pu, 0.0, 1.0);
}

// Approximate signed distance to an ellipse of radii r around the origin.
float ellipseDist(vec2 p, vec2 r) {
  vec2 s = max(r, vec2(1e-3));
  return (length(p / s) - 1.0) * min(s.x, s.y);
}

// The quadratic from (-w, y0) through the control (0, c) to (w, y0), at x: a parabola.
float arc(float x, float w, float y0, float c) {
  float k = clamp(1.0 - (x * x) / (w * w), 0.0, 1.0);
  return y0 + (c - y0) * 0.5 * k;
}

// Signed distance of the region between two arcs over the same span (units).
float lens(vec2 m, float w, float y0, float top, float bottom) {
  return max(max(m.y - arc(m.x, w, y0, top), arc(m.x, w, y0, bottom) - m.y), m.x - w);
}

// The white highlight of a glossy surface around the half vector.
float glint(vec3 n, float specular) {
  if (specular <= 0.0 || n.z <= 0.0) return 0.0;
  float r = length(n.xy - LIGHT_HALF.xy) / GLINT_RADIUS;
  float g = r < 0.55 ? mix(1.0, 0.35, r / 0.55) : mix(0.35, 0.0, clamp((r - 0.55) / 0.45, 0.0, 1.0));
  return g * specular;
}

// Along the right horn (horn frame, units): the nearest segment plus the share along it.
float hornAlong(vec3 k) {
  float best = 1e3;
  float along = 0.0;
${hornAlongSteps()}
  return along;
}

// The mouth on the muzzle (folded xy, units): coverage of the mouth (x) and the tongue (y).
vec2 mouth(vec2 m, float pu) {
  float style = u_style.z;
  float open = u_style.w;
  vec2 c = vec2(m.x, m.y - MOUTH_Y);
  if (style < 0.5) {
    return vec2(cover(sdBezier2(c, vec2(-8.0, 0.0), vec2(0.0, -7.0), vec2(8.0, 0.0)) - 1.3, pu), 0.0);
  }
  if (style < 1.5) {
    float bottom = 1.0 - 18.0 * (0.45 + 0.55 * open);
    return vec2(cover(lens(c, 10.0, 1.0, 1.0, bottom), pu), 0.0);
  }
  if (style < 2.5) {
    return vec2(cover(lens(c, 7.0, 0.5, 3.0, -1.0 - 14.0 * open), pu), 0.0);
  }
  if (style < 3.5) {
    // The speaking mouth: wide, deep at a full syllable, with the tongue showing.
    float w = TALK_HALF * (0.8 + 0.2 * open);
    float depth = 2.5 + TALK_DEPTH * open;
    float mouthCov = cover(lens(c, w, 1.0, 3.5, 1.0 - 2.0 * depth), pu);
    float tongue = 0.0;
    if (open > 0.35) {
      float tt = 1.0 - depth * 0.55;
      tongue = cover(lens(c, w * 0.62, tt, tt + depth * 0.25, 1.0 - depth * 1.35), pu);
    }
    return vec2(mouthCov, tongue);
  }
  if (style < 4.5) {
    return vec2(cover(ellipseDist(c - vec2(0.0, -2.0), vec2(3.2 + 1.6 * open, 2.8 + 3.4 * open)), pu), 0.0);
  }
  if (style < 5.5) {
    return vec2(cover(sdSeg(c, vec2(-6.0, -1.0), vec2(6.0, -1.0)) - 1.3, pu), 0.0);
  }
  // Wavy (worried): a small squiggle below the mouth line, clear of the nose ring.
  vec2 w = c - vec2(0.0, -2.5);
  float wavy = min(sdSeg(w, vec2(0.0, -0.8), vec2(3.8, 1.2)), sdSeg(w, vec2(3.8, 1.2), vec2(7.5, -0.8)));
  return vec2(cover(wavy - 1.1, pu), 0.0);
}

// A closed, happy or squeezed eye as a line (folded head xy, units): distance to its middle.
float eyeLine(vec2 e, float style) {
  if (style < 1.5) return sdBezier2(e, vec2(29.0, 132.0), vec2(21.0, 143.0), vec2(13.0, 132.0));
  if (style < 2.5) return sdBezier2(e, vec2(29.0, 136.0), vec2(21.0, 129.5), vec2(13.0, 136.0));
  return min(sdSeg(e, vec2(28.0, 141.0), vec2(15.0, 136.0)), sdSeg(e, vec2(15.0, 136.0), vec2(28.0, 131.0)));
}

// A brow (folded head xy, units): signed distance to the stroke.
float brow(vec2 e, float style) {
  // Bold: a calm, slightly arched stroke (its inner end not lower than the outer one).
  if (style < 1.5) return sdBezier2(e, vec2(31.0, 151.0), vec2(21.5, 156.5), vec2(12.0, 153.0)) - 1.7;
  if (style < 2.5) return sdSeg(e, vec2(29.0, 150.0), vec2(12.0, 156.0)) - 1.4;
  return sdBezier2(e, vec2(30.0, 154.0), vec2(21.0, 161.0), vec2(12.0, 155.0)) - 1.4;
}

// Signed distance (units) to the rising chart on the belly (body xy).
float chart(vec2 c) {
${chartSegments()}
  return d - 1.7;
}

// The cleft down the front of the nearest hoof (two toes) at p (root frame; b: body frame), as
// coverage, in the hoof's own frame: a toward its sole, the cleft on the side facing forward,
// from the sole up its lower part.
float hoofCleft(vec3 p, vec3 b, float px) {
  vec3 hl = p - vec3(-HIP_X, u_legs.xy) - HOOF_SHIFT;
  vec3 hr = p - vec3(HIP_X, u_legs.zw) - HOOF_SHIFT;
  vec3 fl = b - u_arms[1].xyz;
  vec3 fr = b - u_arms[3].xyz;
  vec3 q = hl;
  vec3 a = vec3(0.0, -1.0, 0.0);
  float ry = HOOF_RAD.y;
  float best = dot(hl, hl);
  float d = dot(hr, hr);
  if (d < best) {
    best = d;
    q = hr;
  }
  d = dot(fl, fl);
  if (d < best) {
    best = d;
    q = fl;
    a = normalize(u_arms[1].xyz - u_arms[0].xyz);
    ry = HAND_RAD.y;
  }
  d = dot(fr, fr);
  if (d < best) {
    q = fr;
    a = normalize(u_arms[3].xyz - u_arms[2].xyz);
    ry = HAND_RAD.y;
  }
  vec3 n = cross(a, vec3(0.0, 0.0, 1.0));
  n = dot(n, n) > 0.04 ? normalize(n) : vec3(1.0, 0.0, 0.0);
  if (dot(q, cross(n, a)) <= 0.0) return 0.0;
  float rise = smoothstep(-0.55 * ry, -0.2 * ry, dot(q, a));
  return cover(abs(dot(q, n)) - CLEFT_HALF, px) * rise;
}

// The lit colour of the body at p (root frame, m) of material m seen along rd (root frame), with
// its decals.
vec3 surfaceColor(vec3 p, float m, float px, vec3 rd) {
  vec3 n = normalize(calcNormal(p) * u_root);
  vec3 albedo = albedoOf(m);
  vec4 lp = lightOf(m);
  vec3 b = p - vec3(0.0, u_rootOrigin.w, 0.0);
  vec3 h = headFrame(b);
  float sx = h.x < 0.0 ? -1.0 : 1.0;
  vec3 hu = vec3(abs(h.x), h.y, h.z) / U;
  float pu = px / U;
  // Decals that take the light of the surface.
  if (abs(m - M_EYE) < 0.5) {
    vec3 v = hu - EYE_CU;
    vec2 l = vec2(dot(v, EYE_T), dot(v, EYE_B));
    vec2 g = vec2(sx * u_eyes.x, u_eyes.y) / U;
    float cov = cover(ellipseDist(l - g, PUPIL_RAD * vec2(u_eyes.z, u_eyes.z * u_body.w)), pu);
    albedo = mix(albedo, C_PUPIL, cov);
    lp = mix(lp, L_PUPIL, cov);
  } else if (abs(m - M_EAR) < 0.5) {
    vec3 e = earFrame(h) / U;
    if (e.z > 0.0) {
      float cov = cover(ellipseDist(e.xy - INNER_EAR_C, INNER_EAR_RAD), pu);
      albedo = mix(albedo, C_INNER_EAR, cov);
      lp = mix(lp, L_INNER_EAR, cov);
    }
  } else if (abs(m - M_HORN) < 0.5) {
    float along = hornAlong(hornFrame(h) / U);
    float tip = clamp(0.5 + (along - TIP_FROM) * TIP_LENGTH / pu, 0.0, 1.0);
    albedo = mix(albedo, C_HORN_TIP, tip);
    lp = mix(lp, L_HORN_TIP, tip);
    if (along < BAND_SEGMENT + 1.0) {
      float band = cover(abs(along - BAND_SEGMENT - BAND_AT) * BAND_LENGTH - BAND_HALF, pu);
      albedo = mix(albedo, sx < 0.0 ? u_long : u_short, band);
      lp = mix(lp, L_BAND, band);
    }
  } else if (abs(m - M_MUZZLE) < 0.5) {
    vec3 v = hu - NOSTRIL_P;
    if (abs(dot(v, NOSTRIL_N)) < 4.0) {
      float cov = cover(ellipseDist(vec2(dot(v, NOSTRIL_T), dot(v, NOSTRIL_B)), NOSTRIL_RAD), pu);
      albedo = mix(albedo, C_BROWN, cov);
      lp = mix(lp, L_BROWN, cov);
    }
  }
  vec3 col = toonLit(albedo, lp.x, lp.y, dot(n, LIGHT), n.z, SHADOW_TINT, RIM_COLOR, RIM_STRENGTH);
  col = mix(col, vec3(1.0), glint(n, lp.z));
  if (m > 13.5) col = mix(col, C_CLEFT, hoofCleft(p, b, px) * 0.85);
  // Legs and hooves on the side turned away from the viewer take less light, so the near and
  // the far legs read apart in a turned Bull.
  if ((m > 9.5 && m < 11.5) || m > 13.5) {
    float side = b.x < 0.0 ? -1.0 : 1.0;
    col *= mix(1.0, FAR_LIMB_SHADE, smoothstep(0.1, 0.4, side * rd.x));
  }
  // Flat decals over the light.
  if (abs(m - M_EYE) < 0.5) {
    if (u_eyes.w > 0.5) {
      vec3 v = hu - EYE_CU;
      vec2 l = vec2(dot(v, EYE_T), dot(v, EYE_B));
      float size = u_eyes.z;
      float open = u_body.w;
      vec2 g = u_eyes.xy / U;
      vec2 big = vec2(sx * (g.x + 2.5 * size), g.y + 2.9 * size * open);
      vec2 small = vec2(sx * (g.x - 2.4 * size), g.y - 2.6 * size * open);
      col = mix(col, vec3(1.0), cover(length(l - big) - 2.3 * size, pu));
      col = mix(col, vec3(1.0), cover(length(l - small) - 1.1 * size, pu) * 0.85);
    }
  } else if (abs(m - M_HEAD) < 0.5) {
    if (hu.z > HEAD_CZU) {
      if (u_style.x > 0.5) col = mix(col, C_INK, cover(eyeLine(hu.xy, u_style.x) - 1.6, pu));
      if (u_style.y > 0.5) col = mix(col, C_INK, cover(brow(hu.xy, u_style.y), pu));
    }
    if (u_fx.x > 0.0) {
      vec3 v = hu - CHEEK_P;
      if (abs(dot(v, CHEEK_N)) < 6.0) {
        float cov = cover(ellipseDist(vec2(dot(v, CHEEK_T), dot(v, CHEEK_B)), CHEEK_RAD), pu);
        col = mix(col, C_CHEEK, cov * 0.5 * u_fx.x);
      }
    }
  } else if (abs(m - M_MUZZLE) < 0.5) {
    if (hu.z > MUZZLE_CZU) {
      vec2 cov = mouth(hu.xy, pu);
      col = mix(col, C_MOUTH, cov.x);
      col = mix(col, C_TONGUE, cov.y);
    }
  } else if (abs(m - M_BELLY) < 0.5) {
    vec3 bu = b / U;
    if (bu.z > BELLY_CZU) col = mix(col, u_long, cover(chart(bu.xy), pu));
  }
  return col;
}

vec4 over(vec4 acc, vec3 c, float a) {
  return vec4(c * a, a) + acc * (1.0 - a);
}

// Signed distance to a four-point star of outer radius r turned by a.
float star(vec2 p, float r, float a) {
  float phi = atan(p.y, p.x) - a;
  float f = abs(mod(phi + 0.785398163, 1.570796327) - 0.785398163);
  vec2 s = length(p) * vec2(cos(f), sin(f));
  vec2 tip = vec2(r, 0.0);
  vec2 inner = vec2(r * 0.38 * 0.707106781, r * 0.38 * 0.707106781);
  float d = sdSeg(s, tip, inner);
  vec2 edge = inner - tip;
  vec2 rel = s - tip;
  return edge.x * rel.y - edge.y * rel.x > 0.0 ? -d : d;
}

// The dizzy stars on the side of the body given by front (1: in front of it, 0: behind it).
vec4 stars(vec4 acc, vec2 q, float px, float zBody, float front) {
  for (int i = 0; i < ${STAR_COUNT}; i++) {
    vec4 s = u_stars[i];
    float inFront = s.z > zBody ? 1.0 : 0.0;
    if (abs(inFront - front) > 0.5) continue;
    float cov = cover(star(q - s.xy, u_fx.w, s.w), px) * u_fx.z;
    if (cov > 0.0) acc = over(acc, u_funding, cov);
  }
  return acc;
}

// Radial falloff of the contact shadow (1 at the centre, 0 at the rim).
float shadowFalloff(float r) {
  if (r < 0.55) return mix(1.0, 0.55, r / 0.55);
  return mix(0.55, 0.0, clamp((r - 0.55) / 0.45, 0.0, 1.0));
}

// A drop (2D, y up): round at the bottom (radius r around the origin), narrowing to its point at
// height h.
float sdDrop(vec2 p, float r, float h) {
  p.x = abs(p.x);
  float tip = r * 0.12;
  float b = (r - tip) / h;
  float a = sqrt(1.0 - b * b);
  float k = dot(p, vec2(-b, a));
  if (k < 0.0) return length(p) - r;
  if (k > a * h) return length(p - vec2(0.0, h)) - tip;
  return dot(p, vec2(a, b)) - r;
}

// The worried sweat drop on the forehead, in front of the head: a clear drop of the volume
// colour with a darker outline and a white glint.
vec4 sweatDrop(vec4 acc, vec2 q, float px) {
  vec2 l = q - u_sweat.xy;
  float r = u_sweat.z;
  float d = sdDrop(l, r, u_sweat.w);
  float cov = cover(d, px) * u_fx.y;
  if (cov <= 0.0) return acc;
  vec3 col = mix(u_volume, vec3(1.0), SWEAT_LIGHTEN);
  col = mix(col, u_volume * SWEAT_EDGE, 1.0 - cover(d + max(r * 0.2, px), px));
  float shine = cover(ellipseDist(l - r * vec2(-0.34, 0.22), r * vec2(0.2, 0.34)), px);
  col = mix(col, vec3(1.0), shine * 0.9);
  return over(acc, col, cov);
}

// Landing dust: soft round puffs under the body (they never hide the hooves).
vec4 dust(vec4 acc, vec2 q, float px) {
  int count = int(u_view.w + 0.5);
  for (int i = 0; i < ${MAX_PARTICLES}; i++) {
    if (i >= count) break;
    vec4 pt = u_particle[i];
    vec2 d = q - pt.xy;
    float r = length(d);
    if (r > pt.z + px) continue;
    int slot = i / 4;
    float tone = u_particleTone[slot][i - slot * 4];
    if (tone < ${glslFloat(DUST_PAINT - 0.5)}) continue;
    float a = (tone - floor(tone)) * (1.0 - smoothstep(0.25 * pt.z, pt.z, r));
    acc = over(acc, C_DUST, a);
  }
  return acc;
}

vec3 confettiColor(float paint) {
  if (paint < 0.5) return u_long;
  if (paint < 1.5) return u_short;
  if (paint < 2.5) return u_funding;
  return u_brand;
}

void main() {
  vec2 q = (gl_FragCoord.xy - u_origin) * u_upp;
  float px = u_upp;
  float w = u_view.z;
  vec4 acc = vec4(0.0);

  // Contact shadow on the surface under the hooves.
  if (u_shadow.w > 0.0) {
    vec2 s = (q - u_shadow.xy) / (vec2(1.0, SHADOW_FLAT) * u_shadow.z);
    acc = over(acc, vec3(0.0), shadowFalloff(length(s)) * u_shadow.w);
  }

  // The body: an orthographic ray down the view z, marched in the root frame.
  vec3 down = u_root * vec3(0.0, 0.0, -1.0);
  float rdl = length(down);
  vec3 rd = down / rdl;
  vec3 ro = u_root * vec3(q, 0.0) + u_rootOrigin.xyz;
  // Only along the span where the ray passes a part group, and not at all when it passes none.
  passBounds(ro, rd, w + 2.0 * px);
  float t0 = max(-u_view.x * rdl, gT0);
  float t1 = min(-u_view.y * rdl, gT1);
  vec4 hit = t0 < t1 ? sdfMarch(ro, rd, t0, t1, px * 0.25) : vec4(t0, 0.0, 1e3, 1e3);
  vec4 body = vec4(0.0);
  float zBody = -1e3;
  if (hit.y > 0.5) {
    vec3 p = ro + rd * hit.x;
    zBody = -hit.x / rdl;
    vec4 parts = mapDetail(p);
    float m = parts.y;
    vec3 col = surfaceColor(p, m, px, rd);
    // Where two parts meet: half the contour on each side, in the fainter part's colour.
    if (parts.w > 0.5 && parts.z < w) {
      vec4 la = lightOf(m);
      vec4 lb = lightOf(parts.w);
      float line = cover(parts.z - w * 0.5, px) * min(la.w, lb.w);
      vec3 tone = la.w <= lb.w ? albedoOf(m) : albedoOf(parts.w);
      col = mix(col, tone * CONTOUR_TINT, line);
    }
    // A part in front passed close by: its outline over the part behind.
    if (hit.w < w) {
      float mg = map(ro + rd * hit.z).y;
      if (abs(mg - m) > 0.5 || hit.x - hit.z > SAME_PART_GAP) {
        float line = cover(hit.w - w, px) * lightOf(mg).w;
        col = mix(col, albedoOf(mg) * CONTOUR_TINT, line);
      }
    }
    body = vec4(col, 1.0);
  } else if (hit.z < w + px) {
    // The silhouette: the edge pixels of the body and the contour outside it.
    vec3 p = ro + rd * hit.x;
    zBody = -hit.x / rdl;
    float m = map(p).y;
    float fill = cover(hit.z, px);
    float line = cover(hit.z - w, px) * lightOf(m).w * (1.0 - fill);
    vec3 col = fill > 0.0 ? surfaceColor(p, m, px, rd) : vec3(0.0);
    body = vec4(col * fill + albedoOf(m) * CONTOUR_TINT * line, fill + line);
  }

  if (u_view.w > 0.5) acc = dust(acc, q, px);
  if (u_fx.z > 0.0) acc = stars(acc, q, px, zBody, 0.0);
  acc = body + acc * (1.0 - body.a);
  if (u_fx.z > 0.0) acc = stars(acc, q, px, zBody, 1.0);

  if (u_fx.y > 0.0) acc = sweatDrop(acc, q, px);

  // Sleep letters: a "z" of three strokes each.
  for (int i = 0; i < ${LETTER_COUNT}; i++) {
    float a = u_letterAlpha[i];
    if (a <= 0.0) continue;
    vec4 z = u_letters[i];
    vec2 d = q - z.xy;
    float c = cos(z.w);
    float s = sin(z.w);
    vec2 g = vec2(c * d.x + s * d.y, -s * d.x + c * d.y) / z.z;
    float stroke = min(sdSeg(g, vec2(-0.2, 0.22), vec2(0.2, 0.22)), sdSeg(g, vec2(0.2, 0.22), vec2(-0.2, -0.22)));
    stroke = min(stroke, sdSeg(g, vec2(-0.2, -0.22), vec2(0.2, -0.22))) - 0.065;
    acc = over(acc, u_foreground, cover(stroke * z.z, px) * a);
  }

  // Confetti: paper cards flipping in 3D, in front of everything.
  int count = int(u_view.w + 0.5);
  for (int i = 0; i < ${MAX_PARTICLES}; i++) {
    if (i >= count) break;
    vec4 pt = u_particle[i];
    vec2 d = q - pt.xy;
    if (length(d) > pt.z * 1.6 + px) continue;
    int slot = i / 4;
    float tone = u_particleTone[slot][i - slot * 4];
    float paint = floor(tone);
    if (paint > ${glslFloat(DUST_PAINT - 0.5)}) continue;
    float c = cos(pt.w);
    float s = sin(pt.w);
    float flip = 0.35 + 0.65 * abs(sin(pt.w * 1.7));
    vec2 l = vec2(c * d.x - s * d.y, s * d.x + c * d.y);
    acc = over(acc, confettiColor(paint), cover(sdBox2(l, vec2(pt.z * flip, pt.z * 0.6)), px) * (tone - paint));
  }
  outColor = acc;
}
`;

/**
 * Bull, ray-marched: signed-distance ellipsoids, capsules, round cones and a torus in the rig's
 * transform tree, toon lit like the art, with contour lines at the silhouette, at depth edges
 * and where two parts meet, and the face, horn bands and belly chart as decals on the surface.
 *
 * Units are metres. Screen space `q`: relative to the pivot (`u_origin`), y up. `u_root` turns
 * the orthographic view ray into the root frame (the model between the hooves, y up, the face
 * toward +z); the body frame is the root frame lifted by the bob, and `u_head` turns it into
 * the head frame around the neck. Mirrored parts (ears, horns, eyes) are folded onto the right
 * side. Colours are display sRGB like the art; the output is premultiplied, with the contact
 * shadow, dizzy stars, sweat drop, sleep letters and particles composited in screen space.
 */
export const BULL_FRAGMENT_SHADER = [
  BULL_HEADER,
  GLSL_SD_SEGMENT,
  GLSL_SD_BOX2,
  GLSL_SD_ELLIPSOID,
  GLSL_SD_CAPSULE,
  GLSL_SD_ROUND_CONE,
  GLSL_SD_TORUS_Z,
  GLSL_SD_BEZIER2,
  GLSL_SMIN,
  GLSL_OP_UNION,
  BULL_PARTS,
  sceneFunction("map", false),
  sceneFunction("mapDetail", true),
  GLSL_SDF_NORMAL,
  glslSdfMarch(MARCH_STEPS),
  GLSL_TOON_LIGHT,
  BULL_SHADE,
].join("\n\n");

/** Bull's program for the shared WebGL core. */
export const BULL_PROGRAM: WebglMascotProgram<BullVec4Uniform, BullVec3Uniform, BullMat3Uniform> = {
  label: "bull",
  vertex: FULLSCREEN_VERTEX_SHADER,
  fragment: BULL_FRAGMENT_SHADER,
  uniforms: BULL_UNIFORM_NAMES,
};

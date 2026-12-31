import { Vec3, Xform } from "./bullMath";

/**
 * Bull's rest geometry in model units: the origin is between the hooves on the ground, y is up
 * and the face looks toward +z. One unit is one pixel of the concept sheet (212 units from the
 * hooves to the horn tips, see `UNIT`).
 */
export interface EllipsoidShape {
  readonly cx: number;
  readonly cy: number;
  readonly cz: number;
  readonly rx: number;
  readonly ry: number;
  readonly rz: number;
}

function shape(
  cx: number,
  cy: number,
  cz: number,
  rx: number,
  ry: number,
  rz: number,
): EllipsoidShape {
  return { cx, cy, cz, rx, ry, rz };
}

/** Roll pivot: the middle of the 176-unit collision box (hooves to the top of the head). */
export const CENTER_Y = 88;

export const BODY = shape(0, 56, 0, 44, 38, 36);
/** Heavy bull shoulders: a broad chest and a hump behind the neck, blended into the body. */
export const CHEST = shape(0, 77, -2, 45, 25, 34);
export const HUMP = shape(0, 95, -13, 31, 17, 21);
/** Blend width of body, chest and hump: one smooth torso without creases between them. */
export const TORSO_BLEND = 6;
export const BELLY = shape(0, 47, 25, 27, 23, 12);
/** A broad bull head (wider than tall, a flat brow) and its wide nose pad. */
export const HEAD = shape(0, 127, 8, 50, 42.5, 41);
export const MUZZLE = shape(0, 102, 32, 40, 22, 19);
/** Head rotations turn around the neck. */
export const NECK_Y = 94;
export const NECK_Z = 4;
/** Top of the head, where the speech bubble points. */
export const HEAD_TOP_Y = 182;
export const HEAD_TOP_Z = 8;

export const SHOULDER_X = 35;
export const SHOULDER_Y = 72;
export const SHOULDER_Z = 7;
export const ARM_LENGTH = 30;
export const ARM_RADIUS = 10;
export const HAND_RX = 10.2;
export const HAND_RY = 7.4;
export const HAND_RZ = 10.2;

export const HIP_X = 16;
export const HIP_Y = 32;
export const HIP_Z = -2;
export const LEG_LENGTH = 20;
export const LEG_RADIUS = 10.4;
export const HOOF_RX = 11;
export const HOOF_RY = 6.2;
export const HOOF_RZ = 11.5;
/** Lowest hoof centre of a standing leg (the hoof sole on the ground). */
export const HOOF_FLOOR = 6.4;
/** A hind hoof sits this far below and in front of the leg end. */
export const HOOF_DROP = 5.6;
export const HOOF_FORWARD = 1.5;
/** A front hoof sits this far past the leg end, along the leg; its short axis runs along it. */
export const HAND_REACH = 2.5;
/** The cleft down the front of every hoof (two toes): half its width, units. */
export const CLEFT_HALF_WIDTH = 0.75;

/** Small ear root on the side of the head below the horns, and the droop of the rest pose (15°). */
export const EAR_ROOT_X = 43;
export const EAR_ROOT_Y = 139;
export const EAR_ROOT_Z = 2;
export const EAR_RX = 12;
export const EAR_RY = 7;
export const EAR_RZ = 5;
export const EAR_OFFSET = 10;
export const EAR_DROOP = 0.26;
/** Each ear turns this far toward the viewer around its root. */
export const EAR_TURN = 0.35;
/** The pink inside of the ear on its front: centre (along the ear) and radii. */
export const INNER_EAR_ALONG = 1.05;
export const INNER_EAR_RX = 8;
export const INNER_EAR_RY = 4.2;

/**
 * Bull horns: they leave the sides of the head level, sweep outward, then curve up and a little
 * forward to a point. Pivot on the head and the tilt (19°) of the axis from the pivot to the
 * tip. In the horn frame (x outward, y along the tilted axis, z toward the viewer) each horn is
 * a tapering tube along `path` ((x, y, z) triples from the root, on the head's upper side
 * behind its outline, to the start of the tip segment), one radius of `radii` per segment, and a last segment from
 * there to the tip `(0, wickTop, tipZ)` with `WICK_RADIUS`. Tumbling, each horn collides as
 * round ends inside that tube: a disc at each path point listed in `ends` (the drawn radius
 * there) and the tip disc. Both horns are mirror images.
 */
export const HORN_PIVOT_X = 39;
export const HORN_PIVOT_Y = 147;
export const HORN_PIVOT_Z = 0;
export const HORN_TILT = 0.339;
export interface HornShape {
  readonly wickTop: number;
  readonly tipZ: number;
  readonly path: readonly number[];
  readonly radii: readonly number[];
  readonly ends: readonly number[];
}
export const HORN_UP: HornShape = {
  wickTop: 54.1,
  tipZ: 9,
  path: [
    6.5, 5, -1.3, 9.4, 8.6, -0.9, 11.9, 12.7, -0.5, 13.6, 17.1, 0.1, 14.6, 21.5, 0.8, 14.9, 26.2,
    1.5, 14.5, 30.8, 2.3, 13.3, 35.3, 3.2, 11.5, 39.7, 4.2, 9.3, 43.7, 5.3, 6.5, 47.5, 6.4, 3.3, 51,
    7.7,
  ],
  radii: [8.8, 8.3, 7.7, 7.1, 6.5, 5.9, 5.3, 4.7, 4.1, 3.5, 2.9],
  ends: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11],
};
export const HORN_DOWN: HornShape = HORN_UP;
export const WICK_RADIUS = 2.1;
/** Share of the horn spring's wobble that bends a horn (horns are stiff: a slight give only). */
export const HORN_FLEX = 0.1;
/**
 * The candle band at each horn root (long colour left, short colour right): a thin ring at
 * `BAND_AT` of horn segment `BAND_SEGMENT`, and its width, units.
 */
export const BAND_SEGMENT = 0;
export const BAND_AT = 0.45;
export const BAND_WIDTH = 2.6;
/** The darker horn tip starts this many path segments before the tip. */
export const HORN_TIP_SEGMENTS = 3.6;

/**
 * The tail leaves the top of the rump and hangs to about knee height, so its tassel never sits
 * at hoof level (where it would read as another foot); a rope thick enough to read as a bull's.
 */
export const TAIL_ROOT_X = 8;
export const TAIL_ROOT_Y = 66;
export const TAIL_ROOT_Z = -31;
export const TAIL_SEGMENTS = 4;
export const TAIL_SEGMENT_LENGTH = 10.5;
export const TAIL_RADIUS = 3.4;
/** The tassel at the end of the hanging tail. */
export const TAIL_TUFT_RX = 7.4;
export const TAIL_TUFT_RY = 11;
export const TAIL_TUFT_RZ = 7.4;
/** The tassel hangs this far past the last tail segment. */
export const TAIL_TUFT_OFFSET = 3;
/** Each tail segment hangs this much steeper than the one before it (the tail falls), rad. */
export const TAIL_HANG = 0.2;

/** The forelock curl between the horns: two small ellipsoids leaning apart. */
export const TUFT_X = 6;
export const TUFT_Y = 165;
export const TUFT_Z = 22;
export const TUFT_RX = 8;
export const TUFT_RY = 7.5;
export const TUFT_RZ = 6;
export const TUFT_ROLL = 0.75;

/** The muzzle line where the mouth sits, and the talking mouth's full size. */
export const MOUTH_Y = 92;
export const TALK_HALF_WIDTH = 9.5;
export const TALK_DEPTH = 13.5;
/** How far the jaw drops the lower muzzle at a fully open mouth (it stays around the mouth). */
export const JAW_DROP = 6;
/**
 * The gold nose ring on the muzzle: centre height, ring radius, thickness and lift over the
 * muzzle surface, units. Its top hangs between the nostrils and its bottom stays clear of the
 * widest mouth (talk, grin).
 */
export const RING_Y = 102.5;
export const RING_RADIUS = 5;
export const RING_WIDTH = 2.6;
export const RING_LIFT = 1.2;
/** Dizzy stars: count, orbit radii above the head and star size, units. */
export const STAR_COUNT = 3;
export const STAR_ORBIT_X = 38;
export const STAR_ORBIT_Z = 24;
export const STAR_SIZE = 6.5;
/**
 * The worried sweat drop high on the right of the forehead, clear of the horn root and the brow:
 * the centre of its round bottom and its radius, and its height from there to the point, units.
 */
export const SWEAT_X = 25;
export const SWEAT_Y = 159;
export const SWEAT_Z = 28;
export const SWEAT_RADIUS = 5.2;
export const SWEAT_HEIGHT = 10;

/** A point on the front of an ellipsoid above the model-space (x, y), with its surface frame. */
export class SurfacePoint {
  readonly point = new Vec3();
  readonly normal = new Vec3();
  /** Tangent, bitangent and normal as the columns of the linear part, for flat decals. */
  readonly basis = new Xform();
}

/** The front surface point of `s` above (x, y), lifted by `lift` along the normal. */
export function surfacePoint(
  s: EllipsoidShape,
  x: number,
  y: number,
  lift: number,
  out: Vec3,
): Vec3 {
  const dx = (x - s.cx) / s.rx;
  const dy = (y - s.cy) / s.ry;
  const w = Math.sqrt(Math.max(0, 1 - dx * dx - dy * dy));
  let nx = dx / s.rx;
  let ny = dy / s.ry;
  let nz = w / s.rz;
  const len = Math.sqrt(nx * nx + ny * ny + nz * nz);
  nx /= len;
  ny /= len;
  nz /= len;
  return out.set(x + nx * lift, y + ny * lift, s.cz + s.rz * w + nz * lift);
}

function frameAt(s: EllipsoidShape, x: number, y: number, lift: number): SurfacePoint {
  const out = new SurfacePoint();
  surfacePoint(s, x, y, lift, out.point);
  const dx = (x - s.cx) / s.rx;
  const dy = (y - s.cy) / s.ry;
  const w = Math.sqrt(Math.max(0, 1 - dx * dx - dy * dy));
  const n = out.normal.set(dx / s.rx, dy / s.ry, w / s.rz).normalize();
  // Tangent close to +x (reference × normal), bitangent close to +y (normal × tangent).
  const steep = Math.abs(n.y) > 0.95;
  const reference = steep ? new Vec3(0, 0, -1) : new Vec3(0, 1, 0);
  const t = new Vec3(
    reference.y * n.z - reference.z * n.y,
    reference.z * n.x - reference.x * n.z,
    reference.x * n.y - reference.y * n.x,
  ).normalize();
  const b = new Vec3(n.y * t.z - n.z * t.y, n.z * t.x - n.x * t.z, n.x * t.y - n.y * t.x);
  out.basis.setLinear(t.x, b.x, n.x, t.y, b.y, n.y, t.z, b.z, n.z);
  return out;
}

/** Eye anchors (left, right) on the head. */
export const EYES: readonly SurfacePoint[] = [
  frameAt(HEAD, -21, 137, 0),
  frameAt(HEAD, 21, 137, 0),
];
export const EYE_RX = 9.2;
export const EYE_RY = 10.2;
export const EYE_RZ = 3.6;
/** The eye white sits this far into the head along its normal (it bulges out by the rest). */
export const EYE_SINK = 1.4;
export const PUPIL_RX = 6.2;
export const PUPIL_RY = 6.8;
/** Pupil travel inside the eye at a full gaze, units. */
export const GAZE_REACH = 3.4;

/** Blushing cheeks: anchors (left, right) on the head and the blush radii. */
export const CHEEKS: readonly SurfacePoint[] = [
  frameAt(HEAD, -35, 118, 0.6),
  frameAt(HEAD, 35, 118, 0.6),
];
export const CHEEK_RX = 8.5;
export const CHEEK_RY = 6.5;

/** Nostrils: anchors (left, right) on the muzzle and their radii. */
export const NOSTRILS: readonly SurfacePoint[] = [
  frameAt(MUZZLE, -14.5, 108, 0),
  frameAt(MUZZLE, 14.5, 108, 0),
];
export const NOSTRIL_RX = 5;
export const NOSTRIL_RY = 3.8;

/** The rising chart on the belly (from the concept sheet), as model-space points. */
function bellyChart(xy: readonly number[]): Float64Array {
  const count = xy.length / 2;
  const out = new Float64Array(count * 3);
  const p = new Vec3();
  for (let i = 0; i < count; i += 1) {
    surfacePoint(BELLY, xy[i * 2], xy[i * 2 + 1], 0.6, p);
    out[i * 3] = p.x;
    out[i * 3 + 1] = p.y;
    out[i * 3 + 2] = p.z;
  }
  return out;
}

export const BELLY_CHART = bellyChart([-16, 38, -8, 47, -1, 42, 8, 55, 16, 51]);
export const BELLY_CHART_COUNT = BELLY_CHART.length / 3;

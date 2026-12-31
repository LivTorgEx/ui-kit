import { clamp, lerp } from "../engine/math";
import { UNIT } from "./constants";
import type { BullHitShapes } from "./bullHitShapes";
import { smoothstep, Vec3, Xform } from "./bullMath";
import {
  ARM_LENGTH,
  ARM_RADIUS,
  BELLY,
  BODY,
  CENTER_Y,
  CHEST,
  EAR_DROOP,
  EAR_OFFSET,
  EAR_ROOT_X,
  EAR_ROOT_Y,
  EAR_ROOT_Z,
  EAR_RX,
  EAR_RY,
  EAR_RZ,
  EAR_TURN,
  GAZE_REACH,
  HAND_REACH,
  HAND_RX,
  HAND_RY,
  HAND_RZ,
  HEAD,
  HEAD_TOP_Y,
  HEAD_TOP_Z,
  HIP_X,
  HIP_Y,
  HIP_Z,
  HOOF_DROP,
  HOOF_FLOOR,
  HOOF_FORWARD,
  HOOF_RX,
  HOOF_RY,
  HOOF_RZ,
  HORN_DOWN,
  HORN_FLEX,
  HORN_PIVOT_X,
  HORN_PIVOT_Y,
  HORN_PIVOT_Z,
  HORN_TILT,
  HORN_UP,
  HUMP,
  JAW_DROP,
  LEG_LENGTH,
  LEG_RADIUS,
  MUZZLE,
  NECK_Y,
  NECK_Z,
  RING_LIFT,
  RING_Y,
  SHOULDER_X,
  SHOULDER_Y,
  SHOULDER_Z,
  STAR_COUNT,
  STAR_ORBIT_X,
  STAR_ORBIT_Z,
  STAR_SIZE,
  surfacePoint,
  SWEAT_HEIGHT,
  SWEAT_RADIUS,
  SWEAT_X,
  SWEAT_Y,
  SWEAT_Z,
  TAIL_HANG,
  TAIL_RADIUS,
  TAIL_ROOT_X,
  TAIL_ROOT_Y,
  TAIL_ROOT_Z,
  TAIL_SEGMENT_LENGTH,
  TAIL_SEGMENTS,
  TAIL_TUFT_OFFSET,
  TAIL_TUFT_RX,
  TAIL_TUFT_RY,
  TAIL_TUFT_RZ,
  TUFT_ROLL,
  TUFT_RX,
  TUFT_RY,
  TUFT_RZ,
  TUFT_X,
  TUFT_Y,
  TUFT_Z,
  WICK_RADIUS,
  type EllipsoidShape,
  type HornShape,
} from "./bullModel";
import type {
  ArmPose,
  BrowStyle,
  BullPlacement,
  BullPose,
  EyeStyle,
  LegPose,
  MouthStyle,
} from "./bullPose";
import { TAIL_BOUND, TAIL_JOINTS, TAIL_TASSEL, type BullUniforms } from "./bullUniforms";

/** Most points of a horn: its path plus the tip. */
const MAX_HORN_POINTS = 24;
/** Room kept around the body's depth range for the nose ring and the contour, units. */
const DEPTH_PAD = 4;
/** A front leg's bound reaches this far past its hoof centre, units. */
const ARM_BOUND_PAD = 14;
const TURN = Math.PI * 2;

/** Shader codes of the face styles (`u_style`); the shader reads the same numbers. */
export function eyeStyleCode(style: EyeStyle): number {
  switch (style) {
    case "open":
      return 0;
    case "happy":
      return 1;
    case "closed":
      return 2;
    case "squeeze":
      return 3;
  }
}

export function browCode(style: BrowStyle): number {
  switch (style) {
    case "none":
      return 0;
    case "bold":
      return 1;
    case "worried":
      return 2;
    case "raised":
      return 3;
  }
}

export function mouthCode(style: MouthStyle): number {
  switch (style) {
    case "smile":
      return 0;
    case "grin":
      return 1;
    case "open":
      return 2;
    case "talk":
      return 3;
    case "o":
      return 4;
    case "flat":
      return 5;
    case "wavy":
      return 6;
  }
}

/** The numbers of one ellipsoid or tube on their way to the hit shapes. */
class ShapeSpec {
  cx = 0;
  cy = 0;
  cz = 0;
  rx = 1;
  ry = 1;
  rz = 1;
  /** Tube ends and radius. */
  ax = 0;
  ay = 0;
  az = 0;
  bx = 0;
  by = 0;
  bz = 0;
  radius = 1;
}

/** A muzzle whose lower part follows the jaw. */
class JawMuzzle implements EllipsoidShape {
  cx = MUZZLE.cx;
  cy = MUZZLE.cy;
  cz = MUZZLE.cz;
  rx = MUZZLE.rx;
  ry = MUZZLE.ry;
  rz = MUZZLE.rz;

  open(jaw: number): void {
    this.cy = MUZZLE.cy - jaw * JAW_DROP * 0.5;
    this.ry = MUZZLE.ry + jaw * JAW_DROP * 0.5;
  }
}

/** How far the jaw is open (0..1): it drops the lower muzzle so speech reads at a distance. */
function jawOpening(pose: BullPose): number {
  const open = clamp(pose.mouthOpen, 0, 1);
  switch (pose.mouth) {
    case "talk":
    case "open":
      return open;
    case "grin":
    case "o":
      return open * 0.45;
    case "smile":
    case "flat":
    case "wavy":
      return 0;
  }
}

/**
 * One Bull frame's transform tree (root, body, head, ears, horns, limbs, tail) in view space
 * (canvas CSS px, x right, y up, z toward the viewer): it records the grabbable silhouette of
 * every body part, the head top and the depth range, and writes the shader's rig uniforms. Every
 * number lives in pooled fields and scratch transforms: a frame allocates nothing.
 */
export class BullRig {
  /** View-space top of the head of the last build. */
  readonly headTop = new Vec3();
  /** View-space depth range of the body of the last build, CSS px. */
  zMin = 0;
  zMax = 0;
  private readonly root = new Xform();
  private readonly bodyX = new Xform();
  private readonly headX = new Xform();
  /** The head's turn around the neck, in the body frame. */
  private readonly headTurn = new Xform();
  private readonly partX = new Xform();
  /** A front hoof's turn: its short axis along the leg. */
  private readonly hoofTurn = new Xform();
  private readonly a = new Xform();
  private readonly b = new Xform();
  private readonly p = new Vec3();
  private readonly q = new Vec3();
  private readonly d = new Vec3();
  private readonly spec = new ShapeSpec();
  private readonly muzzle = new JawMuzzle();
  private readonly horn = new Float64Array(MAX_HORN_POINTS * 3);
  private readonly hornRadius = new Float64Array(MAX_HORN_POINTS);
  /** Model-space pose of the frame, units: hoof ends (y, z per hind leg). */
  private readonly feet = new Float64Array(4);
  /** Front leg ends and hoof centres (x, y, z each), left then right. */
  private readonly arms = new Float64Array(12);
  /** Tail joints (x, y, z, segment radius) and the tassel centre. */
  private readonly tail = new Float64Array(TAIL_JOINTS * 4 + 3);
  /** Folded turn of each ear and horn (as on the right side), rad. */
  private readonly earTurn = new Float64Array(2);
  private readonly hornTurn = new Float64Array(2);
  /** View-space star centres (x, y, z) and turns, CSS px. */
  private readonly stars = new Float64Array(STAR_COUNT * 4);
  private readonly sweat = new Float64Array(4);
  private starRadius = 0;
  private ringZ = 0;
  private bob = 0;

  /** Builds the frame for `pose` at `placement` and records its silhouette into `hits`. */
  build(pose: BullPose, placement: BullPlacement, hits: BullHitShapes): void {
    this.zMin = Infinity;
    this.zMax = -Infinity;
    const s = placement.scale;
    const side = 1 / Math.sqrt(Math.max(0.3, pose.squash));
    // root = scale · rotZ(roll) · rotY(yaw) · rotX(pitch) · squash, pivot at the box middle.
    this.a.setRotX(pose.pitch);
    this.b.setScale(side, pose.squash, side);
    this.a.compose(this.a, this.b);
    this.b.setRotY(pose.yaw);
    this.a.compose(this.b, this.a);
    this.b.setRotZ(placement.roll);
    const root = this.root.compose(this.b, this.a);
    root.m00 *= s;
    root.m01 *= s;
    root.m02 *= s;
    root.m10 *= s;
    root.m11 *= s;
    root.m12 *= s;
    root.m20 *= s;
    root.m21 *= s;
    root.m22 *= s;
    const sr = Math.sin(placement.roll);
    const cr = Math.cos(placement.roll);
    root.tx = placement.x + s * sr * CENTER_Y;
    root.ty = -placement.y - s * cr * CENTER_Y;
    root.tz = 0;
    this.bob = pose.bob;
    const bodyX = this.bodyX.copy(root).preTranslate(0, pose.bob, 0);
    this.headTurn
      .setRotYXZ(pose.headYaw, pose.headPitch, pose.headRoll)
      .aroundPivot(0, NECK_Y, NECK_Z);
    const headX = this.headX.compose(bodyX, this.headTurn);

    this.leg(pose, 0, pose.legL, hits);
    this.leg(pose, 1, pose.legR, hits);
    this.shape(bodyX, BODY, hits);
    this.shape(bodyX, CHEST, hits);
    this.shape(bodyX, HUMP, hits);
    this.shape(bodyX, BELLY, hits);
    this.buildTail(pose, bodyX, hits);
    this.arm(pose.armL, 0, bodyX, hits);
    this.arm(pose.armR, 1, bodyX, hits);
    this.ear(0, pose.earL, headX, hits);
    this.ear(1, pose.earR, headX, hits);
    this.buildHorn(0, pose.hornL, HORN_UP, headX, hits);
    this.buildHorn(1, pose.hornR, HORN_DOWN, headX, hits);

    // Head, forelock curl and the muzzle (its lower part drops with the jaw).
    this.shape(headX, HEAD, hits);
    for (let i = 0; i < 2; i += 1) {
      const sideX = i === 0 ? -1 : 1;
      this.a.setRotZ(i === 0 ? TUFT_ROLL : -TUFT_ROLL);
      const e = this.spec;
      e.cx = TUFT_X * sideX;
      e.cy = TUFT_Y;
      e.cz = TUFT_Z;
      e.rx = TUFT_RX;
      e.ry = TUFT_RY;
      e.rz = TUFT_RZ;
      this.ellipsoid(headX, this.a, hits);
    }
    this.muzzle.open(jawOpening(pose));
    this.shape(headX, this.muzzle, hits);
    this.ringZ = surfacePoint(this.muzzle, 0, RING_Y, RING_LIFT, this.d).z;
    this.buildStars(pose, headX);
    headX.applyPoint(SWEAT_X, SWEAT_Y, SWEAT_Z, this.p);
    const headScale = headX.averageScale();
    this.sweat[0] = this.p.x;
    this.sweat[1] = this.p.y;
    this.sweat[2] = SWEAT_RADIUS * headScale;
    this.sweat[3] = SWEAT_HEIGHT * headScale;
    headX.applyPoint(0, HEAD_TOP_Y, HEAD_TOP_Z, this.headTop);
    const pad = DEPTH_PAD * s;
    this.zMin -= pad;
    this.zMax += pad;
  }

  /** View-space x, y of star `i` and its radius (CSS px), for the scissor. */
  starX(i: number): number {
    return this.stars[i * 4];
  }

  starY(i: number): number {
    return this.stars[i * 4 + 1];
  }

  get starSize(): number {
    return this.starRadius;
  }

  /**
   * Writes the rig and face uniforms of the last build: `ppm` CSS px per metre, `placement` the
   * pivot the shader's screen point is measured from.
   */
  writeUniforms(u: BullUniforms, pose: BullPose, ppm: number, placement: BullPlacement): void {
    const v = u.vec4;
    const root = this.root;
    const s = placement.scale;
    // u_root: view (m from the pivot) -> model (m), the inverse of the root's linear part.
    const l00 = root.m00 / s;
    const l01 = root.m01 / s;
    const l02 = root.m02 / s;
    const l10 = root.m10 / s;
    const l11 = root.m11 / s;
    const l12 = root.m12 / s;
    const l20 = root.m20 / s;
    const l21 = root.m21 / s;
    const l22 = root.m22 / s;
    const c00 = l11 * l22 - l12 * l21;
    const c01 = l02 * l21 - l01 * l22;
    const c02 = l01 * l12 - l02 * l11;
    const c10 = l12 * l20 - l10 * l22;
    const c11 = l00 * l22 - l02 * l20;
    const c12 = l02 * l10 - l00 * l12;
    const c20 = l10 * l21 - l11 * l20;
    const c21 = l01 * l20 - l00 * l21;
    const c22 = l00 * l11 - l01 * l10;
    const det = l00 * c00 + l01 * c10 + l02 * c20;
    const k = det === 0 ? 0 : 1 / det;
    const i00 = c00 * k;
    const i01 = c01 * k;
    const i02 = c02 * k;
    const i10 = c10 * k;
    const i11 = c11 * k;
    const i12 = c12 * k;
    const i20 = c20 * k;
    const i21 = c21 * k;
    const i22 = c22 * k;
    // Column-major for GLSL.
    const m = u.mat3.u_root;
    m[0] = i00;
    m[1] = i10;
    m[2] = i20;
    m[3] = i01;
    m[4] = i11;
    m[5] = i21;
    m[6] = i02;
    m[7] = i12;
    m[8] = i22;
    // The model origin seen from the pivot (m), then the model point on the pivot's ray.
    const ox = (root.tx - placement.x) / ppm;
    const oy = (root.ty + placement.y) / ppm;
    const oz = root.tz / ppm;
    const origin = v.u_rootOrigin;
    origin[0] = -(i00 * ox + i01 * oy + i02 * oz);
    origin[1] = -(i10 * ox + i11 * oy + i12 * oz);
    origin[2] = -(i20 * ox + i21 * oy + i22 * oz);
    origin[3] = this.bob * UNIT;
    // u_head: body -> head, the transpose of the head's turn (its rows read as columns).
    const t = this.headTurn;
    const h = u.mat3.u_head;
    h[0] = t.m00;
    h[1] = t.m01;
    h[2] = t.m02;
    h[3] = t.m10;
    h[4] = t.m11;
    h[5] = t.m12;
    h[6] = t.m20;
    h[7] = t.m21;
    h[8] = t.m22;

    const view = v.u_view;
    view[0] = this.zMax / ppm;
    view[1] = this.zMin / ppm;

    const open = clamp(pose.eyeOpen, 0.08, 1);
    const body = v.u_body;
    body[0] = this.muzzle.cy * UNIT;
    body[1] = this.muzzle.ry * UNIT;
    body[2] = this.ringZ * UNIT;
    body[3] = pose.eyeStyle === "open" ? open : 0;
    const ears = v.u_ears;
    ears[0] = Math.cos(this.earTurn[0]);
    ears[1] = Math.sin(this.earTurn[0]);
    ears[2] = Math.cos(this.earTurn[1]);
    ears[3] = Math.sin(this.earTurn[1]);
    const horns = v.u_horns;
    horns[0] = Math.cos(this.hornTurn[0]);
    horns[1] = Math.sin(this.hornTurn[0]);
    horns[2] = Math.cos(this.hornTurn[1]);
    horns[3] = Math.sin(this.hornTurn[1]);
    const legs = v.u_legs;
    for (let i = 0; i < 4; i += 1) legs[i] = this.feet[i] * UNIT;
    const arms = v.u_arms;
    for (let i = 0; i < 2; i += 1) {
      const a = i * 6;
      const o = i * 8;
      arms[o] = this.arms[a] * UNIT;
      arms[o + 1] = this.arms[a + 1] * UNIT;
      arms[o + 2] = this.arms[a + 2] * UNIT;
      // The bound of the leg, around the middle between shoulder and hoof.
      const sx = SHOULDER_X * (i === 0 ? -1 : 1);
      const dx = this.arms[a + 3] - sx;
      const dy = this.arms[a + 4] - SHOULDER_Y;
      const dz = this.arms[a + 5] - SHOULDER_Z;
      arms[o + 3] = (Math.sqrt(dx * dx + dy * dy + dz * dz) / 2 + ARM_BOUND_PAD) * UNIT;
      arms[o + 4] = this.arms[a + 3] * UNIT;
      arms[o + 5] = this.arms[a + 4] * UNIT;
      arms[o + 6] = this.arms[a + 5] * UNIT;
      arms[o + 7] = 0;
    }
    this.writeTail(v.u_tail);

    const eyes = v.u_eyes;
    eyes[0] = pose.gazeX * GAZE_REACH * UNIT;
    eyes[1] = pose.gazeY * GAZE_REACH * open * UNIT;
    eyes[2] = pose.pupil;
    eyes[3] = open > 0.4 ? 1 : 0;
    const style = v.u_style;
    style[0] = eyeStyleCode(pose.eyeStyle);
    style[1] = browCode(pose.brows);
    style[2] = mouthCode(pose.mouth);
    style[3] = clamp(pose.mouthOpen, 0, 1);
    const fx = v.u_fx;
    fx[0] = Math.max(0, pose.blush);
    fx[1] = Math.max(0, pose.sweat);
    fx[2] = pose.stars > 0.01 ? pose.stars : 0;
    fx[3] = this.starRadius / ppm;
    const stars = v.u_stars;
    for (let i = 0; i < STAR_COUNT; i += 1) {
      const k4 = i * 4;
      stars[k4] = (this.stars[k4] - placement.x) / ppm;
      stars[k4 + 1] = (this.stars[k4 + 1] + placement.y) / ppm;
      stars[k4 + 2] = this.stars[k4 + 2] / ppm;
      stars[k4 + 3] = this.stars[k4 + 3];
    }
    const sweat = v.u_sweat;
    sweat[0] = (this.sweat[0] - placement.x) / ppm;
    sweat[1] = (this.sweat[1] + placement.y) / ppm;
    sweat[2] = this.sweat[2] / ppm;
    sweat[3] = this.sweat[3] / ppm;
  }

  // ---------------------------------------------------------------- parts

  private leg(pose: BullPose, index: number, leg: LegPose, hits: BullHitShapes): void {
    const side = index === 0 ? -1 : 1;
    const hipX = HIP_X * side;
    const hipY = HIP_Y + pose.bob;
    // rotX(-swing) · (0, -1, 0): a forward swing moves the hoof toward the viewer.
    const footX = hipX;
    const footY = hipY - Math.cos(leg.swing) * LEG_LENGTH + leg.lift;
    const footZ = HIP_Z + Math.sin(leg.swing) * LEG_LENGTH;
    const y = pose.dangle ? footY : Math.max(HOOF_FLOOR, footY);
    this.feet[index * 2] = y;
    this.feet[index * 2 + 1] = footZ;
    const e = this.spec;
    e.ax = hipX;
    e.ay = hipY;
    e.az = HIP_Z;
    e.bx = footX;
    e.by = y;
    e.bz = footZ;
    e.radius = LEG_RADIUS;
    this.tube(this.root, hits);
    e.cx = footX;
    e.cy = y - HOOF_DROP;
    e.cz = footZ + HOOF_FORWARD;
    e.rx = HOOF_RX;
    e.ry = HOOF_RY;
    e.rz = HOOF_RZ;
    this.ellipsoid(this.root, null, hits);
  }

  private buildTail(pose: BullPose, bodyX: Xform, hits: BullHitShapes): void {
    // A chain of tubes behind the body with a tassel, hanging down and falling steeper toward
    // its end. It swings toward the side that faces the camera, so a turned Bull still shows it;
    // turning swishes it across, and the swing reaches the tip a little later than the root.
    const tailSide = 1 - 2 * smoothstep(0.05, 0.45, pose.yaw);
    let x = TAIL_ROOT_X * tailSide;
    let y = TAIL_ROOT_Y;
    let z = TAIL_ROOT_Z;
    let dx = 0;
    let dy = 0;
    let dz = -1;
    const tail = this.tail;
    const e = this.spec;
    for (let i = 0; i < TAIL_SEGMENTS; i += 1) {
      const elevation = pose.tailLift - i * TAIL_HANG;
      const swing = lerp(pose.tailWag, pose.tailWhip, i / (TAIL_SEGMENTS - 1));
      const azimuth = Math.PI - 0.6 * tailSide + swing * (0.5 + i * 0.3);
      dx = Math.cos(elevation) * Math.sin(azimuth);
      dy = Math.sin(elevation);
      dz = Math.cos(elevation) * Math.cos(azimuth);
      const nx = x + dx * TAIL_SEGMENT_LENGTH;
      const ny = y + dy * TAIL_SEGMENT_LENGTH;
      const nz = z + dz * TAIL_SEGMENT_LENGTH;
      const radius = TAIL_RADIUS * (1 - i * 0.1);
      tail[i * 4] = x;
      tail[i * 4 + 1] = y;
      tail[i * 4 + 2] = z;
      tail[i * 4 + 3] = radius;
      e.ax = x;
      e.ay = y;
      e.az = z;
      e.bx = nx;
      e.by = ny;
      e.bz = nz;
      e.radius = radius;
      this.tube(bodyX, hits);
      x = nx;
      y = ny;
      z = nz;
    }
    const end = TAIL_SEGMENTS * 4;
    tail[end] = x;
    tail[end + 1] = y;
    tail[end + 2] = z;
    tail[end + 3] = 0;
    e.cx = x + dx * TAIL_TUFT_OFFSET;
    e.cy = y + dy * TAIL_TUFT_OFFSET;
    e.cz = z + dz * TAIL_TUFT_OFFSET;
    e.rx = TAIL_TUFT_RX;
    e.ry = TAIL_TUFT_RY;
    e.rz = TAIL_TUFT_RZ;
    tail[end + 4] = e.cx;
    tail[end + 5] = e.cy;
    tail[end + 6] = e.cz;
    this.ellipsoid(bodyX, null, hits);
  }

  /** Tail joints and tassel (body frame, m) and a bound sphere around all of it. */
  private writeTail(out: Float32Array): void {
    const tail = this.tail;
    for (let i = 0; i < TAIL_JOINTS; i += 1) {
      out[i * 4] = tail[i * 4] * UNIT;
      out[i * 4 + 1] = tail[i * 4 + 1] * UNIT;
      out[i * 4 + 2] = tail[i * 4 + 2] * UNIT;
      out[i * 4 + 3] = tail[i * 4 + 3] * UNIT;
    }
    const tassel = TAIL_JOINTS * 4;
    out[TAIL_TASSEL * 4] = tail[tassel] * UNIT;
    out[TAIL_TASSEL * 4 + 1] = tail[tassel + 1] * UNIT;
    out[TAIL_TASSEL * 4 + 2] = tail[tassel + 2] * UNIT;
    out[TAIL_TASSEL * 4 + 3] = 0;
    // Bound: around the middle of root and tassel, out to the farthest surface.
    const cx = (tail[0] + tail[tassel]) / 2;
    const cy = (tail[1] + tail[tassel + 1]) / 2;
    const cz = (tail[2] + tail[tassel + 2]) / 2;
    let r = 0;
    for (let i = 0; i <= TAIL_JOINTS; i += 1) {
      const k = i * 4;
      const dx = tail[k] - cx;
      const dy = tail[k + 1] - cy;
      const dz = tail[k + 2] - cz;
      const reach = i === TAIL_JOINTS ? TAIL_TUFT_RY : TAIL_RADIUS;
      r = Math.max(r, Math.sqrt(dx * dx + dy * dy + dz * dz) + reach);
    }
    out[TAIL_BOUND * 4] = cx * UNIT;
    out[TAIL_BOUND * 4 + 1] = cy * UNIT;
    out[TAIL_BOUND * 4 + 2] = cz * UNIT;
    out[TAIL_BOUND * 4 + 3] = r * UNIT;
  }

  private arm(arm: ArmPose, index: number, bodyX: Xform, hits: BullHitShapes): void {
    const side = index === 0 ? -1 : 1;
    const sx = SHOULDER_X * side;
    let dx = arm.rx;
    let dy = arm.ry;
    let dz = arm.rz;
    if (!arm.reach) {
      // rotZ(side · spread) · rotX(−swing) · (0, −1, 0)
      const c = Math.cos(side * arm.spread);
      const s = Math.sin(side * arm.spread);
      const down = Math.cos(arm.swing);
      dx = s * down;
      dy = -c * down;
      dz = Math.sin(arm.swing);
    }
    const length = ARM_LENGTH * arm.stretch;
    const hx = sx + dx * length;
    const hy = SHOULDER_Y + dy * length;
    const hz = SHOULDER_Z + dz * length;
    const e = this.spec;
    e.ax = sx;
    e.ay = SHOULDER_Y;
    e.az = SHOULDER_Z;
    e.bx = hx;
    e.by = hy;
    e.bz = hz;
    e.radius = ARM_RADIUS;
    this.tube(bodyX, hits);
    e.cx = hx + dx * HAND_REACH;
    e.cy = hy + dy * HAND_REACH;
    e.cz = hz + dz * HAND_REACH;
    e.rx = HAND_RX;
    e.ry = HAND_RY;
    e.rz = HAND_RZ;
    const out = this.arms;
    const k = index * 6;
    out[k] = hx;
    out[k + 1] = hy;
    out[k + 2] = hz;
    out[k + 3] = e.cx;
    out[k + 4] = e.cy;
    out[k + 5] = e.cz;
    // The hoof's short axis (its y) runs along the leg, its round sides across it.
    const fz = Math.abs(dz) < 0.9;
    const rx = fz ? 0 : 1;
    const rz = fz ? 1 : 0;
    // across = normalize(direction × reference), then the third axis = across × direction.
    let ax = dy * rz;
    let ay = dz * rx - dx * rz;
    let az = -dy * rx;
    const al = Math.sqrt(ax * ax + ay * ay + az * az);
    ax /= al;
    ay /= al;
    az /= al;
    const bx = ay * dz - az * dy;
    const by = az * dx - ax * dz;
    const bz = ax * dy - ay * dx;
    this.hoofTurn.setLinear(ax, dx, bx, ay, dy, by, az, dz, bz);
    this.ellipsoid(bodyX, this.hoofTurn, hits);
  }

  private ear(index: number, droop: number, headX: Xform, hits: BullHitShapes): void {
    const side = index === 0 ? -1 : 1;
    // headX ∘ translate(root) ∘ rotZ(−side · droop) · rotY(side · turn); the shader folds the
    // left ear onto the right one, where its turn reads −(droop).
    this.earTurn[index] = -(EAR_DROOP + droop);
    this.a.setRotZ(-side * (EAR_DROOP + droop));
    this.b.setRotY(side * EAR_TURN);
    this.a.compose(this.a, this.b);
    this.a.tx = EAR_ROOT_X * side;
    this.a.ty = EAR_ROOT_Y;
    this.a.tz = EAR_ROOT_Z;
    const earX = this.partX.compose(headX, this.a);
    const e = this.spec;
    e.cx = EAR_OFFSET * side;
    e.cy = 0;
    e.cz = 0;
    e.rx = EAR_RX;
    e.ry = EAR_RY;
    e.rz = EAR_RZ;
    this.ellipsoid(earX, null, hits);
  }

  private buildHorn(
    index: number,
    wobble: number,
    horn: HornShape,
    headX: Xform,
    hits: BullHitShapes,
  ): void {
    // A bull horn: a tapering chain from the root on the head out, up and a little forward to
    // the point, mirrored by `side`. The shader folds the left horn onto the right one, where
    // its tilt reads −tilt − flex.
    const side = index === 0 ? -1 : 1;
    const turn = -side * HORN_TILT + wobble * HORN_FLEX;
    this.hornTurn[index] = side * turn;
    this.a.setRotZ(turn);
    this.a.tx = HORN_PIVOT_X * side;
    this.a.ty = HORN_PIVOT_Y;
    this.a.tz = HORN_PIVOT_Z;
    const hornX = this.partX.compose(headX, this.a);
    const scale = hornX.averageScale();
    const path = horn.path;
    const pathCount = Math.min(path.length / 3, MAX_HORN_POINTS - 1);
    const out = this.horn;
    for (let i = 0; i <= pathCount; i += 1) {
      const tip = i === pathCount;
      const v = hornX.applyPoint(
        tip ? 0 : path[i * 3] * side,
        tip ? horn.wickTop : path[i * 3 + 1],
        tip ? horn.tipZ : path[i * 3 + 2],
        this.p,
      );
      out[i * 3] = v.x;
      out[i * 3 + 1] = v.y;
      out[i * 3 + 2] = v.z;
    }
    // Each segment's radius, the wick past the listed ones (set apart: no mixed-number merge).
    const radius = this.hornRadius;
    radius.fill(WICK_RADIUS);
    const listed = Math.min(horn.radii.length, pathCount);
    for (let i = 0; i < listed; i += 1) radius[i] = horn.radii[i];
    for (let i = 0; i < pathCount; i += 1) {
      const r = radius[i] * scale;
      const k = i * 3;
      const g = hits.segment;
      g[0] = out[k];
      g[1] = out[k + 1];
      g[2] = out[k + 3];
      g[3] = out[k + 4];
      g[4] = r;
      hits.addCapsule();
      this.depth(out[k + 2], r);
      this.depth(out[k + 5], r);
    }
  }

  /** Three stars orbiting above the head of a dizzy Bull (the shader hides them behind it). */
  private buildStars(pose: BullPose, headX: Xform): void {
    this.starRadius = STAR_SIZE * headX.averageScale();
    for (let i = 0; i < STAR_COUNT; i += 1) {
      const angle = pose.starAngle + (i * TURN) / STAR_COUNT;
      const c = headX.applyPoint(
        Math.cos(angle) * STAR_ORBIT_X,
        HEAD_TOP_Y + 6 + Math.sin(angle * 2) * 3,
        HEAD.cz + Math.sin(angle) * STAR_ORBIT_Z,
        this.q,
      );
      const k = i * 4;
      this.stars[k] = c.x;
      this.stars[k + 1] = c.y;
      this.stars[k + 2] = c.z;
      this.stars[k + 3] = angle;
    }
  }

  // ---------------------------------------------------------------- primitives

  private shape(x: Xform, s: EllipsoidShape, hits: BullHitShapes): void {
    const e = this.spec;
    e.cx = s.cx;
    e.cy = s.cy;
    e.cz = s.cz;
    e.rx = s.rx;
    e.ry = s.ry;
    e.rz = s.rz;
    this.ellipsoid(x, null, hits);
  }

  /**
   * `centre + x · rot · diag(r) · u` from the numbers in `spec`. (The numbers travel in a
   * scratch object, not as arguments, so the many calls of a frame box no numbers.)
   */
  private ellipsoid(x: Xform, rot: Xform | null, hits: BullHitShapes): void {
    const e = this.spec;
    const rx = e.rx;
    const ry = e.ry;
    const rz = e.rz;
    const c = x.applyPoint(e.cx, e.cy, e.cz, this.p);
    // L = rot · diag(r), then A = x · L.
    const l00 = (rot === null ? 1 : rot.m00) * rx;
    const l01 = (rot === null ? 0 : rot.m01) * ry;
    const l02 = (rot === null ? 0 : rot.m02) * rz;
    const l10 = (rot === null ? 0 : rot.m10) * rx;
    const l11 = (rot === null ? 1 : rot.m11) * ry;
    const l12 = (rot === null ? 0 : rot.m12) * rz;
    const l20 = (rot === null ? 0 : rot.m20) * rx;
    const l21 = (rot === null ? 0 : rot.m21) * ry;
    const l22 = (rot === null ? 1 : rot.m22) * rz;
    const a00 = x.m00 * l00 + x.m01 * l10 + x.m02 * l20;
    const a01 = x.m00 * l01 + x.m01 * l11 + x.m02 * l21;
    const a02 = x.m00 * l02 + x.m01 * l12 + x.m02 * l22;
    const a10 = x.m10 * l00 + x.m11 * l10 + x.m12 * l20;
    const a11 = x.m10 * l01 + x.m11 * l11 + x.m12 * l21;
    const a12 = x.m10 * l02 + x.m11 * l12 + x.m12 * l22;
    const a20 = x.m20 * l00 + x.m21 * l10 + x.m22 * l20;
    const a21 = x.m20 * l01 + x.m21 * l11 + x.m22 * l21;
    const a22 = x.m20 * l02 + x.m21 * l12 + x.m22 * l22;
    const out = hits.ellipsoid;
    out[0] = c.x;
    out[1] = c.y;
    out[2] = a00;
    out[3] = a01;
    out[4] = a02;
    out[5] = a10;
    out[6] = a11;
    out[7] = a12;
    hits.addEllipsoid();
    this.depth(c.z, Math.sqrt(a20 * a20 + a21 * a21 + a22 * a22));
  }

  /** A capsule from `spec` a to b (model units) with `spec.radius`. */
  private tube(x: Xform, hits: BullHitShapes): void {
    const e = this.spec;
    const pa = x.applyPoint(e.ax, e.ay, e.az, this.p);
    const pb = x.applyPoint(e.bx, e.by, e.bz, this.q);
    const radius = e.radius * x.averageScale();
    const g = hits.segment;
    g[0] = pa.x;
    g[1] = pa.y;
    g[2] = pb.x;
    g[3] = pb.y;
    g[4] = radius;
    hits.addTube();
    this.depth(pa.z, radius);
    this.depth(pb.z, radius);
  }

  private depth(z: number, extent: number): void {
    if (z - extent < this.zMin) this.zMin = z - extent;
    if (z + extent > this.zMax) this.zMax = z + extent;
  }
}

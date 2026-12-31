import { clamp } from "../engine/math";
import { createSupport, type MascotWorld } from "../engine/world";
import { writeScissor, type WebglCanvasFrame, type WebglScissor } from "../engine/webgl/webglFrame";
import { CAMERA_PITCH, DRONE_RADIUS, POD_RADIUS, RING_Y, VIEW_HALF } from "./constants";
import type { DroneLook, DronePalette } from "./droneLook";
import type { DroneUniforms } from "./droneUniforms";
import { length2 } from "./droneMath";

/** The interpolated pose to draw: world centre (m) and roll (rad, counter-clockwise). */
export interface DronePose {
  x: number;
  y: number;
  angle: number;
}

const SP = Math.sin(CAMERA_PITCH);
const CP = Math.cos(CAMERA_PITCH);
const POD_D = POD_RADIUS * Math.SQRT1_2;
const NOZZLE_Y = RING_Y - 0.0245;
const LENS_Y = -0.168;
const support = createSupport();
/** Body rotation (row-major) of the current frame. */
const rotation = new Float64Array(9);

function bodyRotation(roll: number, yaw: number, pitch: number): void {
  const cr = Math.cos(roll);
  const sr = Math.sin(roll);
  const cy = Math.cos(yaw);
  const sy = Math.sin(yaw);
  const cp = Math.cos(pitch);
  const sp = Math.sin(pitch);
  // M = Ry(yaw) · Rx(pitch); B = Rz(roll) · M.
  const m00 = cy;
  const m01 = sy * sp;
  const m02 = sy * cp;
  const m10 = 0;
  const m11 = cp;
  const m12 = -sp;
  rotation[0] = cr * m00 - sr * m10;
  rotation[1] = cr * m01 - sr * m11;
  rotation[2] = cr * m02 - sr * m12;
  rotation[3] = sr * m00 + cr * m10;
  rotation[4] = sr * m01 + cr * m11;
  rotation[5] = sr * m02 + cr * m12;
  rotation[6] = -sy;
  rotation[7] = cy * sp;
  rotation[8] = cy * cp;
}

/** Screen position (metres from the drone centre) of the body point (bx, by, bz). */
function screenX(bx: number, by: number, bz: number): number {
  return rotation[0] * bx + rotation[1] * by + rotation[2] * bz;
}

function screenY(bx: number, by: number, bz: number): number {
  const wy = rotation[3] * bx + rotation[4] * by + rotation[5] * bz;
  const wz = rotation[6] * bx + rotation[7] * by + rotation[8] * bz;
  return wy * CP - wz * SP;
}

function setVec3(out: Float32Array, from: Float32Array): void {
  out[0] = from[0];
  out[1] = from[1];
  out[2] = from[2];
}

/**
 * Fills every shader input for one frame from the pose, the look, the kit palette and the
 * world (the surface under the drone for its contact shadow), and the device-pixel rectangle
 * that can show anything (the renderer scissors to it). Allocation free.
 */
export function writeDroneFrame(
  u: DroneUniforms,
  pose: DronePose,
  look: DroneLook,
  palette: DronePalette,
  world: MascotWorld,
  frame: WebglCanvasFrame,
  scissor: WebglScissor,
): void {
  const v = u.vec4;
  bodyRotation(pose.angle, look.yaw, look.pitch);
  // u_body is world -> body: the transpose of `rotation`, i.e. `rotation` read column-major.
  const body = u.mat3.u_body;
  for (let i = 0; i < 9; i += 1) body[i] = rotation[i];
  u.res[0] = frame.width;
  u.res[1] = frame.height;
  u.origin[0] = frame.originX;
  u.origin[1] = frame.originY;
  const ppm = world.pxPerMeter * frame.dpr;
  u.upp = 1 / ppm;

  const t = v.u_time;
  t[0] = look.time;
  t[1] = palette.dark ? 1 : 0;
  t[2] = look.standbyLevel;
  t[3] = look.power;
  const eyes = v.u_eyes;
  eyes[0] = look.eyeOpen;
  eyes[1] = look.eyeHeight;
  eyes[2] = look.gazeX;
  eyes[3] = look.gazeY;
  const eyeColor = v.u_eyeColor;
  eyeColor[0] = look.eyeColor[0];
  eyeColor[1] = look.eyeColor[1];
  eyeColor[2] = look.eyeColor[2];
  eyeColor[3] = look.eyeIntensity;
  for (let i = 0; i < 4; i += 1) {
    v.u_mouthA[i] = look.mouth[i];
    v.u_mouthB[i] = look.mouth[i + 4];
  }
  v.u_mouthStyle[0] = look.mouthDotted;
  v.u_mouthStyle[1] = look.tickDot;
  const thrust = v.u_thrust;
  thrust[0] = look.thrustL;
  thrust[1] = look.thrustR;
  thrust[2] = look.lensGlow;
  thrust[3] = look.tickerLevel;

  // Nozzles: front-left, front-right, back-left, back-right.
  v.u_podA[0] = screenX(-POD_D, NOZZLE_Y, POD_D);
  v.u_podA[1] = screenY(-POD_D, NOZZLE_Y, POD_D);
  v.u_podA[2] = screenX(POD_D, NOZZLE_Y, POD_D);
  v.u_podA[3] = screenY(POD_D, NOZZLE_Y, POD_D);
  v.u_podB[0] = screenX(-POD_D, NOZZLE_Y, -POD_D);
  v.u_podB[1] = screenY(-POD_D, NOZZLE_Y, -POD_D);
  v.u_podB[2] = screenX(POD_D, NOZZLE_Y, -POD_D);
  v.u_podB[3] = screenY(POD_D, NOZZLE_Y, -POD_D);
  const lens = v.u_lens;
  lens[0] = screenX(0, LENS_Y, 0);
  lens[1] = screenY(0, LENS_Y, 0);
  const dx = screenX(0, -1, 0);
  const dy = screenY(0, -1, 0);
  const dl = Math.max(length2(dx, dy), 1e-6);
  lens[2] = dx / dl;
  lens[3] = dy / dl;

  const beam = v.u_beam;
  beam[0] = look.aimX - pose.x;
  beam[1] = look.aimY - pose.y;
  beam[2] = look.beamLevel;
  beam[3] = look.pulse;
  const tractor = v.u_tractor;
  tractor[0] = look.edgeAX - pose.x;
  tractor[1] = look.edgeAY - pose.y;
  tractor[2] = look.edgeBX - pose.x;
  tractor[3] = look.edgeBY - pose.y;
  const fx = v.u_fx;
  fx[0] = look.tractor;
  fx[1] = look.chartLevel;
  fx[2] = look.celebrateLevel;
  fx[3] = look.alertLevel;
  const fxTime = v.u_fxTime;
  fxTime[0] = look.chartClock;
  fxTime[1] = look.celebrateClock;
  fxTime[2] = look.alertClock;

  // Contact shadow and downwash on the surface under the drone.
  world.supportBelow(pose.x, pose.y - DRONE_RADIUS + 0.004, support);
  const surface = support.top - pose.y;
  const height = Math.max(0, pose.y - DRONE_RADIUS - support.top);
  const shadow = v.u_shadow;
  const visible = surface > -VIEW_HALF + 0.05;
  shadow[0] = surface;
  shadow[1] = visible ? 0.34 * (1 - clamp(height / 0.6, 0, 1)) : 0;
  shadow[2] = height;
  shadow[3] = visible
    ? 0.4 * ((look.thrustL + look.thrustR) / 2) * look.power * (1 - clamp(height / 0.45, 0, 1))
    : 0;

  setVec3(u.vec3.u_brand, palette.brand);
  setVec3(u.vec3.u_long, palette.long);
  setVec3(u.vec3.u_short, palette.short);
  setVec3(u.vec3.u_volume, palette.volume);
  setVec3(u.vec3.u_axis, palette.axis);

  // What can be visible: the body with its plumes, plus every active effect.
  let minX = -0.24;
  let maxX = 0.24;
  let minY = -0.36;
  let maxY = 0.24;
  if (shadow[1] > 0) {
    minX = Math.min(minX, -0.3);
    maxX = Math.max(maxX, 0.3);
    minY = Math.min(minY, surface - 0.06);
  }
  if (look.beamLevel > 0) {
    minX = Math.min(minX, beam[0] - 0.07);
    maxX = Math.max(maxX, beam[0] + 0.07);
    minY = Math.min(minY, beam[1] - 0.07);
    maxY = Math.max(maxY, beam[1] + 0.07);
  }
  if (look.tractor > 0) {
    minX = Math.min(minX, tractor[0] - 0.03, tractor[2] - 0.03);
    maxX = Math.max(maxX, tractor[0] + 0.03, tractor[2] + 0.03);
    minY = Math.min(minY, tractor[1] - 0.03, tractor[3] - 0.03);
    maxY = Math.max(maxY, tractor[1] + 0.03, tractor[3] + 0.03);
  }
  if (look.chartLevel > 0) {
    minX = Math.min(minX, lens[0] - 0.21);
    maxX = Math.max(maxX, lens[0] + 0.21);
    minY = Math.min(minY, lens[1] - 0.31);
  }
  if (look.celebrateLevel > 0) {
    minX = Math.min(minX, -0.24);
    maxX = Math.max(maxX, 0.24);
    maxY = Math.max(maxY, 0.64);
  }
  if (look.alertLevel > 0) {
    minX = Math.min(minX, -0.44);
    maxX = Math.max(maxX, 0.44);
    minY = Math.min(minY, -0.44);
    maxY = Math.max(maxY, 0.44);
  }
  writeScissor(scissor, frame, ppm, minX, maxX, minY, maxY);
}

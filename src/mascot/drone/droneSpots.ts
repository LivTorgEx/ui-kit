import type { Aabb } from "../engine/geometry";
import { clamp } from "../engine/math";
import type { MascotRestShape, MascotWorld } from "../engine/world";
import {
  ANCHOR_ABOVE_CENTRE,
  BOB_AMPLITUDE,
  CELEBRATE_LIFT,
  COLLISION_RADIUS,
  DRONE_HALF_WIDTH,
  DRONE_HEIGHT,
  DRONE_RADIUS,
  EDGE_MARGIN,
  HOVER_CLEARANCE,
  HOVER_REACH_DOWN,
  HOVER_REACH_UP,
  LANDED_REACH_UP,
  REST_GAP,
  REST_HALF_WIDTH,
  SECRET_MARGIN,
  WORRIED_SINK,
} from "./constants";
import { length2 } from "./droneMath";

/*
 * Where the drone goes. It flies in front of the page, so any point inside the viewport is
 * reachable in a straight line, past secret elements too. Where it stops is constrained:
 *
 * - A rest spot (hovering after an action, an idle visit, the spawn, park, a landing) keeps the
 *   drone's whole footprint off every registered element, except the surface it lands on, and
 *   SECRET_MARGIN off every secret element, and the drone and its bubble off the page's controls
 *   (see `MascotWorld.restClear`), so it never covers what the user may click. When the viewport
 *   has no such spot (a narrow page filled with cards), it hovers in front of a card instead:
 *   still off secret elements and controls.
 * - An action spot (aiming a beam, pressing, carrying) sits near its target and only has to keep
 *   the sphere SECRET_MARGIN off secret elements; the drone moves on to a rest spot afterwards.
 */

/** A place to fly to (drone centre, world metres) and, for beams, the point it aims at. */
export interface DroneSpot {
  x: number;
  y: number;
  aimX: number;
  aimY: number;
}

export function createSpot(): DroneSpot {
  return { x: 0, y: 0, aimX: 0, aimY: 0 };
}

/** A landing place: the drone centre at rest, and the surface it sits on. */
export interface DroneLanding {
  x: number;
  y: number;
  /** Top of the surface, m. */
  surface: number;
  /** The element it sits on; null for the viewport floor. */
  platformId: string | null;
}

export function createLanding(): DroneLanding {
  return { x: 0, y: 0, surface: 0, platformId: null };
}

const R = COLLISION_RADIUS;

/**
 * The resting drone as the core checks it for controls: the sphere centre `centre` above its
 * feet, the box and bubble anchor (`MascotWorld.restClear`) of the character's placement, and
 * how far the pose drifts up and down from the spot (the idle hover's bob and mood height).
 */
export interface DroneRestPose {
  readonly centre: number;
  readonly shape: Readonly<MascotRestShape>;
  readonly driftUp: number;
  readonly driftDown: number;
}

/** Hovering: the feet one hover clearance under the sphere. */
const HOVER_POSE: DroneRestPose = {
  centre: DRONE_RADIUS + HOVER_CLEARANCE,
  shape: {
    halfWidth: DRONE_HALF_WIDTH,
    height: DRONE_HEIGHT,
    anchorHeight: DRONE_RADIUS + HOVER_CLEARANCE + ANCHOR_ABOVE_CENTRE,
  },
  driftUp: CELEBRATE_LIFT + BOB_AMPLITUDE,
  driftDown: WORRIED_SINK + BOB_AMPLITUDE,
};

/** Landed: the feet on the surface, one collision radius under the centre. */
const LANDED_POSE: DroneRestPose = {
  centre: R,
  shape: {
    halfWidth: DRONE_HALF_WIDTH,
    height: DRONE_HEIGHT,
    anchorHeight: R + ANCHOR_ABOVE_CENTRE,
  },
  driftUp: 0,
  driftDown: 0,
};

/**
 * The drone resting in `pose` with its centre at (x, y) covers no control, nor does its bubble,
 * at the top and the bottom of its drift (the drift is smaller than the box and the bubble).
 */
function poseClear(world: MascotWorld, x: number, y: number, pose: DroneRestPose): boolean {
  const feet = y - pose.centre;
  if (!world.restClear(x, feet + pose.driftUp, pose.shape)) return false;
  return pose.driftDown === 0 || world.restClear(x, feet - pose.driftDown, pose.shape);
}

/** Grid step of the free-spot searches, m. */
const SEARCH_STEP = 0.04;

/** Directions around a target to aim a beam from, most natural first (above, then the sides). */
const AIM_DIRECTIONS: readonly (readonly [number, number])[] = [
  [-0.55, 0.835],
  [0.55, 0.835],
  [0, 1],
  [-1, 0.15],
  [1, 0.15],
  [-0.6, -0.8],
  [0.6, -0.8],
];

/** Directions to press from: straight above first, so the pulse comes down onto the control. */
const PRESS_DIRECTIONS: readonly (readonly [number, number])[] = [
  [0, 1],
  [-0.55, 0.835],
  [0.55, 0.835],
  [-1, 0],
  [1, 0],
];

/** The circle is inside the viewport with the edge margin. */
export function insideView(world: MascotWorld, x: number, y: number): boolean {
  const m = R + EDGE_MARGIN;
  return x >= m && x <= world.width - m && y >= m && y <= world.height - m;
}

/** The sphere keeps SECRET_MARGIN from every secret element (tested against the box grown square). */
export function clearOfSecrets(world: MascotWorld, x: number, y: number): boolean {
  const reach = R + SECRET_MARGIN;
  for (const secret of world.secrets) {
    const b = secret.box;
    if (x > b.minX - reach && x < b.maxX + reach && y > b.minY - reach && y < b.maxY + reach) {
      return false;
    }
  }
  return true;
}

/**
 * The resting footprint at (x, y), reaching `down` below and `up` above the centre, is inside
 * the viewport and keeps SECRET_MARGIN off every secret element.
 */
function footprintInView(
  world: MascotWorld,
  x: number,
  y: number,
  down: number,
  up: number,
): boolean {
  const hw = REST_HALF_WIDTH;
  if (x - hw < EDGE_MARGIN || x + hw > world.width - EDGE_MARGIN) return false;
  if (y - down < 0 || y + up > world.height - EDGE_MARGIN) return false;
  const minX = x - hw - REST_GAP;
  const maxX = x + hw + REST_GAP;
  const minY = y - down - REST_GAP;
  const maxY = y + up + REST_GAP;
  const m = SECRET_MARGIN;
  for (const secret of world.secrets) {
    const b = secret.box;
    if (minX < b.maxX + m && maxX > b.minX - m && minY < b.maxY + m && maxY > b.minY - m) {
      return false;
    }
  }
  return true;
}

/**
 * The resting footprint at (x, y), reaching `down` below and `up` above the centre, is inside
 * the viewport, overlaps no registered element (the surface `ignoreId` it sits on excepted) and
 * keeps SECRET_MARGIN off every secret element; with a rest `pose`, the drone in it and its
 * bubble also cover no control.
 */
export function footprintFree(
  world: MascotWorld,
  x: number,
  y: number,
  down: number,
  up: number,
  ignoreId: string | null,
  pose: DroneRestPose | null,
): boolean {
  if (!footprintInView(world, x, y, down, up)) return false;
  const hw = REST_HALF_WIDTH;
  const minX = x - hw - REST_GAP;
  const maxX = x + hw + REST_GAP;
  const minY = y - down - REST_GAP;
  const maxY = y + up + REST_GAP;
  for (const platform of world.platforms) {
    if (platform.id === ignoreId) continue;
    const b = platform.box;
    if (minX < b.maxX && maxX > b.minX && minY < b.maxY && maxY > b.minY) return false;
  }
  return pose === null || poseClear(world, x, y, pose);
}

/** A hover spot where the drone may stay: its footprint is free, off controls too. */
export function restFree(world: MascotWorld, x: number, y: number): boolean {
  return footprintFree(world, x, y, HOVER_REACH_DOWN, HOVER_REACH_UP, null, HOVER_POSE);
}

/**
 * A hover spot in front of the page, for a viewport without a free one: inside the view, off
 * secret elements, and the drone and its bubble off controls; the cards under it do not count.
 */
function restInFront(world: MascotWorld, x: number, y: number): boolean {
  return (
    footprintInView(world, x, y, HOVER_REACH_DOWN, HOVER_REACH_UP) &&
    poseClear(world, x, y, HOVER_POSE)
  );
}

/**
 * The free hover spot nearest to (prefX, prefY), else (no free page space left) the nearest one
 * in front of the page. False when the viewport has neither.
 */
export function nearestRestSpot(
  world: MascotWorld,
  prefX: number,
  prefY: number,
  out: DroneSpot,
): boolean {
  return (
    searchRestSpot(world, prefX, prefY, false, out) ||
    searchRestSpot(world, prefX, prefY, true, out)
  );
}

/**
 * The rest spot nearest to (prefX, prefY), free (or, `inFront`, in front of the page): searched
 * ring by ring on a SEARCH_STEP grid around it until no nearer point is left.
 */
function searchRestSpot(
  world: MascotWorld,
  prefX: number,
  prefY: number,
  inFront: boolean,
  out: DroneSpot,
): boolean {
  const px = clamp(prefX, 0, world.width);
  const py = clamp(prefY, 0, world.height);
  const rings = Math.ceil(Math.max(world.width, world.height) / SEARCH_STEP) + 1;
  let best = Infinity;
  for (let ring = 0; ring <= rings; ring += 1) {
    const reach = ring * SEARCH_STEP;
    if (reach * reach > best) break;
    const count = ring === 0 ? 1 : 8 * ring;
    for (let i = 0; i < count; i += 1) {
      let gx = 0;
      let gy = 0;
      if (ring > 0) {
        // Walk the square ring: bottom, right, top, then left side.
        const side = Math.floor(i / (2 * ring));
        const j = i - side * 2 * ring;
        if (side === 0) {
          gx = j - ring;
          gy = -ring;
        } else if (side === 1) {
          gx = ring;
          gy = j - ring;
        } else if (side === 2) {
          gx = ring - j;
          gy = ring;
        } else {
          gx = -ring;
          gy = ring - j;
        }
      }
      const dx = gx * SEARCH_STEP;
      const dy = gy * SEARCH_STEP;
      const d = dx * dx + dy * dy;
      if (d >= best) continue;
      const x = px + dx;
      const y = py + dy;
      if (!(inFront ? restInFront(world, x, y) : restFree(world, x, y))) continue;
      best = d;
      out.x = x;
      out.y = y;
    }
  }
  if (best === Infinity) return false;
  out.aimX = out.x;
  out.aimY = out.y;
  return true;
}

function boxDistance(box: Aabb, x: number, y: number): number {
  const dx = Math.max(box.minX - x, 0, x - box.maxX);
  const dy = Math.max(box.minY - y, 0, y - box.maxY);
  return length2(dx, dy);
}

/** The point of `box` nearest to (x, y), kept `inset` inside the box. */
function aimInto(box: Aabb, x: number, y: number, inset: number, out: DroneSpot): void {
  const ix = Math.min(inset, (box.maxX - box.minX) / 2);
  const iy = Math.min(inset, (box.maxY - box.minY) / 2);
  out.aimX = clamp(x, box.minX + ix, box.maxX - ix);
  out.aimY = clamp(y, box.minY + iy, box.maxY - iy);
}

/**
 * Hover spot over the element's top edge (the drone's "walk onto" it): the sphere floats
 * HOVER_CLEARANCE above the edge, nearest `nearX` along it, with a free footprint (with `rest`,
 * off controls too: an idle visit stays there). False when no point of the edge has room (the
 * viewport top, or other elements above it).
 */
export function spotOnTop(
  world: MascotWorld,
  box: Aabb,
  platformId: string,
  nearX: number,
  rest: boolean,
  out: DroneSpot,
): boolean {
  const y = box.maxY + R + HOVER_CLEARANCE;
  const inset = Math.min(R * 0.6, (box.maxX - box.minX) / 2);
  const lo = box.minX + inset;
  const hi = box.maxX - inset;
  if (hi < lo) return false;
  const start = clamp(nearX, lo, hi);
  // Slide along the edge, nearest first, until the footprint is free.
  const span = hi - lo;
  const samples = Math.max(1, Math.ceil(span / SEARCH_STEP));
  for (let i = 0; i <= samples * 2; i += 1) {
    const k = i === 0 ? 0 : (i % 2 === 1 ? 1 : -1) * Math.ceil(i / 2);
    const x = start + (k * span) / samples;
    if (x < lo - 1e-6 || x > hi + 1e-6) continue;
    const pose = rest ? HOVER_POSE : null;
    if (!footprintFree(world, x, y, HOVER_REACH_DOWN, HOVER_REACH_UP, platformId, pose)) continue;
    out.x = x;
    out.y = y;
    aimInto(box, x, box.maxY, 0, out);
    return true;
  }
  return false;
}

/**
 * Hover spot beside the element (secret elements, or no room above): the free spot nearest to
 * the element's side that faces (nearX, nearY). False when the viewport has no rest spot.
 */
export function spotBeside(
  world: MascotWorld,
  box: Aabb,
  nearX: number,
  nearY: number,
  out: DroneSpot,
): boolean {
  const reach = REST_HALF_WIDTH + SECRET_MARGIN + REST_GAP;
  const cx = (box.minX + box.maxX) / 2;
  const cy = clamp(nearY, box.minY, box.maxY);
  const prefX = nearX <= cx ? box.minX - reach : box.maxX + reach;
  if (!nearestRestSpot(world, prefX, cy, out)) return false;
  aimInto(box, out.x, out.y, 0, out);
  return true;
}

/**
 * A spot to aim a beam at the element from: `standoff` beyond the element's edge in one of the
 * aim directions, inside the viewport and clear of secrets; spots with a free footprint, spots
 * not in front of the element, nearer spots and the preferred directions win. The aim point is
 * the element point nearest that spot (`inset` inside it, or on its edge for secret elements).
 */
export function spotToAim(
  world: MascotWorld,
  box: Aabb,
  secret: boolean,
  press: boolean,
  standoff: number,
  fromX: number,
  fromY: number,
  out: DroneSpot,
): boolean {
  const directions = press ? PRESS_DIRECTIONS : AIM_DIRECTIONS;
  const cx = (box.minX + box.maxX) / 2;
  const cy = (box.minY + box.maxY) / 2;
  const hw = (box.maxX - box.minX) / 2;
  const hh = (box.maxY - box.minY) / 2;
  // Large elements are aimed at near their edge, small ones at their middle.
  const inset = secret ? 0 : 0.035;
  let best = Infinity;
  for (let i = 0; i < directions.length; i += 1) {
    const direction = directions[i];
    const dx = direction[0];
    const dy = direction[1];
    const x = cx + dx * (Math.min(hw, 0.6) + standoff);
    const y = cy + dy * (Math.min(hh, 0.4) + standoff);
    if (!insideView(world, x, y) || !clearOfSecrets(world, x, y)) continue;
    // Not in front of the element: the beam should be seen reaching it.
    const cover = boxDistance(box, x, y) < R ? 0.8 : 0;
    // An action spot: controls do not count (the drone moves on to a rest spot afterwards).
    const free = footprintFree(world, x, y, HOVER_REACH_DOWN, HOVER_REACH_UP, null, null);
    const crowded = free ? 0 : 0.5;
    const score = length2(x - fromX, y - fromY) * 0.5 + i * 0.12 + cover + crowded;
    if (score < best) {
      best = score;
      out.x = x;
      out.y = y;
    }
  }
  if (best === Infinity) {
    if (!spotBeside(world, box, fromX, fromY, out)) return false;
  }
  aimInto(box, out.x, out.y, inset, out);
  return true;
}

/**
 * Where to land for standby: the surface (an element top or the viewport floor) whose nearest
 * landing point to (x, y) has a free landed footprint, off controls too; the drone centre rests
 * one collision radius above it. False when no surface has room.
 */
export function spotToLand(world: MascotWorld, x: number, y: number, out: DroneLanding): boolean {
  let best = Infinity;
  const platforms = world.platforms;
  for (let i = -1; i < platforms.length; i += 1) {
    let top = 0;
    let minX = 0;
    let maxX = world.width;
    let id: string | null = null;
    if (i >= 0) {
      const platform = platforms[i];
      if (!platform.standable) continue;
      top = platform.box.maxY;
      minX = platform.box.minX;
      maxX = platform.box.maxX;
      id = platform.id;
    }
    // The contact point stays on the surface: the centre at least half a radius inside it.
    const lo = minX + R * 0.5;
    const hi = maxX - R * 0.5;
    if (hi < lo) continue;
    const sy = top + R;
    const start = clamp(x, lo, hi);
    const span = hi - lo;
    const samples = Math.max(1, Math.ceil(span / SEARCH_STEP));
    for (let k = 0; k <= samples * 2; k += 1) {
      const step = k === 0 ? 0 : (k % 2 === 1 ? 1 : -1) * Math.ceil(k / 2);
      const sx = start + (step * span) / samples;
      if (sx < lo - 1e-6 || sx > hi + 1e-6) continue;
      const d = length2(sx - x, sy - y);
      if (d >= best) continue;
      if (!footprintFree(world, sx, sy, R, LANDED_REACH_UP, id, LANDED_POSE)) continue;
      best = d;
      out.x = sx;
      out.y = sy;
      out.surface = top;
      out.platformId = id;
      break;
    }
  }
  return best < Infinity;
}

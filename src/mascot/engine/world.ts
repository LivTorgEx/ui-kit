import { placeBubble } from "./bubblePlacement";
import { GRAVITY, REST_BUBBLE_HEIGHT_PX, REST_BUBBLE_WIDTH_PX, REST_MARGIN_PX } from "./constants";
import { ControlMap } from "./controlMap";
import {
  aabbOverlaps,
  createAabb,
  createSegmentHit,
  segmentEntersAabb,
  setAabb,
  type Aabb,
} from "./geometry";
import { clamp } from "./math";
import { createRect, type TargetRegistry } from "./targetRegistry";
import type { MascotPoint, Rect } from "./types";

/** What a contact or ray hit. */
export type MascotSurfaceKind = "floor" | "ceiling" | "wall" | "element";

/**
 * Which element faces a query sees. The viewport floor, walls and ceiling always collide.
 * `solid`: element boxes from outside (thrown bodies, a flying drone). `platforms`: only element
 * top edges, from above (one-way: walking, jumping and landing). `bounds`: no elements.
 */
export type MascotCollisionMode = "solid" | "platforms" | "bounds";

/** A registered, non-secret element in world space. */
export interface MascotPlatform {
  readonly id: string;
  /** Element box in metres (y up), including the mascot's drag offset. */
  readonly box: Aabb;
  /** The top edge carries bodies (at least partly on screen and wide enough). */
  readonly standable: boolean;
  /** Box movement between the two latest syncs (scroll, layout, drag), metres. */
  readonly dx: number;
  readonly dy: number;
  /** `world.serial` of the sync that measured `dx` / `dy`. */
  readonly movedAt: number;
}

export interface MascotContact {
  kind: MascotSurfaceKind;
  /** Element id, null for the viewport bounds. */
  platformId: string | null;
  /** Unit normal pointing out of the surface, toward the body. */
  nx: number;
  ny: number;
  /** Penetration along the normal, metres (push the body out by this much). */
  depth: number;
}

export interface MascotRayHit {
  kind: MascotSurfaceKind;
  platformId: string | null;
  distance: number;
  x: number;
  y: number;
  nx: number;
  ny: number;
}

/** A standing surface: an element top edge or the viewport floor. */
export interface MascotSupport {
  /** null: the viewport floor. */
  platformId: string | null;
  top: number;
  minX: number;
  maxX: number;
}

/** Where to stand: `onTop` of the element, or beside it (`side` -1 left, 1 right). */
export interface MascotStandSpot {
  platformId: string | null;
  x: number;
  y: number;
  onTop: boolean;
  side: -1 | 0 | 1;
}

/** Where to stand to reach a point with the hand (or a beam). */
export interface MascotReachSpot {
  platformId: string | null;
  x: number;
  y: number;
  /** Which side of the target the body stands on: -1 left, 1 right. */
  side: -1 | 1;
  /** Height still missing above the comfortable reach band, metres (0: reachable standing). */
  gap: number;
}

/** A place to sit: the end of an element top edge, legs over the `side`. */
export interface MascotSeat {
  platformId: string;
  x: number;
  y: number;
  side: -1 | 1;
}

/** What a body can climb, for `planReach`. */
export interface MascotMobility {
  /** Height stepped up without a jump, m. */
  stepHeight: number;
  /** Standing jump height of the centre of mass, m. */
  jumpHeight: number;
  /** Extra height a limited thruster burn adds on top of a jump, m (0: none). */
  boostHeight: number;
  /** Longest horizontal distance covered by one jump, m. */
  jumpDistance: number;
}

/**
 * `walk`: across (step height); `jump`: within the standing jump; `boost`: needs a thruster burn
 * on top of the jump; `drop`: down, stepping off in front of the ledge; `none`: unreachable.
 */
export type MascotReachKind = "walk" | "jump" | "boost" | "drop" | "none";

export interface MascotReachPlan {
  kind: MascotReachKind;
  /** Where to leave the current support. */
  takeoffX: number;
  /** Height difference destination - start, m. */
  rise: number;
}

/** The first hop of a route over element tops toward a destination support. */
export interface MascotRoute {
  /** How to leave the current support: walk across, jump, jump plus boost, drop, or none. */
  kind: MascotReachKind;
  /** Where to leave the current support. */
  takeoffX: number;
  /** Height difference of this hop, m. */
  rise: number;
  /** Support the hop lands on (null: the floor) and the landing point. */
  platformId: string | null;
  landX: number;
  landY: number;
  /** Hops left to the destination including this one (0: already on its support). */
  hops: number;
}

/**
 * A body at rest for `restClear`, m: half its width and its height above the feet, and the height
 * above the feet of its bubble anchor (the top of the head, where the speech bubble points).
 */
export interface MascotRestShape {
  halfWidth: number;
  height: number;
  anchorHeight: number;
}

/** Launch velocity of a ballistic jump and its flight time. */
export interface MascotLaunch {
  vx: number;
  vy: number;
  time: number;
}

interface PlatformRecord {
  readonly id: string;
  readonly box: Aabb;
  standable: boolean;
  secret: boolean;
  dx: number;
  dy: number;
  movedAt: number;
  pass: number;
}

/** Element tops narrower than this do not carry bodies, m. */
const MIN_STAND_WIDTH = 0.12;
const EPS = 0.004;

export function createContact(): MascotContact {
  return { kind: "floor", platformId: null, nx: 0, ny: 1, depth: 0 };
}

export function createRayHit(): MascotRayHit {
  return { kind: "floor", platformId: null, distance: 0, x: 0, y: 0, nx: 0, ny: 1 };
}

export function createSupport(): MascotSupport {
  return { platformId: null, top: 0, minX: 0, maxX: 0 };
}

export function createStandSpot(): MascotStandSpot {
  return { platformId: null, x: 0, y: 0, onTop: false, side: 0 };
}

export function createReachSpot(): MascotReachSpot {
  return { platformId: null, x: 0, y: 0, side: 1, gap: 0 };
}

export function createSeat(): MascotSeat {
  return { platformId: "", x: 0, y: 0, side: 1 };
}

export function createReachPlan(): MascotReachPlan {
  return { kind: "none", takeoffX: 0, rise: 0 };
}

export function createRestShape(): MascotRestShape {
  return { halfWidth: 0, height: 0, anchorHeight: 0 };
}

export function createLaunch(): MascotLaunch {
  return { vx: 0, vy: 0, time: 0 };
}

export function createRoute(): MascotRoute {
  return { kind: "none", takeoffX: 0, rise: 0, platformId: null, landX: 0, landY: 0, hops: 0 };
}

/**
 * The page as a physical world in SI units: metres, seconds, y up, origin at the viewport's
 * bottom-left corner. The viewport bottom is the floor, its sides are walls, its top is the
 * ceiling; registered elements are boxes whose top edges are one-way platforms. Secret elements
 * are never platforms or obstacles (they are never touched or stood on).
 *
 * Each mascot sets `pxPerMeter` from its real size, so the same page is a bigger world for a
 * smaller character. All queries write into caller-owned objects and allocate nothing.
 */
export class MascotWorld {
  readonly gravity = GRAVITY;
  pxPerMeter = 100;
  widthPx = 1024;
  heightPx = 768;
  /** Viewport size in metres. */
  width = 10.24;
  height = 7.68;
  /** Increments on every sync that changed anything. */
  serial = 0;
  /** The page's interactive elements: rest spots keep bodies and their bubbles off them. */
  readonly controls = new ControlMap();

  private readonly records = new Map<string, PlatformRecord>();
  private platformList: PlatformRecord[] = [];
  private secretList: PlatformRecord[] = [];
  private syncedVersion = -1;
  private syncedControls = -1;
  private pass = 0;
  private viewportChanged = true;
  private readonly scratchRect: Rect = createRect();
  private readonly scratchHit = createSegmentHit();
  private readonly scratchBox: Aabb = createAabb();
  private readonly scratchSupport: MascotSupport = createSupport();
  private readonly scratchPoint: MascotPoint = { x: 0, y: 0 };
  private routeNodes: (PlatformRecord | null)[] = [null];
  private routePrev = new Int32Array(16);
  private routeQueue = new Int32Array(16);

  setScale(pxPerMeter: number): void {
    if (pxPerMeter <= 0 || pxPerMeter === this.pxPerMeter) return;
    this.pxPerMeter = pxPerMeter;
    this.width = this.widthPx / pxPerMeter;
    this.height = this.heightPx / pxPerMeter;
    this.viewportChanged = true;
  }

  setViewport(widthPx: number, heightPx: number): void {
    if (widthPx === this.widthPx && heightPx === this.heightPx) return;
    this.widthPx = widthPx;
    this.heightPx = heightPx;
    this.width = widthPx / this.pxPerMeter;
    this.height = heightPx / this.pxPerMeter;
    this.viewportChanged = true;
  }

  // ---------------------------------------------------------------- units

  xToWorld(px: number): number {
    return px / this.pxPerMeter;
  }

  yToWorld(py: number): number {
    return (this.heightPx - py) / this.pxPerMeter;
  }

  xToPx(x: number): number {
    return x * this.pxPerMeter;
  }

  yToPx(y: number): number {
    return this.heightPx - y * this.pxPerMeter;
  }

  rectToWorld(rect: Rect, out: Aabb): Aabb {
    return setAabb(
      out,
      rect.left / this.pxPerMeter,
      (this.heightPx - rect.bottom) / this.pxPerMeter,
      rect.right / this.pxPerMeter,
      (this.heightPx - rect.top) / this.pxPerMeter,
    );
  }

  aabbToRect(box: Aabb, out: Rect): Rect {
    out.left = box.minX * this.pxPerMeter;
    out.right = box.maxX * this.pxPerMeter;
    out.top = this.heightPx - box.maxY * this.pxPerMeter;
    out.bottom = this.heightPx - box.minY * this.pxPerMeter;
    return out;
  }

  /** True when no part of the rect (viewport px) is inside the viewport. */
  isOffscreen(rect: Rect): boolean {
    return (
      rect.bottom <= 0 || rect.top >= this.heightPx || rect.right <= 0 || rect.left >= this.widthPx
    );
  }

  // ---------------------------------------------------------------- platforms

  /** Rebuilds the element boxes when the registry, the controls or the viewport changed. */
  sync(registry: TargetRegistry, force = false): boolean {
    if (
      !force &&
      !this.viewportChanged &&
      registry.version === this.syncedVersion &&
      this.controls.version === this.syncedControls
    ) {
      return false;
    }
    this.syncedVersion = registry.version;
    this.syncedControls = this.controls.version;
    this.viewportChanged = false;
    this.pass += 1;
    this.serial += 1;
    const pass = this.pass;
    let membership = false;
    for (const entry of registry.values()) {
      const rect = registry.visibleRect(entry, this.scratchRect);
      const secret = entry.options().secret === true;
      let record = this.records.get(entry.id);
      if (record === undefined || record.secret !== secret) {
        record = {
          id: entry.id,
          box: createAabb(),
          standable: false,
          secret,
          dx: 0,
          dy: 0,
          movedAt: this.serial,
          pass,
        };
        this.rectToWorld(rect, record.box);
        this.records.set(entry.id, record);
        membership = true;
      } else {
        const minX = record.box.minX;
        const minY = record.box.minY;
        this.rectToWorld(rect, record.box);
        record.dx = record.box.minX - minX;
        record.dy = record.box.minY - minY;
        record.movedAt = this.serial;
        record.pass = pass;
      }
      const box = record.box;
      record.standable =
        !secret &&
        box.maxX - box.minX >= MIN_STAND_WIDTH &&
        !this.isOffscreen(rect) &&
        box.maxY > 0 &&
        box.maxY < this.height;
    }
    for (const record of this.records.values()) {
      if (record.pass !== pass) {
        this.records.delete(record.id);
        membership = true;
      }
    }
    if (membership) {
      this.platformList = [];
      this.secretList = [];
      for (const record of this.records.values()) {
        if (record.secret) this.secretList.push(record);
        else this.platformList.push(record);
      }
    }
    return true;
  }

  /** Non-secret element boxes. */
  get platforms(): readonly MascotPlatform[] {
    return this.platformList;
  }

  /** Secret element boxes: never platforms or obstacles, for avoidance only. */
  get secrets(): readonly MascotPlatform[] {
    return this.secretList;
  }

  /** The non-secret element `id`, or null. */
  platform(id: string): MascotPlatform | null {
    const record = this.records.get(id);
    return record === undefined || record.secret ? null : record;
  }

  /** The world box of any registered element, secret ones included (for pointing). */
  boxOf(id: string, out: Aabb): boolean {
    const record = this.records.get(id);
    if (record === undefined) return false;
    setAabb(out, record.box.minX, record.box.minY, record.box.maxX, record.box.maxY);
    return true;
  }

  isSecretAt(x: number, y: number): boolean {
    for (const record of this.secretList) {
      const b = record.box;
      if (x >= b.minX && x <= b.maxX && y >= b.minY && y <= b.maxY) return true;
    }
    return false;
  }

  /**
   * A body of `shape` resting with its footprint centred at `x` and its lowest point at `footY`
   * (world metres), and the bubble it may show (the Standby one), cover no control and no secret
   * element: the body box with `REST_MARGIN_PX` around it, the bubble placed at the anchor the way
   * the runtime places it.
   */
  restClear(x: number, footY: number, shape: Readonly<MascotRestShape>): boolean {
    const ppm = this.pxPerMeter;
    const m = REST_MARGIN_PX;
    const footPx = this.heightPx - footY * ppm;
    if (
      this.covers(
        (x - shape.halfWidth) * ppm - m,
        footPx - shape.height * ppm - m,
        (x + shape.halfWidth) * ppm + m,
        footPx + m,
      )
    ) {
      return false;
    }
    const w = REST_BUBBLE_WIDTH_PX;
    const h = REST_BUBBLE_HEIGHT_PX;
    const anchorPx = footPx - shape.anchorHeight * ppm;
    const bubble = placeBubble(
      x * ppm,
      anchorPx,
      w,
      h,
      this.widthPx,
      this.heightPx,
      this.scratchPoint,
    );
    return !this.covers(bubble.x, bubble.y, bubble.x + w, bubble.y + h);
  }

  // ---------------------------------------------------------------- queries

  /** The floor or the support `id`, as a surface. */
  supportOf(id: string | null, out: MascotSupport): boolean {
    if (id === null) return this.floor(out);
    const record = this.records.get(id);
    if (record === undefined || !record.standable) return false;
    out.platformId = record.id;
    out.top = record.box.maxY;
    out.minX = record.box.minX;
    out.maxX = record.box.maxX;
    return true;
  }

  /** The highest standable surface under `x` whose top is at or below `y` (else the floor). */
  supportBelow(x: number, y: number, out: MascotSupport, ignoreId: string | null = null): void {
    this.floor(out);
    for (const record of this.platformList) {
      if (!record.standable || record.id === ignoreId) continue;
      const b = record.box;
      if (x < b.minX || x > b.maxX) continue;
      if (b.maxY <= y + EPS && b.maxY > out.top) {
        out.platformId = record.id;
        out.top = b.maxY;
        out.minX = b.minX;
        out.maxX = b.maxX;
      }
    }
  }

  /**
   * The deepest contact of a circle that moved from (prevX, prevY) to (x, y). Element faces only
   * collide when crossed from outside (see `MascotCollisionMode`), so a body in front of an
   * element is never trapped by it. Call again after resolving to handle a second contact.
   */
  contact(
    prevX: number,
    prevY: number,
    x: number,
    y: number,
    radius: number,
    mode: MascotCollisionMode,
    out: MascotContact,
    ignoreId: string | null = null,
  ): boolean {
    let best = 0;
    let found = false;
    const floor = radius - y;
    if (floor > best) {
      best = floor;
      found = this.setContact(out, "floor", null, 0, 1, floor);
    }
    const ceiling = y + radius - this.height;
    if (ceiling > best) {
      best = ceiling;
      found = this.setContact(out, "ceiling", null, 0, -1, ceiling);
    }
    const left = radius - x;
    if (left > best) {
      best = left;
      found = this.setContact(out, "wall", null, 1, 0, left);
    }
    const right = x + radius - this.width;
    if (right > best) {
      best = right;
      found = this.setContact(out, "wall", null, -1, 0, right);
    }
    if (mode === "bounds") return found;
    for (const record of this.platformList) {
      if (record.id === ignoreId) continue;
      const b = record.box;
      if (mode === "platforms") {
        if (!record.standable || x < b.minX || x > b.maxX) continue;
        if (prevY - radius < b.maxY - EPS || y - radius >= b.maxY) continue;
        const depth = b.maxY - (y - radius);
        if (depth > best) {
          best = depth;
          found = this.setContact(out, "element", record.id, 0, 1, depth);
        }
        continue;
      }
      if (x + radius <= b.minX || x - radius >= b.maxX) continue;
      if (y + radius <= b.minY || y - radius >= b.maxY) continue;
      if (!segmentEntersAabb(prevX, prevY, x, y, b, radius, this.scratchHit)) continue;
      const hit = this.scratchHit;
      let depth = 0;
      if (hit.ny > 0) depth = b.maxY + radius - y;
      else if (hit.ny < 0) depth = y - (b.minY - radius);
      else if (hit.nx > 0) depth = b.maxX + radius - x;
      else depth = x - (b.minX - radius);
      if (depth > best) {
        best = depth;
        found = this.setContact(out, "element", record.id, hit.nx, hit.ny, depth);
      }
    }
    return found;
  }

  /** First surface along a ray from inside the viewport; `dirX`/`dirY` must be a unit vector. */
  raycast(
    ox: number,
    oy: number,
    dirX: number,
    dirY: number,
    maxDistance: number,
    mode: MascotCollisionMode,
    out: MascotRayHit,
    ignoreId: string | null = null,
  ): boolean {
    let best = maxDistance;
    let found = false;
    if (dirY < 0 && this.rayBound(out, (0 - oy) / dirY, best, "floor", 0, 1)) {
      found = true;
      best = out.distance;
    }
    if (dirY > 0 && this.rayBound(out, (this.height - oy) / dirY, best, "ceiling", 0, -1)) {
      found = true;
      best = out.distance;
    }
    if (dirX < 0 && this.rayBound(out, (0 - ox) / dirX, best, "wall", 1, 0)) {
      found = true;
      best = out.distance;
    }
    if (dirX > 0 && this.rayBound(out, (this.width - ox) / dirX, best, "wall", -1, 0)) {
      found = true;
      best = out.distance;
    }
    if (mode !== "bounds") {
      const span = best;
      const ex = ox + dirX * span;
      const ey = oy + dirY * span;
      for (const record of this.platformList) {
        if (record.id === ignoreId) continue;
        if (mode === "platforms" && !record.standable) continue;
        if (!segmentEntersAabb(ox, oy, ex, ey, record.box, 0, this.scratchHit)) continue;
        const hit = this.scratchHit;
        if (mode === "platforms" && hit.ny <= 0) continue;
        const distance = hit.t * span;
        if (distance >= best) continue;
        best = distance;
        out.kind = "element";
        out.platformId = record.id;
        out.distance = distance;
        out.nx = hit.nx;
        out.ny = hit.ny;
        found = true;
      }
    }
    if (found) {
      out.x = ox + dirX * out.distance;
      out.y = oy + dirY * out.distance;
    }
    return found;
  }

  /** True when the box overlaps any non-secret element (or a secret one with `secrets`). */
  overlapsElement(box: Aabb, secrets: boolean, ignoreId: string | null = null): boolean {
    for (const record of this.platformList) {
      if (record.id !== ignoreId && aabbOverlaps(box, record.box)) return true;
    }
    if (secrets) {
      for (const record of this.secretList) {
        if (aabbOverlaps(box, record.box)) return true;
      }
    }
    return false;
  }

  // ---------------------------------------------------------------- planning

  /**
   * Where a body of `halfWidth` / `bodyHeight` stands for the element `id`: on its top edge when
   * the element is standable and has headroom, else beside it (the side nearer `nearX` that fits
   * in the viewport) on the surface below. Secret elements always get a spot beside them.
   */
  standSpot(
    id: string,
    halfWidth: number,
    bodyHeight: number,
    nearX: number,
    out: MascotStandSpot,
  ): boolean {
    const record = this.records.get(id);
    if (record === undefined) return false;
    const b = record.box;
    const inset = Math.min(halfWidth * 0.6, (b.maxX - b.minX) / 2);
    if (record.standable && b.maxX - b.minX >= halfWidth && b.maxY + bodyHeight <= this.height) {
      out.platformId = record.id;
      out.x = clamp(nearX, b.minX + inset, b.maxX - inset);
      out.y = b.maxY;
      out.onTop = true;
      out.side = 0;
      return true;
    }
    const margin = 0.06;
    const leftX = b.minX - halfWidth - margin;
    const rightX = b.maxX + halfWidth + margin;
    const leftFits = leftX >= halfWidth;
    const rightFits = rightX <= this.width - halfWidth;
    let side: -1 | 1 = nearX <= (b.minX + b.maxX) / 2 ? -1 : 1;
    if (side === -1 && !leftFits && rightFits) side = 1;
    if (side === 1 && !rightFits && leftFits) side = -1;
    const x = clamp(side === -1 ? leftX : rightX, halfWidth, this.width - halfWidth);
    const support = this.scratchSupport;
    this.supportBelow(x, b.minY, support, record.id);
    out.platformId = support.platformId;
    out.x = clamp(x, support.minX, support.maxX);
    out.y = support.top;
    out.onTop = false;
    out.side = side;
    return true;
  }

  /**
   * A standing spot beside the point (tx, ty) from which a hand (or a beam) reaches it: the
   * highest surface at `tx ± sideOffset` whose top is at least `reachLow` below the point.
   * `gap` is how much higher the body must get (jump, thrust, hover) for `reachHigh`.
   */
  reachSpot(
    tx: number,
    ty: number,
    sideOffset: number,
    halfWidth: number,
    reachLow: number,
    reachHigh: number,
    nearX: number,
    out: MascotReachSpot,
  ): void {
    const support = this.scratchSupport;
    let bestGap = Infinity;
    let bestDistance = Infinity;
    for (let i = 0; i < 2; i += 1) {
      const side: -1 | 1 = i === 0 ? -1 : 1;
      const x = tx + side * sideOffset;
      if (x < halfWidth || x > this.width - halfWidth) continue;
      this.supportBelow(x, ty - reachLow, support);
      const gap = Math.max(0, ty - support.top - reachHigh);
      const distance = Math.abs(x - nearX);
      if (gap < bestGap - 0.05 || (Math.abs(gap - bestGap) <= 0.05 && distance < bestDistance)) {
        bestGap = gap;
        bestDistance = distance;
        out.platformId = support.platformId;
        out.x = clamp(x, support.minX, support.maxX);
        out.y = support.top;
        out.side = side;
        out.gap = gap;
      }
    }
    if (bestGap === Infinity) {
      const x = clamp(tx, halfWidth, this.width - halfWidth);
      this.supportBelow(x, ty - reachLow, support);
      out.platformId = support.platformId;
      out.x = x;
      out.y = support.top;
      out.side = tx < this.width / 2 ? 1 : -1;
      out.gap = Math.max(0, ty - support.top - reachHigh);
    }
  }

  /** The free bottom corner nearest `nearX` (else the nearest corner): its centre x on the floor. */
  parkSpot(halfWidth: number, bodyHeight: number, nearX: number): number {
    const margin = 0.12;
    const left = halfWidth + margin;
    const right = this.width - halfWidth - margin;
    const first = Math.abs(left - nearX) <= Math.abs(right - nearX) ? left : right;
    const second = first === left ? right : left;
    const box = this.scratchBox;
    setAabb(box, first - halfWidth, 0, first + halfWidth, bodyHeight);
    if (!this.overlapsElement(box, true)) return first;
    setAabb(box, second - halfWidth, 0, second + halfWidth, bodyHeight);
    if (!this.overlapsElement(box, true)) return second;
    return first;
  }

  /**
   * The nearest element-top end to sit on (legs over the side), with `seatHeight` of room above
   * and at least `minHeight` above the floor; false when no element qualifies. With `rest` (the
   * sitting body), a seat is also a rest spot: the body and its bubble cover no control (see
   * `restClear`).
   */
  findSeat(
    nearX: number,
    nearY: number,
    inset: number,
    seatHeight: number,
    minHeight: number,
    out: MascotSeat,
    rest?: Readonly<MascotRestShape>,
  ): boolean {
    let best = Infinity;
    for (const record of this.platformList) {
      if (!record.standable) continue;
      const b = record.box;
      if (b.maxX - b.minX < inset * 3) continue;
      if (b.maxY < minHeight || b.maxY + seatHeight > this.height) continue;
      for (let i = 0; i < 2; i += 1) {
        const side: -1 | 1 = i === 0 ? -1 : 1;
        const x = side === -1 ? b.minX + inset : b.maxX - inset;
        if (rest !== undefined && !this.restClear(x, b.maxY, rest)) continue;
        const d = Math.hypot(x - nearX, b.maxY - nearY);
        if (d < best) {
          best = d;
          out.platformId = record.id;
          out.x = x;
          out.y = b.maxY;
          out.side = side;
        }
      }
    }
    return best < Infinity;
  }

  /**
   * How a body standing on `fromSupportId` at (fromX, fromY) gets to the surface point
   * (toX, toY): walk, jump, jump plus thruster boost, drop off an edge, or not at all.
   */
  planReach(
    fromSupportId: string | null,
    fromX: number,
    fromY: number,
    toX: number,
    toY: number,
    mobility: MascotMobility,
    out: MascotReachPlan,
  ): void {
    const support = this.scratchSupport;
    if (!this.supportOf(fromSupportId, support)) this.floor(support);
    const rise = toY - fromY;
    out.rise = rise;
    const inside = toX >= support.minX && toX <= support.maxX;
    if (Math.abs(rise) <= mobility.stepHeight && inside) {
      out.kind = "walk";
      out.takeoffX = toX;
      return;
    }
    if (rise < -mobility.stepHeight) {
      out.kind = "drop";
      if (inside) {
        out.takeoffX = toX - support.minX < support.maxX - toX ? support.minX : support.maxX;
      } else {
        out.takeoffX = toX < support.minX ? support.minX : support.maxX;
      }
      return;
    }
    out.takeoffX = clamp(toX, support.minX, support.maxX);
    if (Math.abs(toX - out.takeoffX) > mobility.jumpDistance) {
      out.kind = "none";
      return;
    }
    if (rise <= mobility.stepHeight) out.kind = "walk";
    else if (rise <= mobility.jumpHeight) out.kind = "jump";
    else if (rise <= mobility.jumpHeight + mobility.boostHeight) out.kind = "boost";
    else out.kind = "none";
  }

  /**
   * The first hop of the shortest route (fewest hops) from the support `fromId` to the support
   * `toId` (null: the floor) over standable element tops, for a body with `mobility`. Each hop
   * is a walk across, a jump, a jump plus thruster boost or a drop off an edge; tops are one-way,
   * so a jump may pass up through an element above. False when no route exists.
   */
  planRoute(
    fromId: string | null,
    fromX: number,
    toId: string | null,
    toX: number,
    mobility: MascotMobility,
    out: MascotRoute,
  ): boolean {
    const nodes = this.routeNodes;
    nodes.length = 1;
    let start = 0;
    let goal = toId === null ? 0 : -1;
    for (const record of this.platformList) {
      if (!record.standable) continue;
      if (record.id === fromId) start = nodes.length;
      if (record.id === toId) goal = nodes.length;
      nodes.push(record);
    }
    out.kind = "none";
    out.hops = 0;
    if (goal < 0) return false;
    const count = nodes.length;
    if (this.routePrev.length < count) {
      this.routePrev = new Int32Array(count * 2);
      this.routeQueue = new Int32Array(count * 2);
    }
    const prev = this.routePrev;
    const queue = this.routeQueue;
    if (start === goal) {
      this.routeLanding(nodes[goal], toX, out);
      out.kind = "walk";
      out.takeoffX = out.landX;
      out.rise = 0;
      return true;
    }
    prev.fill(-1, 0, count);
    prev[start] = start;
    let head = 0;
    let tail = 0;
    queue[tail++] = start;
    while (head < tail && prev[goal] < 0) {
      const a = queue[head++];
      for (let b = 0; b < count; b += 1) {
        if (prev[b] >= 0 || !this.canHop(nodes[a], nodes[b], mobility)) continue;
        prev[b] = a;
        queue[tail++] = b;
      }
    }
    if (prev[goal] < 0) return false;
    let hop = goal;
    let hops = 1;
    while (prev[hop] !== start) {
      hop = prev[hop];
      hops += 1;
    }
    const from = nodes[start];
    const to = nodes[hop];
    this.routeLanding(to, toX, out);
    const fromTop = from === null ? 0 : from.box.maxY;
    const fromMin = from === null ? 0 : from.box.minX;
    const fromMax = from === null ? this.width : from.box.maxX;
    const rise = out.landY - fromTop;
    out.rise = rise;
    out.hops = hops;
    if (rise < -mobility.stepHeight) {
      // Step down in front of the ledge: a body may drop through its own one-way support (fall
      // with `contact(..., ignoreId = fromId)` until below its top), nearest the landing point.
      out.kind = "drop";
      out.takeoffX = clamp(out.landX, fromMin + 0.05, Math.max(fromMin + 0.05, fromMax - 0.05));
      return true;
    }
    out.takeoffX = clamp(out.landX, fromMin, fromMax);
    if (rise > mobility.jumpHeight) out.kind = "boost";
    else if (rise > mobility.stepHeight) out.kind = "jump";
    else out.kind = this.intervalGap(from, to) <= 0.05 ? "walk" : "jump";
    // A walk across leaves at the shared edge.
    if (out.kind === "walk") out.takeoffX = out.landX;
    // A jump lands within its reach of the take-off; the body walks on from there.
    else
      out.landX = clamp(
        out.landX,
        out.takeoffX - mobility.jumpDistance,
        out.takeoffX + mobility.jumpDistance,
      );
    return true;
  }

  /**
   * Ballistic launch from (fromX, fromY) to (toX, toY) whose apex is `apexAbove` metres above
   * the higher of the two points, under this world's gravity. Exact for the constant-gravity
   * step `x += vx·dt; y += vy·dt − ½·g·dt²; vy −= g·dt` (any dt).
   */
  ballisticLaunch(
    fromX: number,
    fromY: number,
    toX: number,
    toY: number,
    apexAbove: number,
    out: MascotLaunch,
  ): void {
    const g = this.gravity;
    const rise = Math.max(fromY, toY) + Math.max(0, apexAbove) - fromY;
    const vy = Math.sqrt(2 * g * Math.max(rise, 1e-4));
    const fall = fromY + rise - toY;
    const time = vy / g + Math.sqrt((2 * Math.max(fall, 0)) / g);
    out.vy = vy;
    out.time = time;
    out.vx = time > 0 ? (toX - fromX) / time : 0;
  }

  // ---------------------------------------------------------------- internals

  /** Whether one hop gets a body from support `a` to support `b` (null: the floor). */
  private canHop(
    a: PlatformRecord | null,
    b: PlatformRecord | null,
    mobility: MascotMobility,
  ): boolean {
    if (a === b) return false;
    const rise = (b === null ? 0 : b.box.maxY) - (a === null ? 0 : a.box.maxY);
    if (rise > mobility.jumpHeight + mobility.boostHeight) return false;
    return this.intervalGap(a, b) <= mobility.jumpDistance;
  }

  /** Horizontal gap between two supports' extents (0 when they overlap). */
  private intervalGap(a: PlatformRecord | null, b: PlatformRecord | null): number {
    if (a === null || b === null) return 0;
    return Math.max(0, a.box.minX - b.box.maxX, b.box.minX - a.box.maxX);
  }

  private routeLanding(node: PlatformRecord | null, toX: number, out: MascotRoute): void {
    if (node === null) {
      out.platformId = null;
      out.landX = clamp(toX, 0.2, Math.max(0.2, this.width - 0.2));
      out.landY = 0;
      return;
    }
    const b = node.box;
    const margin = Math.min(0.15, (b.maxX - b.minX) / 2);
    out.platformId = node.id;
    out.landX = clamp(toX, b.minX + margin, b.maxX - margin);
    out.landY = b.maxY;
  }

  /** The rect (viewport px) overlaps a control or a secret element. */
  private covers(left: number, top: number, right: number, bottom: number): boolean {
    if (this.controls.overlaps(left, top, right, bottom)) return true;
    const ppm = this.pxPerMeter;
    for (const record of this.secretList) {
      const b = record.box;
      if (
        left < b.maxX * ppm &&
        right > b.minX * ppm &&
        top < this.heightPx - b.minY * ppm &&
        bottom > this.heightPx - b.maxY * ppm
      ) {
        return true;
      }
    }
    return false;
  }

  private floor(out: MascotSupport): boolean {
    out.platformId = null;
    out.top = 0;
    out.minX = 0;
    out.maxX = this.width;
    return true;
  }

  private setContact(
    out: MascotContact,
    kind: MascotSurfaceKind,
    platformId: string | null,
    nx: number,
    ny: number,
    depth: number,
  ): boolean {
    out.kind = kind;
    out.platformId = platformId;
    out.nx = nx;
    out.ny = ny;
    out.depth = depth;
    return true;
  }

  private rayBound(
    out: MascotRayHit,
    t: number,
    best: number,
    kind: MascotSurfaceKind,
    nx: number,
    ny: number,
  ): boolean {
    if (!(t >= 0) || t > best) return false;
    out.kind = kind;
    out.platformId = null;
    out.distance = t;
    out.nx = nx;
    out.ny = ny;
    return true;
  }
}

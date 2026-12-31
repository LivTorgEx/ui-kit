import { clamp } from "../engine/math";
import {
  createReachSpot,
  createStandSpot,
  createSupport,
  type MascotReachSpot,
  type MascotRestShape,
  type MascotWorld,
} from "../engine/world";
import { createAabb, type Aabb } from "../engine/geometry";
import {
  BOX_HEIGHT,
  CANDLE_TIP_X,
  HEADROOM,
  SPOT_MARGIN,
  BULL_HALF_WIDTH,
  BULL_HEIGHT,
} from "./constants";

const HALF = BULL_HALF_WIDTH;
/** Gap the core keeps between a body and the element it stands beside, m. */
const BESIDE_GAP = 0.06;
/** A spot is moved by up to this much to make room, in steps of `SEARCH_STEP`, m. */
const SEARCH_RANGE = 0.4;
const SEARCH_STEP = 0.01;
/** Standing under an element: a horn tip stays this far in from its ends, and below it, m. */
const UNDER_EDGE = 0.02;
const UNDER_GAP = 0.004;

/** Standing Bull at rest: the horn tips on top, the bubble at the top of the head. */
const STAND_REST: Readonly<MascotRestShape> = {
  halfWidth: HALF,
  height: BULL_HEIGHT,
  anchorHeight: BOX_HEIGHT,
};

/**
 * How a spot treats the page's controls (see `MascotWorld.restClear`). `any`: it does not (a spot
 * to act from: a stomp, a ride). `prefer`: a rest spot clear of them on the element's top when
 * there is one, else the usual spot (a command's destination). `strict`: only rest spots, the free
 * floor nearest the element at the last (an idle visit).
 */
export type BullRest = "any" | "prefer" | "strict";

/** Where Bull stands for a command. */
export interface BullSpot {
  platformId: string | null;
  x: number;
  /** On the element's top edge (else beside it, on the surface below). */
  onTop: boolean;
}

export function createBullSpot(): BullSpot {
  return { platformId: null, x: 0, onTop: false };
}

/**
 * Spot checks on top of the core's `standSpot` and `reachSpot`: a spot must leave Bull's whole
 * body room between the viewport walls (with a margin) and under the viewport top, and must not
 * overlap a secret element, so it never squeezes into a gap narrower than itself (beside a card
 * pushed close to a wall), stands on a header pressed against the top of the screen or in
 * front of an API key. A spot that does not fit moves along its surface; when no place fits,
 * the other side is tried, and then the command is unreachable. Rest spots (`BullRest`) also
 * keep him and his bubble off the page's controls.
 */
export class BullSpots {
  private readonly stand = createStandSpot();
  private readonly reachScratch = createReachSpot();
  private readonly support = createSupport();
  private readonly box = createAabb();

  constructor(private readonly world: MascotWorld) {}

  /**
   * Bull fits standing at `x` on a surface at height `top`; with `rest`, he and his bubble also
   * cover no control there.
   */
  fits(x: number, top: number, rest = false): boolean {
    const world = this.world;
    if (x - HALF - SPOT_MARGIN < 0 || x + HALF + SPOT_MARGIN > world.width) return false;
    if (top + BULL_HEIGHT + HEADROOM > world.height) return false;
    const secrets = world.secrets;
    for (let i = 0; i < secrets.length; i += 1) {
      const b = secrets[i].box;
      if (
        x + HALF + SPOT_MARGIN > b.minX &&
        x - HALF - SPOT_MARGIN < b.maxX &&
        top + BOX_HEIGHT > b.minY &&
        top < b.maxY
      ) {
        return false;
      }
    }
    return !rest || world.restClear(x, top, STAND_REST);
  }

  /**
   * The x nearest `x` within [minX, maxX] and `range` of it where Bull fits on a surface at
   * `top` (with `rest`, as a rest spot), searching toward `away` first; NaN when none.
   */
  fit(
    x: number,
    top: number,
    minX: number,
    maxX: number,
    away: number,
    rest = false,
    range = SEARCH_RANGE,
  ): number {
    const first = away < 0 ? -1 : 1;
    const steps = Math.round(range / SEARCH_STEP);
    for (let k = 0; k <= steps; k += 1) {
      for (let j = 0; j < 2; j += 1) {
        if (k === 0 && j === 1) continue;
        const cx = x + (j === 0 ? first : -first) * k * SEARCH_STEP;
        if (cx < minX || cx > maxX) continue;
        if (this.fits(cx, top, rest)) return cx;
      }
    }
    return Number.NaN;
  }

  /** The rest spot on the viewport floor nearest `x` (see `fits`); NaN when the floor has none. */
  restFloor(x: number): number {
    const right = this.world.width - HALF;
    return this.fit(clamp(x, HALF, right), 0, HALF, right, 0, true, this.world.width);
  }

  /**
   * Where Bull stands for the element `id`: on top, else the nearest of beside it (on the
   * surface below) and on the element top right above it (the card that holds a field), else
   * right under it; false when nowhere. `rest` says how the spot treats controls (`BullRest`):
   * a rest spot may be anywhere along the top.
   */
  standFor(id: string, nearX: number, out: BullSpot, rest: BullRest): boolean {
    const world = this.world;
    const spot = this.stand;
    if (!world.standSpot(id, HALF, BOX_HEIGHT, nearX, spot)) return false;
    const strict = rest === "strict";
    const support = this.support;
    if (spot.onTop && world.supportOf(spot.platformId, support)) {
      const inset = Math.min(HALF * 0.6, (support.maxX - support.minX) / 2);
      const minX = support.minX + inset;
      const maxX = support.maxX - inset;
      const away = nearX - spot.x;
      let x =
        rest === "any"
          ? Number.NaN
          : this.fit(spot.x, support.top, minX, maxX, away, true, maxX - minX);
      if (Number.isNaN(x) && !strict) x = this.fit(spot.x, support.top, minX, maxX, away);
      if (!Number.isNaN(x)) {
        out.platformId = spot.platformId;
        out.x = x;
        out.onTop = true;
        return true;
      }
    }
    const box = this.box;
    if (!world.boxOf(id, box)) return false;
    let best = Infinity;
    const preferred = spot.side !== 0 ? spot.side : nearX < (box.minX + box.maxX) / 2 ? -1 : 1;
    for (let i = 0; i < 2; i += 1) {
      const side = i === 0 ? preferred : -preferred;
      const sx = side < 0 ? box.minX - HALF - BESIDE_GAP : box.maxX + HALF + BESIDE_GAP;
      if (sx < HALF || sx > world.width - HALF) continue;
      world.supportBelow(sx, box.minY, support, id);
      const x = this.fit(sx, support.top, support.minX, support.maxX, side, strict);
      if (Number.isNaN(x)) continue;
      const distance = this.distance(x, support.top, box);
      if (distance >= best) continue;
      best = distance;
      out.platformId = support.platformId;
      out.x = x;
      out.onTop = false;
    }
    const above = this.topAbove(id, box);
    if (above !== null && world.supportOf(above, support)) {
      const inset = Math.min(HALF * 0.6, (support.maxX - support.minX) / 2);
      const minX = support.minX + inset;
      const maxX = support.maxX - inset;
      const near = clamp(nearX, Math.max(minX, box.minX), Math.min(maxX, box.maxX));
      const x = this.fit(near, support.top, minX, maxX, nearX - near, strict);
      const distance = Number.isNaN(x) ? Infinity : this.distance(x, support.top, box);
      if (distance < best) {
        best = distance;
        out.platformId = above;
        out.x = x;
        out.onTop = false;
      }
    }
    // Nothing beside or above (a header across the page top): right under it.
    if (best < Infinity || this.under(box, nearX, false, out, strict)) return true;
    if (!strict) return false;
    // No rest spot at the element: the free floor nearest it.
    const x = this.restFloor((box.minX + box.maxX) / 2);
    if (Number.isNaN(x)) return false;
    out.platformId = null;
    out.x = x;
    out.onTop = false;
    return true;
  }

  /**
   * Where Bull stands right under the element box `box` (with a horn tip under it at least),
   * `centred` under it where it fits, else as near `nearX` as it fits, on the highest surface
   * below it that leaves the whole standing body under it (with `rest`, as a rest spot); false
   * when nowhere.
   */
  under(box: Aabb, nearX: number, centred: boolean, out: BullSpot, rest = false): boolean {
    const world = this.world;
    const support = this.support;
    const cx = (box.minX + box.maxX) / 2;
    const half = (box.maxX - box.minX) / 2;
    const reach = Math.max(0, half + CANDLE_TIP_X - Math.min(UNDER_EDGE, half));
    const from = centred ? cx : clamp(nearX, cx - reach, cx + reach);
    world.supportBelow(from, box.minY - BULL_HEIGHT - UNDER_GAP, support);
    const minX = Math.max(support.minX, cx - reach);
    const maxX = Math.min(support.maxX, cx + reach);
    const x = this.fit(clamp(from, minX, maxX), support.top, minX, maxX, nearX - from, rest);
    if (Number.isNaN(x)) return false;
    out.platformId = support.platformId;
    out.x = x;
    out.onTop = false;
    return true;
  }

  /** The lowest standable element top over the element `id` (a card holding it), or null. */
  private topAbove(id: string, box: Aabb): string | null {
    const platforms = this.world.platforms;
    let found: string | null = null;
    let lowest = Infinity;
    for (let i = 0; i < platforms.length; i += 1) {
      const platform = platforms[i];
      const b = platform.box;
      if (!platform.standable || platform.id === id) continue;
      if (b.maxY < box.maxY || b.maxY >= lowest) continue;
      if (b.minX >= box.maxX || b.maxX <= box.minX) continue;
      lowest = b.maxY;
      found = platform.id;
    }
    return found;
  }

  /** Gap between Bull's standing body at `x` on a surface at `top` and the box `box`, m. */
  private distance(x: number, top: number, box: Aabb): number {
    const dx = Math.max(0, box.minX - (x + HALF), x - HALF - box.maxX);
    const dy = Math.max(0, box.minY - (top + BOX_HEIGHT), top - box.maxY);
    return Math.sqrt(dx * dx + dy * dy);
  }

  /**
   * A standing spot beside the point (tx, ty) for a hoof to reach it (see the core's
   * `reachSpot`), moved to fit; false when neither side fits.
   */
  reachFor(
    tx: number,
    ty: number,
    sideOffset: number,
    reachLow: number,
    reachHigh: number,
    nearX: number,
    out: MascotReachSpot,
  ): boolean {
    const world = this.world;
    const reach = this.reachScratch;
    const support = this.support;
    world.reachSpot(tx, ty, sideOffset, HALF, reachLow, reachHigh, nearX, reach);
    if (world.supportOf(reach.platformId, support)) {
      const x = this.fit(reach.x, reach.y, support.minX, support.maxX, reach.side);
      if (!Number.isNaN(x)) {
        out.platformId = reach.platformId;
        out.x = x;
        out.y = reach.y;
        out.side = reach.side;
        out.gap = reach.gap;
        return true;
      }
    }
    const side = reach.side === -1 ? 1 : -1;
    const sx = tx + side * sideOffset;
    if (sx < HALF || sx > world.width - HALF) return false;
    world.supportBelow(sx, ty - reachLow, support);
    const x = this.fit(
      clamp(sx, support.minX, support.maxX),
      support.top,
      support.minX,
      support.maxX,
      side,
    );
    if (Number.isNaN(x)) return false;
    out.platformId = support.platformId;
    out.x = x;
    out.y = support.top;
    out.side = side;
    out.gap = Math.max(0, ty - support.top - reachHigh);
    return true;
  }
}

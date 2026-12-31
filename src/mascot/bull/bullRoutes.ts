import { clamp } from "../engine/math";
import { createSupport, type MascotPlatform, type MascotWorld } from "../engine/world";
import {
  CROUCH_TIME,
  DROP_CROUCH_TIME,
  DROP_REACH,
  HEADROOM,
  HOP_COST,
  JUMP_APEX,
  JUMP_ARC,
  JUMP_REACH,
  LAND_INSET,
  OVERHANG,
  RUN_SPEED,
  STEP_APEX,
  BULL_HALF_WIDTH,
  BULL_HEIGHT,
  BULL_MOBILITY,
} from "./constants";

const HALF = BULL_HALF_WIDTH;
/** Neighbouring tops closer than this are walked across (the hooves bridge the gap), m. */
const WALK_GAP = OVERHANG * HALF * 0.8;
/** A step off a ledge leaves this far in from its ends (in front of the own top), m. */
const DROP_INSET = 0.05;
/** Lowest arc of a hop (also under a low viewport top), m. */
const MIN_APEX = 0.02;
/** A top this close above the landing height at the landing point catches the body first, m. */
const SAME_TOP = 0.004;

/** `walk`: across onto a neighbour; `jump`: up or across; `drop`: down off the own top. */
export type BullHopKind = "walk" | "jump" | "drop";

/** The first hop of a route to a goal support. */
export interface BullHop {
  kind: BullHopKind;
  /** Where to leave the current support (a walk heads for the landing point). */
  takeoffX: number;
  /** Support the hop lands on (null: the floor), and the landing point. */
  platformId: string | null;
  landX: number;
  landY: number;
  /** Apex of the arc above the higher end, m, and the crouch before leaving, s. */
  apex: number;
  crouch: number;
}

export function createBullHop(): BullHop {
  return {
    kind: "walk",
    takeoffX: 0,
    platformId: null,
    landX: 0,
    landY: 0,
    apex: 0,
    crouch: 0,
  };
}

/**
 * Bull's route planner over the core world's element tops (one-way platforms) and the floor.
 * A top carries Bull only with room for the whole body (candles included) under the viewport
 * top, so a header pressed against the top of the screen is never a stop on the way. Every hop
 * is measured from its real take-off to its real landing point: a jump lands at most
 * `JUMP_REACH` across (onto the near part of a top, then walks on), never farther than the
 * mobility's `jumpDistance`, and only where no other top catches the body first. Routes are
 * the cheapest in running time (on the tops and across the hops) plus `HOP_COST` per hop.
 * Allocation-free once warm.
 */
export class BullRoutes {
  private readonly nodes: (MascotPlatform | null)[] = [null];
  private cost = new Float64Array(16);
  private arrive = new Float64Array(16);
  private prev = new Int32Array(16);
  private done = new Uint8Array(16);
  private readonly scratch = createBullHop();
  private readonly support = createSupport();

  constructor(private readonly world: MascotWorld) {}

  /** A top at height `top` leaves Bull standing room under the viewport top. */
  hasRoom(top: number): boolean {
    return top + BULL_HEIGHT + HEADROOM <= this.world.height;
  }

  /**
   * The first hop from the support `fromId` (null: the floor) at `fromX` toward the support
   * `toId` at `toX`; false when no route exists. On the goal support it is a walk to `toX`.
   */
  plan(
    fromId: string | null,
    fromX: number,
    toId: string | null,
    toX: number,
    out: BullHop,
  ): boolean {
    const nodes = this.nodes;
    nodes.length = 1;
    let start = fromId === null ? 0 : -1;
    let goal = toId === null ? 0 : -1;
    const platforms = this.world.platforms;
    for (let i = 0; i < platforms.length; i += 1) {
      const platform = platforms[i];
      if (!platform.standable) continue;
      const own = platform.id === fromId;
      // The own support stays a node without room (the body may stand there after a throw).
      if (!own && !this.hasRoom(platform.box.maxY)) continue;
      if (own) start = nodes.length;
      if (platform.id === toId) goal = nodes.length;
      nodes.push(platform);
    }
    if (start < 0 || goal < 0) return false;
    if (start === goal) {
      out.kind = "walk";
      out.takeoffX = toX;
      out.platformId = toId;
      out.landX = toX;
      out.landY = nodes[goal]?.box.maxY ?? 0;
      out.apex = 0;
      out.crouch = 0;
      return true;
    }
    const count = nodes.length;
    this.reserve(count);
    const cost = this.cost;
    const arrive = this.arrive;
    const prev = this.prev;
    const done = this.done;
    cost.fill(Infinity, 0, count);
    prev.fill(-1, 0, count);
    done.fill(0, 0, count);
    cost[start] = 0;
    arrive[start] = fromX;
    const hop = this.scratch;
    for (;;) {
      let a = -1;
      for (let i = 0; i < count; i += 1) {
        if (done[i] === 0 && cost[i] < Infinity && (a < 0 || cost[i] < cost[a])) a = i;
      }
      if (a < 0 || a === goal) break;
      done[a] = 1;
      for (let b = 0; b < count; b += 1) {
        if (done[b] !== 0 || b === a) continue;
        if (!this.hop(nodes[a], nodes[b], arrive[a], toX, hop)) continue;
        // Walking to the take-off, then a hop: a leap costs its distance across as well.
        let c = cost[a] + Math.abs(hop.takeoffX - arrive[a]) / RUN_SPEED;
        if (hop.kind !== "walk") c += HOP_COST + Math.abs(hop.landX - hop.takeoffX) / RUN_SPEED;
        if (b === goal) c += Math.abs(toX - hop.landX) / RUN_SPEED;
        if (c < cost[b]) {
          cost[b] = c;
          arrive[b] = hop.landX;
          prev[b] = a;
        }
      }
    }
    if (prev[goal] < 0) return false;
    let first = goal;
    while (prev[first] !== start) first = prev[first];
    return this.hop(nodes[start], nodes[first], fromX, toX, out);
  }

  /**
   * One hop from the support `a` (null: the floor), standing at `fromX`, onto the support `b`
   * as close toward `toX` as it reaches; false when Bull cannot make it.
   */
  private hop(
    a: MascotPlatform | null,
    b: MascotPlatform | null,
    fromX: number,
    toX: number,
    out: BullHop,
  ): boolean {
    const world = this.world;
    const mobility = BULL_MOBILITY;
    const fromTop = a === null ? 0 : a.box.maxY;
    const toTop = b === null ? 0 : b.box.maxY;
    const rise = toTop - fromTop;
    if (rise > mobility.jumpHeight) return false;
    const lo = HALF;
    const hi = world.width - HALF;
    // Landing range: inset from the ends of the top it lands on.
    let landMin = lo;
    let landMax = hi;
    if (b !== null) {
      const inset = Math.min(LAND_INSET, (b.box.maxX - b.box.minX) / 2);
      landMin = Math.max(b.box.minX + inset, lo);
      landMax = Math.min(b.box.maxX - inset, hi);
      if (landMin > landMax) return false;
    }
    const target = clamp(toX, landMin, landMax);
    out.platformId = b === null ? null : b.id;
    out.landY = toTop;
    const drop = rise < -mobility.stepHeight;
    if (!drop && rise <= mobility.stepHeight && this.gap(a, b) <= WALK_GAP) {
      out.kind = "walk";
      out.takeoffX = target;
      out.landX = target;
      out.apex = 0;
      out.crouch = 0;
      return true;
    }
    // Take-off range: the own top (a step off leaves in front of it, in from its ends).
    let offMin = lo;
    let offMax = hi;
    if (a !== null) {
      const inset = drop ? Math.min(DROP_INSET, (a.box.maxX - a.box.minX) / 2) : 0;
      offMin = Math.max(a.box.minX + inset, lo);
      offMax = Math.min(a.box.maxX - inset, hi);
      if (offMin > offMax) {
        offMin = clamp((a.box.minX + a.box.maxX) / 2, lo, hi);
        offMax = offMin;
      }
    }
    // Over the landing range: leave from where the body stands; else from the nearer end.
    const overlapMin = Math.max(offMin, landMin);
    const overlapMax = Math.min(offMax, landMax);
    let takeoffX = offMax < landMin ? offMax : offMin;
    if (overlapMin <= overlapMax) takeoffX = clamp(fromX, overlapMin, overlapMax);
    const reach = drop ? DROP_REACH : JUMP_REACH;
    const landX = clamp(clamp(target, takeoffX - reach, takeoffX + reach), landMin, landMax);
    const across = Math.abs(landX - takeoffX);
    if (across > mobility.jumpDistance) return false;
    const step = drop && across <= DROP_REACH;
    const higher = Math.max(fromTop, toTop);
    const room = world.height - BULL_HEIGHT - HEADROOM - higher;
    const arc = step ? STEP_APEX : Math.max(JUMP_APEX, JUMP_ARC * across);
    const apex = Math.max(MIN_APEX, Math.min(arc, room));
    // The body comes down onto the landing point from the apex: no other top may catch it.
    const support = this.support;
    world.supportBelow(landX, higher + apex, support, drop && a !== null ? a.id : null);
    if (support.top > toTop + SAME_TOP) return false;
    out.kind = drop ? "drop" : "jump";
    out.takeoffX = takeoffX;
    out.landX = landX;
    out.apex = apex;
    out.crouch = step ? DROP_CROUCH_TIME : CROUCH_TIME;
    return true;
  }

  /** Horizontal gap between two supports (0 when they overlap; the floor touches all). */
  private gap(a: MascotPlatform | null, b: MascotPlatform | null): number {
    if (a === null || b === null) return 0;
    return Math.max(0, a.box.minX - b.box.maxX, b.box.minX - a.box.maxX);
  }

  private reserve(count: number): void {
    if (this.cost.length >= count) return;
    const size = count * 2;
    this.cost = new Float64Array(size);
    this.arrive = new Float64Array(size);
    this.prev = new Int32Array(size);
    this.done = new Uint8Array(size);
  }
}

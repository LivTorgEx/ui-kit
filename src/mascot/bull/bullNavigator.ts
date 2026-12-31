import { clamp } from "../engine/math";
import { createSupport, type MascotWorld } from "../engine/world";
import {
  MAX_JUMPS,
  MAX_STALLS,
  STALL_PROGRESS,
  STALL_SECONDS,
  BULL_HALF_WIDTH,
  BULL_MOBILITY,
} from "./constants";
import { createBullHop, BullRoutes } from "./bullRoutes";

/** A goal moved by more than this when found again is a new goal (a new route), m. */
const GOAL_MOVED = 0.05;

/** Where a command wants Bull to stand, and how the walk there is going. */
export class BullNavGoal {
  arrived = false;
  failed = false;
  /** Planned jumps and drops so far. */
  jumps = 0;
  /** Support the current route was planned from; `undefined` plans again. */
  routeFrom: string | null | undefined = undefined;
  /** Closest the body got to the current hop target, and the time since it got closer. */
  best = Infinity;
  stallTime = 0;
  stalls = 0;
  /** Support the progress is measured on (a new support resets it); world serial last seen. */
  progressOn: string | null | undefined = undefined;
  serial = -1;

  constructor(
    /** Support to stand on (null: the floor). */
    public platformId: string | null,
    public x: number,
    public speed: number,
    public tolerance: number,
    /**
     * Finds the spot again (the page moved, or a stall); false when the target is gone. Null
     * keeps the spot.
     */
    readonly resolve: ((goal: BullNavGoal) => boolean) | null,
  ) {}
}

/** What the navigator steers. */
export interface BullNavBody {
  readonly x: number;
  /** Height of the hoof soles, m. */
  readonly soleY: number;
  readonly supportId: string | null;
  /**
   * Crouch for `crouch` s, then leave on the ballistic arc to the sole point (toX, toY) with its
   * apex `apex` above the higher end; `through`: drop in front of the own ledge.
   */
  prepareLaunch(toX: number, toY: number, apex: number, crouch: number, through: boolean): void;
  /** Steps across onto an adjacent support at about the same height. */
  stepOnto(platformId: string | null): boolean;
}

/**
 * Steers the body to a goal over the core world: walks on the same support, otherwise follows
 * Bull's route planner (`BullRoutes`) hop by hop (walk across, crouch and jump, or step off a
 * ledge), with a ballistic launch per hop. When the page moves, the spot is found again. No
 * progress toward the current hop for `STALL_SECONDS` plans again; repeated stalls or too many
 * jumps give up, so a command never runs in place: it resolves `unreachable`.
 */
export class BullNavigator {
  private readonly routes: BullRoutes;
  private readonly hop = createBullHop();
  private readonly support = createSupport();

  constructor(private readonly world: MascotWorld) {
    this.routes = new BullRoutes(world);
  }

  /** Desired walking speed (m/s, signed); may start a launch on the body. */
  drive(body: BullNavBody, goal: BullNavGoal, dt: number): number {
    if (goal.arrived || goal.failed) return 0;
    const world = this.world;
    if (goal.resolve !== null && goal.serial !== world.serial) {
      goal.serial = world.serial;
      const platformId = goal.platformId;
      const x = goal.x;
      if (!goal.resolve(goal)) {
        goal.failed = true;
        return 0;
      }
      if (goal.platformId !== platformId || Math.abs(goal.x - x) > GOAL_MOVED) {
        goal.routeFrom = undefined;
        goal.best = Infinity;
      }
    }
    if (goal.progressOn !== body.supportId) {
      // A hop is done: progress is measured afresh on the new support.
      goal.progressOn = body.supportId;
      goal.best = Infinity;
      goal.stallTime = 0;
    }
    const support = this.support;
    if (body.supportId === goal.platformId) {
      if (world.supportOf(goal.platformId, support)) {
        // A goal off the support (it moved without a way to find the spot again) or past a
        // wall is clamped to where the body can stand.
        const inset = Math.min(BULL_HALF_WIDTH * 0.6, (support.maxX - support.minX) / 2);
        const minX = Math.max(support.minX + inset, BULL_HALF_WIDTH);
        const maxX = Math.min(support.maxX - inset, world.width - BULL_HALF_WIDTH);
        if (minX <= maxX) goal.x = clamp(goal.x, minX, maxX);
      }
      const dx = goal.x - body.x;
      if (Math.abs(dx) <= goal.tolerance) {
        goal.arrived = true;
        return 0;
      }
      if (!this.track(goal, Math.abs(dx), dt)) return 0;
      return Math.sign(dx) * Math.min(goal.speed, Math.abs(dx) * 3 + 0.1);
    }
    const hop = this.hop;
    if (goal.routeFrom !== body.supportId) {
      goal.routeFrom = body.supportId;
      if (!this.routes.plan(body.supportId, body.x, goal.platformId, goal.x, hop)) {
        goal.failed = true;
        return 0;
      }
    }
    switch (hop.kind) {
      case "walk": {
        if (
          world.supportOf(hop.platformId, support) &&
          body.x >= support.minX &&
          body.x <= support.maxX &&
          Math.abs(support.top - body.soleY) <= BULL_MOBILITY.stepHeight + 0.01 &&
          body.stepOnto(hop.platformId)
        ) {
          return 0;
        }
        const dx = hop.landX - body.x;
        if (!this.track(goal, Math.abs(dx), dt)) return 0;
        return (Math.sign(dx) || 1) * Math.min(goal.speed, Math.abs(dx) * 3 + 0.2);
      }
      case "jump":
      case "drop": {
        const dx = hop.takeoffX - body.x;
        if (Math.abs(dx) > 0.03) {
          if (!this.track(goal, Math.abs(dx), dt)) return 0;
          return Math.sign(dx) * Math.min(goal.speed, Math.abs(dx) * 3 + 0.15);
        }
        if (goal.jumps >= MAX_JUMPS) {
          goal.failed = true;
          return 0;
        }
        goal.jumps += 1;
        body.prepareLaunch(hop.landX, hop.landY, hop.apex, hop.crouch, hop.kind === "drop");
        // Plan again from wherever the hop lands (it may land short, on another element).
        goal.routeFrom = undefined;
        return 0;
      }
    }
  }

  /**
   * Stall detection on the distance to the current hop target; false when the goal just
   * failed.
   */
  private track(goal: BullNavGoal, distance: number, dt: number): boolean {
    if (distance < goal.best - STALL_PROGRESS) {
      goal.best = distance;
      goal.stallTime = 0;
      return true;
    }
    goal.stallTime += dt;
    if (goal.stallTime < STALL_SECONDS) return true;
    goal.stalls += 1;
    goal.stallTime = 0;
    goal.best = Infinity;
    goal.routeFrom = undefined;
    if (goal.stalls > MAX_STALLS || (goal.resolve !== null && !goal.resolve(goal))) {
      goal.failed = true;
      return false;
    }
    return true;
  }
}

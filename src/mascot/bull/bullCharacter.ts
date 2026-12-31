import type {
  MascotCharacter,
  MascotDragHandle,
  MascotHit,
  MascotHost,
  MascotPlacement,
  MascotRenderStats,
  MascotStepStatus,
  MascotTask,
} from "../engine/characterTypes";
import { createAabb, type Aabb } from "../engine/geometry";
import { clamp, pick } from "../engine/math";
import type { MascotWaitStatus } from "../engine/simTimers";
import type { MascotPoint } from "../engine/types";
import { createReachSpot, createSeat, createSupport, type MascotRestShape } from "../engine/world";
import {
  BOX_HEIGHT,
  BUTT_DEPTH,
  CARRY_ACCEL,
  CARRY_SPEED,
  CELEBRATE_HOP,
  CELEBRATE_PERIOD,
  CROUCH_TIME,
  DIZZY_TIME,
  DUST_SPEED,
  EYES_ABOVE_ROOT,
  HAND_FORWARD,
  HEADROOM,
  POINT_RANGE,
  REACH_HIGH,
  REACH_LOW,
  ROOT_HEIGHT,
  ROOT_TO_TOP,
  RUN_DISTANCE,
  RUN_SPEED,
  SHADOW_FADE,
  SHOULDER_ABOVE_ROOT,
  SIT_SINK,
  STOMP_HIT,
  STOMP_TIME,
  BULL_HALF_WIDTH,
  BULL_HEIGHT,
  BULL_MOBILITY,
  WAKE_TIME,
  WALK_SPEED,
} from "./constants";
import { BullAnimator } from "./bullAnimator";
import { BullBody } from "./bullBody";
import type { BullActivity, BullReaction } from "./bullMotion";
import { BullMotion } from "./bullMotion";
import { BullNavGoal } from "./bullNavigator";
import { BullParticles } from "./bullParticles";
import { BullPose } from "./bullPose";
import { createBullSpot, BullSpots, type BullRest } from "./bullSpots";
import { BullFrame, type BullDisplay } from "./bullDisplay";

const HALF = BULL_HALF_WIDTH;
/** The pointer is looked at within this distance, m. */
const LOOK_RANGE = 2.5;
/** Seconds of a nav goal before the command gives up. */
const GO_TIMEOUT = 30;
/** Holding a point, a tap and a cheer, s. */
const POINT_HOLD = 1.4;
const TAP_TIME = 0.5;
const CHEER_TIME = 0.7;
const GRIP_TIME = 0.3;
/** A hoof tap reaches at least this far into the element, m. */
const TAP_MARGIN = 0.002;
/** Bull sitting on an edge: lowered by the hoof sink, the bubble at the top of the head. */
const SEAT_REST: Readonly<MascotRestShape> = {
  halfWidth: HALF,
  height: BULL_HEIGHT - SIT_SINK,
  anchorHeight: BOX_HEIGHT - SIT_SINK,
};
const POKE_LINES: readonly string[] = [
  "Hey! Horns up, candles up.",
  "That tickles. Bullish tickles.",
  "Need a hoof with an order?",
  "I only stomp the buttons you ask me to.",
  "Green candle, happy bull.",
];

/** What the current command has Bull do on the spot. */
type BullAct = "none" | "point" | "tap" | "butt" | "stomp" | "grip" | "carry" | "sit" | "wake";

function waitStatus(status: MascotWaitStatus): MascotStepStatus {
  return status === "interrupted" ? "interrupted" : "done";
}

function navStatus(status: MascotWaitStatus, goal: BullNavGoal): MascotStepStatus {
  if (status === "interrupted") return "interrupted";
  return status === "done" && goal.arrived ? "done" : "unreachable";
}

/**
 * Bull, the bull mascot with candle-banded horns, on the shared core: a `MascotCharacter` with a
 * real-size body (0.45 m, gravity 9.81, a fixed step) in the core's world, the core's planners
 * for every command, and its own allocation-free WebGL2 renderer. Throws leave at the hand's
 * speed and tumble as a rigid body; jumps crouch first and land with dust and squash; a hard
 * throw ends dizzy. Dragged cards are ridden to their place.
 */
export class BullCharacter implements MascotCharacter {
  readonly renderer = "webgl2";
  readonly halfWidth = HALF;
  readonly height = BULL_HEIGHT;

  /** The physics body (read by offline checks). */
  readonly body: BullBody;
  private readonly animator: BullAnimator;
  private readonly spots: BullSpots;
  private readonly particles: BullParticles;
  private readonly motion = new BullMotion();
  private readonly pose = new BullPose();
  private readonly frame = new BullFrame();
  private readonly spot = createBullSpot();
  private readonly reach = createReachSpot();
  private readonly seat = createSeat();
  private readonly support = createSupport();
  private readonly box = createAabb();
  private readonly rideBox = createAabb();
  private act: BullAct = "none";
  private actTime = 0;
  private actX = 0;
  private actY = 0;
  private dangle = false;
  private reaction: BullReaction = "none";
  private reactionTime = 0;
  private reactionLength = 1;
  private carry: MascotDragHandle | null = null;
  private carryTask: MascotTask | null = null;
  private carryId: string | null = null;
  private carrySpeed = 0;
  private carryFacing = 1;
  private carryLost = false;
  private hopClock = 0;
  private reduced = false;
  private rendered = false;
  private renderX = 0;
  private renderY = ROOT_HEIGHT;
  private renderRoll = 0;

  constructor(
    private readonly host: MascotHost,
    private readonly view: BullDisplay,
    /** CSS px per metre: the on-screen size follows from Bull's real 0.45 m. */
    readonly pxPerMeter: number,
    private readonly random: () => number = Math.random,
  ) {
    const world = host.world;
    this.body = new BullBody(world);
    this.animator = new BullAnimator(random);
    this.spots = new BullSpots(world);
    this.particles = new BullParticles(random);
    // Spawn in the free bottom corner, on a floor spot clear of the page's controls if there is one.
    const corner = world.parkSpot(HALF, BOX_HEIGHT, world.width * 0.8);
    const free = this.spots.restFloor(corner);
    this.body.placeAt(Number.isNaN(free) ? corner : free);
    this.renderX = this.body.x;
  }

  // ---------------------------------------------------------------- simulation

  step(dt: number): void {
    const body = this.body;
    if (this.carry !== null) this.stepCarry(dt);
    body.step(dt);
    if (body.landed > DUST_SPEED) this.particles.dust(body.landedX, body.landedY, body.landed);
    this.particles.step(dt, this.host.world.gravity);
    if (this.act !== "none") this.actTime += dt;
    if (this.reaction !== "none") {
      this.reactionTime += dt;
      if (this.reactionTime >= this.reactionLength) this.reaction = "none";
    }
    this.celebrate(dt);
    this.fillMotion(dt);
    this.animator.step(this.motion, dt);
  }

  /** The `celebrate` mood hops on the spot and throws confetti. */
  private celebrate(dt: number): void {
    const body = this.body;
    if (
      this.host.signals.mood !== "celebrate" ||
      body.mode !== "ground" ||
      !body.ready ||
      body.nav !== null ||
      body.crouch > 0 ||
      this.act !== "none"
    ) {
      this.hopClock = CELEBRATE_PERIOD * 0.6;
      return;
    }
    this.hopClock += dt;
    if (this.hopClock < CELEBRATE_PERIOD) return;
    this.hopClock = 0;
    body.hop(CELEBRATE_HOP);
    this.particles.confetti(body.x, body.y + ROOT_TO_TOP);
  }

  /** Moves the ridden card toward its goal and Bull with it. */
  private stepCarry(dt: number): void {
    const drag = this.carry;
    const task = this.carryTask;
    const body = this.body;
    if (drag === null || task === null) return;
    if (body.mode !== "ground" || body.supportId !== this.carryId) {
      this.carryLost = true;
      return;
    }
    const dx = drag.goalX - (drag.startX + drag.offsetX);
    const dy = drag.goalY - (drag.startY + drag.offsetY);
    const d = Math.sqrt(dx * dx + dy * dy);
    if (d > 1e-5) {
      // Accelerate, cruise and brake so the card stops exactly at the goal.
      this.carrySpeed = Math.min(
        this.carrySpeed + CARRY_ACCEL * dt,
        CARRY_SPEED,
        Math.max(0.03, Math.sqrt(2 * CARRY_ACCEL * d)),
      );
      const length = Math.min(d, this.carrySpeed * dt);
      const ux = dx / d;
      const uy = dy / d;
      drag.setOffset(drag.offsetX + ux * length, drag.offsetY + uy * length);
      body.x += ux * length;
    } else {
      this.carrySpeed = 0;
    }
    this.updateRide(task);
  }

  private updateRide(task: MascotTask): void {
    const box = this.rideBox;
    if (!task.targetBounds(box)) {
      this.carryLost = true;
      return;
    }
    const body = this.body;
    body.rideTop = box.maxY;
    body.rideMinX = box.minX;
    body.rideMaxX = box.maxX;
  }

  private fillMotion(dt: number): void {
    const m = this.motion;
    const body = this.body;
    const signals = this.host.signals;
    m.mood = signals.mood;
    m.talking = signals.talking;
    m.landed = body.landed;
    m.touching = body.mode === "tumble" && body.touching;
    m.vx = (body.x - body.prevX) / dt;
    m.vy = (body.y - body.prevY) / dt;
    m.dangle = this.dangle && this.act === "sit";
    m.reaction = this.reaction;
    m.reactionProgress = this.reactionTime / this.reactionLength;
    m.progress = 0;
    let activity: BullActivity = "stand";
    switch (body.mode) {
      case "docked":
        activity = "stand";
        break;
      case "held":
        activity = "held";
        break;
      case "tumble":
        activity = "tumble";
        break;
      case "getup":
        activity = "getup";
        m.progress = body.getupProgress;
        break;
      case "air":
        if (this.act === "butt") {
          activity = "butt";
          m.progress = body.vy > 0 ? 0 : 1;
        } else {
          activity = this.act === "tap" ? "tap" : "air";
          m.progress = this.actTime / TAP_TIME;
        }
        break;
      case "ground":
        activity = this.groundActivity(m);
        break;
    }
    m.activity = activity;
    m.facing = this.facingFor(activity);

    // Look at the action target, else at a pointer nearby.
    const eyesY = body.y + EYES_ABOVE_ROOT;
    m.look = false;
    if (signals.attention) {
      m.look = true;
      m.lookX = signals.attentionX - body.x;
      m.lookY = signals.attentionY - eyesY;
    } else if (signals.pointerSeen) {
      const lx = signals.pointerX - body.x;
      const ly = signals.pointerY - eyesY;
      if (lx * lx + ly * ly < LOOK_RANGE * LOOK_RANGE) {
        m.look = true;
        m.lookX = lx;
        m.lookY = ly;
      }
    }

    // The hooves point at, tap or hold what the command is about.
    m.point = false;
    const shoulderY = body.y + SHOULDER_ABOVE_ROOT;
    if (activity === "point" || activity === "tap") {
      const tx = signals.attention ? signals.attentionX : this.actX;
      const ty = signals.attention ? signals.attentionY : this.actY;
      m.point = true;
      m.pointX = tx - body.x;
      m.pointY = ty - shoulderY;
    } else if (activity === "grip" || activity === "carry") {
      m.point = true;
      m.pointX = this.carryFacing * 0.12;
      m.pointY = body.soleY - shoulderY;
    }
  }

  private groundActivity(m: BullMotion): BullActivity {
    const body = this.body;
    if (body.dizzy > 0) {
      m.progress = 1 - body.dizzy / DIZZY_TIME;
      return "dizzy";
    }
    if (body.crouch > 0) return "crouch";
    switch (this.act) {
      case "none":
      case "butt":
        break;
      case "point":
        return "point";
      case "tap":
        m.progress = this.actTime / TAP_TIME;
        return "tap";
      case "stomp":
        m.progress = this.actTime / STOMP_TIME;
        return "stomp";
      case "grip":
        return "grip";
      case "carry":
        return "carry";
      case "sit":
        return "sit";
      case "wake":
        m.progress = this.actTime / WAKE_TIME;
        return "wake";
    }
    const speed = Math.abs(body.vx);
    if (speed > 0.05) return speed > 0.8 ? "run" : "walk";
    return "stand";
  }

  private facingFor(activity: BullActivity): number {
    const body = this.body;
    switch (activity) {
      case "walk":
      case "run":
      case "crouch":
        return body.facing;
      case "air":
        return Math.abs(body.vx) > 0.05 ? body.facing : 0;
      case "point":
      case "tap": {
        const signals = this.host.signals;
        const tx = signals.attention ? signals.attentionX : this.actX;
        return tx < body.x ? -1 : 1;
      }
      case "grip":
      case "carry":
        return this.carryFacing;
      case "stand":
      case "held":
      case "tumble":
      case "getup":
      case "dizzy":
      case "stomp":
      case "butt":
      case "sit":
      case "wake":
        return 0;
    }
  }

  private react(reaction: BullReaction, seconds: number): void {
    this.reaction = reaction;
    this.reactionTime = 0;
    this.reactionLength = seconds;
  }

  // ---------------------------------------------------------------- actions

  async perform(task: MascotTask): Promise<MascotStepStatus> {
    task.onCancel(this.onCancel);
    const action = task.action;
    switch (action.kind) {
      case "walkTo":
        return this.walkTo(task, action.target.id, action.source === "wander");
      case "pointAt":
        return this.pointAt(task);
      case "press":
        return this.press(task, action.target.id);
      case "drag":
        return this.drag(task, action.target.id, action.drag);
      case "park":
        return this.park(task);
      case "standby":
        return this.standby(task);
    }
  }

  /** A cancelled task lets go of everything at once (a grab, a new command, unmount). */
  private readonly onCancel = (): void => {
    this.body.nav = null;
    this.stopCarry();
    this.act = "none";
    this.dangle = false;
  };

  private async walkTo(task: MascotTask, id: string, wander: boolean): Promise<MascotStepStatus> {
    const spot = this.spot;
    if (!this.host.world.boxOf(id, this.box)) return "unknown-target";
    // A command may end on a control (the core moves a resting body off it); a visit may not.
    const rest: BullRest = wander ? "strict" : "prefer";
    if (!this.spots.standFor(id, this.body.x, spot, rest)) return "unreachable";
    const speed = wander ? WALK_SPEED : this.speedFor(spot.x);
    const resolve = this.standResolver(id, rest);
    const status = await this.goTo(task, spot.platformId, spot.x, speed, resolve);
    if (status !== "done") return status;
    if (!wander) {
      return "done";
    }
    // A wander looks the element over for a moment.
    return waitStatus(await task.wait(1.2));
  }

  private async pointAt(task: MascotTask): Promise<MascotStepStatus> {
    const box = this.box;
    if (!task.targetBounds(box)) return "unknown-target";
    const cx = (box.minX + box.maxX) / 2;
    const cy = (box.minY + box.maxY) / 2;
    const body = this.body;
    const far = Math.hypot(cx - body.x, cy - (body.y + SHOULDER_ABOVE_ROOT)) > POINT_RANGE;
    if (far || body.mode !== "ground") {
      const offset = Math.min(1.2, (box.maxX - box.minX) / 2 + 0.35);
      const reach = this.reach;
      if (!this.spots.reachFor(cx, cy, offset, 0, POINT_RANGE * 0.7, body.x, reach)) {
        return "unreachable";
      }
      const status = await this.goTo(task, reach.platformId, reach.x, this.speedFor(reach.x), null);
      if (status !== "done") return status;
    }
    this.startAct("point", cx, cy);
    const held = await task.wait(POINT_HOLD);
    this.act = "none";
    return waitStatus(held);
  }

  private async press(task: MascotTask, id: string): Promise<MascotStepStatus> {
    const box = this.box;
    if (!task.targetBounds(box)) return "unknown-target";
    const body = this.body;
    const spot = this.spot;
    const cx = (box.minX + box.maxX) / 2;
    const cy = (box.minY + box.maxY) / 2;
    const onTop = this.spots.standFor(id, body.x, spot, "any") && spot.onTop;
    if (onTop && box.maxX - box.minX >= HALF * 1.6) {
      // Hop onto the button and stomp it.
      const status = await this.goTo(
        task,
        spot.platformId,
        spot.x,
        this.speedFor(spot.x),
        this.standResolver(id, "any"),
      );
      if (status !== "done") return status;
      // The goal may have moved beside the button (it moved, no room left on top): no stomp.
      if (body.supportId !== id) return "unreachable";
      this.startAct("stomp", cx, cy);
      const lift = await task.until(() => this.actTime >= STOMP_TIME * STOMP_HIT, 2);
      if (lift === "interrupted") return "interrupted";
      task.press();
      this.animator.kick(1.6);
      this.particles.dust(body.x, body.soleY, 2.4);
      const down = await task.until(() => this.actTime >= STOMP_TIME, 2);
      this.act = "none";
      if (down === "interrupted") return "interrupted";
      this.react("cheer", CHEER_TIME);
      return "done";
    }
    // So close under the viewport top that a raised hoof cannot get up to it (the horns reach
    // the top first): butt it from below with the horns.
    const world = this.host.world;
    if (box.minY > world.height - BULL_HEIGHT + REACH_HIGH - TAP_MARGIN) {
      return this.butt(task, box);
    }
    // Reach it with a hoof from beside it, jumping for it when it is higher than a hoof reaches.
    const reach = this.reach;
    const offset = (box.maxX - box.minX) / 2 + HAND_FORWARD;
    if (!this.spots.reachFor(cx, cy, offset, REACH_LOW, REACH_HIGH, body.x, reach)) {
      return "unreachable";
    }
    if (reach.gap > BULL_MOBILITY.jumpHeight - 0.05) return "unreachable";
    const gap = reach.gap;
    const status = await this.goTo(task, reach.platformId, reach.x, this.speedFor(reach.x), null);
    if (status !== "done") return status;
    this.startAct("tap", cx, cy);
    if (gap > 0) {
      // At most until the horn tips touch the viewport top (at rest there, no bump).
      const room = world.height - (body.soleY + BULL_HEIGHT);
      body.prepareLaunch(body.x, body.soleY, Math.min(gap + 0.04, room), CROUCH_TIME, false);
      const off = await task.until(() => body.mode === "air", 1);
      if (off !== "done") {
        this.act = "none";
        return off === "interrupted" ? "interrupted" : "unreachable";
      }
      const apex = await task.until(() => body.mode !== "air" || body.vy <= 0, 3);
      if (apex === "interrupted") return "interrupted";
      // A jump cut short (the head at the viewport top) must still bring the hoof up to the
      // element, else there is no tap.
      if (body.soleY + REACH_HIGH < box.minY) {
        this.act = "none";
        return "unreachable";
      }
      this.actTime = TAP_TIME * 0.5;
    } else {
      const raise = await task.wait(TAP_TIME * 0.5);
      if (raise === "interrupted") return "interrupted";
    }
    task.press();
    const after = await task.until(() => body.mode === "ground" && this.actTime >= TAP_TIME, 3);
    this.act = "none";
    if (after === "interrupted") return "interrupted";
    this.react("cheer", CHEER_TIME);
    return "done";
  }

  /**
   * A bull's press for a button under the viewport top: Bull stands right under it and jumps
   * straight up until the horn tips are `BUTT_DEPTH` into it (the tips stay under the viewport
   * top), butting it with the horns.
   */
  private async butt(task: MascotTask, box: Aabb): Promise<MascotStepStatus> {
    const body = this.body;
    const spot = this.spot;
    if (!this.spots.under(box, body.x, true, spot)) return "unreachable";
    const status = await this.goTo(task, spot.platformId, spot.x, this.speedFor(spot.x), null);
    if (status !== "done") return status;
    if (!task.targetBounds(box)) return "unknown-target";
    const world = this.host.world;
    const tips = Math.min(box.minY + BUTT_DEPTH, world.height - HEADROOM);
    const rise = tips - (body.soleY + BULL_HEIGHT);
    if (tips <= box.minY || rise <= 0 || rise > BULL_MOBILITY.jumpHeight - 0.05) {
      return "unreachable";
    }
    this.startAct("butt", (box.minX + box.maxX) / 2, box.minY);
    body.prepareLaunch(body.x, body.soleY, rise, CROUCH_TIME, false);
    const off = await task.until(() => body.mode === "air", 1);
    if (off !== "done") {
      this.act = "none";
      return off === "interrupted" ? "interrupted" : "unreachable";
    }
    const apex = await task.until(() => body.mode !== "air" || body.vy <= 0, 3);
    if (apex === "interrupted") return "interrupted";
    if (body.soleY + BULL_HEIGHT < box.minY) {
      this.act = "none";
      return "unreachable";
    }
    task.press();
    this.animator.kick(1.4);
    const down = await task.until(() => body.mode === "ground", 3);
    this.act = "none";
    if (down === "interrupted") return "interrupted";
    this.react("cheer", CHEER_TIME);
    return "done";
  }

  /**
   * Bull hops onto the card, takes hold of its top edge and rides it to its place (the card
   * glides with Bull on it), then cheers. The card needs room for Bull on top at both ends.
   */
  private async drag(
    task: MascotTask,
    id: string,
    drag: MascotDragHandle,
  ): Promise<MascotStepStatus> {
    const box = this.box;
    if (!task.targetBounds(box)) return "unknown-target";
    const world = this.host.world;
    const goalTop = drag.goalY + (box.maxY - box.minY) / 2;
    if (goalTop + BOX_HEIGHT > world.height + 0.02) return "unreachable";
    const spot = this.spot;
    if (!this.spots.standFor(id, this.body.x, spot, "any") || !spot.onTop) return "unreachable";
    const dx = drag.goalX - (drag.startX + drag.offsetX);
    const status = await this.goTo(
      task,
      spot.platformId,
      spot.x,
      this.speedFor(spot.x),
      this.standResolver(id, "any"),
    );
    if (status !== "done") return status;
    const body = this.body;
    if (body.supportId !== id) return "unreachable";
    this.carryFacing = Math.abs(dx) > 0.01 ? (dx < 0 ? -1 : 1) : body.facing;
    this.startAct("grip", body.x, body.soleY);
    const gripped = await task.wait(GRIP_TIME);
    if (gripped === "interrupted") return "interrupted";
    this.carry = drag;
    this.carryTask = task;
    this.carryId = id;
    this.carrySpeed = 0;
    this.carryLost = false;
    body.rideId = id;
    this.updateRide(task);
    this.act = "carry";
    const timeout = drag.remaining() / CARRY_SPEED + 6;
    const moved = await task.until(() => this.carryLost || drag.remaining() < 0.002, timeout);
    const lost = this.carryLost;
    this.stopCarry();
    this.act = "none";
    if (moved === "interrupted") return "interrupted";
    if (lost || moved !== "done") return "unreachable";
    this.react("cheer", CHEER_TIME);
    return "done";
  }

  private stopCarry(): void {
    if (this.carry === null) return;
    this.carry = null;
    this.carryTask = null;
    this.carryId = null;
    this.carrySpeed = 0;
    this.body.endRide();
  }

  /** The free bottom corner: a floor spot clear of the page's controls nearest it if there is one. */
  private async park(task: MascotTask): Promise<MascotStepStatus> {
    const world = this.host.world;
    const x = world.parkSpot(HALF, BOX_HEIGHT, this.body.x);
    let goal = this.spots.restFloor(x);
    if (Number.isNaN(goal))
      goal = this.spots.fit(x, 0, HALF, world.width - HALF, world.width / 2 - x);
    return this.goTo(task, null, Number.isNaN(goal) ? x : goal, RUN_SPEED, null);
  }

  /**
   * Standby: sit on the nearest element edge clear of the page's controls with the legs hanging
   * over it, else on the spot when that is clear, else on the free floor nearest it, and doze,
   * "z z z", until standby ends; then a stretch.
   */
  private async standby(task: MascotTask): Promise<MascotStepStatus> {
    const body = this.body;
    const seat = this.seat;
    const world = this.host.world;
    let dangle = false;
    if (world.findSeat(body.x, body.soleY, HALF, BOX_HEIGHT * 0.8, 0.3, seat, SEAT_REST)) {
      const status = await this.goTo(task, seat.platformId, seat.x, WALK_SPEED, null);
      if (status === "interrupted") return status;
      dangle = status === "done";
    } else if (body.mode === "ground" && !this.spots.fits(body.x, body.soleY, true)) {
      const x = this.spots.restFloor(body.x);
      if (!Number.isNaN(x)) {
        const status = await this.goTo(task, null, x, WALK_SPEED, null);
        if (status === "interrupted") return status;
      }
    }
    this.startAct("sit", body.x, body.y);
    this.dangle = dangle;
    const signals = this.host.signals;
    const rest = await task.until(() => !signals.standby, 3600);
    this.dangle = false;
    if (rest === "interrupted") {
      this.act = "none";
      return "interrupted";
    }
    this.startAct("wake", body.x, body.y);
    const woke = await task.wait(WAKE_TIME);
    this.act = "none";
    return waitStatus(woke);
  }

  private startAct(act: BullAct, x: number, y: number): void {
    this.act = act;
    this.actTime = 0;
    this.actX = x;
    this.actY = y;
  }

  private async goTo(
    task: MascotTask,
    platformId: string | null,
    x: number,
    speed: number,
    resolve: ((goal: BullNavGoal) => boolean) | null,
  ): Promise<MascotStepStatus> {
    const goal = new BullNavGoal(platformId, x, speed, 0.02, resolve);
    const body = this.body;
    body.nav = goal;
    this.act = "none";
    this.dangle = false;
    const status = await task.until(() => goal.arrived || goal.failed, GO_TIMEOUT);
    if (body.nav === goal) body.nav = null;
    return navStatus(status, goal);
  }

  /** Finds the stand spot for `id` again after a stall (the element may have moved). */
  private standResolver(id: string, rest: BullRest): (goal: BullNavGoal) => boolean {
    return (goal) => {
      if (!this.spots.standFor(id, this.body.x, this.spot, rest)) return false;
      goal.platformId = this.spot.platformId;
      goal.x = this.spot.x;
      return true;
    };
  }

  private speedFor(x: number): number {
    return Math.abs(x - this.body.x) > RUN_DISTANCE ? RUN_SPEED : WALK_SPEED;
  }

  // ---------------------------------------------------------------- pointer

  canAct(): boolean {
    return this.body.ready;
  }

  grab(hit: MascotHit, x: number, y: number): void {
    this.onCancel();
    this.reaction = "none";
    // Grabbed as drawn: the visual lean becomes part of the body's turn, so the grabbed point
    // (measured on the drawn body, see `hitTest`) stays under the pointer without a jump.
    this.body.grab(hit.localX, hit.localY, x, y, this.frame.roll);
    this.animator.clearLean();
    this.renderRoll = this.body.roll;
  }

  moveGrab(x: number, y: number): void {
    this.body.moveGrab(x, y);
  }

  release(vx: number, vy: number): void {
    this.body.release(vx, vy);
  }

  poke(): string | null {
    this.react("poke", 0.7);
    this.animator.kick(0.8);
    return pick(POKE_LINES, this.random());
  }

  refuse(): void {
    this.react("refuse", 1.2);
  }

  isResting(): boolean {
    const body = this.body;
    if (body.mode === "docked") return true;
    return (
      body.mode === "ground" &&
      Math.abs(body.vx) < 0.01 &&
      body.nav === null &&
      body.crouch <= 0 &&
      body.dizzy <= 0 &&
      this.carry === null &&
      (this.act === "none" || this.act === "sit") &&
      this.reaction === "none" &&
      this.particles.count === 0 &&
      this.host.signals.mood !== "celebrate" &&
      this.animator.settled()
    );
  }

  setReducedMotion(reduced: boolean): void {
    this.reduced = reduced;
    const body = this.body;
    if (reduced) {
      this.onCancel();
      this.reaction = "none";
      this.particles.clear();
      const world = this.host.world;
      body.dock(world.parkSpot(HALF, BOX_HEIGHT, body.x));
      this.animator.settle(0);
      this.host.invalidate();
    } else {
      body.undock();
    }
    this.renderX = body.x;
    this.renderY = body.y;
    this.renderRoll = body.roll;
  }

  // ---------------------------------------------------------------- view

  interpolate(alpha: number): void {
    const body = this.body;
    // Riding a dragged card, the body is drawn where the card is drawn: the latest step.
    const a = body.rideId !== null ? 1 : alpha;
    this.renderX = body.prevX + (body.x - body.prevX) * a;
    this.renderY = body.prevY + (body.y - body.prevY) * a;
    this.renderRoll = body.prevRoll + body.rollDelta() * a;
  }

  render(): void {
    const body = this.body;
    const signals = this.host.signals;
    const still = this.reduced || body.mode === "docked";
    const motion = this.motion;
    if (still) {
      motion.activity = "stand";
      motion.reaction = "none";
      motion.mood = signals.mood;
      motion.talking = signals.talking;
      motion.facing = 0;
      motion.look = false;
      motion.point = false;
      motion.dangle = false;
    }
    const pose = this.animator.compose(motion, still, this.pose);
    const frame = this.frame;
    const sitting = !still && this.act === "sit" && this.dangle;
    frame.rootX = this.renderX;
    frame.rootY = this.renderY - (sitting ? SIT_SINK : 0);
    frame.roll = this.renderRoll + (still ? 0 : this.animator.roll);
    frame.tremble = still ? 0 : this.animator.tremble(signals.mood);
    const world = this.host.world;
    const sole = this.renderY - ROOT_HEIGHT;
    const support = this.support;
    world.supportBelow(this.renderX, sole + 0.01, support);
    const height = Math.max(0, sole - support.top);
    frame.shadowY = support.top;
    frame.shadowAlpha = body.mode === "ground" ? 1 : clamp(1 - height / SHADOW_FADE, 0, 1);
    frame.sleeping = !still && this.act === "sit" && signals.standby;
    frame.letterClock = this.animator.clock;
    frame.letterSide = this.renderX > world.width - 0.6 ? -1 : 1;
    this.view.render(pose, frame, this.particles);
    this.rendered = true;
  }

  hitTest(x: number, y: number, out: MascotHit): boolean {
    if (!this.rendered || !this.view.hitTest(x, y)) return false;
    const world = this.host.world;
    const wx = world.xToWorld(x);
    const wy = world.yToWorld(y);
    // Measured on the body as last drawn (its lean and sitting sink included), like the shapes.
    const frame = this.frame;
    const dx = wx - frame.rootX;
    const dy = wy - frame.rootY;
    const c = Math.cos(frame.roll);
    const s = Math.sin(frame.roll);
    out.part = 0;
    out.localX = c * dx + s * dy;
    out.localY = -s * dx + c * dy;
    out.worldX = wx;
    out.worldY = wy;
    return true;
  }

  anchor(out: MascotPoint): void {
    if (this.rendered) {
      out.x = this.view.headX();
      out.y = this.view.headY();
      return;
    }
    const world = this.host.world;
    out.x = world.xToPx(this.renderX);
    out.y = world.yToPx(this.renderY + ROOT_TO_TOP);
  }

  readStats(out: MascotRenderStats): void {
    this.view.readStats(out);
  }

  readPlacement(out: MascotPlacement): void {
    const body = this.body;
    out.x = body.x;
    out.y = body.soleY;
    out.grounded = body.mode === "ground";
    out.supportId = body.supportId;
  }

  dispose(): void {
    this.onCancel();
    this.view.dispose();
  }
}

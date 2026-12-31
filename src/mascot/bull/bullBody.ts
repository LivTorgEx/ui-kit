import type { Aabb } from "../engine/geometry";
import { angleDelta, approach, clamp } from "../engine/math";
import { createContact, createLaunch, createSupport, type MascotWorld } from "../engine/world";
import {
  BOUNCE_SPEED,
  DIZZY_TIME,
  FRICTION,
  GETUP_TIME,
  GROUND_ACCEL,
  GYRATION,
  HELD_DAMPING,
  OVERHANG,
  RESTITUTION,
  ROOT_HEIGHT,
  ROOT_TO_TOP,
  ROOT_UNITS,
  THROW_SPEED,
  BULL_HALF_WIDTH,
  BULL_MOBILITY,
  TUMBLE_HALF_HEIGHT,
  TUMBLE_HALF_WIDTH,
  UNIT,
} from "./constants";
import { easeInOut, wrapAngle } from "./bullMath";
import { HORN_PIVOT_X, HORN_PIVOT_Y, HORN_TILT, HORN_UP, WICK_RADIUS } from "./bullModel";
import { BullNavigator, type BullNavBody, type BullNavGoal } from "./bullNavigator";

/**
 * `ground`: standing or walking on a support. `air`: a jump, a drop or a gentle release, landing
 * on the hooves. `held`: hanging from the pointer. `tumble`: thrown, bouncing and rolling as a
 * rigid body. `getup`: back onto the hooves after a tumble. `docked`: the still pose.
 */
export type BullMode = "ground" | "air" | "held" | "tumble" | "getup" | "docked";

const HALF = BULL_HALF_WIDTH;
const EPS = 1e-4;
/** Throws harder than this leave Bull dizzy after getting up, m/s. */
const DIZZY_SPEED = 3;
/** A tumble at rest this long gets up; a tumble never lasts longer than the cap, s. */
const REST_TIME = 0.15;
const TUMBLE_CAP = 6;
/** Sliding or rolling on a surface slower than this, the body lies on it (m/s, rad/s). */
/** Held by any contacts and slower than this, the body is at rest (m/s, rad/s). */
const HELD_SPEED = 0.1;
const HELD_SPIN = 0.6;
/** A tumble that touched a surface under it this recently still touches it (short bounces), s. */
const TOUCH_HOLD = 0.3;
/** Pointer acceleration felt by the hanging body is limited to this, m/s². */
const MAX_PIVOT_ACCEL = 40;
const A2 = TUMBLE_HALF_WIDTH * TUMBLE_HALF_WIDTH;
/**
 * The horns stick out of the body ellipse at its top corners. Tumbling, each collides as round
 * ends inside the drawn horn: one on each of its path points listed in `ends` (the drawn radius
 * there, the thicker of the two segments that meet) and its tip. Across (either side) and along the body from the root,
 * and their radii, m. Both horns are mirror images.
 */
const END_X: number[] = [];
const END_Y: number[] = [];
const END_RADIUS: number[] = [];
function addHornEnd(x: number, y: number, radius: number): void {
  // The right horn's frame: rotZ(−tilt) around the pivot.
  const c = Math.cos(HORN_TILT);
  const s = Math.sin(HORN_TILT);
  END_X.push((HORN_PIVOT_X + c * x + s * y) * UNIT);
  END_Y.push((HORN_PIVOT_Y - ROOT_UNITS - s * x + c * y) * UNIT);
  END_RADIUS.push(radius * UNIT);
}
for (const index of HORN_UP.ends) {
  const radii = HORN_UP.radii;
  const after = index < radii.length ? radii[index] : WICK_RADIUS;
  const before = index === 0 ? after : index - 1 < radii.length ? radii[index - 1] : WICK_RADIUS;
  addHornEnd(HORN_UP.path[index * 3], HORN_UP.path[index * 3 + 1], Math.max(before, after));
}
addHornEnd(0, HORN_UP.wickTop, WICK_RADIUS);
const B2 = TUMBLE_HALF_HEIGHT * TUMBLE_HALF_HEIGHT;
/** The other horn's end this close to the surface a horn end touches touches it too, m. */
const PAIR_SLOP = 0.002;
/**
 * A box point this close to the outline (in outline level, 1 on it; about 2–4 mm) touches it,
 * not inside, and an outline this far into a face at the start of a step still crossed it from
 * outside (m): a body resting on wide horns sinks a few millimetres into a top while its
 * contacts settle, and must not count as in front of the element then.
 */
const LEVEL_TOLERANCE = 0.15;
const CLEAR_SLOP = 0.01;

/** Half extent along x of the body ellipse turned to the angle with cosine `c`, sine `s`, m. */
function extentX(c: number, s: number): number {
  return Math.sqrt(A2 * c * c + B2 * s * s);
}

/** Half extent along y of the body ellipse turned to the angle with cosine `c`, sine `s`, m. */
function extentY(c: number, s: number): number {
  return Math.sqrt(A2 * s * s + B2 * c * c);
}

/** Depth below the root of the lowest horn end turned to the angle with cosine `c`, sine `s`. */
function endsBelow(c: number, s: number): number {
  let below = -Infinity;
  for (let i = 0; i < END_X.length; i += 1) {
    below = Math.max(below, Math.abs(s) * END_X[i] - c * END_Y[i] + END_RADIUS[i]);
  }
  return below;
}

/**
 * Lowest outline level (below 1 inside, 1 on the outline) of the ellipse turned by (`c`, `s`)
 * along the segment from (`rx`, `ry`) relative to its centre, `length` long in the unit
 * direction (`dx`, `dy`).
 */
function segmentLevel(
  c: number,
  s: number,
  rx: number,
  ry: number,
  dx: number,
  dy: number,
  length: number,
): number {
  const u0 = c * rx + s * ry;
  const v0 = -s * rx + c * ry;
  const ud = c * dx + s * dy;
  const vd = -s * dx + c * dy;
  const t = clamp(
    -((u0 * ud) / A2 + (v0 * vd) / B2) / ((ud * ud) / A2 + (vd * vd) / B2),
    0,
    length,
  );
  const u = u0 + t * ud;
  const v = v0 + t * vd;
  return (u * u) / A2 + (v * v) / B2;
}

/**
 * Bull's body in the core's SI world: a 0.45 m plush bull under real gravity. The root is the
 * middle of the upright collision box (`ROOT_HEIGHT` above the soles); `roll` turns the body
 * around it. All state is plain numbers updated in place: a step allocates nothing.
 */
export class BullBody implements BullNavBody {
  mode: BullMode = "ground";
  x = 0;
  y = ROOT_HEIGHT;
  vx = 0;
  vy = 0;
  /** Counter-clockwise turn of the body around the root (y up), rad. */
  roll = 0;
  spin = 0;
  prevX = 0;
  prevY = ROOT_HEIGHT;
  prevRoll = 0;
  supportId: string | null = null;
  /** -1 left, 1 right: the way the body last moved. */
  facing = 1;
  /** Downward speed of a landing in the last step, m/s (0 without one), and where. */
  landed = 0;
  landedX = 0;
  landedY = 0;
  /** Seconds left of the crouch before a launch. */
  crouch = 0;
  /** Seconds left of the dizzy spell after a hard throw. */
  dizzy = 0;
  /** 0..1 of getting up. */
  getupProgress = 0;
  nav: BullNavGoal | null = null;
  /**
   * The support the character moves itself (a dragged card Bull rides): its live top and
   * extents are set every step and the world's record of it is not ridden.
   */
  rideId: string | null = null;
  rideTop = 0;
  rideMinX = 0;
  rideMaxX = 0;
  /** Peak speed of the last throw, m/s. */
  hardness = 0;
  /** Tumbling, the body rolls, slides or lies on a surface (touched within `TOUCH_HOLD`). */
  touching = false;

  private readonly navigator: BullNavigator;
  private readonly support = createSupport();
  private readonly scratch = createSupport();
  private readonly contact = createContact();
  private readonly launch = createLaunch();
  private supportSerial = -1;
  /** The first world sync after a ride ended carries the last ride motion: not ridden again. */
  private skipRideSerial = -1;
  private dropThrough: string | null = null;
  private dropTop = 0;
  private launchX = 0;
  private launchY = 0;
  private launchApex = 0;
  private launchThrough = false;
  // Hanging from the pointer: the grabbed point in the body frame, the pointer and the pivot.
  private grabX = 0;
  private grabY = 0;
  private pointerX = 0;
  private pointerY = 0;
  private pivotX = 0;
  private pivotY = 0;
  private pivotVx = 0;
  private pivotVy = 0;
  // Tumbling and getting up.
  private tumbleTime = 0;
  private touchAge = TOUCH_HOLD;
  private restTime = 0;
  private getupTime = 0;
  private getupFromY = 0;
  private getupFromRoll = 0;
  // The rolled outline of this tumble step and of its start (the roll is fixed while contacts
  // resolve), and the outline point toward a direction (see `supportPoint`).
  private rollCos = 1;
  private rollSin = 0;
  private extX = TUMBLE_HALF_WIDTH;
  private extY = TUMBLE_HALF_HEIGHT;
  private prevCos = 1;
  private prevSin = 0;
  private prevExtX = TUMBLE_HALF_WIDTH;
  private prevExtY = TUMBLE_HALF_HEIGHT;
  private qx = 0;
  private qy = 0;
  private contactNx = 0;
  private contactNy = 0;
  private contactDepth = 0;
  /** The contact is a surface under the outline (a body can rest on it), not an element corner. */
  private contactFlat = false;
  /** The contact is a horn end's, touching at (`contactQx`, `contactQy`) from the centre. */
  private contactEnd = false;
  private contactQx = 0;
  private contactQy = 0;
  /** The horn end being checked: its centre from the root and its radius, m. */
  private endX = 0;
  private endY = 0;
  private endRadius = 0;
  /** The horn end being checked: its side, index and the element box it meets (−1: a wall). */
  private endSide = 1;
  private endIndex = 0;
  private endBox = -1;
  /** The same of the recorded contact when it is a horn end's. */
  private contactSide = 1;
  private contactIndex = 0;
  private contactBox = -1;
  private faceNx = 0;
  private faceNy = 0;
  private faceFlat = false;

  constructor(private readonly world: MascotWorld) {
    this.navigator = new BullNavigator(world);
  }

  get soleY(): number {
    return this.y - ROOT_HEIGHT;
  }

  /** On the hooves and free to act (not held, thrown, getting up or dizzy). */
  get ready(): boolean {
    return (this.mode === "ground" && this.dizzy <= 0) || this.mode === "docked";
  }

  /** Places the body standing on the floor at `x` (start, docking). */
  placeAt(x: number): void {
    this.x = clamp(x, HALF, Math.max(HALF, this.world.width - HALF));
    this.y = ROOT_HEIGHT;
    this.vx = 0;
    this.vy = 0;
    this.roll = 0;
    this.spin = 0;
    this.supportId = null;
    this.supportSerial = this.world.serial;
    this.crouch = 0;
    this.dizzy = 0;
    this.dropThrough = null;
    this.prevX = this.x;
    this.prevY = this.y;
    this.prevRoll = 0;
  }

  dock(x: number): void {
    this.placeAt(x);
    this.mode = "docked";
    this.nav = null;
    this.rideId = null;
  }

  undock(): void {
    if (this.mode !== "docked") return;
    this.mode = "air";
    this.vy = 0;
  }

  step(dt: number): void {
    this.prevX = this.x;
    this.prevY = this.y;
    this.prevRoll = this.roll;
    this.landed = 0;
    switch (this.mode) {
      case "docked":
        return;
      case "held":
        this.stepHeld(dt);
        return;
      case "air":
        this.stepAir(dt);
        return;
      case "tumble":
        this.stepTumble(dt);
        return;
      case "getup":
        this.stepGetup(dt);
        return;
      case "ground":
        this.stepGround(dt);
        return;
    }
  }

  // ---------------------------------------------------------------- ground

  private stepGround(dt: number): void {
    const world = this.world;
    let top = 0;
    let minX = 0;
    let maxX = 0;
    if (this.rideId !== null && this.supportId === this.rideId) {
      top = this.rideTop;
      minX = this.rideMinX;
      maxX = this.rideMaxX;
      this.supportSerial = world.serial;
    } else {
      const support = this.support;
      if (!world.supportOf(this.supportId, support)) {
        this.fall();
        return;
      }
      this.ride();
      top = support.top;
      minX = support.minX;
      maxX = support.maxX;
    }
    this.y = top + ROOT_HEIGHT;
    if (this.dizzy > 0) this.dizzy = Math.max(0, this.dizzy - dt);

    let desired = 0;
    if (this.crouch > 0) {
      this.crouch -= dt;
      this.vx = approach(this.vx, 0, 3 * GROUND_ACCEL * dt);
      if (this.crouch <= 0) {
        this.crouch = 0;
        this.leave();
        return;
      }
    } else if (this.nav !== null && this.dizzy <= 0) {
      desired = this.navigator.drive(this, this.nav, dt);
      if (this.crouch > 0) return;
      if (this.supportId !== null && this.supportId !== this.rideId) {
        // `stepOnto` may have changed the support.
        const support = this.support;
        if (world.supportOf(this.supportId, support)) {
          top = support.top;
          minX = support.minX;
          maxX = support.maxX;
        }
      }
    }
    if (this.crouch <= 0) this.vx = approach(this.vx, desired, GROUND_ACCEL * dt);
    let x = this.x + this.vx * dt;
    const right = world.width - HALF;
    if (x < HALF) {
      x = HALF;
      this.vx = 0;
    } else if (x > right) {
      x = right;
      this.vx = 0;
    }
    this.x = x;
    if (Math.abs(this.vx) > 0.05) this.facing = this.vx < 0 ? -1 : 1;

    // Past the edge: step across onto a neighbour at about the same height, else walk on until
    // the hooves overhang too far and fall.
    if ((x < minX || x > maxX) && this.supportId !== this.rideId) {
      const scratch = this.scratch;
      world.supportBelow(x, top + BULL_MOBILITY.stepHeight, scratch);
      if (scratch.platformId !== this.supportId && scratch.top >= top - BULL_MOBILITY.stepHeight) {
        this.supportId = scratch.platformId;
        this.supportSerial = world.serial;
        this.y = scratch.top + ROOT_HEIGHT;
      } else if (x < minX - OVERHANG * HALF || x > maxX + OVERHANG * HALF) {
        this.fall();
      }
    }
  }

  /** Rides the support when the page moved it (scroll, layout) since the last step. */
  private ride(): void {
    const world = this.world;
    if (this.supportId === null || world.serial === this.supportSerial) return;
    const platform = world.platform(this.supportId);
    if (
      platform !== null &&
      platform.movedAt === world.serial &&
      world.serial !== this.skipRideSerial
    ) {
      this.x += platform.dx;
    }
    this.supportSerial = world.serial;
  }

  stepOnto(platformId: string | null): boolean {
    if (!this.world.supportOf(platformId, this.scratch)) return false;
    this.supportId = platformId;
    this.supportSerial = this.world.serial;
    this.y = this.scratch.top + ROOT_HEIGHT;
    return true;
  }

  /** Ends riding a dragged card: the body stands on it as on any element again. */
  endRide(): void {
    if (this.rideId === null) return;
    this.rideId = null;
    this.supportSerial = this.world.serial;
    this.skipRideSerial = this.world.serial + 1;
  }

  prepareLaunch(toX: number, toY: number, apex: number, crouch: number, through: boolean): void {
    this.launchX = toX;
    this.launchY = toY;
    this.launchApex = apex;
    this.launchThrough = through;
    this.crouch = Math.max(crouch, 1e-3);
  }

  /** A straight hop up from the hooves (celebrating, a jump-tap). */
  hop(height: number): void {
    if (this.mode !== "ground") return;
    this.mode = "air";
    this.vx = 0;
    this.vy = Math.sqrt(2 * this.world.gravity * Math.max(0.005, height));
    this.supportId = null;
  }

  private leave(): void {
    const launch = this.launch;
    this.world.ballisticLaunch(
      this.x,
      this.soleY,
      this.launchX,
      this.launchY,
      this.launchApex,
      launch,
    );
    if (this.launchThrough) {
      this.dropThrough = this.supportId;
      this.dropTop = this.soleY;
    }
    this.mode = "air";
    this.vx = launch.vx;
    this.vy = launch.vy;
    this.supportId = null;
    if (Math.abs(launch.vx) > 0.05) this.facing = launch.vx < 0 ? -1 : 1;
  }

  private fall(): void {
    this.mode = "air";
    this.vy = Math.min(this.vy, 0);
    this.supportId = null;
    this.crouch = 0;
  }

  // ---------------------------------------------------------------- air

  private stepAir(dt: number): void {
    const world = this.world;
    const g = world.gravity;
    this.x += this.vx * dt;
    this.y += this.vy * dt - 0.5 * g * dt * dt;
    this.vy -= g * dt;
    const right = world.width - HALF;
    if (this.x < HALF) {
      this.x = HALF;
      if (this.vx < 0) this.vx = 0;
    } else if (this.x > right) {
      this.x = right;
      if (this.vx > 0) this.vx = 0;
    }
    if (this.y + ROOT_TO_TOP > world.height) {
      this.y = world.height - ROOT_TO_TOP;
      if (this.vy > 0) this.vy = 0;
    }
    // A gentle release rights itself in the air, like a cat.
    this.roll = approach(wrapAngle(this.roll), 0, 7 * dt);
    this.spin = 0;
    if (this.dropThrough !== null && this.soleY < this.dropTop - 0.02) this.dropThrough = null;
    if (
      this.vy <= 0 &&
      world.contact(
        this.prevX,
        this.prevY - ROOT_HEIGHT,
        this.x,
        this.soleY,
        0,
        "platforms",
        this.contact,
        this.dropThrough,
      ) &&
      this.contact.ny > 0.5
    ) {
      this.land(this.contact.platformId, this.soleY + this.contact.depth);
    }
  }

  private land(platformId: string | null, soleY: number): void {
    this.mode = "ground";
    this.supportId = platformId;
    this.supportSerial = this.world.serial;
    this.dropThrough = null;
    this.landed = Math.max(0, -this.vy);
    this.landedX = this.x;
    this.landedY = soleY;
    this.y = soleY + ROOT_HEIGHT;
    this.vy = 0;
    this.vx *= 0.35;
    this.roll = 0;
    this.spin = 0;
  }

  // ---------------------------------------------------------------- held

  /**
   * Pinned at the grabbed body point (`localX`, `localY`, body frame) under the pointer, turned
   * to `roll` (the turn it was grabbed at, as drawn).
   */
  grab(localX: number, localY: number, pointerX: number, pointerY: number, roll: number): void {
    this.mode = "held";
    this.roll = wrapAngle(roll);
    this.prevRoll = this.roll;
    this.nav = null;
    this.crouch = 0;
    this.dizzy = 0;
    this.dropThrough = null;
    this.supportId = null;
    this.rideId = null;
    this.grabX = localX;
    this.grabY = localY;
    this.pointerX = pointerX;
    this.pointerY = pointerY;
    this.pivotX = pointerX;
    this.pivotY = pointerY;
    this.pivotVx = 0;
    this.pivotVy = 0;
    this.spin = 0;
  }

  moveGrab(pointerX: number, pointerY: number): void {
    this.pointerX = pointerX;
    this.pointerY = pointerY;
  }

  /**
   * A pendulum around the grabbed point: gravity and the pointer's acceleration swing it (a
   * body grabbed by a hoof swings over and hangs head down), with some damping.
   */
  private stepHeld(dt: number): void {
    const world = this.world;
    const g = world.gravity;
    const k = Math.min(1, 20 * dt);
    const vx = this.pivotVx + ((this.pointerX - this.pivotX) / dt - this.pivotVx) * k;
    const vy = this.pivotVy + ((this.pointerY - this.pivotY) / dt - this.pivotVy) * k;
    const ax = clamp((vx - this.pivotVx) / dt, -MAX_PIVOT_ACCEL, MAX_PIVOT_ACCEL);
    const ay = clamp((vy - this.pivotVy) / dt, -MAX_PIVOT_ACCEL, MAX_PIVOT_ACCEL);
    this.pivotVx = vx;
    this.pivotVy = vy;
    this.pivotX = this.pointerX;
    this.pivotY = this.pointerY;
    const lx = this.grabX;
    const ly = this.grabY;
    let c = Math.cos(this.roll);
    let s = Math.sin(this.roll);
    let dx = -(c * lx - s * ly);
    let dy = -(s * lx + c * ly);
    const inertia = GYRATION * GYRATION + lx * lx + ly * ly;
    // Torque about the pivot of gravity and of the pivot's inertial force (per unit mass).
    const torque = -(dx * (g + ay) - dy * ax);
    this.spin += (torque / inertia - HELD_DAMPING * this.spin) * dt;
    this.spin = clamp(this.spin, -30, 30);
    this.roll = wrapAngle(this.roll + this.spin * dt);
    c = Math.cos(this.roll);
    s = Math.sin(this.roll);
    dx = -(c * lx - s * ly);
    dy = -(s * lx + c * ly);
    let x = this.pivotX + dx;
    let y = this.pivotY + dy;
    // Pulled into the floor or a wall, the body rests against it.
    const ex = extentX(c, s);
    const ey = extentY(c, s);
    if (y < ey) y = ey;
    if (x < ex) x = ex;
    else if (x > world.width - ex) x = world.width - ex;
    this.x = x;
    this.y = y;
    this.vx = (x - this.prevX) / dt;
    this.vy = (y - this.prevY) / dt;
  }

  /** Let go with the hand's velocity: the body leaves with the speed of its own point. */
  release(handVx: number, handVy: number): void {
    if (this.mode !== "held") return;
    const c = Math.cos(this.roll);
    const s = Math.sin(this.roll);
    const dx = -(c * this.grabX - s * this.grabY);
    const dy = -(s * this.grabX + c * this.grabY);
    const vx = handVx - this.spin * dy;
    const vy = handVy + this.spin * dx;
    const speed = Math.sqrt(vx * vx + vy * vy);
    this.vx = vx;
    this.vy = vy;
    if (speed > THROW_SPEED || Math.abs(this.roll) > 1) {
      this.mode = "tumble";
      // A feel term, not momentum: a sideways throw adds a forward somersault (the way a flung
      // plush turns over), bounded so a throw never spins faster than ±16 rad/s.
      this.spin = clamp(this.spin - vx * 1.6, -16, 16);
      this.hardness = speed;
      this.tumbleTime = 0;
      this.touchAge = TOUCH_HOLD;
      this.restTime = 0;
    } else {
      this.mode = "air";
      this.spin = 0;
      this.hardness = 0;
    }
  }

  // ---------------------------------------------------------------- tumble

  /**
   * A rigid body under gravity: impulses at the touching point of the body ellipse or a horn
   * end with restitution and Coulomb friction, so spin and slide trade off and the body tips
   * over onto its side. Walls, ceiling, floor and element faces crossed from outside are solid;
   * element corners tip the body off an edge.
   */
  private stepTumble(dt: number): void {
    const g = this.world.gravity;
    this.tumbleTime += dt;
    const pc = Math.cos(this.prevRoll);
    const ps = Math.sin(this.prevRoll);
    this.prevCos = pc;
    this.prevSin = ps;
    this.prevExtX = extentX(pc, ps);
    this.prevExtY = extentY(pc, ps);
    this.x += this.vx * dt;
    this.y += this.vy * dt - 0.5 * g * dt * dt;
    this.vy -= g * dt;
    this.roll = wrapAngle(this.roll + this.spin * dt);
    const c = Math.cos(this.roll);
    const s = Math.sin(this.roll);
    this.rollCos = c;
    this.rollSin = s;
    this.extX = extentX(c, s);
    this.extY = extentY(c, s);
    let grounded = false;
    let contacted = false;
    for (let i = 0; i < 4; i += 1) {
      if (!this.findContact()) break;
      contacted = true;
      const nx = this.contactNx;
      const ny = this.contactNy;
      this.x += nx * this.contactDepth;
      this.y += ny * this.contactDepth;
      this.impulse(nx, ny);
      if (this.contactEnd) this.pairImpulse(nx, ny);
      // Coming to rest needs a surface under the outline; an element corner only tips it over.
      if (this.contactFlat && ny > 0.7) grounded = true;
    }
    if (grounded) this.spin *= Math.exp(-3 * dt);
    this.touchAge = grounded ? 0 : this.touchAge + dt;
    this.touching = this.touchAge < TOUCH_HOLD;
    const speed = Math.sqrt(this.vx * this.vx + this.vy * this.vy);
    // Held still by contacts that are no surface under it (a horn caught between two
    // elements) counts as at rest too.
    const held = contacted && speed < HELD_SPEED && Math.abs(this.spin) < HELD_SPIN;
    if ((grounded && speed < 0.2 && Math.abs(this.spin) < 1.2) || held) {
      this.restTime += dt;
    } else {
      this.restTime = 0;
    }
    if (this.restTime > REST_TIME || this.tumbleTime > TUMBLE_CAP) this.startGetup();
  }

  /** The deepest contact of the rolled body ellipse and its horn ends this step. */
  private findContact(): boolean {
    const world = this.world;
    const ex = this.extX;
    const ey = this.extY;
    const x = this.x;
    const y = this.y;
    let best = 0;
    const floor = ey - y;
    if (floor > best) best = this.setContact(0, 1, floor, true);
    const ceiling = y + ey - world.height;
    if (ceiling > best) best = this.setContact(0, -1, ceiling, true);
    const left = ex - x;
    if (left > best) best = this.setContact(1, 0, left, true);
    const right = x + ex - world.width;
    if (right > best) best = this.setContact(-1, 0, right, true);
    const platforms = world.platforms;
    for (let i = 0; i < platforms.length; i += 1) {
      const depth = this.faceDepth(platforms[i].box);
      if (depth > best) best = this.setContact(this.faceNx, this.faceNy, depth, this.faceFlat);
    }
    // The horn ends compare with the deepest contact so far in `contactDepth` (0: none).
    this.contactDepth = best;
    for (let side = -1; side <= 1; side += 2) {
      for (let i = 0; i < END_X.length; i += 1) this.endContact(side, i);
    }
    return this.contactDepth > 0;
  }

  /**
   * Records the contact of horn end `i` on the `side` (±1) when deeper than `contactDepth`:
   * walls, ceiling, floor and element faces it crossed from outside this step. Like the outline's
   * own faces, an element counts only when the whole outline was clear of it at the start of the
   * step: a body in front of an element has its horns in front of it too.
   */
  private endContact(side: number, i: number): void {
    const lx = side * END_X[i];
    const ly = END_Y[i];
    const r = END_RADIUS[i];
    const c = this.rollCos;
    const s = this.rollSin;
    const ox = c * lx - s * ly;
    const oy = s * lx + c * ly;
    this.endX = ox;
    this.endY = oy;
    this.endRadius = r;
    this.endSide = side;
    this.endIndex = i;
    this.endBox = -1;
    const x = this.x + ox;
    const y = this.y + oy;
    const px = this.prevX + this.prevCos * lx - this.prevSin * ly;
    const py = this.prevY + this.prevSin * lx + this.prevCos * ly;
    const world = this.world;
    this.endFace(0, 1, r - y);
    this.endFace(0, -1, y + r - world.height);
    this.endFace(1, 0, r - x);
    this.endFace(-1, 0, x + r - world.width);
    const platforms = world.platforms;
    for (let k = 0; k < platforms.length; k += 1) {
      const b = platforms[k].box;
      if (x + r <= b.minX || x - r >= b.maxX || y + r <= b.minY || y - r >= b.maxY) continue;
      if (!this.clearBefore(b)) continue;
      this.endBox = k;
      const acrossX = x >= b.minX && x <= b.maxX;
      const acrossY = y >= b.minY && y <= b.maxY;
      if (acrossX && py - r >= b.maxY - EPS) this.endFace(0, 1, b.maxY - (y - r));
      else if (acrossX && py + r <= b.minY + EPS) this.endFace(0, -1, y + r - b.minY);
      else if (acrossY && px + r <= b.minX + EPS) this.endSideFace(-1, x + r - b.minX, b, y, r);
      else if (acrossY && px - r >= b.maxX - EPS) this.endSideFace(1, b.maxX - (x - r), b, y, r);
      else this.endOut(b, x, y, r, acrossX, acrossY);
    }
  }

  /**
   * A horn end against a side of the element box `b` (outward normal (`nx`, 0), `depth` deep):
   * with its centre less than its radius under the top edge, the top carries it instead, so a
   * horn rests across a narrow gap between two elements rather than wedging into it.
   */
  private endSideFace(nx: number, depth: number, b: Aabb, y: number, r: number): void {
    if (b.maxY - y < r) this.endFace(0, 1, b.maxY - (y - r));
    else this.endFace(nx, 0, depth);
  }

  /**
   * A horn end that was in the box `b` at the start of the step already while the outline was
   * clear of it (left in by a deeper contact resolved first, or by the turn): out through its
   * shallowest face, so a horn never stays in an element the body lies on.
   */
  private endOut(
    b: Aabb,
    x: number,
    y: number,
    r: number,
    acrossX: boolean,
    acrossY: boolean,
  ): void {
    let nx = 0;
    let ny = 0;
    let depth = Infinity;
    if (acrossX) {
      const top = b.maxY - (y - r);
      const bottom = y + r - b.minY;
      depth = Math.min(top, bottom);
      ny = top <= bottom ? 1 : -1;
    }
    if (acrossY) {
      const left = x + r - b.minX;
      const right = b.maxX - (x - r);
      if (Math.min(left, right) < depth) {
        depth = Math.min(left, right);
        nx = left <= right ? -1 : 1;
        ny = 0;
      }
    }
    if (depth !== Infinity) this.endFace(nx, ny, depth);
  }

  /**
   * The horn end in `endX` / `endY` (its centre from the root) and `endRadius` touches the
   * surface with normal (`nx`, `ny`) `depth` deep: recorded when deeper than `contactDepth`.
   */
  private endFace(nx: number, ny: number, depth: number): void {
    if (depth <= this.contactDepth) return;
    this.setContact(nx, ny, depth, true);
    this.contactEnd = true;
    this.contactQx = this.endX - nx * this.endRadius;
    this.contactQy = this.endY - ny * this.endRadius;
    this.contactSide = this.endSide;
    this.contactIndex = this.endIndex;
    this.contactBox = this.endBox;
  }

  /**
   * After the impulse at a horn end, the same end of the other horn when it touches the same
   * surface (within `PAIR_SLOP`, over the same element): its impulse in the same step, so a body
   * lying on both horns settles on them instead of rocking from one to the other.
   */
  private pairImpulse(nx: number, ny: number): void {
    const i = this.contactIndex;
    const lx = -this.contactSide * END_X[i];
    const ly = END_Y[i];
    const r = END_RADIUS[i];
    const c = this.rollCos;
    const s = this.rollSin;
    const qx = c * lx - s * ly - nx * r;
    const qy = s * lx + c * ly - ny * r;
    if ((qx - this.contactQx) * nx + (qy - this.contactQy) * ny > PAIR_SLOP) return;
    if (this.contactBox >= 0) {
      const platforms = this.world.platforms;
      if (this.contactBox >= platforms.length) return;
      const b = platforms[this.contactBox].box;
      const px = this.x + qx;
      const py = this.y + qy;
      if (ny !== 0 ? px < b.minX || px > b.maxX : py < b.minY || py > b.maxY) return;
    }
    this.contactQx = qx;
    this.contactQy = qy;
    this.impulse(nx, ny);
  }

  /**
   * Depth of the outline in the element box, the push normal in `faceNx` / `faceNy` and whether
   * it is a face (`faceFlat`); 0 when clear of the box or in front of it. A face counts when the
   * whole outline was outside it at the start of the step (measured at the start's roll: a turn
   * that grows the extent must not hide the crossing) and the outline's deepest point lies on
   * it. Else, when the outline held no point of the box at the start, a corner inside the
   * outline pushes along the outline's normal through it (tipping the body off the edge), and
   * without one the shallowest face whose deepest outline point lies inside the box pushes.
   */
  private faceDepth(b: Aabb): number {
    const x = this.x;
    const y = this.y;
    const ex = this.extX;
    const ey = this.extY;
    if (x + ex <= b.minX || x - ex >= b.maxX || y + ey <= b.minY || y - ey >= b.maxY) return 0;
    const top = b.maxY - (y - ey);
    const bottom = y + ey - b.minY;
    const left = x + ex - b.minX;
    const right = b.maxX - (x - ex);
    const px = this.prevX;
    const py = this.prevY;
    const pex = this.prevExtX;
    const pey = this.prevExtY;
    this.faceFlat = true;
    let depth = Infinity;
    if (py - pey >= b.maxY - CLEAR_SLOP) depth = this.face(0, 1, top, b, depth, Infinity);
    if (py + pey <= b.minY + CLEAR_SLOP) depth = this.face(0, -1, bottom, b, depth, Infinity);
    if (px + pex <= b.minX + CLEAR_SLOP) depth = this.face(-1, 0, left, b, depth, Infinity);
    if (px - pex >= b.maxX - CLEAR_SLOP) depth = this.face(1, 0, right, b, depth, Infinity);
    if (depth !== Infinity) return depth;
    if (!this.clearBefore(b)) return 0;
    let corner = this.corner(b.minX, b.maxY, 0);
    corner = this.corner(b.maxX, b.maxY, corner);
    corner = this.corner(b.minX, b.minY, corner);
    corner = this.corner(b.maxX, b.minY, corner);
    if (corner > 0) {
      this.faceFlat = false;
      return corner;
    }
    const h = b.maxY - b.minY;
    const w = b.maxX - b.minX;
    depth = this.face(0, 1, top, b, Infinity, h);
    depth = this.face(0, -1, bottom, b, depth, h);
    depth = this.face(-1, 0, left, b, depth, w);
    depth = this.face(1, 0, right, b, depth, w);
    return depth === Infinity ? 0 : depth;
  }

  /**
   * The face of `b` with outward normal (`nx`, `ny`) when it is shallower than `best` and the
   * outline's deepest point through it lies on it, at most `limit` deep (the box's own size
   * along the normal keeps that point inside the box): its normal goes to `faceNx` / `faceNy`.
   */
  private face(
    nx: number,
    ny: number,
    depth: number,
    b: Aabb,
    best: number,
    limit: number,
  ): number {
    if (depth >= best || depth > limit) return best;
    this.supportPoint(-nx, -ny);
    if (ny !== 0) {
      const sx = this.x + this.qx;
      if (sx < b.minX || sx > b.maxX) return best;
    } else {
      const sy = this.y + this.qy;
      if (sy < b.minY || sy > b.maxY) return best;
    }
    this.faceNx = nx;
    this.faceNy = ny;
    return depth;
  }

  /**
   * Depth of the box corner (`cx`, `cy`) inside the outline when deeper than `best`: the body is
   * pushed along the outline's normal through the corner, which goes to `faceNx` / `faceNy`.
   */
  private corner(cx: number, cy: number, best: number): number {
    const c = this.rollCos;
    const s = this.rollSin;
    const rx = cx - this.x;
    const ry = cy - this.y;
    const u = c * rx + s * ry;
    const v = -s * rx + c * ry;
    const level = (u * u) / A2 + (v * v) / B2;
    if (level >= 1) return best;
    // The level's gradient through the corner: the outline normal there, pointing outward.
    const gu = u / A2;
    const gv = v / B2;
    let gx = c * gu - s * gv;
    let gy = s * gu + c * gv;
    const length = Math.sqrt(gx * gx + gy * gy);
    if (length < 1e-9) return best;
    gx /= length;
    gy /= length;
    // The body is pushed by `depth` away from the corner (against g): relative to the body the
    // corner moves along g onto the outline, the positive root of level(r + depth·g) = 1.
    const ug = c * gx + s * gy;
    const vg = -s * gx + c * gy;
    const qa = (ug * ug) / A2 + (vg * vg) / B2;
    const qb = 2 * ((u * ug) / A2 + (v * vg) / B2);
    const depth = (-qb + Math.sqrt(qb * qb - 4 * qa * (level - 1))) / (2 * qa);
    if (depth <= best) return best;
    this.faceNx = -gx;
    this.faceNy = -gy;
    return depth;
  }

  /** The outline at the start of the step held no point of the box `b` (touching is clear). */
  private clearBefore(b: Aabb): boolean {
    const c = this.prevCos;
    const s = this.prevSin;
    const rx = b.minX - this.prevX;
    const ry = b.minY - this.prevY;
    const w = b.maxX - b.minX;
    const h = b.maxY - b.minY;
    if (rx <= 0 && rx + w >= 0 && ry <= 0 && ry + h >= 0) return false;
    const limit = 1 - LEVEL_TOLERANCE;
    return (
      segmentLevel(c, s, rx, ry, 1, 0, w) >= limit &&
      segmentLevel(c, s, rx, ry + h, 1, 0, w) >= limit &&
      segmentLevel(c, s, rx, ry, 0, 1, h) >= limit &&
      segmentLevel(c, s, rx + w, ry, 0, 1, h) >= limit
    );
  }

  /** Records the contact; returns its depth. */
  private setContact(nx: number, ny: number, depth: number, flat: boolean): number {
    this.contactNx = nx;
    this.contactNy = ny;
    this.contactDepth = depth;
    this.contactFlat = flat;
    this.contactEnd = false;
    return depth;
  }

  /** The outline point farthest along the unit direction (`dx`, `dy`), from the centre: `qx`, `qy`. */
  private supportPoint(dx: number, dy: number): void {
    const c = this.rollCos;
    const s = this.rollSin;
    const ux = c * dx + s * dy;
    const uy = -s * dx + c * dy;
    const len = Math.sqrt(A2 * ux * ux + B2 * uy * uy) || 1;
    const bx = (A2 * ux) / len;
    const by = (B2 * uy) / len;
    this.qx = c * bx - s * by;
    this.qy = s * bx + c * by;
  }

  /** Normal and friction impulse at the body point touching a surface with normal (nx, ny). */
  private impulse(nx: number, ny: number): void {
    // The touching point: a horn end's, or the outline point toward -n (at a corner, the
    // outline point on the line from the centre through it).
    let qx = this.contactQx;
    let qy = this.contactQy;
    if (!this.contactEnd) {
      this.supportPoint(-nx, -ny);
      qx = this.qx;
      qy = this.qy;
    }
    const vcx = this.vx - this.spin * qy;
    const vcy = this.vy + this.spin * qx;
    const vn = vcx * nx + vcy * ny;
    if (vn >= 0) return;
    const k2 = GYRATION * GYRATION;
    const qn = qx * ny - qy * nx;
    // The plush body bounces; a horn end lands dead (a bouncing horn would keep a spinning body
    // hopping from one horn to the other).
    const restitution = vn < -BOUNCE_SPEED && !this.contactEnd ? RESTITUTION : 0;
    const jn = (-(1 + restitution) * vn) / (1 + (qn * qn) / k2);
    const tx = -ny;
    const ty = nx;
    const vt = vcx * tx + vcy * ty;
    const qt = qx * ty - qy * tx;
    const limit = FRICTION * jn;
    const jt = clamp(-vt / (1 + (qt * qt) / k2), -limit, limit);
    this.vx += jn * nx + jt * tx;
    this.vy += jn * ny + jt * ty;
    this.spin += (qn * jn + qt * jt) / k2;
  }

  // ---------------------------------------------------------------- getup

  private startGetup(): void {
    const world = this.world;
    const support = this.support;
    world.supportBelow(this.x, this.y - this.extY + 0.03, support);
    const targetY = support.top + ROOT_HEIGHT;
    this.vx = 0;
    this.vy = 0;
    this.spin = 0;
    if (targetY < this.y - 0.15) {
      // Resting across an edge above a much lower surface: drop onto the hooves.
      this.mode = "air";
      return;
    }
    this.mode = "getup";
    this.supportId = support.platformId;
    this.supportSerial = world.serial;
    this.getupTime = 0;
    this.getupProgress = 0;
    this.getupFromY = this.y;
    this.getupFromRoll = wrapAngle(this.roll);
    this.facing = this.getupFromRoll > 0 ? -1 : 1;
  }

  private stepGetup(dt: number): void {
    const world = this.world;
    const support = this.support;
    if (!world.supportOf(this.supportId, support)) {
      this.fall();
      return;
    }
    this.ride();
    this.getupTime += dt;
    const t = Math.min(1, this.getupTime / GETUP_TIME);
    this.getupProgress = t;
    const k = easeInOut(t);
    this.roll = this.getupFromRoll * (1 - k);
    // Turning upright the body ellipse and the horn ends stay on the surface (they never dip
    // into it).
    const c = Math.cos(this.roll);
    const s = Math.sin(this.roll);
    const outline = Math.max(Math.min(extentY(c, s), ROOT_HEIGHT), endsBelow(c, s));
    this.y = Math.max(
      this.getupFromY + (support.top + ROOT_HEIGHT - this.getupFromY) * k,
      support.top + outline,
    );
    this.x = clamp(this.x, HALF, world.width - HALF);
    if (t < 1) return;
    this.mode = "ground";
    this.roll = 0;
    this.y = support.top + ROOT_HEIGHT;
    this.dizzy = this.hardness > DIZZY_SPEED ? DIZZY_TIME : 0;
    this.hardness = 0;
  }

  /** Turn between the previous and the current step, for interpolation. */
  rollDelta(): number {
    return angleDelta(this.prevRoll, this.roll);
  }
}

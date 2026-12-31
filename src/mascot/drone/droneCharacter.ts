import type {
  MascotActionTarget,
  MascotCharacter,
  MascotDragHandle,
  MascotHit,
  MascotHost,
  MascotPlacement,
  MascotRenderStats,
  MascotStepStatus,
  MascotTask,
} from "../engine/characterTypes";
import { copyAabb, createAabb, type Aabb } from "../engine/geometry";
import { angleDelta, clamp, pick } from "../engine/math";
import type { MascotWaitStatus } from "../engine/simTimers";
import type { MascotPoint, Rect } from "../engine/types";
import { createSupport } from "../engine/world";
import {
  ANCHOR_ABOVE_CENTRE,
  ARRIVE_DISTANCE,
  ARRIVE_SPEED,
  BOB_AMPLITUDE,
  BOB_FREQUENCY,
  CELEBRATE_LIFT,
  CARRY_LAG,
  CARRY_SPEED,
  COLLISION_RADIUS,
  CRUISE_SPEED,
  DOCK_INSET,
  DRONE_HALF_WIDTH,
  DRONE_HEIGHT,
  DRONE_MASS,
  DRONE_PX_PER_METER,
  DRONE_RADIUS,
  DROP_CUT_TIME,
  EDGE_MARGIN,
  FAST_SPEED,
  GRAB_DAMPING,
  GRAB_STIFFNESS,
  HOVER_CLEARANCE,
  LAND_SPEED,
  MAX_TILT,
  POD_RADIUS,
  POINT_STANDOFF,
  PRESS_STANDOFF,
  RING_Y,
  THROW_CUT_TIME,
  THROW_SPEED,
  TRACTOR_GAP,
  WANDER_MIN_HOP,
  WORRIED_SINK,
} from "./constants";
import type { DroneDisplay } from "./droneDisplay";
import { DroneBody } from "./droneBody";
import type { DronePose } from "./droneFrame";
import { createPalette, DroneLook, readPalette } from "./droneLook";
import {
  clearOfSecrets,
  createLanding,
  createSpot,
  insideView,
  nearestRestSpot,
  restFree,
  spotBeside,
  spotOnTop,
  spotToAim,
  spotToLand,
} from "./droneSpots";
import { FlightController } from "./flightController";
import { TractorBeam } from "./tractorBeam";
import { DroneRandom, length2 } from "./droneMath";

/**
 * `flight`: motors on, the flight controller holds a goal (`recovering` right after a reboot).
 * `landed`: resting on a surface, motors spun down (standby). `held`: hanging from the pointer.
 * `carried`: home mode, the user drags it; it follows the pointer level and under power.
 * `cut`: thrown, motors off, tumbling and bouncing. `docked`: the reduced-motion still pose.
 */
type DroneMode = "flight" | "landed" | "held" | "carried" | "cut" | "docked";

interface NavGoal {
  /** Goal of the drone centre, world metres. */
  x: number;
  y: number;
  speed: number;
  arrived: boolean;
  failed: boolean;
  /** Descend onto the surface below the goal and land. */
  landing: boolean;
  /** Surface top to land on, m. */
  surface: number;
  /** Seconds to the next re-read of a moving target. */
  planIn: number;
  /** Re-reads the live target and moves the goal; false when the target went away. */
  retarget: (() => boolean) | null;
}

const POKE_LINES = [
  "Systems online. How can I help?",
  "Market feed is live.",
  "Tap a card and I'll walk you through it.",
  "Calibrated and ready.",
  "Need a hand with an order?",
];

const R = DRONE_RADIUS;
/** A pointer-spring force above this, N, is capped (a flick must not launch the body). */
const MAX_GRAB_FORCE = 60;
/** Fastest throw the body takes, m/s. */
const MAX_THROW = 12;
/** Recoil of a press pulse, N·s (the pulse's momentum pushes the drone back). */
const PULSE_RECOIL = 0.05;
/**
 * A tap on the glass pushes into the shell with this impulse, N·s: about 0.7 m/s on the 1.2 kg
 * body, so it visibly dips and turns before the flight controller brings it back.
 */
const POKE_IMPULSE = 0.8;
/** Share of the poke impulse that pushes away from the tapped side (the rest pushes down). */
const POKE_SIDE = 0.25;
/** A landed drone takes this share of the poke impulse (it rocks on its surface). */
const POKE_LANDED = 0.35;
/** After pointing, the beam stays on the target this long, s. */
const POINT_LINGER = 2;
/** A drone hovering this little above a top stands on it (`readPlacement`), m. */
const STANDING_HOVER = HOVER_CLEARANCE + 0.03;
/** The carried drone banks with its sideways speed: rad per m/s, up to `MAX_TILT`. */
const CARRY_BANK = 0.12;
/** Half height of the drawn body around the sphere centre (sphere and its glow), m. */
const BOUNDS_HALF_HEIGHT = DRONE_RADIUS + 0.02;

/** The boxes match within a millimetre (a target that did not move). */
function sameBox(a: Aabb, b: Aabb): boolean {
  return (
    Math.abs(a.minX - b.minX) < 1e-3 &&
    Math.abs(a.minY - b.minY) < 1e-3 &&
    Math.abs(a.maxX - b.maxX) < 1e-3 &&
    Math.abs(a.maxY - b.maxY) < 1e-3
  );
}

function navStatus(status: MascotWaitStatus, goal: NavGoal): MascotStepStatus {
  if (status === "interrupted") return "interrupted";
  return goal.arrived ? "done" : "unreachable";
}

function createNav(x: number, y: number, speed: number): NavGoal {
  return {
    x,
    y,
    speed,
    arrived: false,
    failed: false,
    landing: false,
    surface: 0,
    planIn: 0,
    retarget: null,
  };
}

/**
 * The trading drone: one rigid body (1.2 kg sphere) flown by a real flight controller in the
 * core's SI world. Commands fly it to a hover spot and use beams: a pointer beam, a short pulse
 * to press, a tractor beam (spring-damper) to carry elements.
 *
 * Home mode (the app's assistant): it hovers at the rest point the core gives, flies only for
 * commands and stays where a command left it until it is sent home; standby dims it in place;
 * a drag carries it level under power. Free mode (the demo playground): it rests on free page
 * space, lands for standby, hangs and swings from the pointer, and after a throw it tumbles
 * unpowered, reboots its thrusters and rights itself.
 */
export class DroneCharacter implements MascotCharacter {
  readonly renderer = "webgl2";
  readonly pxPerMeter = DRONE_PX_PER_METER;
  readonly halfWidth = DRONE_HALF_WIDTH;
  readonly height = DRONE_HEIGHT;

  readonly body = new DroneBody();
  readonly flight = new FlightController();
  readonly tractor = new TractorBeam();
  readonly look = new DroneLook();
  mode: DroneMode = "flight";
  /** Righting itself after a reboot: commands wait, collisions stay solid. */
  recovering = false;
  nav: NavGoal | null = null;
  holdX = 0;
  holdY = 0;

  private readonly palette = createPalette();
  private paletteVersion = -1;
  private cutUntil = 0;
  private takeoff = false;
  private landedFor = 0;
  private grabLocalX = 0;
  private grabLocalY = 0;
  private grabX = 0;
  private grabY = 0;
  /** Carried: the body centre's offset from the pointer, m. */
  private carryDX = 0;
  private carryDY = 0;
  /** Pointer beam: the task whose target it aims at, or a fixed point while it lingers. */
  private beamTask: MascotTask | null = null;
  /** The beam's target is secret: the beam stops at its edge. */
  private beamSecret = false;
  private beamUntil = 0;
  private aimX = 0;
  private aimY = 0;
  private pokeIndex = 0;
  private supportSerial = 0;
  private renderX = 0;
  private renderY = 0;
  private renderAngle = 0;
  private readonly pose: DronePose = { x: 0, y: 0, angle: 0 };
  private readonly box: Aabb = createAabb();
  private readonly lastBox: Aabb = createAabb();
  private readonly beamBox: Aabb = createAabb();
  private readonly spot = createSpot();
  private readonly restSpot = createSpot();
  private readonly landing = createLanding();
  private readonly support = createSupport();
  private readonly random = new DroneRandom(0x5eed);
  /** Actions running (perform has not returned yet): the hold spot is theirs meanwhile. */
  private acting = 0;
  /** The last `signals.homeSwitch` seen. */
  private homeSwitch = 0;
  /** The hold spot last checked for a free footprint, and the `world.serial` it was checked at. */
  private checkedX = Number.NaN;
  private checkedY = Number.NaN;
  private checkedSerial = -1;

  constructor(
    private readonly host: MascotHost,
    private readonly display: DroneDisplay | null,
  ) {
    const world = host.world;
    const signals = host.signals;
    this.homeSwitch = signals.homeSwitch;
    if (signals.home) {
      // Home mode: start at the rest point (the home slot or the user's spot).
      this.holdX = signals.restX;
      this.holdY = signals.restY;
      this.clampHold();
    } else {
      const m = R + EDGE_MARGIN;
      this.holdX = clamp(world.width - 1.1, m, Math.max(m, world.width / 2));
      this.holdY = clamp(world.height * 0.3, R + HOVER_CLEARANCE, world.height - m);
      // Spawn on free page space: never over a control or in front of a secret element.
      this.settleHold();
    }
    this.spawn();
  }

  /** Starts hovering at the hold spot, the motors at hover thrust already. */
  private spawn(): void {
    const world = this.host.world;
    this.body.place(this.holdX, this.holdY, 0);
    this.renderX = this.holdX;
    this.renderY = this.holdY;
    this.flight.armed = true;
    this.flight.power = 1;
    this.flight.thrustL = (DRONE_MASS * world.gravity) / 2;
    this.flight.thrustR = this.flight.thrustL;
    this.flight.setGoal(this.holdX, this.holdY, CRUISE_SPEED);
  }

  /**
   * The feet one hover clearance under the sphere (landed: on the surface). It stands on the top
   * below when landed or hovering at most `STANDING_HOVER` over it.
   */
  readPlacement(out: MascotPlacement): void {
    const body = this.body;
    out.x = body.x;
    if (this.mode === "landed") {
      out.y = body.y - COLLISION_RADIUS;
      out.grounded = true;
      out.supportId = body.supportId;
      return;
    }
    out.y = body.y - R - HOVER_CLEARANCE;
    const support = this.support;
    this.host.world.supportBelow(body.x, body.y - R, support);
    out.grounded = this.mode === "flight" && body.y - R - support.top <= STANDING_HOVER;
    out.supportId = out.grounded ? support.platformId : null;
  }

  // ---------------------------------------------------------------- physics

  step(dt: number): void {
    const body = this.body;
    body.begin();
    this.keepAngleSmall();
    this.followHomeSwitch();
    switch (this.mode) {
      case "docked":
        body.clearForces();
        return;
      case "held":
        this.stepHeld(dt);
        break;
      case "carried":
        this.stepCarried(dt);
        break;
      case "cut":
        this.stepCut(dt);
        break;
      case "landed":
        this.stepLanded(dt);
        break;
      case "flight":
        this.stepFlight(dt);
        break;
    }
    this.updateLook(dt);
  }

  /**
   * Another home button shows (a breakpoint change). Hovering at home, standby included, the drone
   * starts at the new rest point at once, as after a reload; a cruise there would leave it mid-page.
   */
  private followHomeSwitch(): void {
    const signals = this.host.signals;
    if (signals.homeSwitch === this.homeSwitch) return;
    this.homeSwitch = signals.homeSwitch;
    if (!signals.home || signals.away || this.mode !== "flight") return;
    if (this.nav !== null || this.recovering || this.tractor.engaged) return;
    this.holdX = signals.restX;
    this.holdY = signals.restY;
    this.clampHold();
    this.spawn();
  }

  private stepFlight(dt: number): void {
    const world = this.host.world;
    const body = this.body;
    const flight = this.flight;
    const signals = this.host.signals;
    if (this.recovering) {
      // Righting itself: brake to a stop wherever it is (velocity hold), no flying back.
      this.holdX = body.x;
      this.holdY = body.y;
    } else if (this.nav === null && this.acting === 0 && !this.tractor.engaged) {
      if (signals.home) {
        // Home mode, idle: hover at the rest point, unless a command left it away.
        if (!signals.away) {
          this.holdX = signals.restX;
          this.holdY = signals.restY;
        }
      } else {
        // Idle: rest on free page space. An action spot (a lingering beam included) or a page
        // change may leave the hold over a control: the drone moves off it at once.
        this.settleHold();
      }
    }
    this.clampHold();
    let gx = this.holdX;
    let gy = this.holdY;
    let speed = CRUISE_SPEED;
    let sink = CRUISE_SPEED;
    const nav = this.nav;
    let landing = false;
    if (nav !== null && !nav.failed) {
      this.plan(nav, dt);
      gx = nav.x;
      gy = nav.y;
      speed = nav.speed;
      landing = nav.landing;
      if (landing) {
        // Final approach: the sink rate falls with the height, so it touches down softly.
        const height = body.y - COLLISION_RADIUS - nav.surface;
        sink = clamp(0.05 + 1.6 * height, 0.05, LAND_SPEED);
      }
    } else if (!this.recovering && this.tractor.carrying === null) {
      // Idle hover: a slow bob, and a little height with the mood (up on profit, down at risk).
      gy += BOB_AMPLITUDE * Math.sin(signals.time * Math.PI * 2 * BOB_FREQUENCY);
      if (signals.mood === "celebrate") gy += CELEBRATE_LIFT;
      else if (signals.mood === "worried") gy -= WORRIED_SINK;
    }
    // The tractor beam pulls on the drone: the controller knows that force (feed-forward).
    this.tractor.step(body.x, body.y, body.vx, body.vy, dt);
    flight.armed = true;
    flight.setGoal(gx, gy, speed);
    flight.maxSink = Math.min(sink, speed);
    flight.extFx = this.tractor.reactionX;
    flight.extFy = this.tractor.reactionY;
    flight.step(body, world.gravity, dt);
    body.addForce(this.tractor.reactionX, this.tractor.reactionY);
    body.integrate(dt, world.gravity);
    body.collide(world, this.recovering ? "solid" : landing ? "platforms" : "bounds", dt, null);

    if (nav !== null && !nav.arrived && !nav.failed) {
      if (landing) {
        this.landedFor = body.supported ? this.landedFor + dt : 0;
        if (this.landedFor > 0.12) {
          nav.arrived = true;
          this.land();
        }
      } else {
        const d = length2(body.x - nav.x, body.y - nav.y);
        const v = length2(body.vx, body.vy);
        if (d < ARRIVE_DISTANCE && v < ARRIVE_SPEED) {
          nav.arrived = true;
          this.holdX = nav.x;
          this.holdY = nav.y;
        }
      }
    }
    if (this.recovering) {
      const upright = Math.abs(angleDelta(0, body.angle)) < 0.12 && Math.abs(body.omega) < 1.2;
      if (upright && length2(body.vx, body.vy) < 0.5 && flight.power > 0.95) {
        this.recovering = false;
        this.holdHere();
      }
    }
  }

  /**
   * Re-reads a moving target now and then. The drone flies in front of the page, so the way to
   * any goal inside the viewport is a straight line (past secret elements too); only where it
   * stops is constrained, and that was decided before it took off.
   */
  private plan(nav: NavGoal, dt: number): void {
    nav.planIn -= dt;
    if (nav.planIn > 0) return;
    nav.planIn = 0.2;
    if (nav.retarget !== null && !nav.arrived && !nav.retarget()) nav.failed = true;
  }

  private stepLanded(dt: number): void {
    const world = this.host.world;
    const body = this.body;
    const flight = this.flight;
    if (this.nav !== null && !this.nav.landing) this.takeoff = true;
    flight.tracking = false;
    flight.armed = this.takeoff;
    if (this.takeoff) flight.setGoal(body.x, body.y + 0.1, CRUISE_SPEED);
    // Ride the surface when the page scrolls or the element moves.
    const id = body.supportId;
    if (id !== null && world.serial !== this.supportSerial) {
      const platform = world.platform(id);
      if (platform !== null && platform.movedAt === world.serial) {
        body.x += platform.dx;
        body.y += platform.dy;
        body.prevX += platform.dx;
        body.prevY += platform.dy;
      }
      this.supportSerial = world.serial;
    }
    flight.step(body, world.gravity, dt);
    body.integrate(dt, world.gravity);
    body.collide(world, "platforms", dt, null);
    if (this.takeoff && flight.power > 0.6) {
      this.takeoff = false;
      this.mode = "flight";
      this.holdX = body.x;
      this.holdY = Math.min(body.y + 0.12, world.height - R - EDGE_MARGIN);
      return;
    }
    // Knocked off its perch (the element went away): wake the motors and fly.
    if (!body.supported && body.vy < -0.6) {
      this.mode = "flight";
      this.holdX = body.x;
      this.holdY = Math.max(body.y, R + HOVER_CLEARANCE);
    }
  }

  private land(): void {
    this.mode = "landed";
    this.takeoff = false;
    this.flight.armed = false;
    this.flight.tracking = false;
    this.supportSerial = this.host.world.serial;
  }

  private stepHeld(dt: number): void {
    const world = this.host.world;
    const body = this.body;
    this.flight.cut();
    this.flight.step(body, world.gravity, dt);
    // Pointer spring at the grabbed point: the body hangs from it and swings (physical pendulum).
    const c = Math.cos(body.angle);
    const s = Math.sin(body.angle);
    const px = body.x + c * this.grabLocalX - s * this.grabLocalY;
    const py = body.y + s * this.grabLocalX + c * this.grabLocalY;
    let fx = GRAB_STIFFNESS * (this.grabX - px) - GRAB_DAMPING * body.pointVx(py);
    let fy = GRAB_STIFFNESS * (this.grabY - py) - GRAB_DAMPING * body.pointVy(px);
    const f = length2(fx, fy);
    if (f > MAX_GRAB_FORCE) {
      fx *= MAX_GRAB_FORCE / f;
      fy *= MAX_GRAB_FORCE / f;
    }
    body.addForceAt(fx, fy, px, py);
    body.integrate(dt, world.gravity);
    body.collide(world, "bounds", dt, null);
  }

  /**
   * Carried by the user (home mode): the centre follows the pointer with a short lag, level and
   * under hover power, banking a little with its sideways speed. No collisions: it goes where
   * the user puts it.
   */
  private stepCarried(dt: number): void {
    const world = this.host.world;
    const body = this.body;
    const flight = this.flight;
    body.clearForces();
    const follow = 1 - Math.exp(-dt / CARRY_LAG);
    const x = body.x + (this.grabX + this.carryDX - body.x) * follow;
    const y = body.y + (this.grabY + this.carryDY - body.y) * follow;
    body.vx = (x - body.x) / dt;
    body.vy = (y - body.y) / dt;
    body.x = x;
    body.y = y;
    const bank = clamp(-body.vx * CARRY_BANK, -MAX_TILT, MAX_TILT);
    const angle = body.angle + (bank - body.angle) * follow;
    body.omega = (angle - body.angle) / dt;
    body.angle = angle;
    flight.armed = true;
    flight.thrustL = (DRONE_MASS * world.gravity) / 2;
    flight.thrustR = flight.thrustL;
    flight.setGoal(x, y, CRUISE_SPEED);
  }

  private stepCut(dt: number): void {
    const world = this.host.world;
    const body = this.body;
    this.flight.step(body, world.gravity, dt);
    body.integrate(dt, world.gravity);
    body.collide(world, "solid", dt, null);
    if (this.host.signals.time >= this.cutUntil) this.reboot();
  }

  /** Thrusters back on: right itself, brake, and hover near where it came to rest. */
  private reboot(): void {
    this.mode = "flight";
    this.recovering = true;
    this.flight.armed = true;
    this.holdHere();
  }

  /** Hover where it is now: above the surface below, inside the view (then on free space). */
  private holdHere(): void {
    const world = this.host.world;
    const body = this.body;
    world.supportBelow(body.x, body.y, this.support);
    this.holdX = body.x;
    this.holdY = Math.max(body.y, this.support.top + R + HOVER_CLEARANCE);
    this.clampHold();
    if (!this.host.signals.home) this.settleHold();
  }

  /**
   * Keeps the hold spot a rest spot: when the drone there would cover a registered element or a
   * control, or come near a secret element, the hold moves to the nearest rest spot (see
   * `nearestRestSpot`). Checked again only when the hold spot or the page changed.
   */
  private settleHold(): void {
    const world = this.host.world;
    if (
      this.holdX === this.checkedX &&
      this.holdY === this.checkedY &&
      world.serial === this.checkedSerial
    ) {
      return;
    }
    if (!restFree(world, this.holdX, this.holdY)) {
      if (nearestRestSpot(world, this.holdX, this.holdY, this.restSpot)) {
        this.holdX = this.restSpot.x;
        this.holdY = this.restSpot.y;
      }
    }
    this.checkedX = this.holdX;
    this.checkedY = this.holdY;
    this.checkedSerial = world.serial;
  }

  private clampHold(): void {
    const world = this.host.world;
    const m = R + EDGE_MARGIN;
    this.holdX = clamp(this.holdX, m, Math.max(m, world.width - m));
    this.holdY = clamp(this.holdY, m, Math.max(m, world.height - m));
  }

  private keepAngleSmall(): void {
    const body = this.body;
    if (Math.abs(body.angle) < Math.PI * 4) return;
    const turns = Math.round(body.angle / (Math.PI * 2)) * Math.PI * 2;
    body.angle -= turns;
    body.prevAngle -= turns;
  }

  // ---------------------------------------------------------------- look

  private updateLook(dt: number): void {
    const look = this.look;
    const signals = this.host.signals;
    const body = this.body;
    look.mood = signals.mood;
    look.standby = signals.standby;
    look.talking = signals.talking;
    look.held = this.mode === "held" || this.mode === "carried";
    look.rebooting = this.mode === "cut" || (this.recovering && this.flight.power < 0.9);
    look.power = this.flight.power;
    look.thrustL = clamp(this.flight.levelL, 0, 1);
    look.thrustR = clamp(this.flight.levelR, 0, 1);
    look.vx = body.vx;
    // Look at the action target, else the pointer.
    if (signals.attention) {
      look.lookActive = true;
      look.lookX = signals.attentionX;
      look.lookY = signals.attentionY;
    } else if (
      signals.pointerSeen &&
      length2(signals.pointerX - body.x, signals.pointerY - body.y) < 3.5
    ) {
      look.lookActive = true;
      look.lookX = signals.pointerX;
      look.lookY = signals.pointerY;
    } else {
      look.lookActive = false;
    }
    this.updateBeam(signals.time);
    const tractor = this.tractor;
    look.tractor = tractor.strength;
    if (tractor.strength > 0) {
      const ex = tractor.x;
      const ey = tractor.y;
      if (tractor.offsetY < -1e-3 && Math.abs(tractor.offsetX) < 1e-3) {
        // Drone above: the beam lands on the element's top edge.
        const w = Math.min(tractor.halfW, 0.3);
        look.edgeAX = ex - w;
        look.edgeBX = ex + w;
        look.edgeAY = ey + tractor.halfH;
        look.edgeBY = ey + tractor.halfH;
      } else {
        // Drone beside: the beam lands on the element's near side.
        const h = Math.min(tractor.halfH, 0.3);
        const sx = tractor.offsetX < 0 ? ex + tractor.halfW : ex - tractor.halfW;
        look.edgeAX = sx;
        look.edgeBX = sx;
        look.edgeAY = ey - h;
        look.edgeBY = ey + h;
      }
    }
    this.refreshPalette();
    look.advance(dt, body.x, body.y, this.palette);
  }

  private updateBeam(time: number): void {
    const look = this.look;
    const task = this.beamTask;
    if (task !== null) {
      if (task.targetBounds(this.beamBox)) this.aimAt(this.beamBox, this.beamSecret);
      look.beamOn = true;
    } else if (time < this.beamUntil) {
      look.beamOn = true;
    } else if (this.host.signals.mood === "pointing" && this.host.signals.pointerSeen) {
      // Asked to point with no target: a short beam toward the pointer.
      const signals = this.host.signals;
      const dx = signals.pointerX - this.body.x;
      const dy = signals.pointerY - this.body.y;
      const d = Math.max(length2(dx, dy), 1e-6);
      const reach = Math.min(d, 0.5);
      this.aimX = this.body.x + (dx / d) * reach;
      this.aimY = this.body.y + (dy / d) * reach;
      look.beamOn = this.mode === "flight" && !this.recovering;
    } else {
      look.beamOn = false;
    }
    look.aimX = this.aimX;
    look.aimY = this.aimY;
  }

  /** The aim point: the box point nearest to the drone, a little inside (secret: on its edge). */
  private aimAt(box: Aabb, secret: boolean): void {
    const inset = secret ? 0 : 0.03;
    const ix = Math.min(inset, (box.maxX - box.minX) / 2);
    const iy = Math.min(inset, (box.maxY - box.minY) / 2);
    this.aimX = clamp(this.body.x, box.minX + ix, box.maxX - ix);
    this.aimY = clamp(this.body.y, box.minY + iy, box.maxY - iy);
  }

  // ---------------------------------------------------------------- actions

  async perform(task: MascotTask): Promise<MascotStepStatus> {
    this.acting += 1;
    try {
      return await this.performAction(task);
    } finally {
      this.acting -= 1;
    }
  }

  private async performAction(task: MascotTask): Promise<MascotStepStatus> {
    task.onCancel(() => this.cancelTask());
    this.beamUntil = 0;
    const world = this.host.world;
    const action = task.action;
    switch (action.kind) {
      case "walkTo": {
        const target = action.target;
        const wander = action.source === "wander";
        if (!task.targetBounds(this.box)) return "unknown-target";
        // No free place at the target: refused at once, before taking off.
        if (!this.walkSpot(this.box, target, wander)) return "unreachable";
        copyAabb(this.lastBox, this.box);
        const retarget = (): boolean => {
          if (!task.targetBounds(this.box)) return false;
          const nav = this.nav;
          if (nav === null || sameBox(this.box, this.lastBox)) return true;
          // The target moved (scroll, layout): find the place at it again.
          copyAabb(this.lastBox, this.box);
          if (!this.walkSpot(this.box, target, false)) return false;
          nav.x = this.spot.x;
          nav.y = this.spot.y;
          return true;
        };
        const speed = wander ? CRUISE_SPEED * 0.65 : this.speedFor();
        return this.goTo(task, this.spot.x, this.spot.y, speed, retarget);
      }
      case "pointAt": {
        if (!task.targetBounds(this.box)) return "unknown-target";
        const secret = action.target.secret;
        if (!this.aimSpot(this.box, secret, false)) return "unreachable";
        const status = await this.goTo(task, this.spot.x, this.spot.y, this.speedFor(), null);
        if (status !== "done") return status;
        this.beamTask = task;
        this.beamSecret = secret;
        const held = await task.wait(0.6);
        if (held === "interrupted") return "interrupted";
        this.beamTask = null;
        this.beamUntil = this.host.signals.time + POINT_LINGER;
        return "done";
      }
      case "press": {
        if (!task.targetBounds(this.box)) return "unknown-target";
        if (!this.aimSpot(this.box, false, true)) return "unreachable";
        const status = await this.goTo(task, this.spot.x, this.spot.y, this.speedFor(), null);
        if (status !== "done") return status;
        // Aim, then a short pulse down the beam; the press lands when the pulse arrives.
        this.beamTask = task;
        this.beamSecret = false;
        const aimed = await task.wait(0.18);
        if (aimed === "interrupted") return "interrupted";
        this.look.firePulse();
        const arrived = await task.until(() => this.look.pulseAge() >= 0.2, 1);
        if (arrived === "interrupted") return "interrupted";
        task.press();
        this.recoil();
        const after = await task.wait(0.3);
        this.beamTask = null;
        return after === "interrupted" ? "interrupted" : "done";
      }
      case "drag":
        return this.performDrag(task, action.drag);
      case "park": {
        // Home mode: back to the rest point (the home slot or the user's spot).
        const signals = this.host.signals;
        if (signals.home) {
          return this.goTo(
            task,
            signals.restX,
            signals.restY,
            this.speedFor(signals.restX, signals.restY),
            null,
          );
        }
        // The free floor corner, else the free page space nearest to it.
        const x = world.parkSpot(this.halfWidth, this.height, this.body.x);
        const y = R + HOVER_CLEARANCE + 0.02;
        if (!nearestRestSpot(world, x, y, this.spot)) return "unreachable";
        return this.goTo(task, this.spot.x, this.spot.y, this.speedFor(), null);
      }
      case "standby":
        return this.performStandby(task);
    }
  }

  private async performDrag(task: MascotTask, drag: MascotDragHandle): Promise<MascotStepStatus> {
    if (!task.targetBounds(this.box)) return "unknown-target";
    const box = this.box;
    const halfW = (box.maxX - box.minX) / 2;
    const halfH = (box.maxY - box.minY) / 2;
    // Carry from above when there is room at both ends, else from the side with room.
    const above = R + TRACTOR_GAP + halfH;
    const side = R + TRACTOR_GAP + halfW;
    let offsetX = 0;
    let offsetY = -above;
    if (!this.carryFits(drag, offsetX, offsetY)) {
      offsetY = 0;
      offsetX = -side;
      if (!this.carryFits(drag, offsetX, offsetY)) offsetX = side;
      if (!this.carryFits(drag, offsetX, offsetY)) return "unreachable";
    }
    const pickX = drag.startX + drag.offsetX - offsetX;
    const pickY = drag.startY + drag.offsetY - offsetY;
    const status = await this.goTo(task, pickX, pickY, this.speedFor(pickX, pickY), null);
    if (status !== "done") return status;
    this.tractor.engage(drag, offsetX, offsetY, halfW, halfH);
    const locked = await task.wait(0.3);
    if (locked === "interrupted") return "interrupted";
    const dropX = drag.goalX - offsetX;
    const dropY = drag.goalY - offsetY;
    const nav = createNav(dropX, dropY, CARRY_SPEED);
    this.nav = nav;
    const distance = length2(dropX - this.body.x, dropY - this.body.y);
    const moved = await task.until(
      () => nav.failed || (nav.arrived && this.tractor.settled()),
      6 + (distance / CARRY_SPEED) * 2.5,
    );
    if (moved === "interrupted") return "interrupted";
    if (this.nav === nav) {
      this.holdX = nav.x;
      this.holdY = nav.y;
      this.nav = null;
    }
    if (moved !== "done" || nav.failed) {
      this.tractor.release();
      return "unreachable";
    }
    this.tractor.snapToGoal();
    this.tractor.release();
    return "done";
  }

  /** The drone fits at both ends of the carry with this element offset, clear of secrets. */
  private carryFits(drag: MascotDragHandle, offsetX: number, offsetY: number): boolean {
    const world = this.host.world;
    const ax = drag.startX + drag.offsetX - offsetX;
    const ay = drag.startY + drag.offsetY - offsetY;
    const bx = drag.goalX - offsetX;
    const by = drag.goalY - offsetY;
    return (
      insideView(world, ax, ay) &&
      insideView(world, bx, by) &&
      clearOfSecrets(world, ax, ay) &&
      clearOfSecrets(world, bx, by)
    );
  }

  private async performStandby(task: MascotTask): Promise<MascotStepStatus> {
    const world = this.host.world;
    const body = this.body;
    // Home mode stands by where it is; free mode lands (or hovers on free page space).
    if (this.mode !== "landed" && !this.host.signals.home) {
      const landing = this.landing;
      if (spotToLand(world, body.x, body.y, landing)) {
        const x = landing.x;
        const touchY = landing.y;
        // Over the landing spot first, then straight down.
        const approachY = Math.min(touchY + 0.14, world.height - R - EDGE_MARGIN);
        const over = await this.goTo(task, x, approachY, CRUISE_SPEED * 0.7, null);
        if (over !== "done") return over;
        const nav = createNav(x, touchY - 0.03, LAND_SPEED);
        nav.landing = true;
        nav.surface = landing.surface;
        this.nav = nav;
        this.landedFor = 0;
        const down = await task.until(() => this.isLanded() || nav.failed, 8);
        if (this.nav === nav) this.nav = null;
        if (down === "interrupted") return "interrupted";
        if (!this.isLanded()) return "unreachable";
      } else if (nearestRestSpot(world, body.x, body.y, this.spot)) {
        // No surface with room to land: stand by hovering on free page space.
        const over = await this.goTo(task, this.spot.x, this.spot.y, CRUISE_SPEED * 0.7, null);
        if (over !== "done") return over;
      }
    }
    const rest = await task.until(() => !this.host.signals.standby, 3600);
    if (rest === "interrupted") return "interrupted";
    if (!this.isLanded()) return "done";
    this.takeoff = true;
    const up = await task.until(() => this.mode === "flight", 3);
    return up === "interrupted" ? "interrupted" : "done";
  }

  /** Read through a method: the mode changes between the awaits of a task. */
  private isLanded(): boolean {
    return this.mode === "landed";
  }

  private async goTo(
    task: MascotTask,
    x: number,
    y: number,
    speed: number,
    retarget: (() => boolean) | null,
  ): Promise<MascotStepStatus> {
    const nav = createNav(x, y, speed);
    nav.retarget = retarget;
    this.nav = nav;
    const distance = length2(x - this.body.x, y - this.body.y);
    const status = await task.until(() => nav.arrived || nav.failed, 4 + (distance / speed) * 2.5);
    if (this.nav === nav) {
      if (nav.arrived) {
        this.holdX = nav.x;
        this.holdY = nav.y;
      }
      this.nav = null;
    }
    return navStatus(status, nav);
  }

  /**
   * Hover spot for `walkTo`: over the element's top with a free footprint, else the free spot
   * nearest to its side (secret elements: always beside). An idle visit picks a varied point
   * along the top, away from where the drone is now.
   */
  private walkSpot(box: Aabb, target: MascotActionTarget, wander: boolean): boolean {
    const world = this.host.world;
    const body = this.body;
    if (target.secret) return spotBeside(world, box, body.x, body.y, this.spot);
    if (wander) {
      for (let i = 0; i < 4; i += 1) {
        const nearX = box.minX + this.random.next() * (box.maxX - box.minX);
        if (!spotOnTop(world, box, target.id, nearX, true, this.spot)) break;
        if (length2(this.spot.x - body.x, this.spot.y - body.y) >= WANDER_MIN_HOP) return true;
      }
      const sideX = this.random.next() < 0.5 ? box.minX - 1 : box.maxX + 1;
      return spotBeside(world, box, sideX, body.y, this.spot);
    }
    if (spotOnTop(world, box, target.id, body.x, false, this.spot)) return true;
    return spotBeside(world, box, body.x, body.y, this.spot);
  }

  private aimSpot(box: Aabb, secret: boolean, press: boolean): boolean {
    const world = this.host.world;
    const body = this.body;
    const standoff = press ? PRESS_STANDOFF : POINT_STANDOFF;
    return spotToAim(world, box, secret, press, standoff, body.x, body.y, this.spot);
  }

  private speedFor(x = this.spot.x, y = this.spot.y): number {
    return length2(x - this.body.x, y - this.body.y) > 2.5 ? FAST_SPEED : CRUISE_SPEED;
  }

  /** The press pulse carries momentum: the drone is pushed back along the beam. */
  private recoil(): void {
    const body = this.body;
    const dx = this.aimX - body.x;
    const dy = this.aimY - body.y;
    const d = Math.max(length2(dx, dy), 1e-6);
    body.applyImpulseAt((-dx / d) * PULSE_RECOIL, (-dy / d) * PULSE_RECOIL, body.x, body.y);
  }

  private cancelTask(): void {
    const body = this.body;
    if (this.nav !== null) {
      this.nav = null;
      this.holdX = body.x;
      this.holdY = body.y;
    }
    this.beamTask = null;
    this.tractor.detach();
    if (this.mode === "landed") this.takeoff = true;
  }

  // ---------------------------------------------------------------- pointer

  canAct(): boolean {
    switch (this.mode) {
      case "flight":
        return !this.recovering;
      case "landed":
      case "docked":
        return true;
      case "held":
      case "carried":
      case "cut":
        return false;
    }
  }

  grab(hit: MascotHit, x: number, y: number): void {
    if (this.mode === "docked") return;
    this.recovering = false;
    this.nav = null;
    this.takeoff = false;
    this.grabLocalX = hit.localX;
    this.grabLocalY = hit.localY;
    this.grabX = x;
    this.grabY = y;
    if (this.host.signals.home) {
      this.mode = "carried";
      this.carryDX = this.body.x - x;
      this.carryDY = this.body.y - y;
      this.body.supportId = null;
      return;
    }
    this.mode = "held";
  }

  moveGrab(x: number, y: number): void {
    this.grabX = x;
    this.grabY = y;
  }

  release(vx: number, vy: number): void {
    if (this.mode === "carried") {
      // Dropped: hover where it was put, which is its new rest point.
      const body = this.body;
      this.mode = "flight";
      body.vx = 0;
      body.vy = 0;
      body.omega = 0;
      this.holdX = body.x;
      this.holdY = body.y;
      this.clampHold();
      return;
    }
    if (this.mode !== "held") return;
    const body = this.body;
    let speed = length2(vx, vy);
    if (speed > MAX_THROW) {
      vx *= MAX_THROW / speed;
      vy *= MAX_THROW / speed;
      speed = MAX_THROW;
    }
    // The grabbed point leaves with the pointer's velocity; the centre follows from the spin.
    const c = Math.cos(body.angle);
    const s = Math.sin(body.angle);
    const rx = c * this.grabLocalX - s * this.grabLocalY;
    const ry = s * this.grabLocalX + c * this.grabLocalY;
    body.vx = vx + body.omega * ry;
    body.vy = vy - body.omega * rx;
    this.mode = "cut";
    this.cutUntil = this.host.signals.time + (speed > THROW_SPEED ? THROW_CUT_TIME : DROP_CUT_TIME);
  }

  poke(hit: MascotHit): string | null {
    if (this.mode === "flight" || this.mode === "landed") {
      // A tap pushes into the shell at the tapped point, down and away from the tapped side: the
      // impulse at that point moves and turns the body (an off-centre tap tilts it), and the
      // flight controller brings it back.
      const body = this.body;
      const side = clamp((hit.worldX - body.x) / R, -1, 1);
      const jx = -side * POKE_SIDE;
      const jy = -1;
      const scale = (POKE_IMPULSE * (this.mode === "landed" ? POKE_LANDED : 1)) / length2(jx, jy);
      body.applyImpulseAt(jx * scale, jy * scale, hit.worldX, hit.worldY);
    }
    this.look.poke();
    const line = pick(POKE_LINES, (this.pokeIndex % POKE_LINES.length) / POKE_LINES.length);
    this.pokeIndex += 1;
    return line;
  }

  refuse(): void {
    this.look.refuse();
  }

  isResting(): boolean {
    switch (this.mode) {
      case "docked":
        return true;
      case "landed":
        return !this.takeoff && this.flight.power < 0.02;
      case "held":
      case "carried":
      case "cut":
        return false;
      case "flight": {
        const body = this.body;
        return (
          !this.recovering &&
          this.nav === null &&
          this.tractor.strength === 0 &&
          this.look.beamLevel === 0 &&
          this.look.pulse === 0 &&
          length2(body.vx, body.vy) < 0.03 &&
          Math.abs(body.omega) < 0.05
        );
      }
    }
  }

  setReducedMotion(reduced: boolean): void {
    const body = this.body;
    if (reduced) {
      // Docked still pose: resting on the floor at the bottom-right, motors off.
      this.mode = "docked";
      this.nav = null;
      this.recovering = false;
      this.beamTask = null;
      this.beamUntil = 0;
      this.tractor.detach();
      this.flight.cut();
      this.flight.thrustL = 0;
      this.flight.thrustR = 0;
      this.placeDocked();
      this.updateLookDocked();
      this.host.invalidate();
    } else if (this.mode === "docked") {
      this.mode = "landed";
      this.takeoff = true;
      body.supportId = null;
    }
  }

  /**
   * The docked still pose. Home mode: at the rest point. Free mode: on the free surface nearest
   * to the bottom-right corner of the current viewport, else on the free hover spot nearest to
   * it, so the pose never covers a registered element. The core does not step a docked body, so
   * every docked render re-places it (for a resized viewport or a moved rest point; the core asks
   * for that render).
   */
  private placeDocked(): void {
    const world = this.host.world;
    const signals = this.host.signals;
    if (signals.home) {
      this.body.place(signals.restX, signals.restY, 0);
      this.renderX = signals.restX;
      this.renderY = signals.restY;
      this.renderAngle = 0;
      return;
    }
    let x = Math.max(R + EDGE_MARGIN, world.width - R - DOCK_INSET);
    let y = R;
    const landing = this.landing;
    const spot = this.restSpot;
    if (spotToLand(world, x, y, landing)) {
      x = landing.x;
      y = landing.y;
    } else if (nearestRestSpot(world, x, y, spot)) {
      x = spot.x;
      y = spot.y;
    }
    this.body.place(x, y, 0);
    this.renderX = x;
    this.renderY = y;
    this.renderAngle = 0;
  }

  private updateLookDocked(): void {
    const look = this.look;
    const signals = this.host.signals;
    look.mood = signals.mood;
    look.standby = signals.standby;
    look.talking = false;
    look.held = false;
    look.rebooting = false;
    look.power = 0;
    look.thrustL = 0;
    look.thrustR = 0;
    look.beamOn = false;
    look.tractor = 0;
    look.lookActive = false;
    this.refreshPalette();
    look.settle(this.body.x, this.body.y, this.palette);
  }

  // ---------------------------------------------------------------- view

  interpolate(alpha: number): void {
    const body = this.body;
    this.renderX = body.prevX + (body.x - body.prevX) * alpha;
    this.renderY = body.prevY + (body.y - body.prevY) * alpha;
    this.renderAngle = body.prevAngle + (body.angle - body.prevAngle) * alpha;
  }

  hitTest(px: number, py: number, out: MascotHit): boolean {
    const world = this.host.world;
    const wx = world.xToWorld(px);
    const wy = world.yToWorld(py);
    const dx = wx - this.renderX;
    const dy = wy - this.renderY;
    const c = Math.cos(this.renderAngle);
    const s = Math.sin(this.renderAngle);
    // Body frame: undo the roll.
    const lx = c * dx + s * dy;
    const ly = -s * dx + c * dy;
    const sphere = dx * dx + dy * dy <= (R + 0.004) * (R + 0.004);
    const pods = Math.abs(lx) <= POD_RADIUS + 0.03 && Math.abs(ly - RING_Y) <= 0.035;
    if (!sphere && !pods) return false;
    out.part = 0;
    out.localX = lx;
    out.localY = ly;
    out.worldX = wx;
    out.worldY = wy;
    return true;
  }

  anchor(out: MascotPoint): void {
    const world = this.host.world;
    out.x = world.xToPx(this.renderX);
    out.y = world.yToPx(this.renderY + ANCHOR_ABOVE_CENTRE);
  }

  /** The sphere with its pods, around the rendered centre. */
  readBounds(out: Rect): void {
    const world = this.host.world;
    out.left = world.xToPx(this.renderX - DRONE_HALF_WIDTH);
    out.right = world.xToPx(this.renderX + DRONE_HALF_WIDTH);
    out.top = world.yToPx(this.renderY + BOUNDS_HALF_HEIGHT);
    out.bottom = world.yToPx(this.renderY - BOUNDS_HALF_HEIGHT);
  }

  render(): void {
    const display = this.display;
    if (display === null) return;
    if (this.mode === "docked") {
      this.placeDocked();
      this.updateLookDocked();
    }
    this.pose.x = this.renderX;
    this.pose.y = this.renderY;
    this.pose.angle = this.renderAngle;
    this.refreshPalette();
    display.render(this.pose, this.look, this.palette);
  }

  readStats(out: MascotRenderStats): void {
    if (this.display === null) {
      out.gpuMs = null;
      out.pixels = 0;
      out.drawCalls = null;
      return;
    }
    this.display.readStats(out);
  }

  dispose(): void {
    this.tractor.detach();
    this.display?.dispose();
  }

  /** Re-reads the kit palette when the theme changed. */
  private refreshPalette(): void {
    const version = this.host.tokensVersion;
    if (version === this.paletteVersion) return;
    this.paletteVersion = version;
    readPalette(this.host.tokens, this.palette);
  }
}

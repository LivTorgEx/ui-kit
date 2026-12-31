import { clamp, lerp } from "../engine/math";
import { SPRING_FEEL, UNIT } from "./constants";
import { smoothstep } from "./bullMath";
import type { BullMotion } from "./bullMotion";
import { BullSpring } from "./bullSpring";
import type { ArmPose, BullPose } from "./bullPose";

const BLINK_TIME = 0.16;
/** Looks and gazes are full at this distance, m. */
const LOOK_RANGE = 0.9;
/** Stride: model units of hoof travel per radian of the walk cycle. */
const STRIDE_UNITS = 22;
/** Talking: syllables of 0.11–0.2 s, a short pause after every 3–5 of them. */
const SYLLABLE_MIN = 0.11;
const SYLLABLE_SPREAD = 0.09;
const PAUSE_TIME = 0.17;
/** Folded limbs of a thrown body on a surface: hooves forward along the belly, ear droop. */
const TUCK_SWING = 1;
const TUCK_SPREAD = 0.12;
const TUCK_EARS = 1.2;
/** A pointing foreleg stretches this much longer, so it shows the way at a distance. */
const POINT_STRETCH = 1.55;
/**
 * How far a reaching foreleg comes toward the viewer: a pointing leg comes well out in front of
 * the body (it reads clearly), a tapping or gripping one stays close to the element.
 */
const POINT_FORWARD = 0.5;
const REACH_FORWARD = 0.35;
/** Thinking: the right hoof rests under the chin, in front of the chest (it stays in sight). */
const CHIN_REACH_X = -0.54;
const CHIN_REACH_Y = 0.34;
const CHIN_REACH_Z = 0.77;
const CHIN_STRETCH = 1.17;
/**
 * Share of the body's turn the head turns back toward the viewer: a walking or turned Bull keeps
 * both eyes clearly in sight (never one eye behind the face).
 */
const HEAD_TO_VIEWER = 0.62;
/** Cheering forelegs stretch up this much longer (a clear "hooray" at a distance). */
const CHEER_STRETCH = 1.18;
/** A faint flush of joy (cheering, a poke); otherwise none. */
const CHEER_BLUSH = 0.5;
/** Folding the limbs in on a surface and stretching them out in the air, 1/s. */
const TUCK_RATE = 40;
const UNTUCK_RATE = 6;
/**
 * Landing squash: a kick of the squash spring that grows with the landing speed's
 * `LAND_SQUASH_POWER` (an ordinary 1.5–2.4 m/s hop squashes to about 0.92–0.87, a hard 3.3 m/s
 * landing to about 0.82), from `LAND_SQUASH_MIN` m/s and capped at `LAND_SQUASH_CAP` m/s.
 */
const LAND_SQUASH = 4;
const LAND_SQUASH_POWER = 0.55;
const LAND_SQUASH_MIN = 0.4;
const LAND_SQUASH_CAP = 6;

/**
 * Turns motion and mood into a pose: springs for squash and stretch, lean, ear, horn and tail
 * jiggle; timers for blinking, ear twitches, gaze and speech syllables; limb cycles per
 * activity. `step` runs on the fixed physics step; `compose` fills the frame's pose in place.
 */
export class BullAnimator {
  private time = 0;
  private yaw = 0;
  private yawVelocity = 0;
  private walkPhase = 0;
  private readonly squash = new BullSpring(1);
  private readonly lean = new BullSpring(0);
  private readonly earL = new BullSpring(0);
  private readonly earR = new BullSpring(0);
  private readonly hornL = new BullSpring(0);
  private readonly hornR = new BullSpring(0);
  private readonly tail = new BullSpring(0);
  private prevVx = 0;
  private prevVy = 0;
  private blinkLeft = 0;
  private blinkIn = 1.5;
  private twitchIn = 3;
  private lookX = 0;
  private lookY = 0;
  private idleLookX = 0;
  private idleLookY = 0;
  private idleLookIn = 2;
  private syllableTime = 0;
  private syllableLength = 0.15;
  private syllablePeak = 0.8;
  private syllablesLeft = 4;
  private talkOpen = 0;
  /** 0..1: thrown onto a surface, the limbs and ears fold in against it. */
  private tuck = 0;
  /** While composing the still (reduced-motion) pose: no cycles, no springs. */
  private still = false;

  constructor(private readonly random: () => number) {}

  /** Visual lean on top of the physical roll (accelerating, stopping). */
  get roll(): number {
    return this.lean.value;
  }

  /** Seconds of animation time (blinks, cycles), for effects that follow the pose. */
  get clock(): number {
    return this.time;
  }

  /** Drops the lean at once (it became part of the body's own turn). */
  clearLean(): void {
    this.lean.reset(0);
  }

  /** Squash spring kick, for example when a hoof stomps. */
  kick(amount: number): void {
    this.squash.velocity -= amount;
  }

  /** All springs are at rest (the body may render at a lower rate). */
  settled(): boolean {
    return (
      Math.abs(this.squash.velocity) < 0.02 &&
      Math.abs(this.squash.value - 1) < 0.01 &&
      Math.abs(this.lean.value) < 0.003 &&
      Math.abs(this.yawVelocity) < 0.02 &&
      Math.abs(this.earL.velocity) + Math.abs(this.earR.velocity) < 0.05 &&
      Math.abs(this.hornL.velocity) + Math.abs(this.hornR.velocity) < 0.05
    );
  }

  /** Jumps every spring to its rest value (teleports, docking). */
  settle(facing: number): void {
    this.squash.reset(1);
    this.lean.reset(0);
    this.earL.reset(0);
    this.earR.reset(0);
    this.hornL.reset(0);
    this.hornR.reset(0);
    this.tail.reset(0);
    this.yaw = facing;
    this.yawVelocity = 0;
    this.prevVx = 0;
    this.prevVy = 0;
    this.talkOpen = 0;
  }

  step(input: BullMotion, dt: number): void {
    this.time += dt;
    // Screen-pixel accelerations (y down) drive the springs as tuned.
    const ax = clamp(((input.vx - this.prevVx) / dt) * SPRING_FEEL, -6000, 6000);
    const ay = clamp((-(input.vy - this.prevVy) / dt) * SPRING_FEEL, -6000, 6000);
    this.prevVx = input.vx;
    this.prevVy = input.vy;

    const w = 11;
    const yawTarget = this.yawTarget(input);
    this.yawVelocity += (w * w * (yawTarget - this.yaw) - 2 * w * this.yawVelocity) * dt;
    this.yaw += this.yawVelocity * dt;

    const direction = input.facing < 0 ? -1 : 1;
    if (input.activity === "walk" || input.activity === "run") {
      this.walkPhase += (Math.abs(input.vx) * dt) / (UNIT * STRIDE_UNITS);
    } else if (input.activity === "carry") {
      // Pushing walks forward, pulling walks backward.
      this.walkPhase += (input.vx * direction * dt) / (UNIT * STRIDE_UNITS);
    }

    let squashTarget = 1;
    if (input.activity === "crouch") squashTarget = 0.8;
    else if (input.activity === "grip") squashTarget = 0.92;
    else if (input.activity === "held") squashTarget = 1.06;
    else if (input.activity === "air" || input.activity === "butt") {
      squashTarget = 1 + clamp((Math.abs(input.vy) * SPRING_FEEL) / 3200, 0, 0.12);
    }
    if (input.landed > LAND_SQUASH_MIN) {
      const speed = Math.min(input.landed, LAND_SQUASH_CAP);
      this.squash.velocity -= LAND_SQUASH * Math.pow(speed, LAND_SQUASH_POWER);
    }
    this.squash.step(squashTarget, 420, 15, 0, dt);
    this.squash.limit(0.62, 1.32);

    const free = input.activity !== "held" && input.activity !== "tumble";
    this.lean.step(0, 110, 11, free ? ax * 0.00028 : 0, dt);
    this.lean.limit(-0.3, 0.3);

    const earForce = -ay * 0.00032 + Math.abs(ax) * 0.00008;
    this.earL.step(0, 150, 6, earForce, dt);
    this.earR.step(0, 150, 6, earForce, dt);
    this.earL.limit(-0.9, 0.9);
    this.earR.limit(-0.9, 0.9);
    this.hornL.step(0, 520, 13, ax * 0.00022 - ay * 0.00005, dt);
    this.hornR.step(0, 520, 13, ax * 0.00022 + ay * 0.00005, dt);
    this.hornL.limit(-0.45, 0.45);
    this.hornR.limit(-0.45, 0.45);
    this.tail.step(0, 90, 5, ax * 0.0005, dt);
    this.tail.limit(-1.2, 1.2);

    if (this.blinkLeft > 0) {
      this.blinkLeft = Math.max(0, this.blinkLeft - dt);
    } else {
      this.blinkIn -= dt;
      if (this.blinkIn <= 0) {
        this.blinkLeft = BLINK_TIME;
        this.blinkIn = this.random() < 0.2 ? 0.22 : 2 + this.random() * 3.5;
      }
    }

    this.twitchIn -= dt;
    if (this.twitchIn <= 0) {
      const ear = this.random() < 0.5 ? this.earL : this.earR;
      ear.velocity += (this.random() < 0.5 ? -1 : 1) * 9;
      this.twitchIn = 2.5 + this.random() * 5;
    }

    this.idleLookIn -= dt;
    if (this.idleLookIn <= 0) {
      this.idleLookX = (this.random() - 0.5) * 1.2;
      this.idleLookY = (this.random() - 0.5) * 0.6;
      this.idleLookIn = 1.5 + this.random() * 3;
    }
    const lookX = input.look ? clamp(input.lookX / LOOK_RANGE, -1, 1) : this.idleLookX;
    const lookY = input.look ? clamp(input.lookY / LOOK_RANGE, -1, 1) : this.idleLookY;
    const k = Math.min(1, dt * 10);
    this.lookX += (lookX - this.lookX) * k;
    this.lookY += (lookY - this.lookY) * k;

    // Thrown onto a surface the limbs fold in at once (they would reach into it), and stretch
    // out again in a longer flight; getting up starts from the folded pose.
    if (input.activity === "tumble") {
      const target = input.touching ? 1 : 0;
      this.tuck +=
        (target - this.tuck) * Math.min(1, dt * (input.touching ? TUCK_RATE : UNTUCK_RATE));
    } else if (input.activity !== "getup") {
      this.tuck = 0;
    }

    this.stepTalk(input.talking, dt);
  }

  /** Speech as syllables: the jaw opens and shuts on each, with pauses between words. */
  private stepTalk(talking: boolean, dt: number): void {
    let target = 0;
    if (talking) {
      this.syllableTime += dt;
      if (this.syllableTime >= this.syllableLength) {
        this.syllableTime = 0;
        this.syllablesLeft -= 1;
        if (this.syllablesLeft <= 0) {
          this.syllablesLeft = 3 + Math.floor(this.random() * 3);
          this.syllableLength = PAUSE_TIME;
          this.syllablePeak = 0.05;
        } else {
          this.syllableLength = SYLLABLE_MIN + this.random() * SYLLABLE_SPREAD;
          this.syllablePeak = 0.55 + this.random() * 0.45;
        }
      }
      target = Math.sin((Math.PI * this.syllableTime) / this.syllableLength) * this.syllablePeak;
    }
    this.talkOpen += (target - this.talkOpen) * Math.min(1, dt * 28);
  }

  private yawTarget(input: BullMotion): number {
    switch (input.activity) {
      case "walk":
      case "run":
        return input.facing * 0.95;
      case "grip":
      case "carry":
        return input.facing * 0.75;
      case "crouch":
        return input.facing * 0.6;
      case "air":
        return input.facing * 0.8;
      case "point":
      case "tap":
        return input.facing * 0.55;
      case "sit":
        return input.dangle ? 0 : 0.25;
      case "stand":
        return input.mood === "thinking" ? 0.2 : input.mood === "pointing" ? 0.35 : 0;
      case "held":
      case "tumble":
      case "getup":
      case "dizzy":
      case "stomp":
      case "butt":
      case "wake":
        return 0;
    }
  }

  private wave(speed: number, phase: number): number {
    return this.still ? 0 : Math.sin(this.time * speed + phase);
  }

  /**
   * The arm reach that points along a world vector (y up) for a body turned by `yaw`, coming
   * `forward` toward the viewer.
   */
  private pointArm(arm: ArmPose, x: number, y: number, yaw: number, forward: number): void {
    const len = Math.sqrt(x * x + y * y) || 1;
    const vx = x / len;
    const vy = y / len;
    const vz = forward;
    const c = Math.cos(yaw);
    const s = Math.sin(yaw);
    // rotY(-yaw) · v
    arm.reachTo(c * vx - s * vz, vy, s * vx + c * vz);
  }

  /** Fills `p` with the frame's pose; `still` gives the reduced-motion pose (no cycles). */
  compose(input: BullMotion, still: boolean, p: BullPose): BullPose {
    this.still = still;
    p.reset();
    const t = still ? 0 : this.time;
    const progress = clamp(input.progress, 0, 1);

    p.yaw = still ? this.yawTarget(input) : this.yaw;
    p.squash = still ? 1 : this.squash.value * (1 + this.wave(2.1, 0) * 0.012);
    p.earL = still ? 0 : this.earL.value;
    p.earR = still ? 0 : this.earR.value;
    p.hornL = still ? 0 : this.hornL.value;
    p.hornR = still ? 0 : this.hornR.value;
    p.tailWag = (still ? 0 : this.tail.value) + this.wave(2.2, 0) * 0.25;
    // The tip follows the root a little later.
    p.tailWhip = (still ? 0 : this.tail.value) + this.wave(2.2, -1.0) * 0.32;
    p.eyeOpen =
      !still && this.blinkLeft > 0 ? 1 - Math.sin(Math.PI * (1 - this.blinkLeft / BLINK_TIME)) : 1;
    p.gazeX = still ? 0 : this.lookX;
    p.gazeY = still ? 0 : this.lookY;
    // Turned sideways, the head turns back toward the viewer (both eyes stay in sight).
    p.headYaw = p.gazeX * 0.3 * (1 - Math.min(1, Math.abs(p.yaw))) - p.yaw * HEAD_TO_VIEWER;
    p.headPitch = -p.gazeY * 0.12;

    switch (input.activity) {
      case "walk":
      case "run": {
        const run = input.activity === "run";
        const amp = run ? 1.1 : 0.8;
        const ph = this.walkPhase;
        p.legL.set(Math.sin(ph) * amp, Math.max(0, Math.cos(ph)) * (run ? 7 : 4));
        p.legR.set(-Math.sin(ph) * amp, Math.max(0, -Math.cos(ph)) * (run ? 7 : 4));
        p.armL.set(-Math.sin(ph) * amp * 0.8, 0.3);
        p.armR.set(Math.sin(ph) * amp * 0.8, 0.3);
        p.bob = Math.abs(Math.sin(ph)) * (run ? 7 : 4);
        p.pitch = run ? 0.16 : 0.07;
        p.tailWag += Math.sin(ph) * 0.3;
        p.tailWhip += Math.sin(ph - 1.2) * 0.42;
        if (run) {
          p.mouth = "grin";
          p.mouthOpen = 0.3;
        }
        break;
      }
      case "crouch":
        p.legL.set(0.25, 0);
        p.legR.set(0.25, 0);
        p.armL.set(-0.5, 0.5);
        p.armR.set(-0.5, 0.5);
        p.pitch = 0.12;
        p.mouth = "flat";
        break;
      case "air": {
        const rising = input.vy > 0;
        p.legL.set(0.5, 6);
        p.legR.set(-0.3, 4);
        p.armL.set(0.2, rising ? 1.3 : 0.9);
        p.armR.set(0.2, rising ? 1.3 : 0.9);
        p.mouth = input.vy < -2.7 ? "o" : "grin";
        p.mouthOpen = 0.6;
        break;
      }
      case "held":
        p.armL.set(0.3, 1 + this.wave(9, 0) * 0.25);
        p.armR.set(0.3, 1 + this.wave(9, 1) * 0.25);
        p.legL.set(this.wave(11, 0) * 0.45, 0);
        p.legR.set(-this.wave(11, 0) * 0.45, 0);
        p.mouth = "o";
        p.mouthOpen = 0.7;
        p.pupil = 0.8;
        p.brows = "raised";
        p.earL -= 0.25;
        p.earR -= 0.25;
        p.tailWag += this.wave(14, 0) * 0.5;
        p.tailWhip += this.wave(14, -1) * 0.5;
        break;
      case "tumble": {
        // Flailing in the air; on a surface, the limbs fold in and the ears hang down the
        // cheeks, so nothing reaches past the body outline into the surface.
        const tuck = still ? 0 : this.tuck;
        p.eyeStyle = "squeeze";
        p.brows = "none";
        p.mouth = "o";
        p.mouthOpen = 0.8;
        p.armL.set(
          lerp(0.2, TUCK_SWING, tuck),
          lerp(1.4 + this.wave(15, 0) * 0.5, TUCK_SPREAD, tuck),
        );
        p.armR.set(
          lerp(0.2, TUCK_SWING, tuck),
          lerp(1.4 + this.wave(15, 2) * 0.5, TUCK_SPREAD, tuck),
        );
        p.legL.set(this.wave(13, 0) * 0.6 * (1 - tuck), 2);
        p.legR.set(-this.wave(13, 0) * 0.6 * (1 - tuck), 2);
        p.earL += TUCK_EARS * tuck;
        p.earR += TUCK_EARS * tuck;
        break;
      }
      case "getup": {
        // The folded limbs unfold once the body has turned most of the way upright.
        const tuck = (still ? 0 : this.tuck) * (1 - smoothstep(0.3, 0.9, progress));
        p.eyeStyle = progress < 0.45 ? "squeeze" : "open";
        p.mouth = "wavy";
        p.armL.set(lerp(-0.5 + progress * 0.6, TUCK_SWING, tuck), lerp(0.7, TUCK_SPREAD, tuck));
        p.armR.set(lerp(-0.5 + progress * 0.6, TUCK_SWING, tuck), lerp(0.7, TUCK_SPREAD, tuck));
        p.legL.set(0.35 * (1 - progress), 0);
        p.legR.set(0.35 * (1 - progress), 0);
        p.pitch = 0.18 * (1 - progress);
        p.earL += TUCK_EARS * tuck;
        p.earR += TUCK_EARS * tuck;
        break;
      }
      case "dizzy":
        p.gazeX = Math.cos(t * 9) * 0.8;
        p.gazeY = Math.sin(t * 9) * 0.8;
        p.mouth = "wavy";
        p.headRoll = this.wave(7, 0) * 0.18 * (1 - progress * 0.6);
        p.headYaw = this.wave(4.5, 1) * 0.12;
        p.pupil = 0.85;
        p.brows = "none";
        p.armL.set(0.1, 0.55 + this.wave(3, 0) * 0.15);
        p.armR.set(0.1, 0.55 + this.wave(3, 1.4) * 0.15);
        p.stars = 1 - smoothstep(0.75, 1, progress);
        p.starAngle = t * 4.2;
        break;
      case "stomp": {
        const lift =
          progress < 0.5 ? smoothstep(0, 0.5, progress) : 1 - smoothstep(0.5, 0.6, progress);
        p.legR.set(1.05 * lift, 10 * lift);
        p.legL.set(-0.15 * lift, 0);
        p.armL.set(0.1, 0.9);
        p.armR.set(0.1, 0.9);
        p.pitch = 0.08;
        p.mouth = "grin";
        p.mouthOpen = progress > 0.5 ? 0.8 : 0.3;
        if (progress > 0.5 && progress < 0.75) p.eyeStyle = "squeeze";
        break;
      }
      case "tap": {
        // A hoof reaches up for the element: raise, tap, take back.
        const target = input.point;
        const right = !target || input.pointX >= 0;
        const arm = right ? p.armR : p.armL;
        const other = right ? p.armL : p.armR;
        if (target) this.pointArm(arm, input.pointX, input.pointY, p.yaw, REACH_FORWARD);
        else arm.reachTo(0.2, 1, 0.3);
        other.set(-0.2, 0.6);
        p.pitch = -0.06;
        p.squash *= 1 + 0.05 * Math.sin(Math.PI * progress);
        p.mouth = "grin";
        p.mouthOpen = 0.4;
        p.brows = "raised";
        break;
      }
      case "butt": {
        // Straight up, horns first: hooves tucked, eyes shut at the bump.
        const hit = progress >= 1;
        p.armL.set(-0.25, 0.25);
        p.armR.set(-0.25, 0.25);
        p.legL.set(0.35, 6);
        p.legR.set(-0.2, 5);
        p.headPitch = -0.12;
        p.gazeY = 0.9;
        p.mouth = hit ? "o" : "grin";
        p.mouthOpen = hit ? 0.7 : 0.4;
        p.brows = "raised";
        if (hit) p.eyeStyle = "squeeze";
        break;
      }
      case "grip":
      case "carry": {
        if (input.point) {
          this.pointArm(p.armL, input.pointX, input.pointY + 0.02, p.yaw, REACH_FORWARD);
          this.pointArm(p.armR, input.pointX, input.pointY - 0.02, p.yaw, REACH_FORWARD);
        } else {
          p.armL.reachTo(0.2, -0.75, 0.8);
          p.armR.reachTo(-0.2, -0.75, 0.8);
        }
        p.pitch = input.activity === "grip" ? 0.2 : 0.14;
        p.mouth = input.activity === "grip" ? "flat" : "grin";
        p.mouthOpen = 0.45;
        if (input.activity === "carry" && Math.abs(input.vx) > 0.04) {
          const ph = this.walkPhase;
          p.legL.set(Math.sin(ph) * 0.6, Math.max(0, Math.cos(ph)) * 5);
          p.legR.set(-Math.sin(ph) * 0.6, Math.max(0, -Math.cos(ph)) * 5);
          p.bob = Math.abs(Math.sin(ph)) * 3;
        }
        break;
      }
      case "point": {
        const px = input.point ? input.pointX : 1;
        const py = input.point ? input.pointY : 0.55;
        if (px >= 0) {
          this.pointArm(p.armR, px, py, p.yaw, POINT_FORWARD);
          p.armR.stretch = POINT_STRETCH;
          p.armL.set(-0.2, 0.5);
        } else {
          this.pointArm(p.armL, px, py, p.yaw, POINT_FORWARD);
          p.armL.stretch = POINT_STRETCH;
          p.armR.set(-0.2, 0.5);
        }
        p.mouth = "grin";
        p.mouthOpen = 0.4;
        p.brows = "raised";
        const len = Math.sqrt(px * px + py * py) || 1;
        p.gazeX = clamp(px / len, -1, 1) * 0.8;
        p.gazeY = clamp(py / len, -1, 1) * 0.8;
        break;
      }
      case "sit":
        if (input.dangle) {
          // On an element edge: the body rests on the edge, the legs hang over it and swing.
          p.bob = -18;
          p.dangle = true;
          p.legL.set(0.35 + this.wave(1.3, 0) * 0.22, 0);
          p.legR.set(0.35 + this.wave(1.3, 2.2) * 0.22, 0);
          p.armL.set(0.35, 0.22);
          p.armR.set(0.35, 0.22);
        } else {
          p.bob = -16;
          p.legL.set(1.15, 0);
          p.legR.set(1.15, 0);
          p.armL.set(0.55, 0.12);
          p.armR.set(0.55, 0.12);
        }
        p.eyeStyle = "closed";
        p.brows = "none";
        p.mouth = "o";
        p.mouthOpen = 0.15 + 0.15 * this.wave(1.5, 0);
        p.headPitch = 0.12;
        p.headRoll = 0.14;
        p.headYaw = 0;
        p.earL += 0.45;
        p.earR += 0.45;
        p.tailLift = -0.15;
        p.tailWag = this.wave(0.8, 0) * 0.1;
        p.tailWhip = this.wave(0.8, -0.6) * 0.1;
        p.squash = (still ? 1 : this.squash.value) * (1 + this.wave(1.5, 0) * 0.025);
        break;
      case "wake": {
        const stretch = Math.sin(Math.PI * progress);
        p.armL.set(0, lerp(0.3, 2.7, stretch));
        p.armR.set(0, lerp(0.3, 2.7, stretch));
        p.squash *= 1 + 0.12 * stretch;
        p.mouth = "open";
        p.mouthOpen = stretch;
        p.eyeStyle = progress < 0.35 ? "closed" : "open";
        p.eyeOpen = smoothstep(0.35, 0.8, progress);
        p.brows = "none";
        break;
      }
      case "stand":
        break;
    }

    this.applyMood(p, input);
    this.applyReaction(p, input);

    const asleep = input.activity === "sit";
    if (input.talking && !asleep && input.mood !== "celebrate" && input.reaction !== "cheer") {
      p.mouth = "talk";
      p.mouthOpen = still ? 0.6 : 0.12 + 0.88 * clamp(this.talkOpen, 0, 1);
      if (!still) p.headPitch += this.talkOpen * 0.07 - 0.02;
    }
    return p;
  }

  private applyMood(p: BullPose, input: BullMotion): void {
    const standing = input.activity === "stand";
    switch (input.mood) {
      case "idle":
      case "sleep":
        break;
      case "thinking":
        if (input.activity === "sit") break;
        p.mouth = "flat";
        p.brows = "raised";
        p.gazeX = 0.45;
        p.gazeY = 0.75;
        p.headRoll = 0.12;
        p.headYaw += 0.15;
        if (standing) {
          p.armR.reachTo(CHIN_REACH_X, CHIN_REACH_Y, CHIN_REACH_Z);
          p.armR.stretch = CHIN_STRETCH;
        }
        break;
      case "talking":
        p.brows = "raised";
        if (standing) {
          p.armR.set(0.45 + this.wave(4.5, 0) * 0.35, 0.5 + this.wave(3, 0) * 0.2);
          p.headPitch += this.wave(7, 0) * 0.05;
        }
        break;
      case "pointing":
        if (standing) {
          const px = input.point ? input.pointX : 1;
          const py = input.point ? input.pointY : 0.55;
          const arm = px >= 0 ? p.armR : p.armL;
          this.pointArm(arm, px, py, p.yaw, POINT_FORWARD);
          arm.stretch = POINT_STRETCH;
          p.mouth = "grin";
          p.mouthOpen = 0.4;
          p.brows = "raised";
          p.gazeX = px >= 0 ? 0.7 : -0.7;
          p.gazeY = 0.35;
        }
        break;
      case "celebrate":
        this.cheerFace(p);
        if (standing || input.activity === "air") {
          p.armL.set(0, 2.5 + this.wave(12, 0) * 0.25);
          p.armR.set(0, 2.5 + this.wave(12, 1.5) * 0.25);
          p.armL.stretch = CHEER_STRETCH;
          p.armR.stretch = CHEER_STRETCH;
        }
        break;
      case "worried":
        if (input.activity === "sit") break;
        p.brows = "worried";
        p.mouth = "wavy";
        p.pupil = 0.72;
        p.sweat = 0.75 + 0.25 * this.wave(3, 0);
        p.earL += 0.5;
        p.earR += 0.5;
        p.tailLift = -0.95;
        if (standing) {
          p.armL.set(0.95, -0.15);
          p.armR.set(0.95, -0.15);
        }
        break;
    }
  }

  private cheerFace(p: BullPose): void {
    p.eyeStyle = "happy";
    p.brows = "raised";
    p.mouth = "grin";
    p.mouthOpen = 1;
    p.blush = CHEER_BLUSH;
    p.earL -= 0.2;
    p.earR -= 0.2;
  }

  private applyReaction(p: BullPose, input: BullMotion): void {
    const k = clamp(input.reactionProgress, 0, 1);
    switch (input.reaction) {
      case "none":
        return;
      case "cheer":
        this.cheerFace(p);
        return;
      case "refuse": {
        // Head shake and a raised hoof: "not that one".
        const fade = 1 - smoothstep(0.7, 1, k);
        p.headYaw += Math.sin(k * Math.PI * 7) * 0.38 * fade;
        p.brows = "worried";
        p.mouth = "flat";
        p.armR.reachTo(0.3, 0.35, 1);
        p.armL.set(0.2, 0.25);
        p.earL += 0.3 * fade;
        p.earR += 0.3 * fade;
        return;
      }
      case "poke":
        p.eyeStyle = k < 0.45 ? "squeeze" : "happy";
        p.brows = "raised";
        p.mouth = "grin";
        p.mouthOpen = 0.7;
        p.blush = CHEER_BLUSH;
        p.earL -= 0.3 * (1 - k);
        p.earR -= 0.3 * (1 - k);
        return;
    }
  }

  /** Screen-space tremble of a worried Bull, CSS px. */
  tremble(mood: BullMotion["mood"]): number {
    return mood === "worried" ? Math.sin(this.time * 47) * 0.8 : 0;
  }
}

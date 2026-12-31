import { approach, clamp, damp } from "../engine/math";
import { srgbToLinear, type MascotColor, type MascotTokens } from "../engine/tokens";
import type { MascotState } from "../engine/types";
import { length2 } from "./droneMath";

/** Kit token colours in linear light, re-read when the theme changes. */
export interface DronePalette {
  readonly brand: Float32Array;
  readonly long: Float32Array;
  readonly short: Float32Array;
  readonly volume: Float32Array;
  readonly axis: Float32Array;
  dark: boolean;
}

export function createPalette(): DronePalette {
  return {
    brand: new Float32Array([0.0074, 0.479, 0.381]),
    long: new Float32Array([0.0331, 0.651, 0.319]),
    short: new Float32Array([0.939, 0.168, 0.168]),
    volume: new Float32Array([0.117, 0.479, 0.956]),
    axis: new Float32Array([0.337, 0.371, 0.413]),
    dark: true,
  };
}

function toLinear(color: MascotColor, out: Float32Array): void {
  out[0] = srgbToLinear(color.r);
  out[1] = srgbToLinear(color.g);
  out[2] = srgbToLinear(color.b);
}

/** Copies the kit tokens the drone draws with (brand, long, short, volume, axis). */
export function readPalette(tokens: MascotTokens, out: DronePalette): void {
  toLinear(tokens.brand, out.brand);
  toLinear(tokens.long, out.long);
  toLinear(tokens.short, out.short);
  toLinear(tokens.volume, out.volume);
  toLinear(tokens.axis, out.axis);
  out.dark = tokens.dark;
}

/** Price-line shapes of the mouth, face units: rising is good news, falling is risk. */
const RISING = [-0.075, -0.05, -0.062, -0.025, -0.012, 0.028, 0.045, 0.085];
const FALLING = [0.07, 0.048, 0.058, 0.02, 0.004, -0.032, -0.05, -0.082];
const POINTING = [-0.02, -0.015, -0.01, -0.012, 0, 0.008, 0.016, 0.03];

/** Deterministic pseudo random sequence (blinks, sparkline), so simulations repeat. */
class Random {
  private state: number;

  constructor(seed: number) {
    this.state = seed >>> 0 || 1;
  }

  next(): number {
    // xorshift32
    let x = this.state;
    x ^= x << 13;
    x ^= x >>> 17;
    x ^= x << 5;
    this.state = x >>> 0;
    return this.state / 4294967296;
  }
}

function bump(phase: number): number {
  return phase <= 0 || phase >= 1 ? 0 : Math.sin(phase * Math.PI);
}

/**
 * The drone's expression and holograms: what its HUD face, ring, projector and effects show.
 * The character sets the inputs every physics step and calls `advance`; the renderer reads the
 * smoothed outputs. Pure numbers: no DOM, no allocation per step.
 */
export class DroneLook {
  /** Visual clock, s (frozen in the docked still pose). */
  time = 0;

  // ------------------------------------------------------------ inputs
  mood: MascotState = "idle";
  standby = false;
  talking = false;
  held = false;
  /** Motors cut after a throw (systems rebooting). */
  rebooting = false;
  /** World point to look at, when `lookActive`. */
  lookActive = false;
  lookX = 0;
  lookY = 0;
  /** Pointer beam aim (world), when `beamOn`. */
  beamOn = false;
  aimX = 0;
  aimY = 0;
  /** Tractor beam strength 0..1 and the carried element's near edge (world). */
  tractor = 0;
  edgeAX = 0;
  edgeAY = 0;
  edgeBX = 0;
  edgeBY = 0;
  /** Motor power 0..1 and the pod pairs' thrust 0..1. */
  power = 0;
  thrustL = 0;
  thrustR = 0;
  /** Drone velocity, m/s (the face turns toward the way it flies). */
  vx = 0;

  // ------------------------------------------------------------ outputs
  yaw = 0;
  pitch = 0;
  gazeX = 0;
  gazeY = 0;
  eyeOpen = 1;
  eyeHeight = 1;
  eyeIntensity = 1;
  readonly eyeColor = new Float32Array([0.0074, 0.479, 0.381]);
  readonly mouth = new Float32Array(8);
  mouthDotted = 0;
  tickDot = 1;
  beamLevel = 0;
  /** Press pulse travelling down the beam, 0..1 (0: none). */
  pulse = 0;
  chartLevel = 0;
  chartClock = 0;
  celebrateLevel = 0;
  celebrateClock = 0;
  alertLevel = 0;
  alertClock = 0;
  standbyLevel = 0;
  tickerLevel = 1;
  lensGlow = 0;

  private yawVel = 0;
  private pitchVel = 0;
  private nextBlink = 2.2;
  private blinkAt = -10;
  private refuseAt = -10;
  private pokeAt = -10;
  private pulseAt = -10;
  private nodAt = -10;
  private sparkIn = 0;
  private readonly spark = new Float32Array(8);
  private readonly random: Random;

  constructor(seed = 7) {
    this.random = new Random(seed);
  }

  /** A secret target was refused: head shake, red eyes, one alert pulse. */
  refuse(): void {
    this.refuseAt = this.time;
    this.alertClock = 0;
  }

  /** A quick tap on the glass: eyes widen and blink. */
  poke(): void {
    this.pokeAt = this.time;
    this.blinkAt = this.time + 0.12;
  }

  /** A press pulse leaves the projector now. */
  firePulse(): void {
    this.pulseAt = this.time;
  }

  /** Seconds since the last press pulse left (Infinity before the first). */
  pulseAge(): number {
    return this.pulseAt < 0 ? Infinity : this.time - this.pulseAt;
  }

  advance(dt: number, droneX: number, droneY: number, palette: DronePalette): void {
    const t = this.time + dt;
    this.time = t;
    const mood = this.mood;
    const standby = this.standby;
    const refusing = t - this.refuseAt < 1.1;
    const poked = t - this.pokeAt < 0.5;
    const celebrate = mood === "celebrate" && !standby;
    const worried = mood === "worried" && !standby;
    const thinking = mood === "thinking" && !standby;

    // Levels of the holograms and effects.
    this.standbyLevel = approach(this.standbyLevel, standby ? 1 : 0, dt / 0.8);
    this.beamLevel = approach(this.beamLevel, this.beamOn ? 1 : 0, dt / 0.15);
    const pulseAge = t - this.pulseAt;
    this.pulse = pulseAge >= 0 && pulseAge < 0.28 ? Math.max(0.001, pulseAge / 0.28) : 0;
    this.chartLevel = approach(this.chartLevel, thinking ? 1 : 0, dt / 0.35);
    this.celebrateLevel = approach(this.celebrateLevel, celebrate ? 1 : 0, dt / 0.3);
    const alert = worried || refusing;
    this.alertLevel = approach(this.alertLevel, alert ? 1 : 0, dt / (alert ? 0.15 : 0.6));
    if (this.chartLevel > 0) this.chartClock += dt;
    if (this.celebrateLevel > 0) this.celebrateClock += dt;
    else this.celebrateClock = 0;
    if (this.alertLevel > 0) this.alertClock += dt;
    else this.alertClock = 0;
    this.lensGlow = Math.max(this.beamLevel * 0.8, this.chartLevel, this.tractor) + this.pulse;

    // Where to look: the target, the pointer, or a slow scan of the dashboard.
    let lx = Math.sin(t * 0.23) * 1.2;
    let ly = Math.sin(t * 0.17 + 1) * 0.3 - 0.2;
    if (this.lookActive) {
      lx = this.lookX - droneX;
      ly = this.lookY - droneY;
    }
    if (thinking) {
      lx = Math.sin(t * 1.3) * 0.5;
      ly = -0.6;
    }
    const distance = Math.max(length2(lx, ly), 0.2);
    const gx = clamp((lx / distance) * 0.075, -0.075, 0.075);
    const gy = clamp((ly / distance) * 0.05 - (worried ? 0.025 : 0), -0.06, 0.05);
    this.gazeX = damp(this.gazeX, standby ? 0 : gx, 9, dt);
    this.gazeY = damp(this.gazeY, standby ? -0.02 : gy, 9, dt);

    // Head: turns toward the target (and the way it flies); a quick "no" when refusing; a
    // confident nod when celebrating.
    let yawTarget = clamp(lx * 0.28, -0.38, 0.38) + clamp(this.vx * 0.1, -0.15, 0.15);
    if (refusing) {
      const age = t - this.refuseAt;
      yawTarget += 0.34 * Math.sin(age * Math.PI * 2 * 2.6) * Math.exp(-age * 2.2);
    }
    if (standby) yawTarget = 0;
    let pitchTarget = clamp(-ly * 0.1, -0.16, 0.12) + (worried ? 0.06 : 0);
    if (celebrate) {
      if (t - this.nodAt > 2.6) this.nodAt = t;
      pitchTarget += 0.24 * bump((t - this.nodAt) / 0.42);
    }
    if (standby) pitchTarget = 0.08;
    const w = 11;
    this.yawVel += (w * w * (yawTarget - this.yaw) - 2 * w * this.yawVel) * dt;
    this.yaw += this.yawVel * dt;
    this.pitchVel += (w * w * (pitchTarget - this.pitch) - 2 * w * this.pitchVel) * dt;
    this.pitch += this.pitchVel * dt;

    // Eyes: blink, mood height, open/closed (standby), reboot flicker.
    if (t >= this.nextBlink) {
      this.blinkAt = t;
      this.nextBlink = t + 2.6 + this.random.next() * 3.4;
    }
    const blink = 1 - bump((t - this.blinkAt) / 0.16);
    let height = 1;
    if (celebrate) height = 1.22;
    else if (worried) height = 0.72;
    else if (thinking) height = 0.88;
    if (poked) height = 1.3;
    if (this.held) height = 1.15;
    this.eyeHeight = damp(this.eyeHeight, height, 12, dt);
    this.eyeOpen = blink * (1 - 0.88 * this.standbyLevel);
    let intensity = 1 - 0.55 * this.standbyLevel;
    if (this.rebooting) intensity = 0.25 + 0.2 * this.random.next();
    if (this.power < 0.5 && !standby && !this.rebooting) intensity *= 0.5 + this.power;
    this.eyeIntensity = damp(this.eyeIntensity, intensity, 18, dt);

    // Eye colour by mood: brand, blue while analysing, long when profitable, short at risk.
    let tone = palette.brand;
    if (thinking) tone = palette.volume;
    if (celebrate) tone = palette.long;
    if (worried || refusing) tone = palette.short;
    if (standby) tone = palette.axis;
    for (let i = 0; i < 3; i += 1) this.eyeColor[i] = damp(this.eyeColor[i], tone[i], 10, dt);

    // Mouth: a price line, flat at idle, rising, falling, or a live sparkline while talking.
    this.sparkIn -= dt;
    if (this.sparkIn <= 0) {
      this.sparkIn = 1 / 14;
      for (let i = 0; i < 7; i += 1) this.spark[i] = this.spark[i + 1];
      this.spark[7] = clamp(this.spark[6] + (this.random.next() - 0.5) * 0.09, -0.075, 0.075);
    }
    const talking = this.talking && !standby;
    for (let i = 0; i < 8; i += 1) {
      let target = 0;
      if (talking) target = this.spark[i];
      else if (celebrate) target = RISING[i];
      else if (worried || refusing) target = FALLING[i];
      else if (this.beamOn) target = POINTING[i];
      this.mouth[i] = damp(this.mouth[i], target, talking ? 22 : 9, dt);
    }
    this.mouthDotted = approach(this.mouthDotted, thinking ? 1 : 0, dt / 0.2);
    this.tickDot = approach(this.tickDot, standby ? 0 : 1, dt / 0.3);

    // Ring ticker: dims in standby, off while rebooting, a little brighter while talking.
    let ticker = talking ? 1.15 : 1;
    if (this.rebooting) ticker = 0;
    ticker *= 1 - 0.85 * this.standbyLevel;
    this.tickerLevel = damp(this.tickerLevel, ticker, 6, dt);
  }

  /** Jumps every smoothed value to its target (the docked still pose shows no transitions). */
  settle(droneX: number, droneY: number, palette: DronePalette): void {
    for (let i = 0; i < 90; i += 1) this.advance(1 / 30, droneX, droneY, palette);
    this.blinkAt = -10;
    this.nextBlink = this.time + 3;
    this.advance(0, droneX, droneY, palette);
  }
}

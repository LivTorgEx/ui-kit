import type { MascotDragHandle } from "../engine/characterTypes";
import { approach } from "../engine/math";
import {
  CARGO_DRAG,
  CARGO_MASS,
  TRACTOR_DAMPING,
  TRACTOR_RAMP,
  TRACTOR_STIFFNESS,
} from "./constants";
import { length2 } from "./droneMath";

const LOCK_DISTANCE = 0.006;
const LOCK_SPEED = 0.02;

/**
 * The tractor beam: a spring-damper between the beam anchor (a fixed offset from the drone
 * centre) and the carried element, which moves on the page plane as a virtual mass without
 * gravity. The spring force moves the element (a temporary CSS translate through the drag
 * handle) and its reaction pulls on the drone, which the flight controller feeds forward.
 */
export class TractorBeam {
  /** Beam strength 0..1 (engage and release ramps). */
  strength = 0;
  engaged = false;
  /** Element centre, world metres, and its velocity. */
  x = 0;
  y = 0;
  vx = 0;
  vy = 0;
  /** Element centre relative to the drone centre at rest, metres. */
  offsetX = 0;
  offsetY = 0;
  /** Half size of the element, metres. */
  halfW = 0;
  halfH = 0;
  /** Reaction force on the drone this step, N. */
  reactionX = 0;
  reactionY = 0;
  private handle: MascotDragHandle | null = null;

  get carrying(): MascotDragHandle | null {
    return this.handle;
  }

  /** Locks onto the element with the rest offset (element centre minus drone centre). */
  engage(
    handle: MascotDragHandle,
    offsetX: number,
    offsetY: number,
    halfW: number,
    halfH: number,
  ): void {
    this.handle = handle;
    this.halfW = halfW;
    this.halfH = halfH;
    this.engaged = true;
    this.x = handle.startX + handle.offsetX;
    this.y = handle.startY + handle.offsetY;
    this.vx = 0;
    this.vy = 0;
    this.offsetX = offsetX;
    this.offsetY = offsetY;
  }

  /** Lets go (the element stays where it is; the core commits it). */
  release(): void {
    this.engaged = false;
  }

  /** Drops the element reference at once (task cancelled). */
  detach(): void {
    this.engaged = false;
    this.handle = null;
    this.strength = 0;
    this.reactionX = 0;
    this.reactionY = 0;
  }

  /** The element sits at its goal and has stopped. */
  settled(): boolean {
    const handle = this.handle;
    if (handle === null) return false;
    return handle.remaining() < LOCK_DISTANCE && length2(this.vx, this.vy) < LOCK_SPEED;
  }

  step(droneX: number, droneY: number, droneVx: number, droneVy: number, dt: number): void {
    this.strength = approach(this.strength, this.engaged ? 1 : 0, dt / TRACTOR_RAMP);
    this.reactionX = 0;
    this.reactionY = 0;
    const handle = this.handle;
    if (handle === null) return;
    // A released element stays where it was let go; only the beam's glow fades.
    if (!this.engaged) {
      if (this.strength <= 0) this.handle = null;
      return;
    }
    const k = TRACTOR_STIFFNESS * this.strength;
    const c = TRACTOR_DAMPING * this.strength;
    const ax = droneX + this.offsetX;
    const ay = droneY + this.offsetY;
    // Spring-damper on the relative motion, plus the page's drag on the element.
    const fx = k * (ax - this.x) + c * (droneVx - this.vx);
    const fy = k * (ay - this.y) + c * (droneVy - this.vy);
    this.vx += ((fx - CARGO_DRAG * this.vx) / CARGO_MASS) * dt;
    this.vy += ((fy - CARGO_DRAG * this.vy) / CARGO_MASS) * dt;
    this.x += this.vx * dt;
    this.y += this.vy * dt;
    this.reactionX = -fx;
    this.reactionY = -fy;
    handle.setOffset(this.x - handle.startX, this.y - handle.startY);
  }

  /** Puts the element exactly on its goal (the last sub-pixel of the spring's approach). */
  snapToGoal(): void {
    const handle = this.handle;
    if (handle === null) return;
    this.x = handle.goalX;
    this.y = handle.goalY;
    this.vx = 0;
    this.vy = 0;
    handle.setOffset(handle.goalX - handle.startX, handle.goalY - handle.startY);
  }
}

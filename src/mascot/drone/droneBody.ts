import { createContact, type MascotCollisionMode, type MascotWorld } from "../engine/world";
import {
  COLLISION_RADIUS,
  DRAG_FACTOR,
  DRONE_INERTIA,
  DRONE_MASS,
  FRICTION,
  RESTITUTION,
  REST_SPEED,
  ROLLING_DECAY,
  SPIN_DAMPING,
  SPIN_DRAG,
} from "./constants";
import { length2 } from "./droneMath";

const INV_MASS = 1 / DRONE_MASS;
const INV_INERTIA = 1 / DRONE_INERTIA;
/** Impulse that stops the slip of a sphere at its contact point, per unit slip speed. */
const SLIP_MASS = 1 / (INV_MASS + COLLISION_RADIUS * COLLISION_RADIUS * INV_INERTIA);

/**
 * One rigid body in the plane of the screen: a 1.2 kg sphere with sphere inertia. Forces and
 * torques accumulate during a step; `integrate` advances it with semi-implicit Euler (gravity,
 * quadratic air drag, rotational air damping), and `collide` resolves contacts with impulses
 * (restitution, Coulomb friction and the torque friction puts on the shell).
 *
 * Angles are counter-clockwise (y up): a positive `angle` tilts the body's up axis to the left.
 */
export class DroneBody {
  x = 0;
  y = 0;
  vx = 0;
  vy = 0;
  angle = 0;
  omega = 0;
  prevX = 0;
  prevY = 0;
  prevAngle = 0;
  /** Surfaces touched during the last `collide`, and the strongest normal impulse, N·s. */
  contacts = 0;
  impact = 0;
  /** The body rests on a surface below it (the last contact normal points up). */
  supported = false;
  supportId: string | null = null;
  private fx = 0;
  private fy = 0;
  private torque = 0;
  private readonly contact = createContact();

  /** Starts a step: the previous state is what `interpolate` blends from. */
  begin(): void {
    this.prevX = this.x;
    this.prevY = this.y;
    this.prevAngle = this.angle;
  }

  /** Places the body without velocity (spawn, docking). */
  place(x: number, y: number, angle: number): void {
    this.x = x;
    this.y = y;
    this.angle = angle;
    this.vx = 0;
    this.vy = 0;
    this.omega = 0;
    this.prevX = x;
    this.prevY = y;
    this.prevAngle = angle;
  }

  /** Up axis of the body in world space. */
  upX(): number {
    return -Math.sin(this.angle);
  }

  upY(): number {
    return Math.cos(this.angle);
  }

  addForce(fx: number, fy: number): void {
    this.fx += fx;
    this.fy += fy;
  }

  addTorque(torque: number): void {
    this.torque += torque;
  }

  /** A force applied at the world point (px, py): it also turns the body. */
  addForceAt(fx: number, fy: number, px: number, py: number): void {
    this.fx += fx;
    this.fy += fy;
    this.torque += (px - this.x) * fy - (py - this.y) * fx;
  }

  /** An instantaneous impulse at the world point (px, py), N·s. */
  applyImpulseAt(jx: number, jy: number, px: number, py: number): void {
    this.vx += jx * INV_MASS;
    this.vy += jy * INV_MASS;
    this.omega += ((px - this.x) * jy - (py - this.y) * jx) * INV_INERTIA;
  }

  /** Velocity of the body point (px, py), x component. */
  pointVx(py: number): number {
    return this.vx - this.omega * (py - this.y);
  }

  pointVy(px: number): number {
    return this.vy + this.omega * (px - this.x);
  }

  integrate(dt: number, gravity: number): void {
    const speed = length2(this.vx, this.vy);
    const drag = DRAG_FACTOR * speed;
    const ax = (this.fx - drag * this.vx) * INV_MASS;
    const ay = (this.fy - drag * this.vy) * INV_MASS - gravity;
    const spin = SPIN_DAMPING * this.omega + SPIN_DRAG * this.omega * Math.abs(this.omega);
    this.vx += ax * dt;
    this.vy += ay * dt;
    this.omega += (this.torque - spin) * INV_INERTIA * dt;
    this.x += this.vx * dt;
    this.y += this.vy * dt;
    this.angle += this.omega * dt;
    this.fx = 0;
    this.fy = 0;
    this.torque = 0;
  }

  /** Drops the accumulated forces without integrating (held or docked steps). */
  clearForces(): void {
    this.fx = 0;
    this.fy = 0;
    this.torque = 0;
  }

  /**
   * Resolves contacts of the collision circle with the world after `integrate`. Each contact
   * pushes the body out, removes the approaching normal speed with restitution (none below
   * REST_SPEED), and applies the Coulomb friction impulse at the contact point, which spins the
   * shell. Up to three contacts per step (a corner).
   */
  collide(
    world: MascotWorld,
    mode: MascotCollisionMode,
    dt: number,
    ignoreId: string | null,
  ): void {
    this.contacts = 0;
    this.impact = 0;
    this.supported = false;
    const c = this.contact;
    const r = COLLISION_RADIUS;
    for (let i = 0; i < 3; i += 1) {
      if (!world.contact(this.prevX, this.prevY, this.x, this.y, r, mode, c, ignoreId)) break;
      this.contacts += 1;
      const nx = c.nx;
      const ny = c.ny;
      this.x += nx * c.depth;
      this.y += ny * c.depth;
      // Contact point on the shell and its velocity (linear plus spin).
      const cx = this.x - nx * r;
      const cy = this.y - ny * r;
      const pvx = this.pointVx(cy);
      const pvy = this.pointVy(cx);
      const vn = pvx * nx + pvy * ny;
      if (ny > 0.6) {
        this.supported = true;
        this.supportId = c.platformId;
      }
      if (vn >= 0) continue;
      const bounce = -vn > REST_SPEED ? RESTITUTION : 0;
      const jn = -(1 + bounce) * vn * DRONE_MASS;
      // Tangent (perpendicular to the normal) and the slip speed along it.
      const tx = -ny;
      const ty = nx;
      const vt = pvx * tx + pvy * ty;
      let jt = -vt * SLIP_MASS;
      const limit = FRICTION * jn;
      if (jt > limit) jt = limit;
      else if (jt < -limit) jt = -limit;
      this.applyImpulseAt(nx * jn + tx * jt, ny * jn + ty * jt, cx, cy);
      if (jn > this.impact) this.impact = jn;
    }
    if (this.supported && Math.abs(this.vy) < REST_SPEED) {
      // Rolling resistance of the shell on the surface: spin and slide die out.
      const decay = Math.exp(-ROLLING_DECAY * dt);
      this.omega *= decay;
      this.vx *= decay;
    }
  }
}

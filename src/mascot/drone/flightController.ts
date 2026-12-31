import { angleDelta, approach, clamp } from "../engine/math";
import {
  ATTITUDE_DAMPING,
  ATTITUDE_GAIN,
  CRUISE_SPEED,
  DRAG_FACTOR,
  DRONE_INERTIA,
  DRONE_MASS,
  MAX_ACCEL,
  MAX_CLIMB_ACCEL,
  MAX_SINK_ACCEL,
  MAX_TILT,
  MOTOR_TIME,
  PAIR_IDLE_THRUST,
  PAIR_MAX_THRUST,
  POD_ARM,
  POSITION_GAIN,
  SPIN_DOWN_TIME,
  SPIN_UP_TIME,
  VELOCITY_GAIN,
  VERTICAL_POSITION_GAIN,
  VERTICAL_VELOCITY_GAIN,
} from "./constants";
import type { DroneBody } from "./droneBody";
import { length2 } from "./droneMath";

/**
 * Flight control of the drone, as a real multirotor does it: gravity always acts on the body and
 * only thrust holds it up.
 *
 * 1. Position loop (cascaded P-P, a PD law near the goal): position error -> desired velocity
 *    (speed-limited) -> desired acceleration (limited), plus hover-thrust and drag feed-forward
 *    and the known external force (the tractor beam) -> the force the rotors must make.
 * 2. That force sets the tilt (thrust acts along the body's up axis) and the collective thrust
 *    (the force projected on the current up axis, so an inverted drone makes no thrust).
 * 3. PD attitude loop -> torque, mixed into the left and right pod pairs (torque has priority).
 * 4. Each pair follows its command with the motor time constant; the pods' glow shows that thrust.
 */
export class FlightController {
  /** Motors commanded on (armed); `power` follows with the spin-up / spin-down time. */
  armed = false;
  /** Available motor power, 0..1. */
  power = 0;
  /** Track the goal (false: motors idle, no control). */
  tracking = false;
  goalX = 0;
  goalY = 0;
  /** Speed limit toward the goal, m/s. */
  maxSpeed = CRUISE_SPEED;
  /** Sink speed limit, m/s (landing approach). */
  maxSink = CRUISE_SPEED;
  /** Known external force on the body this step (feed-forward), N. */
  extFx = 0;
  extFy = 0;
  /** Thrust of the left and right pod pairs, N. */
  thrustL = 0;
  thrustR = 0;
  /** Tilt the position loop asks for, rad. */
  desiredAngle = 0;

  setGoal(x: number, y: number, maxSpeed: number): void {
    this.goalX = x;
    this.goalY = y;
    this.maxSpeed = maxSpeed;
    this.maxSink = maxSpeed;
    this.tracking = true;
  }

  /** Left and right pair thrust as a share of full power, 0..1 (pod glow). */
  get levelL(): number {
    return this.thrustL / PAIR_MAX_THRUST;
  }

  get levelR(): number {
    return this.thrustR / PAIR_MAX_THRUST;
  }

  /** Total thrust over the weight (1 = hovering). */
  thrustRatio(gravity: number): number {
    return (this.thrustL + this.thrustR) / (DRONE_MASS * gravity);
  }

  /** Motors off at once (a throw cuts them). */
  cut(): void {
    this.armed = false;
    this.power = 0;
    this.tracking = false;
  }

  step(body: DroneBody, gravity: number, dt: number): void {
    const target = this.armed ? 1 : 0;
    const ramp = target > this.power ? SPIN_UP_TIME : SPIN_DOWN_TIME;
    this.power = approach(this.power, target, dt / ramp);
    let commandL = 0;
    let commandR = 0;
    if (this.power > 0) {
      const maxPair = PAIR_MAX_THRUST * this.power;
      const minPair = PAIR_IDLE_THRUST * this.power;
      let collective = 2 * minPair;
      let desired = 0;
      if (this.tracking) {
        // Position loop: error -> desired velocity -> desired acceleration.
        let vdx = POSITION_GAIN * (this.goalX - body.x);
        let vdy = VERTICAL_POSITION_GAIN * (this.goalY - body.y);
        const vd = length2(vdx, vdy);
        if (vd > this.maxSpeed) {
          vdx *= this.maxSpeed / vd;
          vdy *= this.maxSpeed / vd;
        }
        if (vdy < -this.maxSink) vdy = -this.maxSink;
        const ax = clamp(VELOCITY_GAIN * (vdx - body.vx), -MAX_ACCEL, MAX_ACCEL);
        const ay = clamp(
          VERTICAL_VELOCITY_GAIN * (vdy - body.vy),
          -MAX_SINK_ACCEL,
          MAX_CLIMB_ACCEL,
        );
        // Rotor force: m·a + m·g (hover feed-forward) + drag, minus the known external force.
        const speed = length2(body.vx, body.vy);
        const fx = DRONE_MASS * ax + DRAG_FACTOR * speed * body.vx - this.extFx;
        const fy = Math.max(
          DRONE_MASS * (ay + gravity) + DRAG_FACTOR * speed * body.vy - this.extFy,
          0.3 * DRONE_MASS * gravity,
        );
        desired = clamp(Math.atan2(-fx, fy), -MAX_TILT, MAX_TILT);
        // Thrust acts along the body's up axis: only the projected part is useful.
        collective = Math.max(fx * body.upX() + fy * body.upY(), 2 * minPair);
      }
      this.desiredAngle = desired;
      // Attitude loop (PD) -> torque -> differential thrust of the two pod pairs.
      const alpha = ATTITUDE_GAIN * angleDelta(body.angle, desired) - ATTITUDE_DAMPING * body.omega;
      const spread = maxPair - minPair;
      const differential = clamp((DRONE_INERTIA * alpha) / POD_ARM, -spread, spread);
      const half = Math.abs(differential);
      const sum = clamp(collective, 2 * minPair + half, 2 * maxPair - half);
      commandR = (sum + differential) / 2;
      commandL = (sum - differential) / 2;
    }
    const follow = 1 - Math.exp(-dt / MOTOR_TIME);
    this.thrustL += (commandL - this.thrustL) * follow;
    this.thrustR += (commandR - this.thrustR) * follow;
    const total = this.thrustL + this.thrustR;
    body.addForce(total * body.upX(), total * body.upY());
    body.addTorque(POD_ARM * (this.thrustR - this.thrustL));
    this.extFx = 0;
    this.extFy = 0;
  }
}

export type EyeStyle = "open" | "happy" | "closed" | "squeeze";
export type MouthStyle = "smile" | "grin" | "open" | "talk" | "o" | "flat" | "wavy";
export type BrowStyle = "none" | "bold" | "worried" | "raised";

/** A front leg (arm): swing forward (+) or back and spread outward, or reach along a direction. */
export class ArmPose {
  swing = 0.12;
  spread = 0.3;
  /** Use the model-space direction (`rx`, `ry`, `rz`) instead of swing and spread. */
  reach = false;
  rx = 0;
  ry = -1;
  rz = 0;
  /** Length factor of the leg (a stretched pointing leg reads at a distance). */
  stretch = 1;

  set(swing: number, spread: number): this {
    this.swing = swing;
    this.spread = spread;
    this.reach = false;
    this.stretch = 1;
    return this;
  }

  reachTo(x: number, y: number, z: number): this {
    const len = Math.sqrt(x * x + y * y + z * z) || 1;
    this.reach = true;
    this.rx = x / len;
    this.ry = y / len;
    this.rz = z / len;
    this.stretch = 1;
    return this;
  }

  copy(a: ArmPose): this {
    this.swing = a.swing;
    this.spread = a.spread;
    this.reach = a.reach;
    this.rx = a.rx;
    this.ry = a.ry;
    this.rz = a.rz;
    this.stretch = a.stretch;
    return this;
  }
}

/** A hind leg: forward (+) or back swing around the hip, and the raise of the hoof. */
export class LegPose {
  swing = 0;
  lift = 0;

  set(swing: number, lift: number): this {
    this.swing = swing;
    this.lift = lift;
    return this;
  }
}

/**
 * Everything that makes one frame of Bull, in model units and radians. One instance is reused
 * every frame (`reset` restores the rest pose), so composing a pose allocates nothing.
 */
export class BullPose {
  /** Turn of the whole body: + faces screen right. */
  yaw = 0;
  /** Forward lean of the whole body. */
  pitch = 0;
  /** Vertical scale of the body (squash < 1 < stretch); the volume stays. */
  squash = 1;
  /** Vertical offset of the body above the legs. */
  bob = 0;
  headYaw = 0;
  headPitch = 0;
  headRoll = 0;
  readonly armL = new ArmPose();
  readonly armR = new ArmPose();
  readonly legL = new LegPose();
  readonly legR = new LegPose();
  /** Hooves may hang below the support (sitting on an edge). */
  dangle = false;
  /** Extra droop of each ear (+ down). */
  earL = 0;
  earR = 0;
  /** Plush flex of each horn around its root. */
  hornL = 0;
  hornR = 0;
  /** Side swing and lift of the tail (below 0 it hangs). */
  tailWag = 0;
  /** Side swing at the tail tip; the swing blends from `tailWag` at the root to this. */
  tailWhip = 0;
  tailLift = -0.6;
  /** 1 open, 0 shut (blink). */
  eyeOpen = 1;
  eyeStyle: EyeStyle = "open";
  /** Pupil offset inside the eye, -1..1. */
  gazeX = 0;
  gazeY = 0;
  /** Pupil size factor. */
  pupil = 1;
  brows: BrowStyle = "bold";
  mouth: MouthStyle = "smile";
  /** 0..1 jaw opening for `open`, `talk`, `o` and `grin`. */
  mouthOpen = 0;
  blush = 0;
  /** 0..1 opacity of the worried sweat drop. */
  sweat = 0;
  /** 0..1 opacity of the dizzy stars and their orbit angle. */
  stars = 0;
  starAngle = 0;

  reset(): this {
    this.yaw = 0;
    this.pitch = 0;
    this.squash = 1;
    this.bob = 0;
    this.headYaw = 0;
    this.headPitch = 0;
    this.headRoll = 0;
    this.armL.set(0.12, 0.3);
    this.armR.set(0.12, 0.3);
    this.legL.set(0, 0);
    this.legR.set(0, 0);
    this.dangle = false;
    this.earL = 0;
    this.earR = 0;
    this.hornL = 0;
    this.hornR = 0;
    this.tailWag = 0;
    this.tailWhip = 0;
    this.tailLift = -0.6;
    this.eyeOpen = 1;
    this.eyeStyle = "open";
    this.gazeX = 0;
    this.gazeY = 0;
    this.pupil = 1;
    this.brows = "bold";
    this.mouth = "smile";
    this.mouthOpen = 0;
    this.blush = 0;
    this.sweat = 0;
    this.stars = 0;
    this.starAngle = 0;
    return this;
  }
}

/** Where and how large the pose is drawn, in canvas CSS px (y down). */
export class BullPlacement {
  /** Screen position of the roll pivot (the middle of the collision box). */
  x = 0;
  y = 0;
  /** CSS px per model unit. */
  scale = 1;
  /** Spin in the screen plane (tumbling, hanging), radians, counter-clockwise. */
  roll = 0;
}

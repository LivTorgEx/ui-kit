import type { MascotMobility } from "../engine/world";

/** Bull's real size: 0.45 m from the hooves to the horn tips (a plush bull). */
export const BULL_HEIGHT = 0.45;
/** The model is built in units of the concept sheet: 212 units from the hooves to the tips. */
export const MODEL_HEIGHT_UNITS = 212;
/** Metres per model unit. */
export const UNIT = BULL_HEIGHT / MODEL_HEIGHT_UNITS;

/** Default on-screen height, CSS px; the scale follows from the real size. */
export const BULL_DEFAULT_HEIGHT_PX = 150;
/** The art is tuned for these on-screen heights. */
export const BULL_MIN_HEIGHT_PX = 120;
export const BULL_MAX_HEIGHT_PX = 240;

/** Model height of the hoof soles (the hooves sink below the leg ends), units. */
export const SOLE_UNITS = -5.4;
/** Model height of the body root, where rolls turn around (the scene's pivot), units. */
export const ROOT_UNITS = 88;
/** Model height of the top of the head, units. */
export const HEAD_TOP_UNITS = 182;

/** Half width of the standing body (hoof to hoof with the arms down), m. */
export const BULL_HALF_WIDTH = 46 * UNIT;
/** Soles to the top of the head (the collision box of the upright pose), m. */
export const BOX_HEIGHT = (HEAD_TOP_UNITS - SOLE_UNITS) * UNIT;
/** The body root above the soles, m. */
export const ROOT_HEIGHT = (ROOT_UNITS - SOLE_UNITS) * UNIT;
/** Root to the horn tips, m. */
export const ROOT_TO_TOP = BULL_HEIGHT - ROOT_HEIGHT;

/**
 * Thrown, the body flies, bounces and rolls as an ellipse around the root (the horns stick out
 * of it as round ends): half its width across and half its height along the body, m. On a
 * surface the limbs and ears fold in: the width covers the head and the folded hooves.
 */
export const TUMBLE_HALF_WIDTH = 0.11;
export const TUMBLE_HALF_HEIGHT = 0.2;
/** Impacts slower than this do not bounce (resting contact), m/s. */
export const BOUNCE_SPEED = 0.6;
/** Bounce of a thrown body (fur and fat), and the friction against walls and cards. */
export const RESTITUTION = 0.38;
export const FRICTION = 0.7;
/** Radius of gyration about the root (tumbling, hanging from the pointer), m. */
export const GYRATION = 0.12;
/** Swing damping while held, 1/s. */
export const HELD_DAMPING = 1.8;
/** Releases faster than this are throws (tumble); slower ones drop onto the hooves, m/s. */
export const THROW_SPEED = 1.5;

/** Walking and running speeds, m/s. */
export const WALK_SPEED = 0.45;
export const RUN_SPEED = 1.25;
/** Goals farther than this are run to, m. */
export const RUN_DISTANCE = 1.1;
/** Top speed and acceleration of an element Bull rides to its place, m/s and m/s². */
export const CARRY_SPEED = 0.5;
export const CARRY_ACCEL = 1.2;
/** Ground acceleration of the hooves, m/s². */
export const GROUND_ACCEL = 5;
/** A hoof may overhang the support edge by this fraction of the half width before it falls. */
export const OVERHANG = 0.5;

/**
 * What Bull climbs: small steps, standing jumps up to 1.4 m (about three body heights) and
 * 1.8 m across. No thrusters.
 */
export const BULL_MOBILITY: MascotMobility = {
  stepHeight: 0.05,
  jumpHeight: 1.4,
  boostHeight: 0,
  jumpDistance: 1.8,
};
/**
 * Apex of a planned jump above the higher end: at least `JUMP_APEX`, and `JUMP_ARC` of the
 * distance across (a long leap arcs high instead of skimming flat and fast), m.
 */
export const JUMP_APEX = 0.12;
export const JUMP_ARC = 0.25;
/** Apex of a step off a ledge, m. */
export const STEP_APEX = 0.03;
/** Crouch before a jump (anticipation) and before stepping off a ledge, s. */
export const CROUCH_TIME = 0.15;
export const DROP_CROUCH_TIME = 0.08;
/**
 * A hop lands at most this far across from its take-off: a jump onto the near part of a top
 * (it walks on from there), a step off a ledge just in front of it, m. Farther landings are
 * jumps, at most `jumpDistance` across.
 */
export const JUMP_REACH = 0.6;
export const DROP_REACH = 0.35;
/** A hop lands at least this far in from the ends of the top it lands on, m. */
export const LAND_INSET = 0.15;
/** Room kept between the horn tips and the viewport top: a top with less carries nobody, m. */
export const HEADROOM = 0.02;
/** Route planning: a hop costs as much as this many seconds of running. */
export const HOP_COST = 0.8;
/** Landings faster than this kick up dust, m/s. */
export const DUST_SPEED = 1.6;
/** Planned jumps in one command before it gives up. */
export const MAX_JUMPS = 10;

/** No progress toward the current hop for this long is a stall: re-plan, then give up. */
export const STALL_SECONDS = 1.4;
export const MAX_STALLS = 2;
/** Progress smaller than this does not count against a stall, m. */
export const STALL_PROGRESS = 0.02;

/** Hoof reach above the support while standing: lowest and highest comfortable point, m. */
export const REACH_LOW = 0.03;
export const REACH_HIGH = 0.26;
/** Hooves on an element edge while moving it: forward of the root, m. */
export const HAND_FORWARD = 0.14;
/** Free room kept between Bull and walls or element edges at a goal, m. */
export const SPOT_MARGIN = 0.04;
/** Pointing works from up to this far, m. */
export const POINT_RANGE = 1.8;

/** Stomp of a press, from lift to landing, s; the press fires at `STOMP_HIT` of it. */
export const STOMP_TIME = 0.6;
export const STOMP_HIT = 0.56;
/** Butting an element from below: the horn tips go this far into it, m. */
export const BUTT_DEPTH = 0.03;
/** The horn tips stand this far either side of the body's centre line, m. */
export const CANDLE_TIP_X = 57 * UNIT;
/** Getting up after a throw, then the dizzy spell after a hard one, s. */
export const GETUP_TIME = 0.5;
export const DIZZY_TIME = 1.1;
/** Stretch when waking from standby, s. */
export const WAKE_TIME = 0.8;
/** Hops while celebrating: height (m) and period (s). */
export const CELEBRATE_HOP = 0.22;
export const CELEBRATE_PERIOD = 1.05;

/**
 * Accelerations are scaled by this before they drive the secondary-motion springs (ears, horns,
 * tail, lean), which were tuned on screen pixels of a 0.45 m tall body.
 */
export const SPRING_FEEL = 293;

/** Shoulders and eyes relative to the root, m (pointing and looking start there). */
export const SHOULDER_ABOVE_ROOT = (72 - ROOT_UNITS) * UNIT;
export const EYES_ABOVE_ROOT = (136 - ROOT_UNITS) * UNIT;
/** Sitting on an edge, the body rests on it: the root is lowered by the hoof sink, m. */
export const SIT_SINK = -SOLE_UNITS * UNIT;
/** The contact shadow is gone this high above the surface, m. */
export const SHADOW_FADE = 0.8;

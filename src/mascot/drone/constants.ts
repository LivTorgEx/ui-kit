/*
 * The trading drone in SI units. Every number here is a physical size, mass or rate; the screen
 * scale follows from the drone's real diameter.
 */

/** Real diameter of the drone sphere, m. */
export const DRONE_DIAMETER = 0.32;
export const DRONE_RADIUS = DRONE_DIAMETER / 2;

/** On-screen diameter of the sphere, CSS px: it rests in the menu's home slot. */
export const DRONE_SCREEN_DIAMETER_PX = 54;

/** World scale: CSS px per metre, from the real diameter (168.75 px/m). */
export const DRONE_PX_PER_METER = DRONE_SCREEN_DIAMETER_PX / DRONE_DIAMETER;

/** Mass of the drone (shell, ring, four motor pods, battery), kg. */
export const DRONE_MASS = 1.2;

/** Moment of inertia about the view axis: a solid sphere, 2/5·m·r², kg·m². */
export const DRONE_INERTIA = 0.4 * DRONE_MASS * DRONE_RADIUS * DRONE_RADIUS;

/** Sea-level air density, kg/m³, and the drag coefficient of a sphere. */
const AIR_DENSITY = 1.225;
const SPHERE_DRAG_COEFFICIENT = 0.47;

/** Quadratic drag factor ½·ρ·Cd·A, kg/m: F = −k·|v|·v. */
export const DRAG_FACTOR =
  0.5 * AIR_DENSITY * SPHERE_DRAG_COEFFICIENT * Math.PI * DRONE_RADIUS * DRONE_RADIUS;

/** Rotational air damping of the spinning shell, N·m·s (linear) and N·m·s² (quadratic). */
export const SPIN_DAMPING = 0.0004;
export const SPIN_DRAG = 0.00006;

/** Bounce of the polymer shell on a hard surface (normal speed kept). */
export const RESTITUTION = 0.45;

/** Normal speeds below this, m/s, do not bounce (resting contact). */
export const REST_SPEED = 0.12;

/** Coulomb friction of the shell on the page elements. */
export const FRICTION = 0.5;

/** Rolling resistance while resting on a surface, 1/s (spin and slide decay). */
export const ROLLING_DECAY = 2.5;

/** Collision radius: the sphere plus the equator ring, m. */
export const COLLISION_RADIUS = 0.165;

/*
 * Thrust. Four pods sit on the equator ring at ±45° from the view axis; in the plane of the
 * screen they act as a left pair and a right pair at the moment arm `POD_ARM`.
 */

/** Height of the equator ring and the pods below the sphere centre, m (the face sits above). */
export const RING_Y = -0.032;

/** Distance of a pod centre from the drone axis, m. */
export const POD_RADIUS = 0.19;

/** Moment arm of each pod pair about the view axis, m (POD_RADIUS · cos 45°). */
export const POD_ARM = POD_RADIUS * Math.SQRT1_2;

/** Thrust-to-weight ratio of all four motors at full power. */
export const THRUST_TO_WEIGHT = 2.4;

/** Most thrust of one pod pair, N. */
export const PAIR_MAX_THRUST = (THRUST_TO_WEIGHT * DRONE_MASS * 9.81) / 2;

/** Idle thrust of one pod pair while armed, N (keeps the props spinning). */
export const PAIR_IDLE_THRUST = 0.02 * DRONE_MASS * 9.81;

/** First-order motor response time, s. */
export const MOTOR_TIME = 0.035;

/** Spin-up and spin-down of the motor power after a reboot or a landing, s. */
export const SPIN_UP_TIME = 0.25;
export const SPIN_DOWN_TIME = 0.45;

/** Steepest tilt the attitude loop commands while flying, rad (about 31°). */
export const MAX_TILT = 0.55;

/*
 * Flight controller: a cascaded P-P position loop (a PD law near the goal) with hover-thrust
 * feed-forward, then a PD attitude loop. Gains are per second (position) and per second squared
 * (attitude); the horizontal axis is tuned overdamped because it acts through the tilt.
 */
export const POSITION_GAIN = 2.2;
export const VELOCITY_GAIN = 9;
export const VERTICAL_POSITION_GAIN = 2.6;
export const VERTICAL_VELOCITY_GAIN = 9.5;
export const ATTITUDE_GAIN = 220;
export const ATTITUDE_DAMPING = 28;

/** Acceleration limits of the position loop, m/s². */
export const MAX_ACCEL = 5;
export const MAX_CLIMB_ACCEL = 7;
export const MAX_SINK_ACCEL = 5;

/** Cruise speeds, m/s. */
export const CRUISE_SPEED = 1.5;
export const FAST_SPEED = 2.4;
export const CARRY_SPEED = 0.8;
/** Lag of a carried drone behind the pointer (home-mode drag), s. */
export const CARRY_LAG = 0.04;
export const LAND_SPEED = 0.32;

/** After a throw the motors stay cut this long, s; a gentle drop reboots sooner. */
export const THROW_CUT_TIME = 0.6;
export const DROP_CUT_TIME = 0.15;

/** Release speeds above this count as a throw, m/s (the core's throw threshold). */
export const THROW_SPEED = 1.5;

/*
 * Pointer spring of a grab: a stiff spring-damper between the pointer and the grabbed point, so
 * the drone hangs from that point and swings like a physical pendulum.
 */
export const GRAB_STIFFNESS = 320;
export const GRAB_DAMPING = 16;

/*
 * Tractor beam: a spring-damper between the beam anchor and the carried element (a virtual mass
 * on the page plane, no gravity), critically damped relative to the drone.
 */
export const CARGO_MASS = 0.6;
export const TRACTOR_STIFFNESS = 45;
export const TRACTOR_DAMPING = 2 * Math.sqrt(TRACTOR_STIFFNESS * CARGO_MASS);
/** Drag of the page on the carried element, N·s/m. */
export const CARGO_DRAG = 1;
/** Gap between the projector lens and the carried element's near edge, m. */
export const TRACTOR_GAP = 0.12;
/** Beam engage and release ramps, s. */
export const TRACTOR_RAMP = 0.25;

/*
 * Stand-off distances.
 */

/** Gap between the sphere and an element top while hovering over it, m. */
export const HOVER_CLEARANCE = 0.07;
/** Distance from the drone centre to the point it aims the pointer beam at, m. */
export const POINT_STANDOFF = 0.36;
/** Distance from the drone centre to a pressed element's near edge, m. */
export const PRESS_STANDOFF = 0.27;
/** Clearance kept between a stopped drone and secret elements, m (it may fly past them). */
export const SECRET_MARGIN = 0.06;
/**
 * Footprint of the resting drone, kept off every registered element: half its width (the pods
 * at their widest yaw), and its reach below and above the centre while hovering (lens and cap,
 * plus the mood offsets and the bob) and while landed (the shell on the surface), m.
 */
export const REST_HALF_WIDTH = POD_RADIUS + 0.01;
export const HOVER_REACH_DOWN = 0.21;
export const HOVER_REACH_UP = 0.21;
export const LANDED_REACH_UP = 0.17;
/** Gap kept between the resting footprint and registered elements, m. */
export const REST_GAP = 0.012;
/** The drone as the core sees it (park spots, the wake radius, rest checks): half width, height, m. */
export const DRONE_HALF_WIDTH = POD_RADIUS + 0.03;
export const DRONE_HEIGHT = 2 * DRONE_RADIUS + HOVER_CLEARANCE;
/** The speech bubble points at this height above the sphere centre, m. */
export const ANCHOR_ABOVE_CENTRE = DRONE_RADIUS + 0.015;
/** An idle visit flies at least this far, when the element leaves room for it, m. */
export const WANDER_MIN_HOP = 0.6;
/** Margin kept to the viewport edges, m. */
export const EDGE_MARGIN = 0.04;
/** Gap between the docked (reduced-motion) sphere and the viewport's right edge, m. */
export const DOCK_INSET = 0.3;
/** Arrival tolerance for a flight goal: position, m, and speed, m/s. */
export const ARRIVE_DISTANCE = 0.025;
export const ARRIVE_SPEED = 0.12;

/** Idle hover bob amplitude, m, and frequency, Hz. */
export const BOB_AMPLITUDE = 0.004;
export const BOB_FREQUENCY = 0.3;
/** Idle hover height with the mood: up on profit (celebrate), down at risk (worried), m. */
export const CELEBRATE_LIFT = 0.05;
export const WORRIED_SINK = 0.03;

/*
 * View.
 */

/** Half size of the square canvas around the drone, m (room for the beam, chart and cone). */
export const VIEW_HALF = 0.72;

/** The camera looks down on the drone by this pitch, rad (12°). */
export const CAMERA_PITCH = 0.2094;

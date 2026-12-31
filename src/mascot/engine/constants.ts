/** Standard gravity, m/s². */
export const GRAVITY = 9.81;

/** Fixed physics step, seconds. Bodies always integrate with exactly this step. */
export const FIXED_DT = 1 / 120;

/** Most fixed steps per rendered frame; a longer stall drops the backlog instead of spiralling. */
export const MAX_SUBSTEPS = 10;

/** Longest frame gap the loop integrates (a debugger pause or a slow tab is not simulated). */
export const MAX_FRAME_SECONDS = 0.25;

/** Render rate while the body rests in standby (headset dimmed, nothing moves). */
export const STANDBY_FPS = 15;

/** Render rate while the body stands still with nothing to do (idle micro-motion only). */
export const RESTING_FPS = 30;

/** Home mode: render rate while the body flies (a command); at rest it renders at `STANDBY_FPS`. */
export const HOME_FLIGHT_FPS = 30;

/** Timer rate in the docked still pose (reduced motion, fallback): only timers advance. */
export const DOCKED_FPS = 10;

/** Device-pixel-ratio cap for mascot canvases. */
export const MAX_DPR = 1.75;

/** Pointer samples older than this do not count toward the throw velocity, ms. */
export const THROW_WINDOW_MS = 90;

/** A press that moves less than this, px, and ends sooner than `POKE_MS` is a poke. */
export const POKE_SLOP_PX = 5;
export const POKE_MS = 280;

/** A press held this long without moving becomes a grab, ms. */
export const GRAB_HOLD_MS = 170;

/** Clicks this soon after a grab or poke ends are swallowed, ms. */
export const CLICK_SUPPRESS_MS = 400;

/** Throws faster than this, CSS px/s, are clamped (a flick at 120 Hz sampling is noisy). */
export const MAX_THROW_PX_PER_S = 4200;

/** Quiet seconds before the mascot wanders to another element (randomised up to twice). */
export const WANDER_AFTER = 7;

/** Quiet seconds before the mascot goes to standby on its own. */
export const STANDBY_AFTER = 45;

/** A pointer this close to the mascot, px, wakes it from its own standby. */
export const WAKE_RADIUS_PX = 110;

/** Cached element rects are re-read this often even without a layout event, seconds. */
export const REMEASURE_SECONDS = 0.5;

/** Rest spots keep the body this far off controls and secret elements, px. */
export const REST_MARGIN_PX = 6;

/** The bubble a resting mascot may show, px (the Standby bubble measures 129×58). */
export const REST_BUBBLE_WIDTH_PX = 136;
export const REST_BUBBLE_HEIGHT_PX = 58;

/** A quiet body at rest is checked this often for covering a control, seconds. */
export const REST_CHECK_SECONDS = 0.25;

/** A body resting over a control wanders off this soon, seconds (once per still spell). */
export const NUDGE_WANDER_SECONDS = 1.2;

/**
 * Home mode, on `MascotStage`: a mouse or pen resting this long on the mascot opens its menu, ms
 * (the kit `Tooltip` delay, so a passing pointer opens nothing).
 */
export const MASCOT_HOVER_MENU_MS = 300;

/** Home mode: a press held this long without moving opens the menu instead of a click, ms. */
export const MASCOT_LONG_PRESS_MS = 500;

/** Home mode: a press that moves this far, px, before `MASCOT_LONG_PRESS_MS` drags the mascot. */
export const MASCOT_DRAG_SLOP_PX = 5;

/** Home mode: room kept between the resting mascot and the edges of its area, px. */
export const HOME_EDGE_PX = 4;

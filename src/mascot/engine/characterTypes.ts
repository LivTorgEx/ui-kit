import type { Aabb } from "./geometry";
import type { MascotWaitStatus } from "./simTimers";
import type { MascotTokens } from "./tokens";
import type { MascotPoint, MascotRefusal, MascotRendererKind, MascotState, Rect } from "./types";
import type { MascotWorld } from "./world";

/*
 * The contract between the shared core and one mascot (a body plus a renderer).
 *
 * Units: everything a character sees is SI in world space (metres, seconds, kilograms; y up,
 * origin at the viewport's bottom-left), except `hitTest` and `anchor`, which speak viewport CSS
 * pixels because they serve the DOM. `host.world` converts both ways.
 */

/** What `perform` resolves with: done, or why the body could not do it. */
export type MascotStepStatus = "done" | MascotRefusal;

/** The registered element an action is about (already validated by the core). */
export interface MascotActionTarget {
  readonly id: string;
  /** Secret elements are only ever pointed at or walked beside, never touched or stood on. */
  readonly secret: boolean;
}

/**
 * What the body is asked to do. The core has already refused unknown, secret, non-pressable,
 * non-draggable and offscreen targets, so `perform` only decides how to move and whether the
 * place is reachable. `wander` walks and `standby` are the core's own idle behaviour. In home mode
 * (`MascotSignals.home`) `park` flies back to the rest point and `standby` stays where it rests.
 */
export type MascotAction =
  | {
      readonly kind: "walkTo";
      readonly target: MascotActionTarget;
      readonly source: "command" | "wander";
    }
  | { readonly kind: "pointAt"; readonly target: MascotActionTarget }
  | { readonly kind: "press"; readonly target: MascotActionTarget }
  | {
      readonly kind: "drag";
      readonly target: MascotActionTarget;
      readonly drag: MascotDragHandle;
    }
  | { readonly kind: "park" }
  | { readonly kind: "standby" };

/**
 * The element being moved by `drag`. The body moves it with `setOffset` (a temporary CSS
 * translate, written once per frame); the core commits it to the app (`onDragEnd`) when the task
 * ends `done` or is interrupted, and puts it back when the task fails or the mascot unmounts.
 */
export interface MascotDragHandle {
  readonly targetId: string;
  /** Element centre at its layout position, world metres. */
  readonly startX: number;
  readonly startY: number;
  /** Element-centre goal, world metres (clamped so the element stays in the viewport). */
  readonly goalX: number;
  readonly goalY: number;
  /** Current offset of the element centre from the start, world metres (y up). */
  readonly offsetX: number;
  readonly offsetY: number;
  setOffset(dx: number, dy: number): void;
  /** Distance from the element's current centre to the goal, metres. */
  remaining(): number;
}

/**
 * One running action. Every wait runs in simulated time (it ends on a fixed step) and resolves
 * `interrupted` the moment the task is cancelled (a new command, a grab, unmount), so a
 * `perform` written as a sequence of awaits always unwinds. Never wait on anything else.
 */
export interface MascotTask {
  readonly id: number;
  readonly action: MascotAction;
  readonly cancelled: boolean;
  wait(seconds: number): Promise<MascotWaitStatus>;
  /** `done` on the first step where `done()` holds; `timeout` after `timeoutSeconds`. */
  until(done: () => boolean, timeoutSeconds: number): Promise<MascotWaitStatus>;
  /** Runs once when the task is cancelled (clear goals, let go of the element). */
  onCancel(listener: () => void): void;
  /** Live world box of the action target, drag offset included; false when it went away. */
  targetBounds(out: Aabb): boolean;
  /** Fires the target's `onPress` once (never for a secret one); true when it fired. */
  press(): boolean;
}

/** A grabbed point of the silhouette. */
export interface MascotHit {
  /** Character-defined body part (segment, rigid body) index. */
  part: number;
  /** The grabbed point in the part's local frame, metres: the body is pinned exactly there. */
  localX: number;
  localY: number;
  /** The grabbed point in world metres. */
  worldX: number;
  worldY: number;
}

export function createHit(): MascotHit {
  return { part: 0, localX: 0, localY: 0, worldX: 0, worldY: 0 };
}

/**
 * Where a body is: the footprint centre `x` and its lowest point `y` (world metres), and the
 * support it stands on. The core checks the resting body against the page's controls with it.
 */
export interface MascotPlacement {
  x: number;
  y: number;
  /** Standing on `supportId` (null: the viewport floor); else in the air, held or tumbling. */
  grounded: boolean;
  supportId: string | null;
}

export function createPlacement(): MascotPlacement {
  return { x: 0, y: 0, grounded: false, supportId: null };
}

/** What the app and the core want right now; read it every step. */
export interface MascotSignals {
  /** The state the app asked for. */
  readonly mood: MascotState;
  /** Show standby: the app asked for `sleep`, or the mascot was quiet long enough. */
  readonly standby: boolean;
  /** A speech bubble is up (or the app asked for `talking`). */
  readonly talking: boolean;
  /** The pointer holds the body. */
  readonly held: boolean;
  /** Docked still pose: no motion, commands resolve without moving. */
  readonly reducedMotion: boolean;
  /** Simulated seconds. */
  readonly time: number;
  /** Pointer position, world metres; valid once `pointerSeen`. */
  readonly pointerSeen: boolean;
  readonly pointerX: number;
  readonly pointerY: number;
  /** Centre of the current action target, world metres; valid while `attention`. */
  readonly attention: boolean;
  readonly attentionX: number;
  readonly attentionY: number;
  /**
   * Home mode: the body rests with its centre at (`restX`, `restY`), world metres, and never
   * picks a rest spot of its own. While `away` (after a command, until the app sends it home)
   * it stays where the command left it.
   */
  readonly home: boolean;
  readonly away: boolean;
  readonly restX: number;
  readonly restY: number;
  /**
   * Home mode: counts switches to another home button (a breakpoint change shows another one).
   * On a new count the body is at the new rest point at once, as after a reload, standby too.
   */
  readonly homeSwitch: number;
}

/** Renderer counters for the stats readout. */
export interface MascotRenderStats {
  gpuMs: number | null;
  pixels: number;
  drawCalls: number | null;
}

/** What the core gives a character. */
export interface MascotHost {
  /** Empty full-viewport fixed element for the character's canvas (pointer events are managed). */
  readonly layer: HTMLElement;
  readonly world: MascotWorld;
  readonly signals: MascotSignals;
  /** Kit colour tokens, updated in place on theme changes. */
  readonly tokens: MascotTokens;
  /** Increments whenever `tokens` changed. */
  readonly tokensVersion: number;
  /** Device-pixel ratio to render at (capped). */
  readonly pixelRatio: number;
  /** Report a lost (true) or restored (false) rendering context; the core docks meanwhile. */
  setContextLost(lost: boolean): void;
  /** Ask for one rendered frame while docked (reduced motion renders only on demand). */
  invalidate(): void;
}

/**
 * One mascot. The core calls, per animation frame: `step(FIXED_DT)` zero or more times, then
 * `interpolate(alpha)` and `render(frameSeconds)` once. Hot paths (`step`, `interpolate`,
 * `render`, `hitTest`) must not allocate.
 */
export interface MascotCharacter {
  readonly renderer: MascotRendererKind;
  /** CSS px per metre, from the character's real size; read every frame. */
  readonly pxPerMeter: number;
  /** Half width and height of the standing body, metres (park spots, wake radius). */
  readonly halfWidth: number;
  readonly height: number;
  /** One fixed physics step of exactly `dt` seconds (read `host.signals`, drive the task goals). */
  step(dt: number): void;
  /** Blend the previous and current physics states into the render pose (alpha 0..1). */
  interpolate(alpha: number): void;
  /** Draw the interpolated pose; resize the canvas when `host.world` viewport size changed. */
  render(frameSeconds: number): void;
  /** Silhouette test at a viewport point (CSS px); fills `out` with the grabbed body point. */
  hitTest(x: number, y: number, out: MascotHit): boolean;
  /** Where the speech bubble points (top of the head), viewport CSS px. */
  anchor(out: MascotPoint): void;
  /** Runs one action; see `MascotTask`. Resolve with "unreachable" when it cannot get there. */
  perform(task: MascotTask): Promise<MascotStepStatus>;
  /** False while held, thrown or getting up: commands wait until it can act. */
  canAct(): boolean;
  /** The pointer grabbed `hit`; pin the body there. `x`, `y`: pointer, world metres. */
  grab(hit: MascotHit, x: number, y: number): void;
  moveGrab(x: number, y: number): void;
  /** Let go with the pointer's velocity (m/s, y up): a fast one is a throw. */
  release(vx: number, vy: number): void;
  /** A quick click on the silhouette; returns a short line to say, or null. */
  poke(hit: MascotHit): string | null;
  /** A command touching a secret element was refused: show it (head shake, hand up). */
  refuse(targetId: string): void;
  /** At rest (standing still or in standby): the loop may render at a lower rate. */
  isResting(): boolean;
  /** Reduced motion on: show the docked still pose and stop moving. */
  setReducedMotion(reduced: boolean): void;
  readStats(out: MascotRenderStats): void;
  /** Free the canvas, GPU resources and listeners. */
  dispose(): void;
  /** Optional: where the body is now (see `MascotPlacement`). */
  readPlacement?(out: MascotPlacement): void;
  /**
   * Optional: the drawn body's box now, viewport CSS px (the interpolated pose). Home mode keeps
   * the stage's pointer handle on it and anchors the app's surfaces to it. Without it the core
   * uses `anchor` with `halfWidth` and `height`.
   */
  readBounds?(out: Rect): void;
}

/**
 * A pluggable mascot for `MascotProvider`. Keep one object per mascot (module level): another
 * identity is another mascot, and the provider replaces the shown one with it.
 */
export interface MascotDefinition {
  readonly id: string;
  readonly label: string;
  /** World scale before `create` runs (the character's `pxPerMeter` takes over afterwards). */
  readonly pxPerMeter: number;
  /** Builds the character in `host.layer`; null when its renderer is unavailable (fallback). */
  create(host: MascotHost): MascotCharacter | null;
}

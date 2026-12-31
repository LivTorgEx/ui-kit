/** Mood the app asks the mascot to show. */
export type MascotState =
  | "idle"
  | "thinking"
  | "talking"
  | "pointing"
  | "celebrate"
  | "worried"
  | "sleep";

export const MASCOT_STATES: readonly MascotState[] = [
  "idle",
  "thinking",
  "talking",
  "pointing",
  "celebrate",
  "worried",
  "sleep",
];

/**
 * `home`: the app's assistant. The mascot rests at its home slot (`MascotHome`) or at the spot the
 * user dragged it to, and only leaves it for a command. The user drags, clicks and opens the menu
 * on `MascotStage`; there is no wandering, poking, grabbing or throwing, and clicks on the page
 * are never swallowed. `free`: the physics playground of the prototypes (wander, poke, grab,
 * throw; the pointer grabs the silhouette anywhere on the page).
 */
export type MascotMode = "home" | "free";

/** A point in viewport CSS pixels. */
export interface MascotPoint {
  x: number;
  y: number;
}

/**
 * Where the user left the mascot: fractions (0..1) of the viewport inside the app's fixed bars
 * (`OverlayInsetsProvider`), so the spot keeps its place when the window size changes. The
 * mascot stays fully inside that area.
 */
export interface MascotSpot {
  x: number;
  y: number;
}

/** Axis-aligned rectangle in viewport CSS pixels. */
export interface Rect {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

/** Where a dragged element ended: its new top-left corner (viewport px) and the move delta. */
export interface MascotDragEnd {
  x: number;
  y: number;
  dx: number;
  dy: number;
}

/** What the app tells the mascot about an element it registers (`useMascotTarget`). */
export interface MascotTargetOptions {
  /** A human name of the element, for the app's guide and announcements. */
  label?: string;
  /**
   * Only the user may touch it, such as a key or a password field: the mascot points at it from
   * beside it and never stands in front of it.
   */
  secret?: boolean;
}

/**
 * What the prototypes' playground may also do with a registered element: press it and move it.
 * The app's mascot never presses or moves page elements.
 */
export interface MascotTargetBehaviour extends MascotTargetOptions {
  /** Called when the mascot presses the element. Without it, `press` refuses the element. */
  onPress?: () => void;
  /** The mascot may move the element with `drag`; the app commits the move in `onDragEnd`. */
  draggable?: boolean;
  onDragEnd?: (end: MascotDragEnd) => void;
}

/** A registered element, as `useMascot().getTarget` returns it. */
export interface MascotTargetInfo {
  readonly element: HTMLElement;
  readonly label: string | null;
  readonly secret: boolean;
}

export type MascotRefusal =
  | "unknown-target"
  | "secret-target"
  | "not-pressable"
  | "not-draggable"
  | "offscreen"
  | "unreachable"
  | "interrupted";

export type MascotCommandResult = { ok: true } | { ok: false; reason: MascotRefusal };

/** A drag destination: a registered target id (its centre) or a viewport point (the new centre). */
export type MascotDragDestination = string | MascotPoint;

/** How the mascot is drawn; `fallback` means it is not drawn (no WebGL, lost context, hidden). */
export type MascotRendererKind = "webgl2" | "three" | "canvas2d" | "svg" | "fallback";

export interface MascotStats {
  renderer: MascotRendererKind;
  reducedMotion: boolean;
  contextLost: boolean;
  /** Average interval between animation frames (the page's frame cadence), ms. */
  frameMs: number;
  /** 95th percentile of the frame interval over the last 240 frames, ms. */
  frameP95Ms: number;
  /** Average main-thread time spent in the mascot per rendered frame (physics, pose, draw). */
  cpuMs: number;
  /** 95th percentile of the mascot's main-thread time over the last 240 rendered frames, ms. */
  cpuP95Ms: number;
  /** GPU time of the mascot draw, null when the renderer cannot measure it. */
  gpuMs: number | null;
  /** Rendered canvas pixels (device pixels). */
  pixels: number;
  /** Draw calls of the last frame, null when the renderer does not count them. */
  drawCalls: number | null;
  /** The loop renders below the display rate (resting, standby, docked). */
  throttled: boolean;
  /** The loop is stopped (hidden tab). */
  paused: boolean;
  /** Times the page's controls were measured since the mascot mounted (home mode: only away). */
  controlScans: number;
}

export type MascotCommandName =
  | "walkTo"
  | "pointAt"
  | "pointAtRect"
  | "press"
  | "drag"
  | "say"
  | "park"
  | "goHome";

/** The app's command API (`useMascot`). Each command resolves once with its result. */
export interface MascotApi {
  /**
   * Flies within reach of the element and points at it, also a secret one; it stays there until
   * `goHome` or the next command.
   */
  pointAt(targetId: string): Promise<MascotCommandResult>;
  /**
   * `pointAt` for a place that is no element of its own, such as a chart point or a drawing:
   * `getRect` gives it in viewport px. It is read again every frame while the command runs, so
   * the beam follows scrolling and zooming; null keeps the last place. A place that is off
   * screen (or null) when the command starts resolves `offscreen`. `hint` describes the place
   * as `useMascotTarget` options describe an element (`secret`: pointed at from beside it, the
   * beam stops at its edge). Its command events name it `mascot-rect:<n>`.
   */
  pointAtRect(getRect: () => Rect | null, hint?: MascotTargetOptions): Promise<MascotCommandResult>;
  /** Flies back to where it rests: the home slot, or the spot the user dragged it to. */
  goHome(): Promise<MascotCommandResult>;
  /** The element registered under `targetId`, null when none is. */
  getTarget(targetId: string): MascotTargetInfo | null;
  getStats(): MascotStats;
}

/**
 * The prototypes' full command API: the app's commands plus walking, pressing, dragging and the
 * speech bubble.
 */
export interface MascotPlaygroundApi extends MascotApi {
  /** Goes onto the element, or beside it when it is secret or has no room above. */
  walkTo(targetId: string): Promise<MascotCommandResult>;
  /** Presses the element (its `onPress`); refuses secret and non-pressable elements. */
  press(targetId: string): Promise<MascotCommandResult>;
  /** Moves a draggable element; the app commits the move in `onDragEnd`. */
  drag(targetId: string, to: MascotDragDestination): Promise<MascotCommandResult>;
  /** Goes to a free bottom corner and stays there (home mode: flies home, as `goHome`). */
  park(): Promise<MascotCommandResult>;
  /** Shows a speech bubble beside the mascot (free mode); it runs beside the movement commands. */
  say(text: string): Promise<MascotCommandResult>;
}

/**
 * `replace`: a new movement command interrupts the running one (it resolves `interrupted`).
 * `queue`: movement commands run one after another. In both modes a grab or a drag interrupts
 * everything, and commands issued while the body cannot act (held, thrown, getting up) wait for it.
 */
export type MascotCommandMode = "replace" | "queue";

/** Things that happened, for app logs and analytics. */
export type MascotEvent =
  | {
      type: "command";
      command: MascotCommandName;
      targetId: string | null;
      result: MascotCommandResult;
    }
  | { type: "press"; targetId: string }
  | { type: "drag-end"; targetId: string; end: MascotDragEnd }
  | { type: "refused"; targetId: string; reason: MascotRefusal }
  | { type: "grab" }
  | { type: "throw"; speed: number }
  | { type: "poke" }
  | { type: "standby"; on: boolean };

/** Every text the kit's mascot shows; the app passes them in its language. */
export interface MascotLabels {
  /** Status tag of a `say` line, for example "Assistant". */
  speech: string;
  /** Status tag of a warning line, for example "Alert". */
  alert: string;
  /** Status tag and line of the thinking bubble (free mode), for example "Analyzing". */
  thought: string;
  thinking: string;
  /** Status tag and line of the standby bubble (free mode), for example "Standby". */
  standby: string;
  standbyLine: string;
  /** Said when a command would touch a secret element (free mode). */
  secretRefused: string;
}

/** The count on the home button: `attention` when something waits for the user (a confirm). */
export interface MascotBadge {
  count: number;
  attention: boolean;
}

/** How the menu was opened on the mascot. */
export type MascotMenuSource = "hover" | "context" | "long_press";

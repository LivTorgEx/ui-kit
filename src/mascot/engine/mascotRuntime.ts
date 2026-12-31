import { placeBubble } from "./bubblePlacement";
import {
  createHit,
  createPlacement,
  type MascotAction,
  type MascotCharacter,
  type MascotDefinition,
  type MascotHit,
  type MascotHost,
  type MascotRenderStats,
  type MascotSignals,
} from "./characterTypes";
import {
  MascotCommandController,
  type MascotCommand,
  type MascotControllerMode,
} from "./commandController";
import {
  DOCKED_FPS,
  HOME_EDGE_PX,
  HOME_FLIGHT_FPS,
  MAX_DPR,
  NUDGE_WANDER_SECONDS,
  REMEASURE_SECONDS,
  REST_CHECK_SECONDS,
  RESTING_FPS,
  STANDBY_FPS,
  WAKE_RADIUS_PX,
} from "./constants";
import {
  browserFrameScheduler,
  FixedStepLoop,
  type FixedStepCallbacks,
  type FrameScheduler,
} from "./fixedStepLoop";
import { createAabb } from "./geometry";
import { IdleDirector } from "./idleDirector";
import { clamp } from "./math";
import { mascotCharacterStageVariants } from "../mascotVariants";
import { PointerGestures, type PointerGestureTarget } from "./pointerGestures";
import { SimTimers } from "./simTimers";
import { StageGestures, type StageGestureTarget } from "./stageGestures";
import type { SpotlightRect } from "../../components/Spotlight/spotlightPlacement";
import { createRect, TargetRegistry } from "./targetRegistry";
import { createTokens, readTokens } from "./tokens";
import type {
  MascotCommandMode,
  MascotCommandResult,
  MascotDragDestination,
  MascotEvent,
  MascotLabels,
  MascotMenuSource,
  MascotMode,
  MascotPlaygroundApi,
  MascotPoint,
  MascotSpot,
  MascotState,
  MascotStats,
  MascotTargetBehaviour,
  MascotTargetInfo,
  MascotTargetOptions,
  Rect,
} from "./types";
import { MascotUiStore, type MascotBubbleView } from "./uiStore";
import { createRestShape, MascotWorld } from "./world";

type Mutable<T> = { -readonly [K in keyof T]: T[K] };

/** Pointer state of the free-mode overlay, written to its `data-interaction`. */
type MascotInteraction = "idle" | "hover" | "dragging";

/** The app's handlers for gestures on `MascotStage` (home mode). */
export interface MascotStageHandlers {
  onActivate(): void;
  onMenu(point: MascotPoint, source: MascotMenuSource): void;
  onDragEnd(spot: MascotSpot): void;
  onHoverEnd(): void;
}

/** The app's handlers on `MascotProvider`. */
export interface MascotProviderHandlers {
  onRestSpotChange(spot: MascotSpot | null): void;
  onEvent(event: MascotEvent): void;
}

/** The viewport edges the app's fixed bars cover, px (see `OverlayInsetsProvider`). */
export interface MascotInsets {
  top?: number;
  right?: number;
  bottom?: number;
  left?: number;
}

export interface MascotRuntimeOptions {
  /** Runs the app's `onDragEnd` synchronously (the provider passes react-dom `flushSync`). */
  flush?: (commit: () => void) => void;
  random?: () => number;
  scheduler?: FrameScheduler;
  mode?: MascotMode;
  labels?: MascotLabels;
  restSpot?: MascotSpot | null;
  hidden?: boolean;
  definition?: MascotDefinition | null;
}

const ENGLISH_LABELS: MascotLabels = {
  speech: "Assistant",
  alert: "Alert",
  thought: "Analyzing",
  thinking: "Analyzing the market",
  standby: "Standby",
  standbyLine: "Standby",
  secretRefused: "That field is secret. I never touch it.",
};

const THEME_ATTRIBUTES = ["class", "style", "data-theme"];
const STANDBY_ACTION: MascotAction = { kind: "standby" };
/** A standby task that ended while standby is still on starts again after this, seconds. */
const STANDBY_RETRY = 2;
/** Half size of the mascot while nothing is drawn (the home button's anchor), px. */
const DEFAULT_HALF_PX = 28;
/** A body this close to its rest point after a command is back home, px. */
const HOME_ARRIVED_PX = 3;
const NO_RECT: SpotlightRect = { left: 0, top: 0, right: 0, bottom: 0 };
/** Target ids of the places `pointAtRect` registers for its command. */
const RECT_TARGET_PREFIX = "mascot-rect:";

function sameSpot(a: MascotSpot | null, b: MascotSpot | null): boolean {
  if (a === null || b === null) return a === b;
  return a.x === b.x && a.y === b.y;
}

function sameLabels(a: MascotLabels, b: MascotLabels): boolean {
  return (
    a.speech === b.speech &&
    a.alert === b.alert &&
    a.thought === b.thought &&
    a.thinking === b.thinking &&
    a.standby === b.standby &&
    a.standbyLine === b.standbyLine &&
    a.secretRefused === b.secretRefused
  );
}

/**
 * One mascot instance: target registry, SI world, fixed-step loop, command controller, idle
 * behaviour, pointer gestures and the overlay state, around a pluggable `MascotCharacter`.
 * The React provider owns one; `MascotStage` mounts it to the DOM, and everything is released on
 * unmount. In home mode it also keeps the rest point (the home slot or the user's spot), the
 * stage's pointer handle on the drawn body, and the anchor the app's surfaces sit beside.
 */
export class MascotRuntime
  implements MascotPlaygroundApi, FixedStepCallbacks, PointerGestureTarget, StageGestureTarget
{
  readonly registry = new TargetRegistry();
  readonly world = new MascotWorld();
  readonly timers = new SimTimers();
  readonly ui = new MascotUiStore();
  readonly tokens = createTokens();
  readonly controller: MascotCommandController;
  readonly loop: FixedStepLoop;
  readonly gestures: PointerGestures;
  readonly stageGestures: StageGestures;
  readonly signals: Mutable<MascotSignals> = {
    mood: "idle",
    standby: false,
    talking: false,
    held: false,
    reducedMotion: false,
    time: 0,
    pointerSeen: false,
    pointerX: 0,
    pointerY: 0,
    attention: false,
    attentionX: 0,
    attentionY: 0,
    home: true,
    away: false,
    restX: 0,
    restY: 0,
    homeSwitch: 0,
  };

  private readonly director: IdleDirector;
  private readonly random: () => number;
  private readonly flush: (commit: () => void) => void;
  private readonly scheduler: FrameScheduler;
  private mode: MascotMode;
  private labels: MascotLabels;
  private thinkingBubble: MascotBubbleView;
  private standbyBubble: MascotBubbleView;
  private character: MascotCharacter | null = null;
  /** The mascot to show (null until the app loaded it). */
  private definition: MascotDefinition | null;
  private hidden: boolean;
  private layer: HTMLElement | null = null;
  private stage: HTMLElement | null = null;
  /** The current character's own element inside the stage. */
  private characterStage: HTMLElement | null = null;
  /** Hosts of earlier characters are revoked: their reports (a released context) are ignored. */
  private hostGeneration = 0;
  private providerHandlers: MascotProviderHandlers | null = null;
  private stageHandlers: MascotStageHandlers | null = null;
  private mounted = false;
  private detachWindowGestures: (() => void) | null = null;
  private mediaReducedMotion = false;
  private reducedMotionOverride: boolean | null = null;
  private reducedMotion = false;
  private contextLost = false;
  private needsRender = true;
  private tokensSerial = 0;
  private remeasureIn = REMEASURE_SECONDS;
  private standbyRetryAt = 0;
  private hover = false;
  private hoverable = false;
  private interaction: MascotInteraction = "idle";
  private handleNode: HTMLElement | null = null;
  private handleX = Number.NaN;
  private handleY = Number.NaN;
  private restCheckIn = REST_CHECK_SECONDS;
  /**
   * Loop time a still body outside the idle state, resting over a control, walks off (see
   * `relocate`): NaN while none is due, +Infinity once it walked off this still spell.
   */
  private relocateAt = Number.NaN;
  private pointerPxX = 0;
  private pointerPxY = 0;
  private speechView: MascotBubbleView | null = null;
  private bubbleNode: HTMLElement | null = null;
  private bubbleMeasured = false;
  private bubbleW = 0;
  private bubbleH = 0;
  private bubbleX = Number.NaN;
  private bubbleY = Number.NaN;
  private controlScans = 0;
  /** Places `pointAtRect` registered so far (their target ids count up). */
  private rectTargets = 0;

  // Home mode.
  private restSpot: MascotSpot | null;
  private insets: MascotInsets = {};
  private away = false;
  /** Away from the rest point last frame: the page measuring runs only then. */
  private busy = false;
  private readonly homes: HTMLElement[] = [];
  private readonly homeRect = createRect();
  private homeFound = false;
  /** The home button shown last (null until one shows). */
  private shownHome: HTMLElement | null = null;
  private homeDirty = true;
  private homeRemeasureIn = REMEASURE_SECONDS;
  private homeObserver: ResizeObserver | null = null;
  private restPxX = Number.NaN;
  private restPxY = Number.NaN;
  private anchorRect: SpotlightRect = NO_RECT;
  private readonly anchorListeners = new Set<() => void>();
  /** The user drags the mascot on the stage. */
  private homeDrag = false;
  private dragOffsetX = 0;
  private dragOffsetY = 0;
  private stageHandle: HTMLElement | null = null;
  private detachStageHandle: (() => void) | null = null;
  private readonly stageBox = { x: Number.NaN, y: 0, w: 0, h: 0, shown: false };

  private readonly hitScratch: MascotHit = createHit();
  private readonly renderStats: MascotRenderStats = { gpuMs: null, pixels: 0, drawCalls: null };
  private readonly anchorPoint: MascotPoint = { x: 0, y: 0 };
  private readonly attentionBox = createAabb();
  private readonly bubbleCorner: MascotPoint = { x: 0, y: 0 };
  private readonly restPlacement = createPlacement();
  private readonly restShape = createRestShape();
  private readonly bounds = createRect();

  constructor(options: MascotRuntimeOptions = {}) {
    this.random = options.random ?? Math.random;
    this.flush = options.flush ?? ((commit) => commit());
    this.scheduler = options.scheduler ?? browserFrameScheduler();
    this.mode = options.mode ?? "home";
    this.signals.home = this.mode === "home";
    this.labels = options.labels ?? ENGLISH_LABELS;
    this.thinkingBubble = { id: -1, kind: "thought", text: this.labels.thinking };
    this.standbyBubble = { id: -2, kind: "standby", text: this.labels.standbyLine };
    this.restSpot = options.restSpot ?? null;
    this.hidden = options.hidden ?? false;
    this.definition = options.definition ?? null;
    this.ui.patch({ mode: this.mode });
    this.director = new IdleDirector(this.random);
    this.controller = new MascotCommandController({
      registry: this.registry,
      world: this.world,
      timers: this.timers,
      emit: (event) => this.emit(event),
      flush: (commit) => this.flush(commit),
      commandSubmitted: () => this.wake(),
      commandStarted: (command) => this.commandStarted(command),
      commandEnded: () => this.commandEnded(),
      speechChanged: () => this.refreshBubble(),
      secretRefusedLine: () => this.labels.secretRefused,
    });
    this.loop = new FixedStepLoop(this, this.scheduler);
    this.gestures = new PointerGestures(this, () => this.handleNode ?? this.layer);
    this.stageGestures = new StageGestures(this);
  }

  // ---------------------------------------------------------------- app API

  readonly walkTo = (targetId: string): Promise<MascotCommandResult> =>
    this.controller.submit({ name: "walkTo", targetId });

  readonly pointAt = (targetId: string): Promise<MascotCommandResult> =>
    this.controller.submit({ name: "pointAt", targetId });

  /** The place is a registry target only while its command waits or runs. */
  readonly pointAtRect = (
    getRect: () => Rect | null,
    hint: MascotTargetOptions = {},
  ): Promise<MascotCommandResult> => {
    this.rectTargets += 1;
    const targetId = `${RECT_TARGET_PREFIX}${this.rectTargets}`;
    const options: MascotTargetBehaviour = { label: hint.label, secret: hint.secret };
    const release = this.registry.registerRect(targetId, getRect, () => options);
    return this.controller.submit({ name: "pointAtRect", targetId }).then((result) => {
      release();
      return result;
    });
  };

  readonly press = (targetId: string): Promise<MascotCommandResult> =>
    this.controller.submit({ name: "press", targetId });

  readonly drag = (targetId: string, to: MascotDragDestination): Promise<MascotCommandResult> =>
    this.controller.submit({ name: "drag", targetId, to });

  readonly say = (text: string): Promise<MascotCommandResult> => this.controller.say(text);

  readonly park = (): Promise<MascotCommandResult> => this.controller.submit({ name: "park" });

  readonly goHome = (): Promise<MascotCommandResult> => this.controller.submit({ name: "goHome" });

  readonly getTarget = (targetId: string): MascotTargetInfo | null => {
    const entry = this.registry.get(targetId);
    if (entry === undefined || entry.source.kind !== "element") return null;
    const options = entry.options();
    return {
      element: entry.source.element,
      label: options.label ?? null,
      secret: options.secret === true,
    };
  };

  readonly getStats = (): MascotStats => {
    const stats = this.loop.stats;
    return {
      renderer: this.ui.getSnapshot().renderer,
      reducedMotion: this.reducedMotion,
      contextLost: this.contextLost,
      frameMs: stats.frameMs,
      frameP95Ms: stats.frameP95(),
      cpuMs: stats.cpuMs,
      cpuP95Ms: stats.cpuP95(),
      gpuMs: this.renderStats.gpuMs,
      pixels: this.renderStats.pixels,
      drawCalls: this.renderStats.drawCalls,
      throttled: this.loop.throttled,
      paused: !this.loop.isRunning,
      controlScans: this.controlScans,
    };
  };

  setMood(mood: MascotState): void {
    if (mood === this.signals.mood) return;
    this.signals.mood = mood;
    this.relocateAt = Number.NaN;
    this.wake();
    if (mood !== "idle" && this.controller.internalKind() === "walkTo") {
      this.controller.cancelInternal();
    }
    this.updateStandby();
    this.refreshBubble();
    this.ui.patch({ mood });
    this.needsRender = true;
  }

  setCommandMode(mode: MascotCommandMode): void {
    this.controller.commandMode = mode;
  }

  setProviderHandlers(handlers: MascotProviderHandlers | null): void {
    this.providerHandlers = handlers;
  }

  setStageHandlers(handlers: MascotStageHandlers | null): void {
    this.stageHandlers = handlers;
  }

  setLabels(labels: MascotLabels): void {
    if (sameLabels(labels, this.labels)) return;
    this.labels = labels;
    this.thinkingBubble = { id: -1, kind: "thought", text: labels.thinking };
    this.standbyBubble = { id: -2, kind: "standby", text: labels.standbyLine };
    this.refreshBubble();
  }

  getLabels(): MascotLabels {
    return this.labels;
  }

  setMode(mode: MascotMode): void {
    if (mode === this.mode) return;
    this.mode = mode;
    this.signals.home = mode === "home";
    this.ui.patch({ mode });
    this.away = false;
    this.signals.away = false;
    this.gestures.cancel();
    this.stageGestures.cancel();
    this.setHover(false);
    if (this.mounted) this.attachWindowGestures();
    this.refreshBubble();
    this.refreshPresence();
  }

  getMode(): MascotMode {
    return this.mode;
  }

  /** The user's spot (null: the home slot). The mascot flies there and rests there. */
  setRestSpot(spot: MascotSpot | null): void {
    if (sameSpot(spot, this.restSpot)) return;
    this.restSpot = spot === null ? null : { x: clamp(spot.x, 0, 1), y: clamp(spot.y, 0, 1) };
    this.away = false;
    this.signals.away = false;
    this.wake();
    this.updateRest();
    this.refreshPresence();
  }

  setInsets(insets: MascotInsets): void {
    this.insets = insets;
    this.updateRest();
  }

  /** Hidden: nothing is drawn and WebGL is released; commands resolve in place. */
  setHidden(hidden: boolean): void {
    if (hidden === this.hidden) return;
    this.hidden = hidden;
    this.syncCharacter();
  }

  /** The mascot to show; another one replaces the shown one, null shows none. */
  setDefinition(definition: MascotDefinition | null): void {
    if (definition === this.definition) return;
    this.definition = definition;
    if (this.character !== null) this.releaseAndDetach();
    this.syncCharacter();
  }

  /** Overrides the system's reduced-motion setting; null follows it. */
  setReducedMotionOverride(reduced: boolean | null): void {
    this.reducedMotionOverride = reduced;
    this.setReducedMotion(reduced ?? this.mediaReducedMotion);
  }

  // ---------------------------------------------------------------- home slots and anchor

  /** A home button (`MascotHome`); the first one with a size on screen is the home. */
  registerHome(element: HTMLElement): () => void {
    this.homes.push(element);
    this.homeObserver?.observe(element);
    this.homeDirty = true;
    this.readHomes();
    return () => {
      const index = this.homes.indexOf(element);
      if (index >= 0) this.homes.splice(index, 1);
      this.homeObserver?.unobserve(element);
      this.homeDirty = true;
      this.readHomes();
    };
  }

  readonly subscribeAnchor = (listener: () => void): (() => void) => {
    this.anchorListeners.add(listener);
    return () => {
      this.anchorListeners.delete(listener);
    };
  };

  /** Where the mascot rests (the drawn body at its rest point, else the home button), px. */
  readonly getAnchor = (): SpotlightRect => this.anchorRect;

  readonly getServerAnchor = (): SpotlightRect => NO_RECT;

  // ---------------------------------------------------------------- lifecycle

  /** Mounted to the DOM (or marked mounted by an offline simulation). */
  get isMounted(): boolean {
    return this.mounted;
  }

  /**
   * Wires the runtime to the DOM: `layer` is the overlay (pointer capture, theme tokens), `stage`
   * the empty element the characters draw into. Returns the cleanup.
   */
  mount(layer: HTMLElement, stage: HTMLElement): () => void {
    this.layer = layer;
    this.stage = stage;
    this.mounted = true;
    const detachRegistry = this.registry.attach();
    const view = window;
    const homeObserver = new ResizeObserver(this.markHomeDirty);
    for (const home of this.homes) homeObserver.observe(home);
    this.homeObserver = homeObserver;
    view.addEventListener("resize", this.markHomeDirty);
    view.addEventListener("scroll", this.markHomeDirty, { capture: true, passive: true });
    document.addEventListener("transitionend", this.markHomeDirty, { passive: true });
    this.readViewport();
    this.readHomes();
    this.updateRest();
    if (this.mode === "free") this.refreshControls();
    if (readTokens(layer, this.tokens)) this.tokensSerial += 1;
    const motion = view.matchMedia("(prefers-reduced-motion: reduce)");
    this.mediaReducedMotion = motion.matches;
    this.reducedMotion = this.reducedMotionOverride ?? motion.matches;
    this.signals.reducedMotion = this.reducedMotion;
    this.syncCharacter();
    this.attachWindowGestures();
    const onVisibility = (): void => {
      if (document.hidden) this.loop.stop();
      else this.loop.start();
    };
    const onMotion = (): void => {
      this.mediaReducedMotion = motion.matches;
      this.setReducedMotion(this.reducedMotionOverride ?? motion.matches);
    };
    const themeObserver = new MutationObserver(() => {
      if (!readTokens(layer, this.tokens)) return;
      this.tokensSerial += 1;
      this.needsRender = true;
    });
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: THEME_ATTRIBUTES,
    });
    themeObserver.observe(document.body, { attributes: true, attributeFilter: THEME_ATTRIBUTES });
    document.addEventListener("visibilitychange", onVisibility);
    motion.addEventListener("change", onMotion);
    if (!document.hidden) this.loop.start();
    return () => {
      this.loop.stop();
      document.removeEventListener("visibilitychange", onVisibility);
      motion.removeEventListener("change", onMotion);
      themeObserver.disconnect();
      view.removeEventListener("resize", this.markHomeDirty);
      view.removeEventListener("scroll", this.markHomeDirty, { capture: true });
      document.removeEventListener("transitionend", this.markHomeDirty);
      homeObserver.disconnect();
      if (this.homeObserver === homeObserver) this.homeObserver = null;
      this.detachWindowGestures?.();
      this.detachWindowGestures = null;
      this.stageGestures.cancel();
      this.controller.dispose();
      this.timers.cancelAll();
      this.mounted = false;
      this.releaseAndDetach();
      detachRegistry();
      this.setInteraction("idle");
      this.layer = null;
      this.stage = null;
    };
  }

  /** Puts `character` in charge (null: none drawn while mounted). */
  attachCharacter(character: MascotCharacter | null): void {
    const previous = this.character;
    if (previous !== null && previous !== character) previous.dispose();
    this.character = character;
    this.controller.setPerformer(character);
    this.contextLost = false;
    if (character !== null) {
      this.world.setScale(character.pxPerMeter);
      character.setReducedMotion(this.reducedMotion);
    }
    this.updateMode();
    this.needsRender = true;
  }

  /** Marks the runtime mounted without the DOM wiring (offline simulations). */
  setMounted(mounted: boolean): void {
    this.mounted = mounted;
    this.updateMode();
  }

  setReducedMotion(reduced: boolean): void {
    if (reduced === this.reducedMotion) return;
    this.reducedMotion = reduced;
    this.signals.reducedMotion = reduced;
    if (reduced) this.gestures.cancel();
    this.character?.setReducedMotion(reduced);
    this.updateMode();
    this.needsRender = true;
  }

  setContextLost(lost: boolean): void {
    if (lost === this.contextLost) return;
    this.contextLost = lost;
    if (lost) {
      this.gestures.cancel();
      this.stageGestures.cancel();
    }
    this.updateMode();
    this.needsRender = true;
  }

  /** Ref callback of the speech bubble element (positioned every frame). */
  readonly bindBubble = (node: HTMLElement | null): void => {
    this.bubbleNode = node;
    this.bubbleMeasured = false;
    this.bubbleX = Number.NaN;
    if (node !== null) this.positionBubble(node);
  };

  /** Ref callback of the free-mode grab handle (kept under the pointer; it takes the capture). */
  readonly bindHandle = (node: HTMLElement | null): void => {
    this.handleNode = node;
    this.handleX = Number.NaN;
    if (node !== null) this.placeHandle();
  };

  /** Ref callback of the home-mode stage handle (kept on the drawn body; it takes the gestures). */
  readonly bindStageHandle = (node: HTMLElement | null): void => {
    this.detachStageHandle?.();
    this.detachStageHandle = null;
    this.stageHandle = node;
    this.stageBox.x = Number.NaN;
    this.stageBox.shown = false;
    if (node === null) return;
    node.dataset.shown = "false";
    this.detachStageHandle = this.stageGestures.attach(node);
    this.placeStageHandle(node);
  };

  // ---------------------------------------------------------------- loop

  prepare(frameSeconds: number): void {
    const resized = this.readViewport();
    const character = this.character;
    if (character !== null) this.world.setScale(character.pxPerMeter);
    const busy = this.mode === "free" || this.away || this.homeDrag || this.controller.hasCommand();
    this.remeasureIn -= frameSeconds;
    if (busy && (!this.busy || this.remeasureIn <= 0)) {
      // The page is measured only while it matters: always in free mode, and in home mode while
      // the mascot is away from its rest point.
      this.remeasureIn = REMEASURE_SECONDS;
      this.registry.invalidate();
      this.refreshControls();
    } else if (busy && resized) {
      this.refreshControls();
    }
    this.busy = busy;
    if (busy) {
      this.registry.refresh();
      this.world.sync(this.registry);
    }
    if (this.mode === "home") {
      this.homeRemeasureIn -= frameSeconds;
      if (this.homeDirty || this.homeRemeasureIn <= 0 || resized) this.readHomes();
      this.updateRest();
    }
  }

  step(dt: number): void {
    const time = this.loop.time;
    const signals = this.signals;
    signals.time = time;
    if (this.controller.attention(this.attentionBox)) {
      signals.attention = true;
      signals.attentionX = (this.attentionBox.minX + this.attentionBox.maxX) / 2;
      signals.attentionY = (this.attentionBox.minY + this.attentionBox.maxY) / 2;
    } else {
      signals.attention = false;
    }
    const character = this.character;
    if (character !== null && this.controller.mode === "live") character.step(dt);
    this.timers.tick(time);
    this.controller.tick(time);
    this.updateStandby();
    const still =
      this.controller.mode === "live" &&
      !this.controller.hasCommand() &&
      !signals.held &&
      this.controller.currentSpeech === null;
    const quiet = still && signals.mood === "idle";
    const free = this.mode === "free";
    const intent = this.director.tick(dt, quiet, free);
    if (intent === "standby") this.updateStandby();
    else if (intent === "wander") this.startWander();
    if (!still) this.relocateAt = Number.NaN;
    if (free) {
      // A still body resting over a control (a command's spot, a landing) moves on soon: in the
      // idle state the director's next visit comes early, in the other moods it walks off by
      // itself. Standby stays where it is. Home mode rests where the app or the user put it.
      this.restCheckIn -= dt;
      if (this.restCheckIn <= 0) {
        this.restCheckIn = REST_CHECK_SECONDS;
        if (still && character !== null && character.isResting() && !this.restsClear(character)) {
          if (quiet) this.director.nudge();
          else if (!signals.standby) this.relocate(time);
        }
      }
    }
    if (
      signals.standby &&
      time >= this.standbyRetryAt &&
      this.controller.internalKind() !== "standby" &&
      this.controller.startInternal(STANDBY_ACTION)
    ) {
      this.standbyRetryAt = time + STANDBY_RETRY;
    }
  }

  frame(alpha: number, frameSeconds: number): void {
    const character = this.character;
    if (character !== null && !this.contextLost) {
      if (this.controller.mode === "live" || this.needsRender) {
        this.needsRender = false;
        character.interpolate(alpha);
        character.render(frameSeconds);
      }
      character.readStats(this.renderStats);
    } else {
      this.renderStats.gpuMs = null;
      this.renderStats.pixels = 0;
      this.renderStats.drawCalls = null;
    }
    this.registry.flushOffsets();
    if (this.mode === "free") this.gestures.update(this.scheduler.now());
    if (this.bubbleNode !== null) this.positionBubble(this.bubbleNode);
    if (this.stageHandle !== null) this.placeStageHandle(this.stageHandle);
    // The body moves under a resting pointer too: keep the pass-through state right.
    if (this.mode === "free" && this.hoverable && !this.gestures.active) {
      this.setHover(this.hitTest(this.pointerPxX, this.pointerPxY, this.hitScratch));
    }
  }

  frameInterval(): number {
    const character = this.character;
    if (character === null || this.controller.mode !== "live") return 1000 / DOCKED_FPS;
    if (this.mode === "home") {
      // The pointer drags it: every frame. Flying: 30 fps. At rest: 15 fps.
      if (this.homeDrag) return 0;
      if (this.controller.hasCommand() || !character.isResting()) return 1000 / HOME_FLIGHT_FPS;
      return 1000 / STANDBY_FPS;
    }
    if (this.gestures.active || this.hover || this.controller.hasCommand()) return 0;
    if (this.controller.currentSpeech !== null || !character.isResting()) return 0;
    return this.signals.standby ? 1000 / STANDBY_FPS : 1000 / RESTING_FPS;
  }

  // ---------------------------------------------------------------- free-mode pointer

  hitTest(x: number, y: number, out: MascotHit): boolean {
    const character = this.character;
    if (character === null || this.contextLost) return false;
    return character.hitTest(x, y, out);
  }

  canGrab(): boolean {
    return this.character !== null && this.controller.mode === "live";
  }

  pointerMoved(x: number, y: number, hoverable: boolean): void {
    this.pointerPxX = x;
    this.pointerPxY = y;
    this.hoverable = hoverable;
    if (this.mode === "free") this.placeHandle();
    const signals = this.signals;
    signals.pointerSeen = true;
    signals.pointerX = this.world.xToWorld(x);
    signals.pointerY = this.world.yToWorld(y);
    this.setHover(hoverable && this.hitTest(x, y, this.hitScratch));
    if (this.director.autoStandby) {
      this.readAnchor(this.anchorPoint);
      const near = Math.hypot(x - this.anchorPoint.x, y - this.anchorPoint.y - 40);
      if (near < WAKE_RADIUS_PX) this.wake();
    }
  }

  pressStarted(x: number, y: number): void {
    this.pointerPxX = x;
    this.pointerPxY = y;
    this.placeHandle();
  }

  grabStarted(hit: MascotHit, x: number, y: number): void {
    this.controller.interrupt("commit");
    this.wake();
    this.signals.held = true;
    this.character?.grab(hit, this.world.xToWorld(x), this.world.yToWorld(y));
    this.setInteraction("dragging");
    this.emit({ type: "grab" });
  }

  grabMoved(x: number, y: number): void {
    this.pointerPxX = x;
    this.pointerPxY = y;
    this.placeHandle();
    const wx = this.world.xToWorld(x);
    const wy = this.world.yToWorld(y);
    this.signals.pointerX = wx;
    this.signals.pointerY = wy;
    this.character?.moveGrab(wx, wy);
  }

  grabEnded(vx: number, vy: number): void {
    this.signals.held = false;
    const ppm = this.world.pxPerMeter;
    const mvx = vx / ppm;
    const mvy = -vy / ppm;
    this.character?.release(mvx, mvy);
    this.hover = false;
    this.setInteraction("idle");
    const speed = Math.hypot(mvx, mvy);
    if (speed > 1.5) this.emit({ type: "throw", speed });
  }

  poked(hit: MascotHit): void {
    this.wake();
    const line = this.character?.poke(hit) ?? null;
    if (line !== null) this.controller.sayShort(line, 1.6, "speech");
    this.emit({ type: "poke" });
  }

  // ---------------------------------------------------------------- home-mode stage gestures

  hoverAllowed(): boolean {
    return this.isDrawn() && !this.homeDrag && !this.controller.hasCommand();
  }

  dragStarted(x: number, y: number): void {
    if (!this.isDrawn()) return;
    this.controller.interrupt("commit");
    this.wake();
    this.homeDrag = true;
    this.away = false;
    this.signals.away = false;
    const bounds = this.readBodyBounds(this.bounds);
    this.dragOffsetX = x - (bounds.left + bounds.right) / 2;
    this.dragOffsetY = y - (bounds.top + bounds.bottom) / 2;
    const character = this.character;
    if (character !== null && this.controller.mode === "live") {
      this.signals.held = true;
      if (!character.hitTest(x, y, this.hitScratch)) {
        const hit = this.hitScratch;
        hit.part = 0;
        hit.localX = this.dragOffsetX / this.world.pxPerMeter;
        hit.localY = -this.dragOffsetY / this.world.pxPerMeter;
        hit.worldX = this.world.xToWorld(x);
        hit.worldY = this.world.yToWorld(y);
      }
      character.grab(this.hitScratch, this.world.xToWorld(x), this.world.yToWorld(y));
    }
    this.refreshPresence();
  }

  dragMoved(x: number, y: number): void {
    if (!this.homeDrag) return;
    // The body stays inside the area the app's fixed bars leave.
    const area = this.restArea(this.bounds);
    const hw = this.halfWidthPx();
    const hh = this.halfHeightPx();
    const cx = this.clampAxis(x - this.dragOffsetX, area.left + hw, area.right - hw);
    const cy = this.clampAxis(y - this.dragOffsetY, area.top + hh, area.bottom - hh);
    const character = this.character;
    if (character !== null && this.controller.mode === "live") {
      const wx = this.world.xToWorld(cx + this.dragOffsetX);
      const wy = this.world.yToWorld(cy + this.dragOffsetY);
      this.signals.pointerX = wx;
      this.signals.pointerY = wy;
      character.moveGrab(wx, wy);
    } else {
      // The still pose (reduced motion) moves with the pointer, without any motion of its own.
      this.setRestPoint(cx, cy);
    }
  }

  dragEnded(): void {
    if (!this.homeDrag) return;
    this.homeDrag = false;
    const bounds = this.readBodyBounds(this.bounds);
    const spot = this.spotAt((bounds.left + bounds.right) / 2, (bounds.top + bounds.bottom) / 2);
    this.restSpot = spot;
    this.updateRest();
    if (this.signals.held) {
      this.signals.held = false;
      this.character?.release(0, 0);
    }
    this.refreshPresence();
    this.providerHandlers?.onRestSpotChange(spot);
    this.stageHandlers?.onDragEnd(spot);
  }

  activate(): void {
    this.wake();
    this.stageHandlers?.onActivate();
  }

  menu(point: MascotPoint, source: MascotMenuSource): void {
    this.wake();
    this.stageHandlers?.onMenu(point, source);
  }

  hoverEnded(): void {
    this.stageHandlers?.onHoverEnd();
  }

  // ---------------------------------------------------------------- internals

  /** Creates or releases the character for the current definition, hidden flag and mount. */
  private syncCharacter(): void {
    const wanted = this.mounted && !this.hidden && this.definition !== null;
    if (!wanted) {
      if (this.character !== null) this.releaseAndDetach();
      else this.updateMode();
      return;
    }
    const stage = this.stage;
    const definition = this.definition;
    if (this.character !== null || stage === null || definition === null) return;
    // A new body starts at its rest point.
    this.away = false;
    this.signals.away = false;
    this.updateRest();
    this.attachCharacter(this.createCharacter(definition, stage));
    this.wake();
    this.updateStandby();
    this.refreshBubble();
  }

  private releaseAndDetach(): void {
    this.stageGestures.cancel();
    this.gestures.cancel();
    this.controller.endAll("cancel");
    this.signals.held = false;
    this.homeDrag = false;
    this.releaseCharacter();
    this.attachCharacter(null);
  }

  /**
   * Builds the character for `definition` in its own element inside `stage`, at the
   * definition's scale; null (nothing drawn) when it cannot start.
   */
  private createCharacter(
    definition: MascotDefinition,
    stage: HTMLElement,
  ): MascotCharacter | null {
    this.world.setScale(definition.pxPerMeter);
    this.world.sync(this.registry, true);
    this.updateRest();
    const node = document.createElement("div");
    node.className = mascotCharacterStageVariants();
    stage.appendChild(node);
    this.characterStage = node;
    this.hostGeneration += 1;
    try {
      return definition.create(this.createHost(node, this.hostGeneration));
    } catch (error) {
      console.warn("Mascot renderer could not start; showing the static view.", error);
      return null;
    }
  }

  /**
   * Disposes the current character. Its host is revoked first: a renderer that releases its
   * context fires a lost event the runtime must not see.
   */
  private releaseCharacter(): void {
    const character = this.character;
    this.character = null;
    this.controller.setPerformer(null);
    this.hostGeneration += 1;
    character?.dispose();
    this.characterStage?.remove();
    this.characterStage = null;
  }

  private createHost(layer: HTMLElement, generation: number): MascotHost {
    const tokensVersion = (): number => this.tokensSerial;
    return {
      layer,
      world: this.world,
      signals: this.signals,
      tokens: this.tokens,
      get tokensVersion() {
        return tokensVersion();
      },
      get pixelRatio() {
        return typeof window === "undefined"
          ? 1
          : Math.min(Math.max(window.devicePixelRatio || 1, 1), MAX_DPR);
      },
      setContextLost: (lost: boolean) => {
        if (generation === this.hostGeneration) this.setContextLost(lost);
      },
      invalidate: () => {
        if (generation === this.hostGeneration) this.needsRender = true;
      },
    };
  }

  /**
   * The resting body (its placement, else its feet under the bubble anchor, `halfWidth` by
   * `height`) and its bubble at the anchor cover no control (see `MascotWorld.restClear`).
   */
  private restsClear(character: MascotCharacter): boolean {
    const world = this.world;
    const anchor = this.anchorPoint;
    character.anchor(anchor);
    const anchorY = world.yToWorld(anchor.y);
    const placement = this.restPlacement;
    if (character.readPlacement !== undefined) {
      character.readPlacement(placement);
    } else {
      placement.x = world.xToWorld(anchor.x);
      placement.y = anchorY - character.height;
    }
    const shape = this.restShape;
    shape.halfWidth = character.halfWidth;
    shape.height = character.height;
    shape.anchorHeight = anchorY - placement.y;
    return world.restClear(placement.x, placement.y, shape);
  }

  private refreshControls(): void {
    const layer = this.layer;
    if (layer === null || typeof document === "undefined") return;
    this.controlScans += 1;
    this.world.controls.refresh(document, layer, this.world.widthPx, this.world.heightPx);
  }

  private updateMode(): void {
    const character = this.character;
    let mode: MascotControllerMode = "live";
    if (!this.mounted) mode = "offline";
    else if (character === null || this.contextLost || this.reducedMotion) mode = "docked";
    if (mode !== "live") this.gestures.cancel();
    this.controller.setMode(mode);
    this.ui.patch({
      renderer: character !== null && !this.contextLost ? character.renderer : "fallback",
      reducedMotion: this.reducedMotion,
    });
    this.refreshPresence();
  }

  private attachWindowGestures(): void {
    this.detachWindowGestures?.();
    this.detachWindowGestures = this.gestures.attach(window, this.mode === "home");
  }

  private wake(): void {
    if (this.director.wake()) this.updateStandby();
  }

  private updateStandby(): void {
    const signals = this.signals;
    const wanted =
      (signals.mood === "sleep" || this.director.autoStandby) && !this.controller.hasCommand();
    if (wanted === signals.standby) return;
    signals.standby = wanted;
    if (!wanted) {
      this.standbyRetryAt = 0;
      if (this.controller.internalKind() === "standby") this.controller.cancelInternal();
    }
    this.refreshBubble();
    this.ui.patch({ standby: wanted });
    this.emit({ type: "standby", on: wanted });
  }

  /** Starts a wander walk to another element; false when none started. */
  private startWander(): boolean {
    const id = this.director.pickWanderTarget(this.world);
    if (id === null) return false;
    return this.controller.startInternal({
      kind: "walkTo",
      target: { id, secret: false },
      source: "wander",
    });
  }

  /**
   * A still body rests over a control outside the idle state (the idle director never wanders
   * then): it walks off `NUDGE_WANDER_SECONDS` after first seen there, once per still spell.
   */
  private relocate(time: number): void {
    if (Number.isNaN(this.relocateAt)) this.relocateAt = time + NUDGE_WANDER_SECONDS;
    else if (time >= this.relocateAt && this.startWander()) {
      this.relocateAt = Number.POSITIVE_INFINITY;
    }
  }

  /** Home mode: a command leaves the rest point, `goHome` returns to it. */
  private commandStarted(command: MascotCommand): void {
    if (this.mode !== "home") return;
    if (!this.busy) {
      // The page is not measured at rest: read its controls before the body picks its spot.
      this.busy = true;
      this.remeasureIn = REMEASURE_SECONDS;
      this.refreshControls();
      this.world.sync(this.registry);
    }
    this.away = command.name !== "goHome" && command.name !== "park";
    this.signals.away = this.away;
    this.refreshPresence();
  }

  /** A command that ended with the body still at its rest point did not take it away. */
  private commandEnded(): void {
    if (this.mode === "home" && this.away && this.isDrawn()) {
      const bounds = this.readBodyBounds(this.bounds);
      const dx = (bounds.left + bounds.right) / 2 - this.restPxX;
      const dy = (bounds.top + bounds.bottom) / 2 - this.restPxY;
      if (Math.hypot(dx, dy) <= HOME_ARRIVED_PX) {
        this.away = false;
        this.signals.away = false;
      }
    }
    this.refreshPresence();
  }

  private isDrawn(): boolean {
    return this.character !== null && !this.contextLost && !this.hidden;
  }

  /** Writes `drawn` and `atHome` for the home button and the stage handle. */
  private refreshPresence(): void {
    const drawn = this.isDrawn();
    const atHome =
      drawn &&
      this.mode === "home" &&
      this.restSpot === null &&
      this.homeFound &&
      !this.away &&
      !this.homeDrag &&
      !this.controller.hasCommand();
    this.ui.patch({ drawn, atHome });
    this.publishAnchor();
  }

  private refreshBubble(): void {
    const speech = this.controller.currentSpeech;
    let next: MascotBubbleView | null = null;
    if (speech !== null) {
      const view = this.speechView;
      next =
        view !== null && view.id === speech.id
          ? view
          : { id: speech.id, kind: speech.kind, text: speech.text };
      this.speechView = next;
    } else if (this.mode === "free" && this.signals.mood === "thinking") {
      next = this.thinkingBubble;
    } else if (this.mode === "free" && this.signals.standby) {
      next = this.standbyBubble;
    }
    this.signals.talking =
      (speech !== null && speech.kind === "speech") || this.signals.mood === "talking";
    if (next !== this.ui.getSnapshot().bubble) {
      this.bubbleMeasured = false;
      this.ui.patch({ bubble: next });
    }
  }

  /** The point the bubble sits above: the head, else the top of the home button. */
  private readAnchor(out: MascotPoint): void {
    const character = this.character;
    if (character !== null && !this.contextLost) {
      character.anchor(out);
      return;
    }
    if (this.homeFound) {
      out.x = (this.homeRect.left + this.homeRect.right) / 2;
      out.y = this.homeRect.top;
      return;
    }
    out.x = this.world.widthPx - 150;
    out.y = this.world.heightPx - 96;
  }

  private positionBubble(node: HTMLElement): void {
    if (!this.bubbleMeasured) {
      this.bubbleW = node.offsetWidth;
      this.bubbleH = node.offsetHeight;
      this.bubbleMeasured = true;
    }
    const anchor = this.anchorPoint;
    this.readAnchor(anchor);
    const world = this.world;
    const corner = placeBubble(
      anchor.x,
      anchor.y,
      this.bubbleW,
      this.bubbleH,
      world.widthPx,
      world.heightPx,
      this.bubbleCorner,
    );
    const x = corner.x;
    const y = corner.y;
    if (x === this.bubbleX && y === this.bubbleY) return;
    this.bubbleX = x;
    this.bubbleY = y;
    node.style.transform = `translate3d(${x}px, ${y}px, 0)`;
  }

  private setHover(hover: boolean): void {
    if (hover === this.hover) return;
    this.hover = hover;
    if (!this.gestures.grabbing) this.setInteraction(hover ? "hover" : "idle");
  }

  /** Written straight to the overlay: the handle takes the pointer without a React render. */
  private setInteraction(interaction: MascotInteraction): void {
    if (interaction === this.interaction) return;
    this.interaction = interaction;
    this.layer?.setAttribute("data-interaction", interaction);
  }

  /** Keeps the free-mode grab handle centred on the pointer. */
  private placeHandle(): void {
    const node = this.handleNode;
    if (node === null) return;
    const x = Math.round(this.pointerPxX);
    const y = Math.round(this.pointerPxY);
    if (x === this.handleX && y === this.handleY) return;
    this.handleX = x;
    this.handleY = y;
    node.style.transform = `translate3d(${x}px, ${y}px, 0)`;
  }

  /** Keeps the home-mode stage handle on the drawn body; hidden while nothing is drawn. */
  private placeStageHandle(node: HTMLElement): void {
    const box = this.stageBox;
    const shown = this.mode === "home" && this.isDrawn();
    if (shown !== box.shown) {
      box.shown = shown;
      node.dataset.shown = shown ? "true" : "false";
      if (!shown) this.stageGestures.cancel();
    }
    if (!shown) return;
    const r = this.readBodyBounds(this.bounds);
    const x = Math.round(r.left);
    const y = Math.round(r.top);
    const w = Math.round(r.right - r.left);
    const h = Math.round(r.bottom - r.top);
    if (x === box.x && y === box.y && w === box.w && h === box.h) return;
    box.x = x;
    box.y = y;
    box.w = w;
    box.h = h;
    node.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    node.style.width = `${w}px`;
    node.style.height = `${h}px`;
  }

  /** The drawn body's box, viewport px (its own bounds, else from the anchor and size). */
  private readBodyBounds(out: Rect): Rect {
    const character = this.character;
    if (character !== null && character.readBounds !== undefined) {
      character.readBounds(out);
      return out;
    }
    if (character !== null) {
      const anchor = this.anchorPoint;
      character.anchor(anchor);
      const ppm = this.world.pxPerMeter;
      out.left = anchor.x - character.halfWidth * ppm;
      out.right = anchor.x + character.halfWidth * ppm;
      out.top = anchor.y;
      out.bottom = anchor.y + character.height * ppm;
      return out;
    }
    out.left = this.restPxX - DEFAULT_HALF_PX;
    out.right = this.restPxX + DEFAULT_HALF_PX;
    out.top = this.restPxY - DEFAULT_HALF_PX;
    out.bottom = this.restPxY + DEFAULT_HALF_PX;
    return out;
  }

  private halfWidthPx(): number {
    const character = this.character;
    return character === null ? DEFAULT_HALF_PX : character.halfWidth * this.world.pxPerMeter;
  }

  private halfHeightPx(): number {
    const character = this.character;
    return character === null ? DEFAULT_HALF_PX : (character.height * this.world.pxPerMeter) / 2;
  }

  /** The viewport inside the app's fixed bars, px. */
  private restArea(out: Rect): Rect {
    const insets = this.insets;
    out.left = insets.left ?? 0;
    out.top = insets.top ?? 0;
    out.right = this.world.widthPx - (insets.right ?? 0);
    out.bottom = this.world.heightPx - (insets.bottom ?? 0);
    return out;
  }

  /** `value` kept between `low` and `high` with the edge gap; the middle when they cross. */
  private clampAxis(value: number, low: number, high: number): number {
    const lo = low + HOME_EDGE_PX;
    const hi = high - HOME_EDGE_PX;
    return lo > hi ? (low + high) / 2 : clamp(value, lo, hi);
  }

  /** The spot (fractions of the area inside the app's bars) of a body centred at (x, y) px. */
  private spotAt(x: number, y: number): MascotSpot {
    const area = this.restArea(createRect());
    const w = Math.max(1, area.right - area.left);
    const h = Math.max(1, area.bottom - area.top);
    return { x: clamp((x - area.left) / w, 0, 1), y: clamp((y - area.top) / h, 0, 1) };
  }

  /** Reads the home buttons: the first one shown on screen is the home. */
  private readHomes(): void {
    this.homeDirty = false;
    this.homeRemeasureIn = REMEASURE_SECONDS;
    let shown: HTMLElement | null = null;
    for (const home of this.homes) {
      if (!home.isConnected) continue;
      const r = home.getBoundingClientRect();
      if (r.width <= 0 || r.height <= 0) continue;
      const rect = this.homeRect;
      rect.left = r.left;
      rect.top = r.top;
      rect.right = r.right;
      rect.bottom = r.bottom;
      shown = home;
      break;
    }
    if (shown !== null && shown !== this.shownHome) {
      // Another home button shows (a breakpoint change): the body rests there at once.
      if (this.shownHome !== null && this.restSpot === null) this.signals.homeSwitch += 1;
      this.shownHome = shown;
    }
    const found = shown !== null;
    if (found !== this.homeFound) {
      this.homeFound = found;
      this.refreshPresence();
    }
  }

  private readonly markHomeDirty = (): void => {
    this.homeDirty = true;
  };

  /**
   * The rest point (home mode): the user's spot inside the app's bars, kept fully inside them;
   * else the home button's centre; else the area's bottom-right corner.
   */
  private updateRest(): void {
    if (this.mode !== "home" || this.homeDrag) {
      if (this.mode === "home") this.publishAnchor();
      return;
    }
    const area = this.restArea(this.bounds);
    const hw = this.halfWidthPx();
    const hh = this.halfHeightPx();
    let x: number;
    let y: number;
    const spot = this.restSpot;
    if (spot !== null) {
      x = this.clampAxis(
        area.left + spot.x * (area.right - area.left),
        area.left + hw,
        area.right - hw,
      );
      y = this.clampAxis(
        area.top + spot.y * (area.bottom - area.top),
        area.top + hh,
        area.bottom - hh,
      );
    } else if (this.homeFound) {
      x = (this.homeRect.left + this.homeRect.right) / 2;
      y = (this.homeRect.top + this.homeRect.bottom) / 2;
    } else {
      x = this.clampAxis(area.right, area.left + hw, area.right - hw);
      y = this.clampAxis(area.bottom, area.top + hh, area.bottom - hh);
    }
    this.setRestPoint(x, y);
  }

  private setRestPoint(x: number, y: number): void {
    if (x !== this.restPxX || y !== this.restPxY) {
      this.restPxX = x;
      this.restPxY = y;
      // A docked (still) body renders only on request: its place changed.
      this.needsRender = true;
    }
    this.signals.restX = this.world.xToWorld(x);
    this.signals.restY = this.world.yToWorld(y);
    this.publishAnchor();
  }

  /** The anchor the app's surfaces sit beside: the resting body, else the home button. */
  private publishAnchor(): void {
    let left: number;
    let top: number;
    let right: number;
    let bottom: number;
    if (this.isDrawn() && !Number.isNaN(this.restPxX)) {
      const hw = this.halfWidthPx();
      const hh = this.halfHeightPx();
      left = this.restPxX - hw;
      right = this.restPxX + hw;
      top = this.restPxY - hh;
      bottom = this.restPxY + hh;
    } else if (this.homeFound) {
      left = this.homeRect.left;
      top = this.homeRect.top;
      right = this.homeRect.right;
      bottom = this.homeRect.bottom;
    } else {
      return;
    }
    left = Math.round(left);
    top = Math.round(top);
    right = Math.round(right);
    bottom = Math.round(bottom);
    const last = this.anchorRect;
    if (last.left === left && last.top === top && last.right === right && last.bottom === bottom) {
      return;
    }
    this.anchorRect = { left, top, right, bottom };
    for (const listener of this.anchorListeners) listener();
  }

  /** Reads the viewport size; true when it changed. */
  private readViewport(): boolean {
    if (typeof document === "undefined") return false;
    const root = document.documentElement;
    const width = root.clientWidth || window.innerWidth;
    const height = root.clientHeight || window.innerHeight;
    if (width === this.world.widthPx && height === this.world.heightPx) return false;
    this.world.setViewport(width, height);
    // A docked character renders only on request: a new viewport size needs one frame.
    this.needsRender = true;
    return true;
  }

  private emit(event: MascotEvent): void {
    this.providerHandlers?.onEvent(event);
  }
}

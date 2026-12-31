import type {
  MascotAction,
  MascotActionTarget,
  MascotStepStatus,
  MascotTask,
} from "./characterTypes";
import { DragHandle } from "./dragHandle";
import type { Aabb } from "./geometry";
import { clamp } from "./math";
import type { MascotWaitStatus, SimTimers } from "./simTimers";
import { createRect, type TargetEntry, type TargetRegistry } from "./targetRegistry";
import type {
  MascotCommandMode,
  MascotCommandName,
  MascotCommandResult,
  MascotDragDestination,
  MascotEvent,
  MascotRefusal,
  Rect,
} from "./types";
import type { MascotBubbleKind } from "./uiStore";
import type { MascotWorld } from "./world";

/** A movement command as the app issued it. */
export type MascotCommand =
  | { readonly name: "walkTo"; readonly targetId: string }
  | { readonly name: "pointAt"; readonly targetId: string }
  | { readonly name: "pointAtRect"; readonly targetId: string }
  | { readonly name: "press"; readonly targetId: string }
  | { readonly name: "drag"; readonly targetId: string; readonly to: MascotDragDestination }
  | { readonly name: "park" }
  | { readonly name: "goHome" };

/** The live body that performs actions. */
export interface MascotPerformer {
  perform(task: MascotTask): Promise<MascotStepStatus>;
  canAct(): boolean;
  refuse(targetId: string): void;
}

/**
 * `live`: the body performs. `docked`: commands resolve in place without motion (reduced motion,
 * fallback view). `offline`: nothing mounted yet; commands wait.
 */
export type MascotControllerMode = "live" | "docked" | "offline";

/** The current speech line, for the bubble. */
export interface MascotSpeech {
  readonly id: number;
  readonly kind: MascotBubbleKind;
  readonly text: string;
}

export interface CommandControllerDeps {
  readonly registry: TargetRegistry;
  readonly world: MascotWorld;
  readonly timers: SimTimers;
  emit(event: MascotEvent): void;
  /** Runs the app's `onDragEnd` so its re-render is committed before the translate is removed. */
  flush(commit: () => void): void;
  /** A command was submitted (wakes the mascot). */
  commandSubmitted(): void;
  /** A movement command starts on the live body (home mode: it leaves or returns to its rest). */
  commandStarted(command: MascotCommand): void;
  /** The running command ended (done, refused or interrupted). */
  commandEnded(): void;
  /** The speech line changed (the runtime recomposes the bubble). */
  speechChanged(): void;
  /** The line said when a command would touch a secret element. */
  secretRefusedLine(): string;
}

interface Pending {
  readonly command: MascotCommand;
  readonly resolve: (result: MascotCommandResult) => void;
}

interface Running {
  readonly task: CommandTask;
  readonly command: MascotCommand | null;
  readonly resolve: ((result: MascotCommandResult) => void) | null;
  readonly drag: DragHandle | null;
  readonly docked: boolean;
  settled: boolean;
  returned: boolean;
  drop: "commit" | "cancel";
}

interface SpeechState extends MascotSpeech {
  readonly until: number;
  readonly resolve: ((result: MascotCommandResult) => void) | null;
}

const OK: MascotCommandResult = { ok: true };

function fail(reason: MascotRefusal): MascotCommandResult {
  return { ok: false, reason };
}

function statusResult(status: MascotStepStatus): MascotCommandResult {
  return status === "done" ? OK : fail(status);
}

function targetIdOf(action: MascotAction): string | null {
  switch (action.kind) {
    case "walkTo":
    case "pointAt":
    case "press":
    case "drag":
      return action.target.id;
    case "park":
    case "standby":
      return null;
  }
}

function commandTargetId(command: MascotCommand): string | null {
  switch (command.name) {
    case "walkTo":
    case "pointAt":
    case "pointAtRect":
    case "press":
    case "drag":
      return command.targetId;
    case "park":
    case "goHome":
      return null;
  }
}

/** Speech duration for `text`: long enough to read, seconds. */
export function speechSeconds(text: string): number {
  return clamp(1.8 + text.length * 0.055, 2, 8);
}

/** Plumbing a task needs from its controller. */
interface TaskContext {
  readonly timers: SimTimers;
  boundsOf(task: CommandTask, out: Aabb): boolean;
  pressFor(task: CommandTask): boolean;
}

class CommandTask implements MascotTask {
  cancelled = false;
  pressed = false;
  private listeners: (() => void)[] = [];

  constructor(
    readonly id: number,
    readonly action: MascotAction,
    readonly internal: boolean,
    private readonly context: TaskContext,
  ) {}

  wait(seconds: number): Promise<MascotWaitStatus> {
    if (this.cancelled) return Promise.resolve("interrupted");
    return this.context.timers.wait(this.id, seconds);
  }

  until(done: () => boolean, timeoutSeconds: number): Promise<MascotWaitStatus> {
    if (this.cancelled) return Promise.resolve("interrupted");
    return this.context.timers.until(this.id, done, timeoutSeconds);
  }

  onCancel(listener: () => void): void {
    if (this.cancelled) listener();
    else this.listeners.push(listener);
  }

  targetBounds(out: Aabb): boolean {
    return this.context.boundsOf(this, out);
  }

  press(): boolean {
    return this.context.pressFor(this);
  }

  cancel(): void {
    if (this.cancelled) return;
    this.cancelled = true;
    this.context.timers.cancelOwner(this.id);
    const listeners = this.listeners;
    this.listeners = [];
    for (const listener of listeners) listener();
  }
}

/**
 * Validates commands, runs them one at a time on the body (or docked), and resolves each exactly
 * once. Refusals are decided here, before any body sees the command, so the safety rules hold
 * for every mascot and render mode. `say` runs on its own channel beside the movement commands.
 */
export class MascotCommandController implements TaskContext {
  mode: MascotControllerMode = "offline";
  commandMode: MascotCommandMode = "replace";
  readonly timers: SimTimers;
  private performer: MascotPerformer | null = null;
  private running: Running | null = null;
  private unwinding: Running | null = null;
  private readonly queue: Pending[] = [];
  private nextTaskId = 1;
  private speech: SpeechState | null = null;
  private speechSerial = 0;
  private readonly scratchRect = createRect();
  private readonly dropRect = createRect();

  constructor(private readonly deps: CommandControllerDeps) {
    this.timers = deps.timers;
  }

  setPerformer(performer: MascotPerformer | null): void {
    this.performer = performer;
  }

  setMode(mode: MascotControllerMode): void {
    if (mode === this.mode) return;
    if (this.running !== null && (mode !== "live" || this.running.docked))
      this.interruptRunning("commit");
    this.mode = mode;
    this.pump();
  }

  // ---------------------------------------------------------------- commands

  submit(command: MascotCommand): Promise<MascotCommandResult> {
    this.deps.commandSubmitted();
    this.deps.registry.refresh(true);
    this.deps.world.sync(this.deps.registry);
    const refusal = this.validate(command);
    if (refusal !== null) {
      this.refuseVisibly(command, refusal);
      const result = fail(refusal);
      this.emitCommand(command.name, commandTargetId(command), result);
      return Promise.resolve(result);
    }
    return new Promise((resolve) => {
      if (this.commandMode === "replace") this.interrupt("commit");
      else this.cancelInternal();
      this.queue.push({ command, resolve });
      this.pump();
    });
  }

  say(text: string): Promise<MascotCommandResult> {
    this.deps.commandSubmitted();
    return new Promise<MascotCommandResult>((resolve) => {
      this.setSpeech(text, "speech", speechSeconds(text), resolve);
    }).then((result) => {
      this.emitCommand("say", null, result);
      return result;
    });
  }

  /** A short line of the mascot's own (pokes, refusals); replaces the current speech. */
  sayShort(text: string, seconds: number, kind: MascotBubbleKind): void {
    this.setSpeech(text, kind, seconds, null);
  }

  get currentSpeech(): MascotSpeech | null {
    return this.speech;
  }

  /** Ends the queued and the running command as interrupted. */
  interrupt(drop: "commit" | "cancel"): void {
    const queued = this.queue.splice(0);
    for (const pending of queued) {
      const result = fail("interrupted");
      pending.resolve(result);
      this.emitCommand(pending.command.name, commandTargetId(pending.command), result);
    }
    this.interruptRunning(drop);
  }

  /** Starts a core idle action (wander walk, standby) when nothing else runs. */
  startInternal(action: MascotAction): boolean {
    if (this.running !== null || this.unwinding !== null || this.queue.length > 0) return false;
    if (this.mode !== "live" || this.performer === null || !this.performer.canAct()) return false;
    this.launch(action, null, null, null, true);
    return true;
  }

  cancelInternal(): void {
    const run = this.running;
    if (run !== null && run.task.internal) {
      run.task.cancel();
      this.finish(run, "interrupted");
    }
  }

  /** A command is running or waiting (core idle actions do not count). */
  hasCommand(): boolean {
    return this.queue.length > 0 || (this.running !== null && !this.running.task.internal);
  }

  /** The running internal action kind, if any. */
  internalKind(): MascotAction["kind"] | null {
    const run = this.running;
    return run !== null && run.task.internal ? run.task.action.kind : null;
  }

  /** World box of the running action's target (what the mascot should look at). */
  attention(out: Aabb): boolean {
    const run = this.running;
    if (run === null) return false;
    return this.boundsOf(run.task, out);
  }

  tick(time: number): void {
    const speech = this.speech;
    if (speech !== null && time >= speech.until) {
      this.speech = null;
      speech.resolve?.(OK);
      this.deps.speechChanged();
    }
    this.pump();
  }

  /**
   * Everything ends: queued and running commands (core idle actions too) resolve `interrupted`,
   * a dragged element is committed where it got to or put back (`drop`) and speech stops. An
   * unmount ends everything with `cancel`.
   */
  endAll(drop: "commit" | "cancel"): void {
    this.interrupt(drop);
    const speech = this.speech;
    this.speech = null;
    speech?.resolve?.(fail("interrupted"));
    this.deps.speechChanged();
  }

  /** Unmount: everything ends, the dragged element goes back, speech stops. */
  dispose(): void {
    this.endAll("cancel");
  }

  // ---------------------------------------------------------------- task context

  boundsOf(task: CommandTask, out: Aabb): boolean {
    const id = targetIdOf(task.action);
    if (id === null) return false;
    const entry = this.deps.registry.get(id);
    if (entry === undefined) return false;
    this.deps.world.rectToWorld(this.deps.registry.visibleRect(entry, this.scratchRect), out);
    return true;
  }

  pressFor(task: CommandTask): boolean {
    if (task.pressed || task.cancelled || task.action.kind !== "press") return false;
    const entry = this.deps.registry.get(task.action.target.id);
    if (entry === undefined) return false;
    const options = entry.options();
    if (options.secret || !options.onPress) return false;
    task.pressed = true;
    const source = entry.source;
    if (
      source.kind === "element" &&
      typeof source.element.animate === "function" &&
      this.mode === "live"
    ) {
      source.element.animate([{ scale: "1" }, { scale: "0.97", offset: 0.35 }, { scale: "1" }], {
        duration: 220,
        easing: "ease-out",
      });
    }
    options.onPress();
    this.deps.emit({ type: "press", targetId: entry.id });
    return true;
  }

  // ---------------------------------------------------------------- internals

  private validate(command: MascotCommand): MascotRefusal | null {
    switch (command.name) {
      case "park":
      case "goHome":
        return null;
      case "walkTo":
      case "pointAt":
      case "pointAtRect": {
        const entry = this.deps.registry.get(command.targetId);
        if (entry === undefined) return "unknown-target";
        return this.offscreen(entry) ? "offscreen" : null;
      }
      case "press": {
        const entry = this.deps.registry.get(command.targetId);
        if (entry === undefined) return "unknown-target";
        const options = entry.options();
        if (options.secret) return "secret-target";
        if (!options.onPress) return "not-pressable";
        return this.offscreen(entry) ? "offscreen" : null;
      }
      case "drag": {
        // What the element and its destination are decides first; where it is decides last.
        const entry = this.deps.registry.get(command.targetId);
        if (entry === undefined) return "unknown-target";
        const options = entry.options();
        if (options.secret) return "secret-target";
        if (!options.draggable) return "not-draggable";
        if (typeof command.to === "string" && this.deps.registry.get(command.to) === undefined) {
          return "unknown-target";
        }
        // Dropping the element onto a secret element would touch it.
        if (this.dropSecretId(entry, command.to) !== null) return "secret-target";
        return this.offscreen(entry) ? "offscreen" : null;
      }
    }
  }

  /**
   * The secret element a drop of `entry` at `to` would touch: a secret destination, or a secret
   * element under the dropped element's rect. Null when the drop touches none.
   */
  private dropSecretId(entry: TargetEntry, to: MascotDragDestination): string | null {
    const registry = this.deps.registry;
    if (typeof to === "string") {
      const destination = registry.get(to);
      if (destination !== undefined && destination.options().secret) return destination.id;
    }
    const drop = this.dropRect;
    if (!this.dropRectOf(entry, to, drop)) return null;
    for (const other of registry.values()) {
      if (other === entry || !other.options().secret) continue;
      const r = registry.visibleRect(other, this.scratchRect);
      if (
        drop.left < r.right &&
        drop.right > r.left &&
        drop.top < r.bottom &&
        drop.bottom > r.top
      ) {
        return other.id;
      }
    }
    return null;
  }

  /**
   * The element's rect at the end of a drag, viewport px: centred on the destination and kept
   * inside the viewport. False when the destination element is unknown.
   */
  private dropRectOf(entry: TargetEntry, to: MascotDragDestination, out: Rect): boolean {
    const { registry, world } = this.deps;
    let destX = 0;
    let destY = 0;
    if (typeof to === "string") {
      const destination = registry.get(to);
      if (destination === undefined) return false;
      const r = registry.visibleRect(destination, this.scratchRect);
      destX = (r.left + r.right) / 2;
      destY = (r.top + r.bottom) / 2;
    } else {
      destX = to.x;
      destY = to.y;
    }
    const rect = entry.rect;
    const w = rect.right - rect.left;
    const h = rect.bottom - rect.top;
    const goalX = clamp(destX, w / 2 + 4, Math.max(w / 2 + 4, world.widthPx - w / 2 - 4));
    const goalY = clamp(destY, h / 2 + 4, Math.max(h / 2 + 4, world.heightPx - h / 2 - 4));
    out.left = goalX - w / 2;
    out.right = goalX + w / 2;
    out.top = goalY - h / 2;
    out.bottom = goalY + h / 2;
    return true;
  }

  private offscreen(entry: TargetEntry): boolean {
    return this.deps.world.isOffscreen(this.deps.registry.visibleRect(entry, this.scratchRect));
  }

  private refuseVisibly(command: MascotCommand, reason: MascotRefusal): void {
    const targetId = commandTargetId(command);
    if (targetId === null) return;
    // The event names the command's own target, the same id as its command event.
    this.deps.emit({ type: "refused", targetId, reason });
    if (reason !== "secret-target") return;
    // A drag refused for its drop shows the refusal at the secret element it would touch.
    let secretId = targetId;
    if (command.name === "drag") {
      const entry = this.deps.registry.get(command.targetId);
      if (entry !== undefined && entry.options().secret !== true) {
        secretId = this.dropSecretId(entry, command.to) ?? targetId;
      }
    }
    if (this.deps.registry.get(secretId) === undefined) return;
    this.sayShort(this.deps.secretRefusedLine(), 2.4, "alert");
    if (this.mode === "live") this.performer?.refuse(secretId);
  }

  private pump(): void {
    if (this.running !== null || this.unwinding !== null || this.queue.length === 0) return;
    if (this.mode === "offline") return;
    if (this.mode === "live" && (this.performer === null || !this.performer.canAct())) return;
    const pending = this.queue.shift();
    if (pending === undefined) return;
    this.deps.registry.refresh(true);
    this.deps.world.sync(this.deps.registry);
    const refusal = this.validate(pending.command);
    if (refusal !== null) {
      this.refuseVisibly(pending.command, refusal);
      const result = fail(refusal);
      pending.resolve(result);
      this.emitCommand(pending.command.name, commandTargetId(pending.command), result);
      this.pump();
      return;
    }
    this.start(pending);
  }

  private start(pending: Pending): void {
    const command = pending.command;
    const registry = this.deps.registry;
    switch (command.name) {
      case "walkTo":
      case "pointAt":
      case "pointAtRect":
      case "press": {
        const target = this.actionTarget(command.targetId);
        // A computed place is pointed at exactly as an element: the body sees one `pointAt`.
        const action: MascotAction =
          command.name === "walkTo"
            ? { kind: "walkTo", target, source: "command" }
            : command.name === "press"
              ? { kind: "press", target }
              : { kind: "pointAt", target };
        this.launch(action, command, pending.resolve, null, false);
        return;
      }
      case "drag": {
        const entry = registry.get(command.targetId);
        if (entry === undefined) {
          pending.resolve(fail("unknown-target"));
          return;
        }
        const drag = this.createDrag(entry, command.to);
        if (drag === null) {
          const result = fail("unknown-target");
          pending.resolve(result);
          this.emitCommand("drag", command.targetId, result);
          return;
        }
        const action: MascotAction = {
          kind: "drag",
          target: this.actionTarget(command.targetId),
          drag,
        };
        this.launch(action, command, pending.resolve, drag, false);
        return;
      }
      case "park":
      case "goHome":
        this.launch({ kind: "park" }, command, pending.resolve, null, false);
        return;
    }
  }

  private actionTarget(id: string): MascotActionTarget {
    return { id, secret: this.deps.registry.get(id)?.options().secret === true };
  }

  private createDrag(entry: TargetEntry, to: MascotDragDestination): DragHandle | null {
    const { registry, world } = this.deps;
    const drop = this.dropRect;
    if (!this.dropRectOf(entry, to, drop)) return null;
    registry.clearOffset(entry);
    const rect = entry.rect;
    return new DragHandle(
      entry.id,
      entry,
      registry,
      world,
      world.xToWorld((rect.left + rect.right) / 2),
      world.yToWorld((rect.top + rect.bottom) / 2),
      world.xToWorld((drop.left + drop.right) / 2),
      world.yToWorld((drop.top + drop.bottom) / 2),
    );
  }

  private launch(
    action: MascotAction,
    command: MascotCommand | null,
    resolve: ((result: MascotCommandResult) => void) | null,
    drag: DragHandle | null,
    internal: boolean,
  ): void {
    const task = new CommandTask(this.nextTaskId, action, internal, this);
    this.nextTaskId += 1;
    const docked = this.mode !== "live";
    const run: Running = {
      task,
      command,
      resolve,
      drag,
      docked,
      settled: false,
      returned: false,
      drop: "commit",
    };
    this.running = run;
    if (command !== null && !docked) this.deps.commandStarted(command);
    if (docked) {
      run.returned = true;
      this.finish(run, this.performDocked(task, drag));
      return;
    }
    const performer = this.performer;
    let promise: Promise<MascotStepStatus>;
    try {
      promise = performer === null ? Promise.resolve("interrupted") : performer.perform(task);
    } catch {
      promise = Promise.resolve("interrupted");
    }
    void promise
      .then(
        (status) => status,
        (): MascotStepStatus => "interrupted",
      )
      .then((status) => {
        run.returned = true;
        this.finish(run, task.cancelled ? "interrupted" : status);
        if (this.unwinding === run) {
          this.unwinding = null;
          this.pump();
        }
      });
  }

  /** Reduced motion and the fallback view: the command's effect without any motion. */
  private performDocked(task: CommandTask, drag: DragHandle | null): MascotStepStatus {
    const action = task.action;
    switch (action.kind) {
      case "walkTo":
      case "pointAt":
        return "done";
      case "press":
        this.pressFor(task);
        return "done";
      case "drag":
        if (drag !== null) drag.setOffset(drag.goalX - drag.startX, drag.goalY - drag.startY);
        return "done";
      case "park":
      case "standby":
        return "done";
    }
  }

  private interruptRunning(drop: "commit" | "cancel"): void {
    const run = this.running;
    if (run === null) return;
    run.drop = drop;
    run.task.cancel();
    this.finish(run, "interrupted");
  }

  private finish(run: Running, status: MascotStepStatus): void {
    if (run.settled) return;
    run.settled = true;
    if (this.running === run) this.running = null;
    if (!run.returned) this.unwinding = run;
    const drag = run.drag;
    if (drag !== null) {
      if (status === "done" || (status === "interrupted" && run.drop === "commit")) {
        this.commitDrag(drag);
      } else {
        this.deps.registry.clearOffset(drag.entry);
      }
    }
    if (run.command !== null && run.resolve !== null) {
      const result = statusResult(status);
      run.resolve(result);
      this.emitCommand(run.command.name, commandTargetId(run.command), result);
    }
    if (run.command !== null) this.deps.commandEnded();
    if (this.unwinding === null) this.pump();
  }

  private setSpeech(
    text: string,
    kind: MascotBubbleKind,
    seconds: number,
    resolve: ((result: MascotCommandResult) => void) | null,
  ): void {
    const previous = this.speech;
    this.speechSerial += 1;
    this.speech = {
      id: this.speechSerial,
      kind,
      text,
      until: this.timers.time + seconds,
      resolve,
    };
    previous?.resolve?.(fail("interrupted"));
    this.deps.speechChanged();
  }

  private commitDrag(drag: DragHandle): void {
    const { registry, world } = this.deps;
    const entry = drag.entry;
    if (registry.get(entry.id) !== entry) return;
    const dx = entry.offsetX;
    const dy = entry.offsetY;
    if (Math.abs(dx) < 0.5 && Math.abs(dy) < 0.5) {
      registry.clearOffset(entry);
      return;
    }
    const end = { x: entry.rect.left + dx, y: entry.rect.top + dy, dx, dy };
    const onDragEnd = entry.options().onDragEnd;
    this.deps.flush(() => {
      onDragEnd?.(end);
    });
    registry.clearOffset(entry);
    registry.remeasure(entry);
    world.sync(registry);
    this.deps.emit({ type: "drag-end", targetId: entry.id, end });
  }

  private emitCommand(
    command: MascotCommandName,
    targetId: string | null,
    result: MascotCommandResult,
  ): void {
    this.deps.emit({ type: "command", command, targetId, result });
  }
}

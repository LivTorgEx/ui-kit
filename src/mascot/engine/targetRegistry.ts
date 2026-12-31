import type { MascotTargetBehaviour, Rect } from "./types";

/**
 * What a target is: a page element (`register`), or a place the app computes in viewport px
 * (`registerRect`), such as a chart point. A rect target has no element: it is never pressed,
 * dragged or observed, and its getter is read on every refresh.
 */
export type TargetSource =
  | { readonly kind: "element"; readonly element: HTMLElement }
  | { readonly kind: "rect"; readonly read: () => Rect | null };

export interface TargetEntry {
  readonly id: string;
  readonly source: TargetSource;
  /** Latest options from the registering component. */
  readonly options: () => MascotTargetBehaviour;
  /** Layout rect in viewport px, without the mascot's drag offset. */
  readonly rect: Rect;
  /** Drag offset the mascot wants, px (y down). */
  offsetX: number;
  offsetY: number;
  /** Drag offset currently written to the element's CSS `translate`, px. */
  appliedX: number;
  appliedY: number;
}

export function createRect(): Rect {
  return { left: 0, top: 0, right: 0, bottom: 0 };
}

/** Writes the rect into `entry.rect`; true when it changed. A rect getter's null keeps it. */
function readRect(entry: TargetEntry): boolean {
  const source = entry.source;
  let left: number;
  let top: number;
  let right: number;
  let bottom: number;
  if (source.kind === "element") {
    const r = source.element.getBoundingClientRect();
    left = r.left - entry.appliedX;
    top = r.top - entry.appliedY;
    right = r.right - entry.appliedX;
    bottom = r.bottom - entry.appliedY;
  } else {
    const r = source.read();
    if (r === null) return false;
    left = r.left;
    top = r.top;
    right = r.right;
    bottom = r.bottom;
  }
  const rect = entry.rect;
  if (rect.left === left && rect.top === top && rect.right === right && rect.bottom === bottom) {
    return false;
  }
  rect.left = left;
  rect.top = top;
  rect.right = right;
  rect.bottom = bottom;
  return true;
}

/**
 * Elements (and computed places) the app registered for the mascot. Element rects are cached
 * and re-read lazily (after a window resize, any scroll, a ResizeObserver report, a periodic
 * re-measure, or at a command start), so the physics never forces layout per step; rect getters
 * are read on every refresh, so a chart point follows zoom and scroll. `version` changes
 * whenever any rect, offset or the set of entries changes, so the world rebuilds its platforms
 * only then.
 */
export class TargetRegistry {
  version = 0;
  private readonly entries = new Map<string, TargetEntry>();
  private observer: ResizeObserver | null = null;
  private dirty = true;
  /** Registered rect getters: refresh reads them every time. */
  private rectSources = 0;
  private readonly markDirty = (): void => {
    this.dirty = true;
  };

  /** Registers `element` under `id`; a later registration of the same id replaces it. */
  register(id: string, element: HTMLElement, options: () => MascotTargetBehaviour): () => void {
    return this.add(id, { kind: "element", element }, options);
  }

  /**
   * Registers a computed place under `id` (viewport px; null keeps the last place); a later
   * registration of the same id replaces it.
   */
  registerRect(
    id: string,
    read: () => Rect | null,
    options: () => MascotTargetBehaviour,
  ): () => void {
    return this.add(id, { kind: "rect", read }, options);
  }

  /** Starts listening for layout changes; returns the cleanup. */
  attach(): () => void {
    window.addEventListener("resize", this.markDirty);
    window.addEventListener("scroll", this.markDirty, { capture: true, passive: true });
    const observer = new ResizeObserver(this.markDirty);
    observer.observe(document.documentElement);
    for (const entry of this.entries.values()) {
      if (entry.source.kind === "element") observer.observe(entry.source.element);
    }
    this.observer = observer;
    this.dirty = true;
    return () => {
      window.removeEventListener("resize", this.markDirty);
      window.removeEventListener("scroll", this.markDirty, { capture: true });
      observer.disconnect();
      if (this.observer === observer) this.observer = null;
    };
  }

  get(id: string): TargetEntry | undefined {
    return this.entries.get(id);
  }

  values(): IterableIterator<TargetEntry> {
    return this.entries.values();
  }

  get size(): number {
    return this.entries.size;
  }

  invalidate(): void {
    this.dirty = true;
  }

  /** Re-reads every rect when a layout event happened (or always with `force`); rect getters always. */
  refresh(force = false): void {
    const all = force || this.dirty;
    if (!all && this.rectSources === 0) return;
    this.dirty = false;
    let changed = false;
    for (const entry of this.entries.values()) {
      if ((all || entry.source.kind === "rect") && readRect(entry)) changed = true;
    }
    if (changed) this.version += 1;
  }

  /** Re-reads one rect now (after the app moved the element). */
  remeasure(entry: TargetEntry): void {
    if (readRect(entry)) this.version += 1;
  }

  /** The element rect as shown, including the drag offset the mascot wants. */
  visibleRect(entry: TargetEntry, out: Rect): Rect {
    out.left = entry.rect.left + entry.offsetX;
    out.top = entry.rect.top + entry.offsetY;
    out.right = entry.rect.right + entry.offsetX;
    out.bottom = entry.rect.bottom + entry.offsetY;
    return out;
  }

  /** Sets the drag offset, px (y down); `flushOffsets` writes it to the element once per frame. */
  setOffset(entry: TargetEntry, x: number, y: number): void {
    if (entry.offsetX === x && entry.offsetY === y) return;
    entry.offsetX = x;
    entry.offsetY = y;
    this.version += 1;
  }

  /** Writes changed drag offsets as a temporary CSS `translate`. */
  flushOffsets(): void {
    for (const entry of this.entries.values()) {
      const source = entry.source;
      if (source.kind !== "element") continue;
      const x = Math.round(entry.offsetX * 10) / 10;
      const y = Math.round(entry.offsetY * 10) / 10;
      if (x === entry.appliedX && y === entry.appliedY) continue;
      entry.appliedX = x;
      entry.appliedY = y;
      source.element.style.translate = x === 0 && y === 0 ? "" : `${x}px ${y}px`;
    }
  }

  /** Removes the drag offset and its CSS `translate` right away. */
  clearOffset(entry: TargetEntry): void {
    if (entry.offsetX !== 0 || entry.offsetY !== 0) this.version += 1;
    entry.offsetX = 0;
    entry.offsetY = 0;
    if (entry.appliedX !== 0 || entry.appliedY !== 0) {
      entry.appliedX = 0;
      entry.appliedY = 0;
      if (entry.source.kind === "element") entry.source.element.style.translate = "";
    }
  }

  private add(id: string, source: TargetSource, options: () => MascotTargetBehaviour): () => void {
    const entry: TargetEntry = {
      id,
      source,
      options,
      rect: createRect(),
      offsetX: 0,
      offsetY: 0,
      appliedX: 0,
      appliedY: 0,
    };
    readRect(entry);
    const replaced = this.entries.get(id);
    if (replaced !== undefined) this.forget(replaced);
    this.entries.set(id, entry);
    if (source.kind === "element") this.observer?.observe(source.element);
    else this.rectSources += 1;
    this.version += 1;
    return () => {
      if (this.entries.get(id) !== entry) return;
      this.clearOffset(entry);
      this.entries.delete(id);
      this.forget(entry);
      this.version += 1;
    };
  }

  /** Stops tracking an entry that left the map. */
  private forget(entry: TargetEntry): void {
    if (entry.source.kind === "element") this.observer?.unobserve(entry.source.element);
    else this.rectSources -= 1;
  }
}

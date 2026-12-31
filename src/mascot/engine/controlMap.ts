import type { Rect } from "./types";

/** What the user can click, type into or focus. */
const CONTROL_SELECTOR = [
  "a[href]",
  "button",
  "input:not([type=hidden])",
  "select",
  "textarea",
  "summary",
  '[role="button"]',
  '[role="link"]',
  '[role="checkbox"]',
  '[role="radio"]',
  '[role="switch"]',
  '[role="tab"]',
  '[role="menuitem"]',
  '[role="option"]',
  '[role="slider"]',
  '[contenteditable="true"]',
  '[tabindex]:not([tabindex="-1"])',
].join(",");

/** Floats per rect: left, top, right, bottom. */
const STRIDE = 4;

/**
 * The viewport rects (CSS px) of the page's interactive elements: buttons, links, form fields and
 * anything focusable. Rest spots keep a mascot and its bubble off them, so a resting mascot never
 * covers what the user may click. Read at mount, after a viewport change and with the periodic
 * re-measure (never per step); `version` changes whenever the set of rects did.
 */
export class ControlMap {
  version = 0;
  private rects = new Float64Array(64 * STRIDE);
  private count = 0;

  /** Number of controls in view. */
  get size(): number {
    return this.count;
  }

  /** Re-reads the controls under `root` that are in view, skipping those inside `skip`. */
  refresh(
    root: ParentNode,
    skip: Node | null,
    viewportWidth: number,
    viewportHeight: number,
  ): void {
    const nodes = root.querySelectorAll(CONTROL_SELECTOR);
    let n = 0;
    let changed = false;
    for (const node of nodes) {
      if (skip !== null && skip.contains(node)) continue;
      const r = node.getBoundingClientRect();
      if (r.width <= 0 || r.height <= 0) continue;
      if (r.right <= 0 || r.bottom <= 0 || r.left >= viewportWidth || r.top >= viewportHeight) {
        continue;
      }
      if (this.write(n, r.left, r.top, r.right, r.bottom)) changed = true;
      n += 1;
    }
    if (n !== this.count) changed = true;
    this.count = n;
    if (changed) this.version += 1;
  }

  /** Replaces the rects (offline simulations). */
  setRects(rects: readonly Rect[]): void {
    for (let i = 0; i < rects.length; i += 1) {
      const r = rects[i];
      this.write(i, r.left, r.top, r.right, r.bottom);
    }
    this.count = rects.length;
    this.version += 1;
  }

  /** True when the rect (viewport px) overlaps a control; touching edges do not count. */
  overlaps(left: number, top: number, right: number, bottom: number): boolean {
    const rects = this.rects;
    const end = this.count * STRIDE;
    for (let i = 0; i < end; i += STRIDE) {
      if (left < rects[i + 2] && right > rects[i] && top < rects[i + 3] && bottom > rects[i + 1]) {
        return true;
      }
    }
    return false;
  }

  /** Writes rect `index`; true when it changed. */
  private write(index: number, left: number, top: number, right: number, bottom: number): boolean {
    const at = index * STRIDE;
    if (at + STRIDE > this.rects.length) {
      const grown = new Float64Array(this.rects.length * 2);
      grown.set(this.rects);
      this.rects = grown;
    }
    const rects = this.rects;
    if (
      index < this.count &&
      rects[at] === left &&
      rects[at + 1] === top &&
      rects[at + 2] === right &&
      rects[at + 3] === bottom
    ) {
      return false;
    }
    rects[at] = left;
    rects[at + 1] = top;
    rects[at + 2] = right;
    rects[at + 3] = bottom;
    return true;
  }
}

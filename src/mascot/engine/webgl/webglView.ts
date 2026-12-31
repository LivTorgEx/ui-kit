import type { MascotHost, MascotRenderStats } from "../characterTypes";
import { createWebglFrame, type WebglScissor } from "./webglFrame";
import { MascotWebglRenderer } from "./webglRenderer";
import type { WebglMascotProgram, WebglUniforms } from "./webglUniforms";
import { mascotCanvasVariants } from "./webglVariants";

/**
 * How the canvas follows the mascot. `pixel`: to the nearest CSS pixel every frame (a small
 * canvas tight around the body). `grid`: in steps of `cellPx` once the body drifted more than a
 * cell, with one cached transform string per cell (a large canvas; rare style writes).
 */
export type WebglFollow =
  | { readonly kind: "pixel" }
  | { readonly kind: "grid"; readonly cellPx: number };

/**
 * A mascot's WebGL canvas in the core's layer, following the mascot. `create` returns null
 * without WebGL2 or when the shader fails: the mascot's definition returns that null, so the
 * core shows its fallback and commands still resolve. A lost context is reported to the core and
 * the renderer is rebuilt when the browser restores it. The backing store uses the core's capped
 * device-pixel ratio.
 */
export class MascotWebglView<V4 extends string, V3 extends string, M3 extends string> {
  /** The canvas size and the anchor of the last `place`, device px. */
  readonly frame = createWebglFrame();
  private renderer: MascotWebglRenderer<V4, V3, M3> | null;
  private readonly transforms = new Map<number, string>();
  private cssW = 0;
  private cssH = 0;
  private deviceW = 0;
  private deviceH = 0;
  private leftPx = Number.NaN;
  private topPx = Number.NaN;
  private cellPx = 0;
  private cellX = Number.NaN;
  private cellY = Number.NaN;
  private drawn = false;

  private constructor(
    private readonly host: MascotHost,
    private readonly canvas: HTMLCanvasElement,
    private readonly program: WebglMascotProgram<V4, V3, M3>,
    renderer: MascotWebglRenderer<V4, V3, M3>,
  ) {
    this.renderer = renderer;
    canvas.className = mascotCanvasVariants();
    canvas.setAttribute("aria-hidden", "true");
    canvas.addEventListener("webglcontextlost", this.onLost);
    canvas.addEventListener("webglcontextrestored", this.onRestored);
    host.layer.appendChild(canvas);
  }

  static create<V4 extends string, V3 extends string, M3 extends string>(
    host: MascotHost,
    program: WebglMascotProgram<V4, V3, M3>,
  ): MascotWebglView<V4, V3, M3> | null {
    const canvas = document.createElement("canvas");
    const renderer = MascotWebglRenderer.create(canvas, program);
    if (renderer === null) return null;
    return new MascotWebglView(host, canvas, program, renderer);
  }

  /** A renderer is attached (false while the context is lost). */
  get ready(): boolean {
    return this.renderer !== null;
  }

  /** Canvas top-left corner, viewport CSS px. */
  get left(): number {
    return this.leftPx;
  }

  get top(): number {
    return this.topPx;
  }

  get cssWidth(): number {
    return this.cssW;
  }

  get cssHeight(): number {
    return this.cssH;
  }

  /**
   * Sizes the canvas (`cssWidth` × `cssHeight` CSS px), moves it toward the wanted top-left
   * corner (viewport CSS px) by the follow rule and fills `frame` with the anchor at
   * (`originX`, `originY`), viewport CSS px. Style and backing store are written only when they
   * change.
   */
  place(
    follow: WebglFollow,
    cssWidth: number,
    cssHeight: number,
    wantLeft: number,
    wantTop: number,
    originX: number,
    originY: number,
  ): void {
    const canvas = this.canvas;
    const dpr = this.host.pixelRatio;
    const width = Math.round(cssWidth * dpr);
    const height = Math.round(cssHeight * dpr);
    if (width !== this.deviceW || height !== this.deviceH) {
      this.deviceW = width;
      this.deviceH = height;
      canvas.width = width;
      canvas.height = height;
    }
    if (cssWidth !== this.cssW || cssHeight !== this.cssH) {
      this.cssW = cssWidth;
      this.cssH = cssHeight;
      canvas.style.width = `${cssWidth}px`;
      canvas.style.height = `${cssHeight}px`;
      this.resetCells();
    }
    switch (follow.kind) {
      case "pixel":
        this.followPixel(wantLeft, wantTop);
        break;
      case "grid":
        this.followGrid(follow.cellPx, wantLeft, wantTop);
        break;
    }
    const frame = this.frame;
    frame.dpr = dpr;
    frame.width = width;
    frame.height = height;
    frame.originX = (originX - this.leftPx) * dpr;
    frame.originY = (cssHeight - (originY - this.topPx)) * dpr;
    this.drawn = false;
  }

  /** Draws one frame at the last `place`; nothing while the context is lost. */
  draw(u: WebglUniforms<V4, V3, M3>, scissor: WebglScissor): void {
    const renderer = this.renderer;
    if (renderer === null) return;
    renderer.draw(u, this.frame.width, this.frame.height, scissor);
    this.drawn = true;
  }

  readStats(out: MascotRenderStats): void {
    const renderer = this.renderer;
    out.gpuMs = renderer === null ? null : renderer.readGpuMs();
    out.pixels = renderer === null ? 0 : renderer.pixels;
    out.drawCalls = this.drawn ? 1 : 0;
  }

  dispose(): void {
    const canvas = this.canvas;
    canvas.removeEventListener("webglcontextlost", this.onLost);
    canvas.removeEventListener("webglcontextrestored", this.onRestored);
    // Listeners are off first: releasing the context fires a lost event the core must not see.
    this.renderer?.dispose();
    this.renderer = null;
    canvas.remove();
    this.transforms.clear();
  }

  private followPixel(wantLeft: number, wantTop: number): void {
    const left = Math.round(wantLeft);
    const top = Math.round(wantTop);
    this.cellX = Number.NaN;
    this.cellY = Number.NaN;
    if (left === this.leftPx && top === this.topPx) return;
    this.leftPx = left;
    this.topPx = top;
    this.canvas.style.transform = `translate3d(${left}px, ${top}px, 0)`;
  }

  /** Moves the canvas to the grid cell nearest the wanted corner once the body drifted a cell. */
  private followGrid(cellPx: number, wantLeft: number, wantTop: number): void {
    if (cellPx !== this.cellPx) {
      this.cellPx = cellPx;
      this.resetCells();
    }
    if (
      !Number.isNaN(this.cellX) &&
      Math.abs(wantLeft - this.leftPx) <= cellPx &&
      Math.abs(wantTop - this.topPx) <= cellPx
    ) {
      return;
    }
    const cellX = Math.round(wantLeft / cellPx);
    const cellY = Math.round(wantTop / cellPx);
    if (cellX === this.cellX && cellY === this.cellY) return;
    this.cellX = cellX;
    this.cellY = cellY;
    this.leftPx = cellX * cellPx;
    this.topPx = cellY * cellPx;
    const key = (cellX + 32768) * 65536 + (cellY + 32768);
    let transform = this.transforms.get(key);
    if (transform === undefined) {
      transform = `translate3d(${this.leftPx}px, ${this.topPx}px, 0)`;
      this.transforms.set(key, transform);
    }
    this.canvas.style.transform = transform;
  }

  /** A new canvas or cell size: the cached transforms are stale and the next grid place moves. */
  private resetCells(): void {
    this.transforms.clear();
    this.cellX = Number.NaN;
    this.cellY = Number.NaN;
  }

  private readonly onLost = (event: Event): void => {
    // Ask the browser to restore the context; the core shows its fallback meanwhile.
    event.preventDefault();
    this.renderer = null;
    this.host.setContextLost(true);
  };

  private readonly onRestored = (): void => {
    this.renderer = MascotWebglRenderer.create(this.canvas, this.program);
    if (this.renderer !== null) this.host.setContextLost(false);
  };
}

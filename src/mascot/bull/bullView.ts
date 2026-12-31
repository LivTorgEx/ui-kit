import type { MascotHost, MascotRenderStats } from "../engine/characterTypes";
import { createWebglScissor, writeScissor } from "../engine/webgl/webglFrame";
import type { MascotWebglView, WebglFollow } from "../engine/webgl/webglView";
import { BULL_HEIGHT, UNIT } from "./constants";
import type { BullDisplay, BullFrame } from "./bullDisplay";
import { BullHitShapes } from "./bullHitShapes";
import { STAR_COUNT } from "./bullModel";
import { CONTOUR_PX, writeBullTokens } from "./bullPalette";
import type { BullParticles } from "./bullParticles";
import { BullPlacement, type BullPose } from "./bullPose";
import { BullRig } from "./bullRig";
import { BullSleepLetters, LETTER_COUNT } from "./bullSleepLetters";
import {
  createBullUniforms,
  type BullMat3Uniform,
  type BullVec3Uniform,
  type BullVec4Uniform,
} from "./bullUniforms";

/** Canvas size in body heights, and where the root sits in it (fractions of the size). */
const CANVAS_WIDTH = 2.6;
const CANVAS_HEIGHT = 2.8;
const ROOT_U = 0.5;
const ROOT_V = 0.56;
/** The canvas moves in steps of this many body heights (cached transforms, rare writes). */
const CELL = 0.25;
/** Contact shadow: half width at rest (m), its opacity there and its height per width. */
const SHADOW_HALF_WIDTH = 0.11;
const SHADOW_ALPHA = 0.26;
const SHADOW_FLAT = 0.24;
/** The scissor reaches this far past the silhouette: the contour and its smoothing, CSS px. */
const SCISSOR_PAD = CONTOUR_PX + 2;
/** Half the extent of a sleep letter and of a particle, in em and in sizes. */
const LETTER_REACH = 0.35;
const PARTICLE_REACH = 1.6;

/**
 * Bull on screen: a WebGL canvas a few body heights large on the shared core, which follows the
 * body in grid steps and recovers a lost context. Each frame the rig builds the pose, records the
 * silhouette the pointer grabs and fills the uniforms; one scissored draw ray-marches the body
 * with its effects. While the context is lost nothing is drawn and nothing is grabbable.
 */
export class BullView implements BullDisplay {
  private readonly rig = new BullRig();
  private readonly hits = new BullHitShapes();
  private readonly letters = new BullSleepLetters();
  private readonly letterData = new Float64Array(LETTER_COUNT * 4);
  private readonly placement = new BullPlacement();
  private readonly uniforms = createBullUniforms();
  private readonly scissor = createWebglScissor();
  private readonly observer: ResizeObserver | null;
  /** The grid follow for the current size, replaced only when its cell changes. */
  private follow: WebglFollow = { kind: "grid", cellPx: 0 };
  private cellPx = 0;
  private tokensSeen = -1;

  constructor(
    private readonly host: MascotHost,
    private readonly view: MascotWebglView<BullVec4Uniform, BullVec3Uniform, BullMat3Uniform>,
  ) {
    if (typeof ResizeObserver === "undefined") {
      this.observer = null;
    } else {
      this.observer = new ResizeObserver(this.onResize);
      this.observer.observe(host.layer);
    }
  }

  render(pose: BullPose, frame: BullFrame, particles: BullParticles): void {
    const host = this.host;
    const world = host.world;
    const view = this.view;
    const ppm = world.pxPerMeter;
    const bodyPx = BULL_HEIGHT * ppm;
    const width = Math.round(bodyPx * CANVAS_WIDTH);
    const height = Math.round(bodyPx * CANVAS_HEIGHT);
    const cell = Math.max(4, Math.round(bodyPx * CELL));
    if (cell !== this.cellPx) {
      this.cellPx = cell;
      this.follow = { kind: "grid", cellPx: cell };
    }
    const rootPx = world.xToPx(frame.rootX);
    const rootPy = world.yToPx(frame.rootY);
    const pivotX = rootPx + frame.tremble;
    view.place(
      this.follow,
      width,
      height,
      rootPx - width * ROOT_U,
      rootPy - height * ROOT_V,
      pivotX,
      rootPy,
    );
    this.hits.reset();
    if (!view.ready) return;
    const u = this.uniforms;
    if (host.tokensVersion !== this.tokensSeen) {
      this.tokensSeen = host.tokensVersion;
      writeBullTokens(host.tokens, u);
    }
    const left = view.left;
    const top = view.top;
    const placement = this.placement;
    placement.x = pivotX - left;
    placement.y = rootPy - top;
    placement.scale = ppm * UNIT;
    placement.roll = frame.roll;
    const rig = this.rig;
    const hits = this.hits;
    rig.build(pose, placement, hits);
    rig.writeUniforms(u, pose, ppm, placement);

    const canvas = view.frame;
    const dpr = canvas.dpr;
    u.res[0] = canvas.width;
    u.res[1] = canvas.height;
    u.origin[0] = canvas.originX;
    u.origin[1] = canvas.originY;
    u.upp = 1 / (ppm * dpr);
    const v = u.vec4;
    v.u_view[2] = CONTOUR_PX / ppm;

    // The scissor around the silhouette, in metres from the pivot (y up), grown by the effects.
    const pad = SCISSOR_PAD / ppm;
    let minX = Infinity;
    let maxX = -Infinity;
    let minY = Infinity;
    let maxY = -Infinity;
    if (!hits.empty) {
      minX = (hits.left - placement.x) / ppm - pad;
      maxX = (hits.right - placement.x) / ppm + pad;
      minY = (placement.y - hits.bottom) / ppm - pad;
      maxY = (placement.y - hits.top) / ppm + pad;
    }

    const shadow = v.u_shadow;
    shadow[3] = 0;
    if (frame.shadowAlpha > 0.01 && !Number.isNaN(frame.shadowY)) {
      // Higher above the surface, the shadow shrinks and fades.
      const half = SHADOW_HALF_WIDTH * (0.6 + 0.4 * frame.shadowAlpha);
      shadow[0] = -frame.tremble / ppm;
      shadow[1] = (rootPy - world.yToPx(frame.shadowY)) / ppm;
      shadow[2] = half;
      shadow[3] = frame.shadowAlpha * SHADOW_ALPHA;
      minX = Math.min(minX, shadow[0] - half);
      maxX = Math.max(maxX, shadow[0] + half);
      minY = Math.min(minY, shadow[1] - half * SHADOW_FLAT);
      maxY = Math.max(maxY, shadow[1] + half * SHADOW_FLAT);
    }

    const fx = v.u_fx;
    if (fx[2] > 0) {
      const stars = v.u_stars;
      const reach = fx[3] + pad;
      for (let i = 0; i < STAR_COUNT; i += 1) {
        minX = Math.min(minX, stars[i * 4] - reach);
        maxX = Math.max(maxX, stars[i * 4] + reach);
        minY = Math.min(minY, stars[i * 4 + 1] - reach);
        maxY = Math.max(maxY, stars[i * 4 + 1] + reach);
      }
    }
    if (fx[1] > 0) {
      const sweat = v.u_sweat;
      minX = Math.min(minX, sweat[0] - sweat[2] - pad);
      maxX = Math.max(maxX, sweat[0] + sweat[2] + pad);
      minY = Math.min(minY, sweat[1] - sweat[2] - pad);
      maxY = Math.max(maxY, sweat[1] + sweat[3] + pad);
    }

    const letterAlpha = v.u_letterAlpha;
    letterAlpha.fill(0);
    if (frame.sleeping) {
      const head = rig.headTop;
      const data = this.letterData;
      const count = this.letters.write(
        data,
        letterAlpha,
        frame.letterClock,
        head.x,
        -head.y,
        bodyPx,
        frame.letterSide,
      );
      const out = v.u_letters;
      for (let i = 0; i < count; i += 1) {
        const k = i * 4;
        out[k] = (data[k] - placement.x) / ppm;
        out[k + 1] = (placement.y - data[k + 1]) / ppm;
        out[k + 2] = data[k + 2] / ppm;
        out[k + 3] = -data[k + 3];
        if (letterAlpha[i] <= 0) continue;
        const reach = out[k + 2] * LETTER_REACH + pad;
        minX = Math.min(minX, out[k] - reach);
        maxX = Math.max(maxX, out[k] + reach);
        minY = Math.min(minY, out[k + 1] - reach);
        maxY = Math.max(maxY, out[k + 1] + reach);
      }
    }

    let particleCount = 0;
    if (particles.count > 0) {
      const out = v.u_particle;
      particleCount = particles.write(
        out,
        v.u_particleTone,
        ppm,
        world.heightPx,
        left,
        top,
        view.cssWidth,
        view.cssHeight,
        placement.x,
        placement.y,
      );
      for (let i = 0; i < particleCount; i += 1) {
        const k = i * 4;
        const reach = out[k + 2] * PARTICLE_REACH + pad;
        minX = Math.min(minX, out[k] - reach);
        maxX = Math.max(maxX, out[k] + reach);
        minY = Math.min(minY, out[k + 1] - reach);
        maxY = Math.max(maxY, out[k + 1] + reach);
      }
    }
    v.u_view[3] = particleCount;

    const scissor = this.scissor;
    if (minX < maxX && minY < maxY) {
      writeScissor(scissor, canvas, ppm * dpr, minX, maxX, minY, maxY);
    } else {
      scissor.fill(0);
    }
    view.draw(u, scissor);
  }

  /** Silhouette of the last frame at a viewport point (CSS px). */
  hitTest(x: number, y: number): boolean {
    return this.hits.contains(x - this.view.left, y - this.view.top);
  }

  /** Top of the head in the last frame, viewport CSS px. */
  headX(): number {
    return this.rig.headTop.x + this.view.left;
  }

  headY(): number {
    return -this.rig.headTop.y + this.view.top;
  }

  readStats(out: MascotRenderStats): void {
    this.view.readStats(out);
  }

  dispose(): void {
    this.observer?.disconnect();
    this.view.dispose();
  }

  private readonly onResize = (): void => {
    // The viewport changed size: the docked pose renders only on demand, so ask for a frame.
    this.host.invalidate();
  };
}

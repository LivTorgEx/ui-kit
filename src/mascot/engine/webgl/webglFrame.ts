import { clamp } from "../math";

/** Where the mascot's anchor sits in its canvas, and the canvas size, device px. */
export interface WebglCanvasFrame {
  /** Device pixels per CSS px. */
  dpr: number;
  /** Canvas size in device px. */
  width: number;
  height: number;
  /** The anchor in device px, GL convention (origin bottom-left). */
  originX: number;
  originY: number;
}

export function createWebglFrame(): WebglCanvasFrame {
  return { dpr: 1, width: 0, height: 0, originX: 0, originY: 0 };
}

/** Rectangle of device px that can show anything this frame: x, y (bottom-left), w, h. */
export type WebglScissor = Int32Array;

export function createWebglScissor(): WebglScissor {
  return new Int32Array(4);
}

/**
 * Writes the scissor for a box around the anchor (metres; x right, y up) at `ppm` device px per
 * metre: whole pixels that cover it, clamped to the canvas. Allocation free.
 */
export function writeScissor(
  scissor: WebglScissor,
  frame: WebglCanvasFrame,
  ppm: number,
  minX: number,
  maxX: number,
  minY: number,
  maxY: number,
): void {
  const x0 = clamp(Math.floor(frame.originX + minX * ppm), 0, frame.width);
  const x1 = clamp(Math.ceil(frame.originX + maxX * ppm), 0, frame.width);
  const y0 = clamp(Math.floor(frame.originY + minY * ppm), 0, frame.height);
  const y1 = clamp(Math.ceil(frame.originY + maxY * ppm), 0, frame.height);
  scissor[0] = x0;
  scissor[1] = y0;
  scissor[2] = x1 - x0;
  scissor[3] = y1 - y0;
}

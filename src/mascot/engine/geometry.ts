/** Axis-aligned box in world metres (y up). */
export interface Aabb {
  minX: number;
  minY: number;
  maxX: number;
  maxY: number;
}

/** Where a segment enters a box: the segment parameter (0..1) and the entry face normal. */
export interface SegmentHit {
  t: number;
  nx: number;
  ny: number;
}

export function createAabb(): Aabb {
  return { minX: 0, minY: 0, maxX: 0, maxY: 0 };
}

export function setAabb(out: Aabb, minX: number, minY: number, maxX: number, maxY: number): Aabb {
  out.minX = minX;
  out.minY = minY;
  out.maxX = maxX;
  out.maxY = maxY;
  return out;
}

export function copyAabb(out: Aabb, from: Aabb): Aabb {
  return setAabb(out, from.minX, from.minY, from.maxX, from.maxY);
}

export function createSegmentHit(): SegmentHit {
  return { t: 0, nx: 0, ny: 0 };
}

export function aabbOverlaps(a: Aabb, b: Aabb): boolean {
  return a.minX < b.maxX && a.maxX > b.minX && a.minY < b.maxY && a.maxY > b.minY;
}

export function aabbContains(box: Aabb, x: number, y: number, inflate = 0): boolean {
  return (
    x >= box.minX - inflate &&
    x <= box.maxX + inflate &&
    y >= box.minY - inflate &&
    y <= box.maxY + inflate
  );
}

export function aabbCenterX(box: Aabb): number {
  return (box.minX + box.maxX) / 2;
}

export function aabbCenterY(box: Aabb): number {
  return (box.minY + box.maxY) / 2;
}

/**
 * Slab test of the segment (x0, y0) → (x1, y1) against `box` grown by `inflate` (a circle sweep
 * approximated by the grown box). Only an entry from outside counts: a segment that starts
 * inside the grown box returns false, so bodies in front of a large element are not trapped.
 */
export function segmentEntersAabb(
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  box: Aabb,
  inflate: number,
  out: SegmentHit,
): boolean {
  const minX = box.minX - inflate;
  const minY = box.minY - inflate;
  const maxX = box.maxX + inflate;
  const maxY = box.maxY + inflate;
  if (x0 > minX && x0 < maxX && y0 > minY && y0 < maxY) return false;
  const dx = x1 - x0;
  const dy = y1 - y0;
  let tEnter = -Infinity;
  let tExit = Infinity;
  let nx = 0;
  let ny = 0;
  if (Math.abs(dx) < 1e-12) {
    if (x0 < minX || x0 > maxX) return false;
  } else {
    const a = (minX - x0) / dx;
    const b = (maxX - x0) / dx;
    const near = Math.min(a, b);
    if (near > tEnter) {
      tEnter = near;
      nx = dx > 0 ? -1 : 1;
      ny = 0;
    }
    tExit = Math.min(tExit, Math.max(a, b));
  }
  if (Math.abs(dy) < 1e-12) {
    if (y0 < minY || y0 > maxY) return false;
  } else {
    const a = (minY - y0) / dy;
    const b = (maxY - y0) / dy;
    const near = Math.min(a, b);
    if (near > tEnter) {
      tEnter = near;
      nx = 0;
      ny = dy > 0 ? -1 : 1;
    }
    tExit = Math.min(tExit, Math.max(a, b));
  }
  if (tEnter > tExit || tEnter > 1 || tExit < 0 || (nx === 0 && ny === 0)) return false;
  if (tEnter < 0) tEnter = 0;
  out.t = tEnter;
  out.nx = nx;
  out.ny = ny;
  return true;
}

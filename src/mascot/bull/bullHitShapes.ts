const START_SHAPES = 64;
const STRIDE = 6;
const ELLIPSE = 0;
const CAPSULE = 1;
/** Ellipsoids and tubes thinner than this on screen grab nothing, CSS px. */
const MIN_EXTENT = 0.05;
/** A tube whose projected length is below this many radii is seen end-on: its round end. */
const END_ON = 0.35;

/**
 * The grabbable screen shapes of the last frame, in canvas CSS px (y down): ellipses (the
 * inverse of their unit-disc map) and capsules. Typed arrays that grow only when a frame has
 * more shapes than any frame before (never once warm): no shape is dropped and hit tests never
 * allocate. The adders read their shape from `ellipsoid` or `segment` in view space (canvas CSS
 * px, y up).
 */
export class BullHitShapes {
  private kinds = new Uint8Array(START_SHAPES);
  private data = new Float64Array(START_SHAPES * STRIDE);
  private count = 0;
  left = Infinity;
  top = Infinity;
  right = -Infinity;
  bottom = -Infinity;

  reset(): void {
    this.count = 0;
    this.left = Infinity;
    this.top = Infinity;
    this.right = -Infinity;
    this.bottom = -Infinity;
  }

  get empty(): boolean {
    return this.count === 0;
  }

  /**
   * The ellipsoid the next `addEllipsoid` adds, in view space: centre x, y, then the first two
   * rows of its axes `A` (a00 a01 a02 a10 a11 a12). Callers fill it in place: a hot path hands
   * over no unboxed numbers.
   */
  readonly ellipsoid = new Float64Array(8);

  /**
   * The exact orthographic silhouette of the ellipsoid `centre + A·u` (|u| = 1) in `ellipsoid`:
   * an ellipse, stored as its centre and the inverse of its map from the unit disc.
   */
  addEllipsoid(): void {
    const e = this.ellipsoid;
    const a00 = e[2];
    const a01 = e[3];
    const a02 = e[4];
    const a10 = e[5];
    const a11 = e[6];
    const a12 = e[7];
    // The silhouette is the image of the unit sphere under the first two rows B of the axes:
    // an ellipse with the shape matrix B·Bᵀ.
    const s00 = a00 * a00 + a01 * a01 + a02 * a02;
    const s01 = a00 * a10 + a01 * a11 + a02 * a12;
    const s11 = a10 * a10 + a11 * a11 + a12 * a12;
    const mean = (s00 + s11) / 2;
    const spread = Math.sqrt(Math.max(0, ((s00 - s11) / 2) * ((s00 - s11) / 2) + s01 * s01));
    const sig1 = Math.sqrt(mean + spread);
    const sig2 = Math.sqrt(Math.max(mean - spread, 0));
    if (sig2 < MIN_EXTENT) return;
    let u1x = 1;
    let u1y = 0;
    if (Math.abs(s01) > 1e-9) {
      const ex = mean + spread - s11;
      const len = Math.sqrt(ex * ex + s01 * s01);
      u1x = ex / len;
      u1y = s01 / len;
    } else if (s11 > s00) {
      u1x = 0;
      u1y = 1;
    }
    const u2x = -u1y;
    const u2y = u1x;
    // Unit disc (s, t) to canvas CSS px; view y is up, screen y is down.
    const ma = u1x * sig1;
    const mb = -u1y * sig1;
    const mc = u2x * sig2;
    const md = -u2y * sig2;
    const det = ma * md - mc * mb;
    if (Math.abs(det) <= 1e-9) return;
    this.reserve();
    const cx = e[0];
    const cy = -e[1];
    const k = this.count * STRIDE;
    const d = this.data;
    this.kinds[this.count] = ELLIPSE;
    d[k] = cx;
    d[k + 1] = cy;
    d[k + 2] = md / det;
    d[k + 3] = -mc / det;
    d[k + 4] = -mb / det;
    d[k + 5] = ma / det;
    this.count += 1;
    const rx = Math.sqrt(ma * ma + mc * mc);
    const ry = Math.sqrt(mb * mb + md * md);
    if (cx - rx < this.left) this.left = cx - rx;
    if (cx + rx > this.right) this.right = cx + rx;
    if (cy - ry < this.top) this.top = cy - ry;
    if (cy + ry > this.bottom) this.bottom = cy + ry;
  }

  /** The segment the next `addTube` or `addCapsule` adds, in view space: ax ay bx by r. */
  readonly segment = new Float64Array(5);

  /** The tube `segment`: a capsule, or its round end when it is seen end-on. */
  addTube(): void {
    const g = this.segment;
    const dx = g[2] - g[0];
    const dy = g[3] - g[1];
    const r = g[4];
    const projected = Math.sqrt(dx * dx + dy * dy);
    if (projected < r * END_ON || r <= MIN_EXTENT) {
      const e = this.ellipsoid;
      e[0] = (g[0] + g[2]) / 2;
      e[1] = (g[1] + g[3]) / 2;
      e[2] = r;
      e[3] = 0;
      e[4] = 0;
      e[5] = 0;
      e[6] = r;
      e[7] = 0;
      this.addEllipsoid();
      return;
    }
    this.addCapsule();
  }

  /** The capsule `segment`, however short it is on screen. */
  addCapsule(): void {
    this.reserve();
    const g = this.segment;
    const ax = g[0];
    const ay = -g[1];
    const bx = g[2];
    const by = -g[3];
    const r = g[4];
    const k = this.count * STRIDE;
    const d = this.data;
    this.kinds[this.count] = CAPSULE;
    d[k] = ax;
    d[k + 1] = ay;
    d[k + 2] = bx;
    d[k + 3] = by;
    d[k + 4] = r;
    this.count += 1;
    this.left = Math.min(this.left, ax - r, bx - r);
    this.right = Math.max(this.right, ax + r, bx + r);
    this.top = Math.min(this.top, ay - r, by - r);
    this.bottom = Math.max(this.bottom, ay + r, by + r);
  }

  contains(x: number, y: number): boolean {
    if (x < this.left || x > this.right || y < this.top || y > this.bottom) return false;
    const d = this.data;
    for (let i = 0; i < this.count; i += 1) {
      const k = i * STRIDE;
      if (this.kinds[i] === ELLIPSE) {
        const dx = x - d[k];
        const dy = y - d[k + 1];
        const s = d[k + 2] * dx + d[k + 3] * dy;
        const t = d[k + 4] * dx + d[k + 5] * dy;
        if (s * s + t * t <= 1) return true;
      } else {
        const vx = d[k + 2] - d[k];
        const vy = d[k + 3] - d[k + 1];
        const len2 = vx * vx + vy * vy;
        const u = len2 > 0 ? ((x - d[k]) * vx + (y - d[k + 1]) * vy) / len2 : 0;
        const c = u < 0 ? 0 : u > 1 ? 1 : u;
        const ex = x - (d[k] + vx * c);
        const ey = y - (d[k + 1] + vy * c);
        if (ex * ex + ey * ey <= d[k + 4] * d[k + 4]) return true;
      }
    }
    return false;
  }

  /** Room for one more shape: the arrays double when full. */
  private reserve(): void {
    if (this.count < this.kinds.length) return;
    const kinds = new Uint8Array(this.kinds.length * 2);
    kinds.set(this.kinds);
    const data = new Float64Array(this.data.length * 2);
    data.set(this.data);
    this.kinds = kinds;
    this.data = data;
  }
}

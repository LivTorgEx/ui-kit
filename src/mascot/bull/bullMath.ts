import { clamp } from "../engine/math";

/** A mutable 3D vector. View space: x right, y up, z toward the viewer. */
export class Vec3 {
  x: number;
  y: number;
  z: number;

  constructor(x = 0, y = 0, z = 0) {
    this.x = x;
    this.y = y;
    this.z = z;
  }

  set(x: number, y: number, z: number): this {
    this.x = x;
    this.y = y;
    this.z = z;
    return this;
  }

  copy(v: Vec3): this {
    this.x = v.x;
    this.y = v.y;
    this.z = v.z;
    return this;
  }

  normalize(): this {
    const len = Math.sqrt(this.x * this.x + this.y * this.y + this.z * this.z);
    if (len > 1e-9) {
      this.x /= len;
      this.y /= len;
      this.z /= len;
    }
    return this;
  }
}

/**
 * A mutable affine transform `p' = M p + t` (row-major M). Every method writes into `this`, so
 * a frame composes its whole transform hierarchy without allocating.
 */
export class Xform {
  m00 = 1;
  m01 = 0;
  m02 = 0;
  m10 = 0;
  m11 = 1;
  m12 = 0;
  m20 = 0;
  m21 = 0;
  m22 = 1;
  tx = 0;
  ty = 0;
  tz = 0;

  identity(): this {
    return this.setLinear(1, 0, 0, 0, 1, 0, 0, 0, 1);
  }

  /** A linear map (no translation). */
  setLinear(
    m00: number,
    m01: number,
    m02: number,
    m10: number,
    m11: number,
    m12: number,
    m20: number,
    m21: number,
    m22: number,
  ): this {
    this.m00 = m00;
    this.m01 = m01;
    this.m02 = m02;
    this.m10 = m10;
    this.m11 = m11;
    this.m12 = m12;
    this.m20 = m20;
    this.m21 = m21;
    this.m22 = m22;
    this.tx = 0;
    this.ty = 0;
    this.tz = 0;
    return this;
  }

  copy(a: Xform): this {
    this.setLinear(a.m00, a.m01, a.m02, a.m10, a.m11, a.m12, a.m20, a.m21, a.m22);
    this.tx = a.tx;
    this.ty = a.ty;
    this.tz = a.tz;
    return this;
  }

  /** Rotation about x: a positive angle tips +y toward +z (a forward nod). */
  setRotX(angle: number): this {
    const c = Math.cos(angle);
    const s = Math.sin(angle);
    return this.setLinear(1, 0, 0, 0, c, -s, 0, s, c);
  }

  /** Rotation about y: a positive angle turns +z (the face) toward +x (screen right). */
  setRotY(angle: number): this {
    const c = Math.cos(angle);
    const s = Math.sin(angle);
    return this.setLinear(c, 0, s, 0, 1, 0, -s, 0, c);
  }

  /** Rotation about z: a positive angle turns +x toward +y (counter-clockwise on screen). */
  setRotZ(angle: number): this {
    const c = Math.cos(angle);
    const s = Math.sin(angle);
    return this.setLinear(c, -s, 0, s, c, 0, 0, 0, 1);
  }

  /** Yaw, then pitch, then roll (`rotZ(roll) · rotX(pitch) · rotY(yaw)`). */
  setRotYXZ(yaw: number, pitch: number, roll: number): this {
    const cy = Math.cos(yaw);
    const sy = Math.sin(yaw);
    const cp = Math.cos(pitch);
    const sp = Math.sin(pitch);
    const cr = Math.cos(roll);
    const sr = Math.sin(roll);
    // rotX(pitch) · rotY(yaw)
    const a00 = cy;
    const a02 = sy;
    const a10 = sp * sy;
    const a11 = cp;
    const a12 = -sp * cy;
    const a20 = -cp * sy;
    const a21 = sp;
    const a22 = cp * cy;
    return this.setLinear(
      cr * a00 - sr * a10,
      -sr * a11,
      cr * a02 - sr * a12,
      sr * a00 + cr * a10,
      cr * a11,
      sr * a02 + cr * a12,
      a20,
      a21,
      a22,
    );
  }

  setScale(x: number, y: number, z: number): this {
    return this.setLinear(x, 0, 0, 0, y, 0, 0, 0, z);
  }

  setTranslation(x: number, y: number, z: number): this {
    this.identity();
    this.tx = x;
    this.ty = y;
    this.tz = z;
    return this;
  }

  /** `this = a ∘ b`: applies `b` first, then `a`. Safe when `this` is `a` or `b`. */
  compose(a: Xform, b: Xform): this {
    const n00 = a.m00 * b.m00 + a.m01 * b.m10 + a.m02 * b.m20;
    const n01 = a.m00 * b.m01 + a.m01 * b.m11 + a.m02 * b.m21;
    const n02 = a.m00 * b.m02 + a.m01 * b.m12 + a.m02 * b.m22;
    const n10 = a.m10 * b.m00 + a.m11 * b.m10 + a.m12 * b.m20;
    const n11 = a.m10 * b.m01 + a.m11 * b.m11 + a.m12 * b.m21;
    const n12 = a.m10 * b.m02 + a.m11 * b.m12 + a.m12 * b.m22;
    const n20 = a.m20 * b.m00 + a.m21 * b.m10 + a.m22 * b.m20;
    const n21 = a.m20 * b.m01 + a.m21 * b.m11 + a.m22 * b.m21;
    const n22 = a.m20 * b.m02 + a.m21 * b.m12 + a.m22 * b.m22;
    const tx = a.m00 * b.tx + a.m01 * b.ty + a.m02 * b.tz + a.tx;
    const ty = a.m10 * b.tx + a.m11 * b.ty + a.m12 * b.tz + a.ty;
    const tz = a.m20 * b.tx + a.m21 * b.ty + a.m22 * b.tz + a.tz;
    this.setLinear(n00, n01, n02, n10, n11, n12, n20, n21, n22);
    this.tx = tx;
    this.ty = ty;
    this.tz = tz;
    return this;
  }

  /** Keeps the linear part and turns it around `pivot`: `p → pivot + M (p − pivot)`. */
  aroundPivot(px: number, py: number, pz: number): this {
    this.tx = px - (this.m00 * px + this.m01 * py + this.m02 * pz);
    this.ty = py - (this.m10 * px + this.m11 * py + this.m12 * pz);
    this.tz = pz - (this.m20 * px + this.m21 * py + this.m22 * pz);
    return this;
  }

  /** Adds a translation applied before the map: `this = this ∘ translate(x, y, z)`. */
  preTranslate(x: number, y: number, z: number): this {
    this.tx += this.m00 * x + this.m01 * y + this.m02 * z;
    this.ty += this.m10 * x + this.m11 * y + this.m12 * z;
    this.tz += this.m20 * x + this.m21 * y + this.m22 * z;
    return this;
  }

  applyPoint(x: number, y: number, z: number, out: Vec3): Vec3 {
    return out.set(
      this.m00 * x + this.m01 * y + this.m02 * z + this.tx,
      this.m10 * x + this.m11 * y + this.m12 * z + this.ty,
      this.m20 * x + this.m21 * y + this.m22 * z + this.tz,
    );
  }

  applyDir(x: number, y: number, z: number, out: Vec3): Vec3 {
    return out.set(
      this.m00 * x + this.m01 * y + this.m02 * z,
      this.m10 * x + this.m11 * y + this.m12 * z,
      this.m20 * x + this.m21 * y + this.m22 * z,
    );
  }

  /** The cube root of the absolute determinant: the average scale factor. */
  averageScale(): number {
    const det =
      this.m00 * (this.m11 * this.m22 - this.m12 * this.m21) -
      this.m01 * (this.m10 * this.m22 - this.m12 * this.m20) +
      this.m02 * (this.m10 * this.m21 - this.m11 * this.m20);
    return Math.cbrt(Math.abs(det));
  }
}

export function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

/** Ease in and out, for a 0..1 progress. */
export function easeInOut(t: number): number {
  const c = clamp(t, 0, 1);
  return c < 0.5 ? 2 * c * c : 1 - ((-2 * c + 2) * (-2 * c + 2)) / 2;
}

/** The angle wrapped into -PI..PI. */
export function wrapAngle(angle: number): number {
  const turn = Math.PI * 2;
  let a = angle % turn;
  if (a > Math.PI) a -= turn;
  if (a < -Math.PI) a += turn;
  return a;
}

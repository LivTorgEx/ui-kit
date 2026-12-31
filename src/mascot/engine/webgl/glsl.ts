/** A 3-vector of numbers (directions, colours, points). */
export type Vec3Tuple = readonly [number, number, number];

/** A number as a GLSL float literal (always with a decimal point). */
export function glslFloat(value: number): string {
  const text = Number.isInteger(value) ? value.toFixed(1) : value.toPrecision(7);
  return text.includes(".") || text.includes("e") ? text : `${text}.0`;
}

/** A 3-vector as a GLSL `vec3(...)` literal. */
export function glslVec3(v: Vec3Tuple): string {
  return `vec3(${glslFloat(v[0])}, ${glslFloat(v[1])}, ${glslFloat(v[2])})`;
}

export function normalize3(x: number, y: number, z: number): Vec3Tuple {
  const l = Math.hypot(x, y, z);
  return [x / l, y / l, z / l];
}

export function cross3(a: Vec3Tuple, b: Vec3Tuple): Vec3Tuple {
  return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
}

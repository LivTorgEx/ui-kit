/*
 * GLSL building blocks shared by every WebGL mascot. A mascot's fragment shader is its own
 * header (uniforms, constants), these chunks in dependency order and its own scene functions,
 * joined by blank lines. Units are metres; screen point `q = (gl_FragCoord.xy - u_origin) *
 * u_upp`, y up. Chunks carry no trailing newline.
 */

/** Full-screen triangle from gl_VertexID: no vertex buffers. */
export const FULLSCREEN_VERTEX_SHADER = `#version 300 es
void main() {
  vec2 p = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2));
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}
`;

/** `hash11(n)`: a pseudo-random 0..1 from a float. */
export const GLSL_HASH11 = `float hash11(float n) {
  return fract(sin(n * 127.1) * 43758.5453);
}`;

/** `hash21(p)`: a pseudo-random 0..1 from a 2D point. */
export const GLSL_HASH21 = `float hash21(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}`;

/** `sdSeg(p, a, b)`: distance from a 2D point to the segment a-b. */
export const GLSL_SD_SEGMENT = `float sdSeg(vec2 p, vec2 a, vec2 b) {
  vec2 pa = p - a;
  vec2 ba = b - a;
  float h = clamp(dot(pa, ba) / max(dot(ba, ba), 1e-8), 0.0, 1.0);
  return length(pa - ba * h);
}`;

/** `sdBox2(p, b)`: signed distance to a 2D box of half size b around the origin. */
export const GLSL_SD_BOX2 = `float sdBox2(vec2 p, vec2 b) {
  vec2 d = abs(p) - b;
  return length(max(d, vec2(0.0))) + min(max(d.x, d.y), 0.0);
}`;

/** `sdBox3(p, b)`: signed distance to a box of half size b around the origin. */
export const GLSL_SD_BOX3 = `float sdBox3(vec3 p, vec3 b) {
  vec3 d = abs(p) - b;
  return length(max(d, vec3(0.0))) + min(max(d.x, max(d.y, d.z)), 0.0);
}`;

/** `sdCylY(p, r, h)`: capped cylinder around the y axis. */
export const GLSL_SD_CYLINDER_Y = `// Capped cylinder around the y axis: radius r, half height h.
float sdCylY(vec3 p, float r, float h) {
  vec2 d = abs(vec2(length(p.xz), p.y)) - vec2(r, h);
  return min(max(d.x, d.y), 0.0) + length(max(d, vec2(0.0)));
}`;

/** `smin(a, b, k)`: polynomial smooth minimum with blend width k. */
export const GLSL_SMIN = `float smin(float a, float b, float k) {
  float h = max(k - abs(a - b), 0.0) / k;
  return min(a, b) - h * h * k * 0.25;
}`;

/** `opU(a, b)`: hard union of two (distance, material) pairs. */
export const GLSL_OP_UNION = `vec2 opU(vec2 a, vec2 b) {
  return a.x < b.x ? a : b;
}`;

/** `toSrgb(c)`: linear colour to sRGB, clamped to 0..1. */
export const GLSL_TO_SRGB = `vec3 toSrgb(vec3 c) {
  vec3 x = clamp(c, vec3(0.0), vec3(1.0));
  return mix(x * 12.92, 1.055 * pow(x, vec3(1.0 / 2.4)) - 0.055, step(vec3(0.0031308), x));
}`;

/** `fresnel(f0, ndv)`: Schlick's Fresnel term. */
export const GLSL_FRESNEL = `float fresnel(float f0, float ndv) {
  float k = 1.0 - ndv;
  return f0 + (1.0 - f0) * k * k * k * k * k;
}`;

/**
 * `calcNormal(p)`: tetrahedral SDF normal with a 0.6 mm step. The mascot declares
 * `vec2 map(vec3 p)` (signed distance in metres, material) before this chunk.
 */
export const GLSL_SDF_NORMAL = `vec3 calcNormal(vec3 p) {
  const float e = 0.0006;
  vec3 a = vec3(1.0, -1.0, -1.0);
  vec3 b = vec3(-1.0, -1.0, 1.0);
  vec3 c = vec3(-1.0, 1.0, -1.0);
  vec3 d = vec3(1.0, 1.0, 1.0);
  return normalize(
    a * map(p + a * e).x + b * map(p + b * e).x + c * map(p + c * e).x + d * map(p + d * e).x
  );
}`;

/** `sdEllipsoid(p, r)`: ellipsoid of radii r around the origin. */
export const GLSL_SD_ELLIPSOID = `// Ellipsoid of radii r around the origin: a distance bound outside, the smallest radius scaled
// inside (smooth unions read the inside too).
float sdEllipsoid(vec3 p, vec3 r) {
  float k0 = length(p / r);
  if (k0 < 1.0) return (k0 - 1.0) * min(r.x, min(r.y, r.z));
  float k1 = length(p / (r * r));
  return k0 * (k0 - 1.0) / k1;
}`;

/** `sdCapsule(p, a, b, r)`: capsule of radius r around the segment a-b. */
export const GLSL_SD_CAPSULE = `float sdCapsule(vec3 p, vec3 a, vec3 b, float r) {
  vec3 pa = p - a;
  vec3 ba = b - a;
  float h = clamp(dot(pa, ba) / max(dot(ba, ba), 1e-12), 0.0, 1.0);
  return length(pa - ba * h) - r;
}`;

/** `sdRoundCone(p, a, b, r1, r2)`: tapered capsule, radius r1 at a and r2 at b. */
export const GLSL_SD_ROUND_CONE = `// Tapered capsule from a (radius r1) to b (radius r2); |r1 - r2| stays below |b - a|.
float sdRoundCone(vec3 p, vec3 a, vec3 b, float r1, float r2) {
  vec3 ba = b - a;
  float l2 = max(dot(ba, ba), 1e-12);
  float rr = r1 - r2;
  float a2 = l2 - rr * rr;
  float il2 = 1.0 / l2;
  vec3 pa = p - a;
  float y = dot(pa, ba);
  float z = y - l2;
  vec3 xv = pa * l2 - ba * y;
  float x2 = dot(xv, xv);
  float y2 = y * y * l2;
  float z2 = z * z * l2;
  float k = sign(rr) * rr * rr * x2;
  if (sign(z) * a2 * z2 > k) return sqrt(x2 + z2) * il2 - r2;
  if (sign(y) * a2 * y2 < k) return sqrt(x2 + y2) * il2 - r1;
  return (sqrt(max(x2 * a2 * il2, 0.0)) + y * rr) * il2 - r1;
}`;

/** `sdTorusZ(p, t)`: torus around the z axis (ring in the xy plane). */
export const GLSL_SD_TORUS_Z = `// Torus around the z axis (the ring lies in the xy plane): ring radius t.x, tube radius t.y.
float sdTorusZ(vec3 p, vec2 t) {
  vec2 q = vec2(length(p.xy) - t.x, p.z);
  return length(q) - t.y;
}`;

/** `sdBezier2(p, a, b, c)`: distance from a 2D point to the quadratic Bézier a-b-c. */
export const GLSL_SD_BEZIER2 = `// Distance from a 2D point to the quadratic Bezier curve A-B-C. A nearly straight curve (its
// bend below 0.1 % of A-B) is measured as the segment A-C: the cubic solve loses precision there.
float sdBezier2(vec2 pos, vec2 A, vec2 B, vec2 C) {
  vec2 a = B - A;
  vec2 b = A - 2.0 * B + C;
  vec2 c = a * 2.0;
  vec2 d = A - pos;
  float bb = dot(b, b);
  if (bb < 1e-6 * max(dot(a, a), 1e-12)) {
    vec2 ca = C - A;
    float h = clamp(dot(-d, ca) / max(dot(ca, ca), 1e-12), 0.0, 1.0);
    return length(-d - ca * h);
  }
  float kk = 1.0 / bb;
  float kx = kk * dot(a, b);
  float ky = kk * (2.0 * dot(a, a) + dot(d, b)) / 3.0;
  float kz = kk * dot(d, a);
  float p = ky - kx * kx;
  float q = kx * (2.0 * kx * kx - 3.0 * ky) + kz;
  float h = q * q + 4.0 * p * p * p;
  float res = 0.0;
  if (h >= 0.0) {
    h = sqrt(h);
    vec2 x = (vec2(h, -h) - q) * 0.5;
    vec2 uv = sign(x) * pow(abs(x), vec2(1.0 / 3.0));
    float t = clamp(uv.x + uv.y - kx, 0.0, 1.0);
    vec2 r = d + (c + b * t) * t;
    res = dot(r, r);
  } else {
    float z = sqrt(-p);
    float v = acos(clamp(q / (p * z * 2.0), -1.0, 1.0)) / 3.0;
    float m = cos(v);
    float n = sin(v) * 1.732050808;
    vec3 t = clamp(vec3(m + m, -n - m, n - m) * z - kx, 0.0, 1.0);
    vec2 r1 = d + (c + b * t.x) * t.x;
    vec2 r2 = d + (c + b * t.y) * t.y;
    res = min(dot(r1, r1), dot(r2, r2));
  }
  return sqrt(res);
}`;

/**
 * `sdfMarch(ro, rd, t0, t1, eps)`: sphere tracing of the mascot's `map` (declared before this
 * chunk) from `ro` along the unit ray `rd` over [t0, t1], at most `steps` steps, each 0.9 of the
 * distance. Returns x: the hit t (on a miss, the t of the closest approach), y: 1 on a hit,
 * z: on a miss the closest distance (near-miss coverage), on a hit the t of the graze,
 * w: the smallest local minimum of the distance passed before the hit (a graze: a depth edge
 * in front of the hit; 1e3 for none).
 */
export function glslSdfMarch(steps: number): string {
  const count = Math.max(1, Math.floor(steps));
  return `vec4 sdfMarch(vec3 ro, vec3 rd, float t0, float t1, float eps) {
  float t = t0;
  float dMin = 1e3;
  float tMin = t0;
  float graze = 1e3;
  float tGraze = t0;
  float prev = 1e3;
  float tPrev = t0;
  bool falling = false;
  for (int i = 0; i < ${count}; i++) {
    float d = map(ro + rd * t).x;
    if (d < dMin) {
      dMin = d;
      tMin = t;
    }
    if (d < eps) return vec4(t, 1.0, tGraze, graze);
    // The distance stopped falling and rises again: the ray passed a surface closely.
    if (falling && d > prev && prev < graze) {
      graze = prev;
      tGraze = tPrev;
    }
    falling = d < prev;
    prev = d;
    tPrev = t;
    t += d * 0.9;
    if (t > t1) break;
  }
  return vec4(tMin, 0.0, dMin, graze);
}`;
}

/**
 * `toonLit(albedo, ambient, diffuse, ndl, ndv, shadowTint, rimColor, rimStrength)`: the toon
 * Lambert of the mascot art, in display sRGB 0..1.
 */
export const GLSL_TOON_LIGHT = `// Toon Lambert in display sRGB: albedo * (ambient + diffuse * max(n.l, 0)), a cool core shadow
// that grows away from the light, and a soft rim light toward the silhouette.
vec3 toonLit(vec3 albedo, float ambient, float diffuse, float ndl, float ndv, vec3 shadowTint, vec3 rimColor, float rimStrength) {
  float n = max(ndl, 0.0);
  float k = ambient + diffuse * n;
  float tint = (1.0 - n) * 0.14;
  float rim = pow(1.0 - clamp(ndv, 0.0, 1.0), 3.0) * rimStrength;
  return albedo * k * (1.0 - tint) + shadowTint * tint + rimColor * rim;
}`;

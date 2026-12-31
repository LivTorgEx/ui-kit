import {
  FULLSCREEN_VERTEX_SHADER,
  GLSL_FRESNEL,
  GLSL_HASH11,
  GLSL_HASH21,
  GLSL_OP_UNION,
  GLSL_SD_BOX2,
  GLSL_SD_BOX3,
  GLSL_SD_CYLINDER_Y,
  GLSL_SD_SEGMENT,
  GLSL_SDF_NORMAL,
  GLSL_SMIN,
  GLSL_TO_SRGB,
} from "../engine/webgl/glslLibrary";
import { cross3, glslFloat, glslVec3, normalize3 } from "../engine/webgl/glsl";
import type { WebglMascotProgram } from "../engine/webgl/webglUniforms";
import { CAMERA_PITCH, DRONE_RADIUS, POD_RADIUS, RING_Y } from "./constants";
import {
  DRONE_UNIFORM_NAMES,
  type DroneMat3Uniform,
  type DroneVec3Uniform,
  type DroneVec4Uniform,
} from "./droneUniforms";

/** 3×5 LED glyphs (rows top to bottom), packed as bit (row·3 + column) for the ring ticker. */
const GLYPHS: readonly (readonly [string, string])[] = [
  ["0", "111101101101111"],
  ["1", "010110010010111"],
  ["2", "111001111100111"],
  ["3", "111001111001111"],
  ["4", "101101111001001"],
  ["5", "111100111001111"],
  ["6", "111100111101111"],
  ["7", "111001001001001"],
  ["8", "111101111101111"],
  ["9", "111101111001111"],
  ["+", "000010111010000"],
  ["-", "000000111000000"],
  [".", "000000000000010"],
];

function glyphCode(bits: string): number {
  let code = 0;
  for (let i = 0; i < bits.length; i += 1) {
    if (bits[i] === "1") code += 2 ** i;
  }
  return code;
}

/**
 * Direction of the key softbox and two axes across it. It sits up, left and behind the drone,
 * so its reflection (and the glint in it) lands on the upper-left rim of the glass, never on
 * the face between the eyes.
 */
const KEY = normalize3(-0.635, 0.529, -0.563);
const KEY_U = normalize3(KEY[2], 0, -KEY[0]);
const KEY_V = cross3(KEY, KEY_U);

function glyphTable(): string {
  const lines = GLYPHS.map(
    ([, bits], index) => `  if (k < ${index}.5) return ${glyphCode(bits).toFixed(1)};`,
  );
  return lines.join("\n");
}

/** Uniforms, constants and the per-pixel emitted light of the drone shader. */
const DRONE_HEADER = `#version 300 es
precision highp float;

uniform vec2 u_res;
uniform vec2 u_origin;     // drone centre, device px
uniform float u_upp;       // metres per device pixel
uniform mat3 u_body;       // world -> body rotation
uniform vec4 u_time;       // time s, dark page, standby 0..1, motor power 0..1
uniform vec4 u_eyes;       // open 0..1, height scale, gaze x, gaze y (face units)
uniform vec4 u_eyeColor;   // linear rgb, intensity
uniform vec4 u_mouthA;     // price-line samples 0..3 (face units)
uniform vec4 u_mouthB;     // samples 4..7
uniform vec4 u_mouthStyle; // dotted, tick dot, unused, unused
uniform vec4 u_thrust;     // left pair 0..1, right pair 0..1, lens glow, ticker
uniform vec4 u_podA;       // screen pos: front-left xy, front-right zw
uniform vec4 u_podB;       // back-left xy, back-right zw
uniform vec4 u_lens;       // lens screen pos xy, body-down screen direction zw
uniform vec4 u_beam;       // aim point xy, intensity, pulse 0..1
uniform vec4 u_tractor;    // carried element near edge: end A xy, end B zw
uniform vec4 u_fx;         // tractor, chart, celebrate, alert intensities
uniform vec4 u_fxTime;     // chart clock, celebrate clock, alert clock, unused
uniform vec4 u_shadow;     // surface y, shadow strength, height above it, downwash
uniform vec3 u_brand;
uniform vec3 u_long;
uniform vec3 u_short;
uniform vec3 u_volume;
uniform vec3 u_axis;

out vec4 outColor;

const float SP = ${glslFloat(Math.sin(CAMERA_PITCH))};
const float CP = ${glslFloat(Math.cos(CAMERA_PITCH))};
const float SHELL_R = ${glslFloat(DRONE_RADIUS - 0.01)};
const float RING_R = ${glslFloat(DRONE_RADIUS - 0.007)};
const float POD_D = ${glslFloat(POD_RADIUS * Math.SQRT1_2)};
const float RING_Y = ${glslFloat(RING_Y)};
const vec3 KEY = ${glslVec3(KEY)};
const vec3 KEY_U = ${glslVec3(KEY_U)};
const vec3 KEY_V = ${glslVec3(KEY_V)};
const float BOUND = 0.228;
// LED pitch of the ring ticker: 5 rows make a glyph about 10 CSS px tall at the default size.
const float LED = 0.0064;
const float RING_HALF_H = 0.0175;

const float M_GLASS = 1.0;
const float M_RING = 2.0;
const float M_POD = 3.0;
const float M_LENS = 4.0;
const float M_METAL = 5.0;

// Emitted light (linear) of the body surface for the current pixel.
vec3 gEmit;`;

const DRONE_MAP = `// Signed distance (x) and material (y) of the drone in body space.
vec2 map(vec3 p) {
  vec2 res = vec2(length(p) - SHELL_R, M_GLASS);
  // Projector collar and lens under the sphere, sensor cap on top.
  float collar = sdCylY(p - vec3(0.0, -0.137, 0.0), 0.034, 0.011) - 0.003;
  float cap = sdCylY(p - vec3(0.0, 0.141, 0.0), 0.03, 0.006) - 0.002;
  res = opU(res, vec2(min(collar, cap), M_METAL));
  res = opU(res, vec2(length(p - vec3(0.0, -0.148, 0.0)) - 0.019, M_LENS));
  // Brushed equator ring: a flat band around the shell.
  vec2 w = vec2(length(p.xz) - RING_R, p.y - RING_Y);
  res = opU(res, vec2(sdBox2(w, vec2(0.0065, RING_HALF_H)) - 0.0022, M_RING));
  // Four motor pods on short arms at ±45° (one quadrant, mirrored).
  vec3 f = vec3(abs(p.x), p.y, abs(p.z));
  float along = (f.x + f.z) * 0.70710678;
  float across = (f.x - f.z) * 0.70710678;
  float arm = sdBox3(vec3(along - 0.166, f.y - RING_Y, across), vec3(0.02, 0.005, 0.006)) - 0.002;
  vec3 pc = f - vec3(POD_D, RING_Y - 0.004, POD_D);
  float pod = sdCylY(pc, 0.02, 0.016) - 0.0045;
  res = opU(res, vec2(min(pod, arm), M_POD));
  return res;
}`;

const DRONE_ENV = `// Studio environment: dark floor, a soft horizon and sky, a rounded key softbox, a strip light
// on the right and a faint brand bounce from below (the HUD light on the page).
vec3 env(vec3 r) {
  float y = r.y;
  vec3 c = mix(vec3(0.005, 0.006, 0.009), vec3(0.075, 0.08, 0.095), smoothstep(-0.25, 0.12, y));
  c = mix(c, vec3(0.3, 0.32, 0.36), smoothstep(0.12, 0.92, y));
  float facing = dot(r, KEY);
  vec2 k = vec2(dot(r, KEY_U), dot(r, KEY_V));
  // A soft-edged softbox: a gentle sheen, not a hard shape.
  float box = (1.0 - smoothstep(0.0, 0.22, sdBox2(k, vec2(0.2, 0.1)) - 0.04)) * step(0.0, facing);
  c += vec3(1.3, 1.33, 1.38) * box;
  float strip = max(dot(r, vec3(0.9037, 0.2127, -0.3722)), 0.0);
  c += vec3(0.9, 0.95, 1.0) * pow(strip, 40.0);
  c += u_brand * 0.18 * (1.0 - smoothstep(-0.7, -0.15, y));
  return c;
}`;

/** LED ticker, HUD face, shading, the ray march and the screen-space effects. */
const DRONE_SCENE = `// 3×5 LED glyph code of glyph k (0..12).
float glyph(float k) {
${glyphTable()}
  return 0.0;
}

float glyphBit(float code, float row, float col) {
  return mod(floor(code / exp2(row * 3.0 + col)), 2.0);
}

// Scrolling LED ticker on the ring's outer face: signed quotes, signs in long/short colours.
// Glyphs are 3x5 LEDs with one dark column between them, on a dark strip, slow enough to read.
vec3 ticker(vec3 p) {
  float a = atan(p.x, p.z);
  float s = a * (RING_R + 0.009) + u_time.x * 0.03;
  float ci = floor(s / LED);
  float g = floor(ci / 4.0);
  float col = ci - g * 4.0;
  float row = 4.0 - floor((p.y - RING_Y + LED * 2.5) / LED);
  if (col > 2.5 || row < -0.5 || row > 4.5) return vec3(0.0);
  float group = floor(g / 8.0);
  float slot = g - group * 8.0;
  float up = step(0.42, hash11(group * 3.7 + 1.3));
  float k = 0.0;
  if (slot < 0.5) k = up > 0.5 ? 10.0 : 11.0;
  else if (slot > 6.5) return vec3(0.0);
  else if (abs(slot - 3.0) < 0.5) k = 12.0;
  else k = floor(hash11(g * 1.618 + 0.37) * 9.99);
  float bit = glyphBit(glyph(k), row, col);
  vec3 tone = slot < 0.5 ? mix(u_short, u_long, up) * 1.5 : mix(u_brand, vec3(0.85), 0.35);
  // Lit LEDs, and the faint grid of unlit ones.
  return tone * (bit * 1.25 + 0.012) * u_thrust.w;
}

// The HUD face behind the front glass: two candle-bar eyes and a price-line mouth.
vec3 face(vec3 p, vec2 q, float px) {
  float front = smoothstep(0.02, 0.09, p.z);
  if (front <= 0.0) return vec3(0.0);
  vec2 uv = p.xy / SHELL_R;
  float fpx = px / SHELL_R;
  float t = u_time.x;
  float open = u_eyes.x;
  float hh = max(0.15 * u_eyes.y * open, 0.02);
  float wick = 0.085 * open * u_eyes.y;
  float de = 1e3;
  for (int i = 0; i < 2; i++) {
    float sx = i == 0 ? -1.0 : 1.0;
    vec2 d = uv - vec2(0.3 * sx, 0.36) - u_eyes.zw;
    float bar = sdBox2(d, vec2(0.062, hh)) - 0.01;
    float line = sdSeg(d, vec2(0.0, -hh - wick), vec2(0.0, hh + wick)) - 0.012;
    de = min(de, min(bar, line));
  }
  float eyeCore = 1.0 - smoothstep(-fpx, fpx, de);
  float eyeHalo = exp(-max(de, 0.0) / 0.05) * 0.3;
  // Price line through eight samples across the lower face.
  vec2 m0 = vec2(-0.40, u_mouthA.x);
  vec2 m1 = vec2(-0.2857, u_mouthA.y);
  vec2 m2 = vec2(-0.1714, u_mouthA.z);
  vec2 m3 = vec2(-0.0571, u_mouthA.w);
  vec2 m4 = vec2(0.0571, u_mouthB.x);
  vec2 m5 = vec2(0.1714, u_mouthB.y);
  vec2 m6 = vec2(0.2857, u_mouthB.z);
  vec2 m7 = vec2(0.40, u_mouthB.w);
  vec2 mo = vec2(0.0, 0.06);
  float dm = sdSeg(uv, m0 + mo, m1 + mo);
  dm = min(dm, sdSeg(uv, m1 + mo, m2 + mo));
  dm = min(dm, sdSeg(uv, m2 + mo, m3 + mo));
  dm = min(dm, sdSeg(uv, m3 + mo, m4 + mo));
  dm = min(dm, sdSeg(uv, m4 + mo, m5 + mo));
  dm = min(dm, sdSeg(uv, m5 + mo, m6 + mo));
  dm = min(dm, sdSeg(uv, m6 + mo, m7 + mo));
  float lineCore = 1.0 - smoothstep(0.016 - fpx, 0.016 + fpx, dm);
  lineCore *= mix(1.0, step(0.45, fract(uv.x * 9.0 - t * 2.0)), u_mouthStyle.x);
  float tick = 1.0 - smoothstep(0.034 - fpx, 0.034 + fpx, length(uv - m7 - mo));
  float lineHalo = exp(-dm / 0.045) * 0.22;
  vec3 tone = u_eyeColor.rgb * u_eyeColor.a;
  vec3 e = tone * (eyeCore * 1.7 + eyeHalo);
  e += tone * (lineCore * 1.4 + lineHalo + tick * 1.6 * u_mouthStyle.y);
  // Screen glow behind the glass, scan-lines and a faint flicker.
  e += tone * 0.06 * (1.0 - smoothstep(0.15, 0.95, length(uv)));
  float scan = 0.8 + 0.2 * sin(q.y * 470.0 - t * 9.0);
  float flicker = 0.96 + 0.04 * sin(t * 31.0);
  return e * scan * flicker * front;
}

vec3 shade(vec3 p, vec3 n, float mat, vec2 q, float px) {
  vec3 v = vec3(0.0, SP, CP);
  vec3 nw = n * u_body;
  vec3 r = reflect(-v, nw);
  float ndv = clamp(dot(nw, v), 0.0, 1.0);
  vec3 key = vec3(-0.5145, 0.7203, 0.4659);
  float diff = max(dot(nw, key), 0.0);
  vec3 h = normalize(key + v);
  float ndh = max(dot(nw, h), 0.0);
  float standby = u_time.z;
  if (mat < 1.5) {
    // Smoked glass: almost black, a strong Fresnel reflection and a sharp highlight.
    float f = fresnel(0.045, ndv);
    vec3 base = vec3(0.008, 0.01, 0.019) * (0.35 + 0.65 * diff);
    // The glint sits in the softbox reflection on the rim, small and soft.
    vec3 col = base + env(r) * f + vec3(0.9) * pow(max(dot(r, KEY), 0.0), 700.0);
    gEmit += face(p, q, px) * (1.0 - f);
    return col;
  }
  if (mat < 2.5) {
    // Brushed aluminium band: anisotropic streaks along the ring, the ticker on the outer face.
    float streak = hash11(floor(p.y * 3000.0) + 0.5);
    vec3 albedo = vec3(0.62, 0.64, 0.68) * (0.86 + 0.22 * streak);
    vec3 tangent = normalize(vec3(-p.z, 0.0, p.x)) * u_body;
    float th = dot(tangent, h);
    float aniso = pow(max(1.0 - th * th, 0.0), 70.0);
    vec3 col = env(r) * albedo * 0.55 + albedo * (0.06 + 0.12 * diff) + vec3(1.4) * aniso * 0.5;
    float outer = smoothstep(0.003, 0.006, length(p.xz) - RING_R);
    float faceOn = 1.0 - smoothstep(0.05, 0.35, abs(n.y));
    if (outer * faceOn > 0.0) {
      vec3 led = ticker(p);
      col *= 1.0 - 0.9 * outer * faceOn;
      gEmit += led * outer * faceOn;
    }
    return col;
  }
  if (mat < 3.5) {
    // Graphite motor pod with a glowing nozzle; the glow follows the pair's real thrust.
    float f = fresnel(0.06, ndv);
    vec3 col = vec3(0.022, 0.024, 0.028) * (0.4 + 0.6 * diff) + env(r) * f * 0.9;
    col += vec3(1.6) * pow(ndh, 90.0) * 0.6;
    vec3 fq = vec3(abs(p.x), p.y, abs(p.z)) - vec3(POD_D, RING_Y - 0.004, POD_D);
    float level = p.x < 0.0 ? u_thrust.x : u_thrust.y;
    float rr = length(fq.xz);
    float nozzle = (1.0 - smoothstep(0.009, 0.019, rr)) * (1.0 - smoothstep(-0.02, -0.012, fq.y));
    vec3 hot = mix(u_brand, vec3(1.0), 0.45);
    gEmit += hot * nozzle * (0.25 + 2.6 * level) * u_time.w;
    // Status stripe on the pod side.
    float stripe = (1.0 - smoothstep(0.0012, 0.0024, abs(fq.y - 0.004))) * step(0.02, rr);
    gEmit += u_brand * stripe * (0.5 + 0.5 * u_time.w) * (1.0 - 0.7 * standby);
    return col;
  }
  if (mat < 4.5) {
    // Projector lens: dark glass with an emitter that lights up while projecting.
    float f = fresnel(0.05, ndv);
    vec3 col = vec3(0.006) + env(r) * f;
    float core = 1.0 - smoothstep(0.004, 0.014, length(p.xz));
    gEmit += u_brand * (0.15 + 2.4 * u_thrust.z) * core;
    return col;
  }
  // Gunmetal collar and sensor cap; a status LED on top breathes in standby.
  vec3 albedo = vec3(0.32, 0.33, 0.36);
  vec3 col = env(r) * albedo * 0.5 + albedo * 0.05 * diff + vec3(1.2) * pow(ndh, 60.0) * 0.4;
  float led = (1.0 - smoothstep(0.004, 0.007, length(p.xz))) * step(0.146, p.y);
  float breathe = mix(0.8 + 0.2 * sin(u_time.x * 2.0), 0.25 + 0.25 * sin(u_time.x * 1.2), standby);
  gEmit += u_brand * led * 1.6 * breathe;
  return col;
}

// The drone: straight colour (linear) and coverage; the body's own light goes to gEmit.
vec4 drone(vec2 q, float px) {
  vec3 ro = u_body * vec3(q.x, q.y * CP + SP, CP - q.y * SP);
  vec3 rd = u_body * vec3(0.0, -SP, -CP);
  float b = dot(ro, rd);
  float c = dot(ro, ro) - BOUND * BOUND;
  float disc = b * b - c;
  if (disc <= 0.0) return vec4(0.0);
  disc = sqrt(disc);
  float t = -b - disc;
  float tEnd = -b + disc;
  float dmin = 1e3;
  float tmin = t;
  bool hit = false;
  for (int i = 0; i < 80; i++) {
    float d = map(ro + rd * t).x;
    if (d < dmin) {
      dmin = d;
      tmin = t;
    }
    if (d < px * 0.15) {
      hit = true;
      break;
    }
    t += d * 0.9;
    if (t > tEnd) break;
  }
  float cover = hit ? 1.0 : 1.0 - smoothstep(0.0, px * 1.1, dmin);
  if (cover <= 0.0) return vec4(0.0);
  vec3 p = ro + rd * (hit ? t : tmin);
  vec2 m = map(p);
  vec3 n = calcNormal(p);
  vec3 emitBefore = gEmit;
  vec3 col = shade(p, n, m.y, q, px);
  gEmit = emitBefore + (gEmit - emitBefore) * cover;
  return vec4(col, cover);
}

// A thruster plume under one nozzle: a short tapered glow along the body's down axis.
float plume(vec2 q, vec2 nozzle, float level) {
  if (level <= 0.01) return 0.0;
  vec2 dir = u_lens.zw;
  float len = 0.022 + 0.07 * level;
  vec2 rel = q - nozzle;
  float s = clamp(dot(rel, dir) / len, 0.0, 1.0);
  float d = length(rel - dir * s * len);
  float w = mix(0.009, 0.003, s);
  float flick = 0.85 + 0.15 * sin(u_time.x * 60.0 + nozzle.x * 400.0);
  return exp(-(d * d) / (w * w)) * (1.0 - s) * level * level * 1.8 * flick;
}

// Corner-bracket reticle of half size hs around c.
float reticle(vec2 q, vec2 c, float hs, float arm) {
  vec2 a = abs(q - c);
  float d = min(sdSeg(a, vec2(hs - arm, hs), vec2(hs, hs)), sdSeg(a, vec2(hs, hs - arm), vec2(hs, hs)));
  return d;
}

// Holographic mini chart under the projector: live candles, grid, scan-lines.
vec3 chart(vec2 q, float px, float level) {
  vec2 lens = u_lens.xy;
  vec2 c = lens + vec2(0.0, -0.2);
  vec2 rel = q - c;
  vec2 half_ = vec2(0.17, 0.085);
  float clock = u_fxTime.x;
  vec3 e = vec3(0.0);
  // Projection fan from the lens to the panel's top edge.
  float top = half_.y;
  float v = (lens.y - q.y) / max(lens.y - (c.y + top), 1e-3);
  if (v > 0.0 && v < 1.0) {
    float spread = mix(0.01, half_.x, v);
    float inside = 1.0 - smoothstep(spread - px, spread + px, abs(q.x - lens.x));
    e += u_brand * inside * 0.07 * (0.6 + 0.4 * v);
  }
  if (abs(rel.x) > half_.x + 0.02 || abs(rel.y) > half_.y + 0.02) return e * level;
  float edge = sdBox2(rel, half_);
  float frame = 1.0 - smoothstep(0.0, px * 1.2, abs(edge));
  float inside = 1.0 - smoothstep(-px, px, edge);
  e += u_brand * (frame * 0.55 + inside * 0.05);
  // Grid lines.
  float gx = abs(fract(rel.x / 0.0425 + 0.5) - 0.5) * 0.0425;
  float gy = abs(fract(rel.y / 0.0425 + 0.5) - 0.5) * 0.0425;
  float grid = (1.0 - smoothstep(0.0, px, min(gx, gy))) * inside;
  e += u_axis * grid * 0.12;
  // Seven candles; the series scrolls and the last candle is still forming.
  float cw = 0.04;
  float x0 = -half_.x + 0.02;
  float i = floor((rel.x - x0) / cw);
  if (i >= 0.0 && i < 7.0) {
    float shift = floor(clock * 1.25);
    float form = fract(clock * 1.25);
    float k = i + shift;
    float o = sin(k * 1.31) * 0.035 + sin(k * 0.47 + 1.0) * 0.03;
    float cl = sin((k + 1.0) * 1.31) * 0.035 + sin((k + 1.0) * 0.47 + 1.0) * 0.03;
    if (i > 5.5) cl = mix(o, cl, form);
    float hi = max(o, cl) + 0.008 + hash11(k) * 0.018;
    float lo = min(o, cl) - 0.008 - hash11(k + 7.0) * 0.018;
    float cx = x0 + (i + 0.5) * cw;
    float bodyH = max(abs(cl - o) * 0.5, 0.002);
    float bd = sdBox2(vec2(rel.x - cx, rel.y - (o + cl) * 0.5), vec2(0.011, bodyH));
    float wd = sdSeg(rel, vec2(cx, lo), vec2(cx, hi));
    float candle = 1.0 - smoothstep(0.0, px, min(bd, wd - px * 0.5));
    vec3 tone = cl >= o ? u_long : u_short;
    e += tone * candle * 1.3;
  }
  float scan = 0.78 + 0.22 * sin(q.y * 520.0 + u_time.x * 7.0);
  return e * level * scan * inside + e * level * (1.0 - inside);
}

// Rising profit particles: small green candles and plus signs above the drone.
vec3 particles(vec2 q, float px, float level) {
  vec3 e = vec3(0.0);
  float clock = u_fxTime.y;
  for (int i = 0; i < 8; i++) {
    float fi = float(i);
    float phase = fract(clock * 0.55 + fi * 0.125);
    float x = (hash11(fi + 3.0) - 0.5) * 0.36 + sin(phase * 3.0 + fi) * 0.025;
    float y = 0.16 + phase * 0.42;
    vec2 rel = q - vec2(x, y);
    float fade = (1.0 - phase) * smoothstep(0.0, 0.12, phase);
    float d = 0.0;
    if (mod(fi, 2.0) < 0.5) {
      d = min(sdBox2(rel, vec2(0.006, 0.014)), sdSeg(rel, vec2(0.0, -0.022), vec2(0.0, 0.022)) - px * 0.4);
    } else {
      d = min(sdBox2(rel, vec2(0.012, 0.0028)), sdBox2(rel, vec2(0.0028, 0.012)));
    }
    float core = 1.0 - smoothstep(0.0, px, d);
    e += u_long * (core * 1.4 + exp(-max(d, 0.0) / 0.012) * 0.25) * fade;
  }
  return e * level;
}

void main() {
  vec2 q = (gl_FragCoord.xy - u_origin) * u_upp;
  float px = u_upp;
  float t = u_time.x;
  gEmit = vec3(0.0);
  vec3 back = vec3(0.0);
  vec3 front = vec3(0.0);
  float shadow = 0.0;

  // Contact shadow and thruster downwash on the surface below.
  if (u_shadow.y > 0.0) {
    float h = u_shadow.z;
    vec2 rel = q - vec2(0.0, u_shadow.x);
    vec2 rad = vec2(0.12 + 0.1 * h, 0.018 + 0.012 * h);
    float e = dot(rel / rad, rel / rad);
    shadow = u_shadow.y * exp(-e * 2.2);
    float wash = exp(-(rel.x * rel.x) / 0.008) * exp(-abs(rel.y) / 0.006);
    back += u_brand * wash * u_shadow.w;
  }

  // Thruster plumes (behind the body).
  back += mix(u_brand, vec3(1.0), 0.25) * 0.55 * (
    plume(q, u_podA.xy, u_thrust.x) + plume(q, u_podA.zw, u_thrust.y) +
    plume(q, u_podB.xy, u_thrust.x) + plume(q, u_podB.zw, u_thrust.y)
  ) * u_time.w;

  // Tractor beam: a translucent cone from the lens to the carried element, scan-lines moving
  // toward the element, bright edges and a lock line along the element's edge.
  if (u_fx.x > 0.0) {
    vec2 l = u_lens.xy;
    vec2 a = u_tractor.xy;
    vec2 b = u_tractor.zw;
    vec2 mid = (a + b) * 0.5;
    vec2 axis = mid - l;
    float len = max(length(axis), 1e-3);
    vec2 ax = axis / len;
    float s = dot(q - l, ax) / len;
    float across = dot(q - l, vec2(-ax.y, ax.x));
    float halfW = mix(0.012, length(b - a) * 0.5, clamp(s, 0.0, 1.0));
    float inside = (1.0 - smoothstep(halfW - px, halfW + px, abs(across))) * step(0.0, s) * step(s, 1.0);
    float lines = smoothstep(0.7, 1.0, fract(s * 7.0 - t * 2.4));
    float edges = 1.0 - smoothstep(0.0, px * 1.3, min(sdSeg(q, l, a), sdSeg(q, l, b)));
    float lock = 1.0 - smoothstep(0.0, px * 1.5, sdSeg(q, a, b));
    back += u_brand * (inside * (0.09 + 0.2 * lines) + edges * 0.5 + lock * 1.2) * u_fx.x;
  }

  // Red alert ring pulses (risk, refusals).
  if (u_fx.w > 0.0) {
    for (int i = 0; i < 2; i++) {
      float phase = fract(u_fxTime.z / 1.1 + float(i) * 0.5);
      float radius = 0.17 + 0.24 * phase;
      float d = abs(length(q) - radius);
      float ring = (1.0 - smoothstep(0.0, px * 1.6, d)) + exp(-d / 0.01) * 0.35;
      back += u_short * ring * (1.0 - phase) * (1.0 - phase) * u_fx.w * 0.9;
    }
  }

  vec4 body = drone(q, px);

  // Pointer beam from the lens with travelling dashes, a press pulse and the aim reticle.
  if (u_beam.z > 0.0) {
    vec2 l = u_lens.xy;
    vec2 a = u_beam.xy;
    float len = max(length(a - l), 1e-3);
    float s = clamp(dot(q - l, a - l) / (len * len), 0.0, 1.0);
    float d = sdSeg(q, l, a);
    float dash = 0.55 + 0.45 * step(0.5, fract(s * len / 0.018 - t * 3.0));
    float width = px * (0.7 + 1.6 * u_beam.w);
    float core = 1.0 - smoothstep(width, width + px, d);
    float glow = exp(-d / (px * (2.5 + 5.0 * u_beam.w))) * 0.35;
    float packet = u_beam.w > 0.0 ? exp(-abs(s - u_beam.w) * 18.0) * 1.5 : 0.0;
    float hs = 0.034 * (1.0 + 0.06 * sin(t * 6.0)) + u_beam.w * 0.02;
    float rd = reticle(q, a, hs, 0.013);
    float ret = (1.0 - smoothstep(0.0, px * 1.2, rd)) + exp(-rd / 0.006) * 0.2;
    float dot_ = 1.0 - smoothstep(px * 1.2, px * 2.2, length(q - a));
    front += u_brand * (core * dash * 1.2 + glow + packet * core + ret * 1.1 + dot_) * u_beam.z;
  }

  if (u_fx.y > 0.0) front += chart(q, px, u_fx.y);
  if (u_fx.z > 0.0) front += particles(q, px, u_fx.z);

  // Composite: shadow, then the light behind the body (occluded by it), the body, its own
  // light, then the holograms in front.
  float a = shadow * (1.0 - body.a) + body.a;
  vec3 solid = toSrgb(body.rgb) * body.a;
  vec3 e = back * (1.0 - body.a) + gEmit + front;
  float peak = max(max(e.r, e.g), e.b);
  vec3 darkRgb = solid + toSrgb(e);
  float darkA = a + (1.0 - a) * clamp(peak * 0.12, 0.0, 1.0);
  float ink = clamp(peak, 0.0, 1.0) * 0.9;
  vec3 hue = toSrgb(e / max(peak, 1e-4) * 0.7);
  vec3 lightRgb = solid * (1.0 - ink) + hue * ink;
  float lightA = a + (1.0 - a) * ink;
  float dark = u_time.y;
  outColor = vec4(mix(lightRgb, darkRgb, dark), mix(lightA, darkA, dark));
}
`;

/**
 * The trading drone, ray-marched, plus its holographic effects in screen space.
 *
 * Units are metres. Screen space `q`: relative to the drone centre, y up. Body space: the
 * sphere centre at the origin, y up, the face looks along +z; `u_body` turns the orthographic
 * camera ray (pitched down by CAMERA_PITCH) into body space. Colours are linear; the output is
 * sRGB, premultiplied, with glows additive on dark pages and inked on light ones.
 */
export const DRONE_FRAGMENT_SHADER = [
  DRONE_HEADER,
  GLSL_HASH11,
  GLSL_HASH21,
  GLSL_SD_SEGMENT,
  GLSL_SD_BOX2,
  GLSL_SD_BOX3,
  GLSL_SD_CYLINDER_Y,
  GLSL_SMIN,
  GLSL_OP_UNION,
  GLSL_TO_SRGB,
  DRONE_MAP,
  GLSL_SDF_NORMAL,
  DRONE_ENV,
  GLSL_FRESNEL,
  DRONE_SCENE,
].join("\n\n");

/** The drone's program for the shared WebGL core. */
export const DRONE_PROGRAM: WebglMascotProgram<
  DroneVec4Uniform,
  DroneVec3Uniform,
  DroneMat3Uniform
> = {
  label: "drone",
  vertex: FULLSCREEN_VERTEX_SHADER,
  fragment: DRONE_FRAGMENT_SHADER,
  uniforms: DRONE_UNIFORM_NAMES,
};

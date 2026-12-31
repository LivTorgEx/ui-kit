import type { MascotColor, MascotTokens } from "../engine/tokens";
import { normalize3, type Vec3Tuple } from "../engine/webgl/glsl";
import type { BullUniforms } from "./bullUniforms";

/**
 * Bull's own art colours (sRGB, 0xrrggbb): a red-brown bull coat, cream muzzle, ivory horns with
 * dark tips, dark hooves, a gold nose ring, like a logo. The candle bands at the horn roots, the
 * belly chart, the sweat drop and the effects take the kit's trading tokens instead
 * (`writeBullTokens`).
 */
export const BULL_ART = {
  fur: 0xa45a32,
  furDark: 0x8a4626,
  /** Dark horn-brown hooves (lighter than the ink lines, so a hoof reads as a hoof, not a mitt). */
  hoof: 0x4d3b31,
  /** The cleft between the two toes of a hoof. */
  cleft: 0x1f1510,
  muzzle: 0xeec9a1,
  belly: 0xf2d4ae,
  brown: 0x3d2419,
  mouth: 0x3b1d14,
  tongue: 0xe8766f,
  eyeWhite: 0xffffff,
  pupil: 0x1f2937,
  cheek: 0xf28b82,
  innerEar: 0xd48f80,
  horn: 0xecdcb4,
  hornTip: 0x4a3a31,
  ink: 0x1c120d,
  ring: 0xa0701e,
  /** Landing dust (warm light grey, like dry ground). */
  dust: 0xd9cdbb,
};

/**
 * A lit surface: `color · (ambient + diffuse · max(0, n·l))` with the cool core shadow and the
 * rim light, an optional white highlight and the opacity of its contour line.
 */
export interface BullSurface {
  readonly color: number;
  readonly ambient: number;
  readonly diffuse: number;
  /** Opacity of the white highlight; 0 for none. */
  readonly specular: number;
  /** Opacity of the contour line; 0 for none. */
  readonly outline: number;
}

function surface(
  color: number,
  ambient: number,
  diffuse: number,
  specular: number,
  outline: number,
): BullSurface {
  return { color, ambient, diffuse, specular, outline };
}

export const BULL_SURFACES = {
  fur: surface(BULL_ART.fur, 0.5, 0.62, 0.1, 0.55),
  furDark: surface(BULL_ART.furDark, 0.5, 0.62, 0.08, 0.5),
  hoof: surface(BULL_ART.hoof, 0.58, 0.6, 0.22, 0.5),
  muzzle: surface(BULL_ART.muzzle, 0.6, 0.48, 0.14, 0.35),
  belly: surface(BULL_ART.belly, 0.6, 0.48, 0.08, 0),
  brown: surface(BULL_ART.brown, 0.6, 0.55, 0.18, 0.4),
  eyeWhite: surface(BULL_ART.eyeWhite, 0.86, 0.2, 0, 0.3),
  pupil: surface(BULL_ART.pupil, 0.85, 0.35, 0, 0),
  innerEar: surface(BULL_ART.innerEar, 0.6, 0.45, 0, 0),
  horn: surface(BULL_ART.horn, 0.64, 0.42, 0, 0.6),
  hornTip: surface(BULL_ART.hornTip, 0.62, 0.5, 0, 0.55),
  /** The gold nose ring: a small polished torus. */
  ring: surface(BULL_ART.ring, 0.75, 0.45, 0.35, 0),
};

/**
 * The sweat drop takes the volume token's colour: its fill lightened by this share of white (a
 * clear drop, not a dark dot), its outline darkened to this share, and a white glint.
 */
export const SWEAT_LIGHTEN = 0.45;
export const SWEAT_EDGE = 0.62;
/** Far-side limbs (turned away from the viewer) take this share of their light. */
export const FAR_LIMB_SHADE = 0.74;

/** The key light (view space, unit, toward the light): upper left, in front. */
export const LIGHT: Vec3Tuple = normalize3(-0.5, 0.7, 0.75);
/** Blinn half vector of the key light for a viewer on +z. */
export const LIGHT_HALF: Vec3Tuple = normalize3(LIGHT[0], LIGHT[1], LIGHT[2] + 1);
/** Cool core shadow (reads rounder than a plain darken) and the soft rim light, sRGB 0..255. */
export const SHADOW_TINT = 0x2e1e3a;
export const RIM_COLOR = 0xffecd6;
export const RIM_STRENGTH = 0.1;
/** Highlight radius, as a distance between the normal and the half vector. */
export const GLINT_RADIUS = 0.46;
/** Contour lines: width in CSS px, and their colour as a share of the surface colour. */
export const CONTOUR_PX = 1.15;
export const CONTOUR_TINT: Vec3Tuple = [0.38, 0.32, 0.3];

/** sRGB 0..1 channels of an 0xrrggbb colour. */
export function rgb(color: number): Vec3Tuple {
  return [((color >> 16) & 255) / 255, ((color >> 8) & 255) / 255, (color & 255) / 255];
}

function setColor(out: Float32Array, color: MascotColor): void {
  out[0] = color.r;
  out[1] = color.g;
  out[2] = color.b;
}

/**
 * Takes the kit's trading colours: the left horn band and the belly chart (long), the right horn
 * band (short), the sweat drop (volume), dizzy stars (funding), confetti (long, short, funding,
 * brand) and the sleep letters (foreground).
 */
export function writeBullTokens(tokens: MascotTokens, u: BullUniforms): void {
  const v = u.vec3;
  setColor(v.u_long, tokens.long);
  setColor(v.u_short, tokens.short);
  setColor(v.u_volume, tokens.volume);
  setColor(v.u_funding, tokens.funding);
  setColor(v.u_brand, tokens.brand);
  setColor(v.u_foreground, tokens.foreground);
}

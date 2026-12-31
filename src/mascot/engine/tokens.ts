/** A kit colour token: its CSS value and sRGB channels (0..1). */
export interface MascotColor {
  css: string;
  r: number;
  g: number;
  b: number;
}

/**
 * Kit tokens the mascots draw trading data with, read from the document at runtime (theme aware).
 * Character art colours are the character's own constants; these carry meaning.
 */
export interface MascotTokens {
  /** Long / buy / up candles: `--trading-long-color`. */
  long: MascotColor;
  /** Short / sell / down candles: `--trading-short-color`. */
  short: MascotColor;
  /** Profit numbers: `--ltx-chart-profit`. */
  profit: MascotColor;
  /** Loss numbers and risk alerts: `--ltx-chart-loss`. */
  loss: MascotColor;
  /** Brand accent (HUD lines, reticles): `--brand-primary`. */
  brand: MascotColor;
  /** Neutral amber accent (funding, warnings): `--ltx-chart-funding`. */
  funding: MascotColor;
  /** Blue accent (volume): `--ltx-chart-volume`. */
  volume: MascotColor;
  /** Chart grid lines: `--ltx-chart-grid`. */
  grid: MascotColor;
  /** Chart axis text: `--ltx-chart-axis`. */
  axis: MascotColor;
  foreground: MascotColor;
  background: MascotColor;
  border: MascotColor;
  /** The page background is dark. */
  dark: boolean;
}

type TokenKey = Exclude<keyof MascotTokens, "dark">;

/** CSS custom properties of every token, with the kit's dark-theme values as fallbacks. */
const TOKEN_SOURCES: readonly (readonly [TokenKey, string, string])[] = [
  ["long", "--trading-long-color", "#34d399"],
  ["short", "--trading-short-color", "#f87171"],
  ["profit", "--ltx-chart-profit", "#34d399"],
  ["loss", "--ltx-chart-loss", "#f87171"],
  ["brand", "--brand-primary", "#14b8a6"],
  ["funding", "--ltx-chart-funding", "#fbbf24"],
  ["volume", "--ltx-chart-volume", "#60a5fa"],
  ["grid", "--ltx-chart-grid", "#1f2937"],
  ["axis", "--ltx-chart-axis", "#9ca3af"],
  ["foreground", "--foreground", "#f9fafb"],
  ["background", "--background", "#030712"],
  ["border", "--border", "#1f2937"],
];

function color(css: string): MascotColor {
  const out: MascotColor = { css, r: 1, g: 0, b: 1 };
  parseCssColor(css, out);
  return out;
}

export function createTokens(): MascotTokens {
  return {
    long: color("#34d399"),
    short: color("#f87171"),
    profit: color("#34d399"),
    loss: color("#f87171"),
    brand: color("#14b8a6"),
    funding: color("#fbbf24"),
    volume: color("#60a5fa"),
    grid: color("#1f2937"),
    axis: color("#9ca3af"),
    foreground: color("#f9fafb"),
    background: color("#030712"),
    border: color("#1f2937"),
    dark: true,
  };
}

/** Parses `#rgb`, `#rrggbb`, `rgb(...)` and `rgba(...)` into `out`; false for other formats. */
export function parseCssColor(value: string, out: MascotColor): boolean {
  const text = value.trim();
  const short = /^#([0-9a-f])([0-9a-f])([0-9a-f])$/i.exec(text);
  if (short) {
    out.r = parseInt(short[1] + short[1], 16) / 255;
    out.g = parseInt(short[2] + short[2], 16) / 255;
    out.b = parseInt(short[3] + short[3], 16) / 255;
    out.css = text;
    return true;
  }
  const long = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(text);
  if (long) {
    out.r = parseInt(long[1], 16) / 255;
    out.g = parseInt(long[2], 16) / 255;
    out.b = parseInt(long[3], 16) / 255;
    out.css = text;
    return true;
  }
  const fn = /^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)/i.exec(text);
  if (fn) {
    out.r = Number(fn[1]) / 255;
    out.g = Number(fn[2]) / 255;
    out.b = Number(fn[3]) / 255;
    out.css = text;
    return true;
  }
  return false;
}

/** One sRGB channel to linear light (for WebGL shading). */
export function srgbToLinear(channel: number): number {
  return channel <= 0.04045 ? channel / 12.92 : Math.pow((channel + 0.055) / 1.055, 2.4);
}

/** Reads every token as seen by `element` (so `.dark` overrides apply); true when any changed. */
export function readTokens(element: Element, out: MascotTokens): boolean {
  const style = getComputedStyle(element);
  let changed = false;
  for (const [key, property, fallback] of TOKEN_SOURCES) {
    const value = style.getPropertyValue(property).trim() || fallback;
    const target = out[key];
    if (target.css === value) continue;
    if (!parseCssColor(value, target)) parseCssColor(fallback, target);
    changed = true;
  }
  const bg = out.background;
  const dark = 0.2126 * bg.r + 0.7152 * bg.g + 0.0722 * bg.b < 0.5;
  if (dark !== out.dark) {
    out.dark = dark;
    changed = true;
  }
  return changed;
}

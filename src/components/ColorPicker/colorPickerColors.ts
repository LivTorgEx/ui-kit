/** A hue column of the colour picker palette. */
export type ColorPaletteHue =
  | "red"
  | "orange"
  | "yellow"
  | "green"
  | "teal"
  | "cyan"
  | "blue"
  | "violet"
  | "purple"
  | "pink";

/** A shade of a palette hue (the Tailwind scale steps the picker shows). */
export type ColorPaletteShade = 100 | 200 | 300 | 400 | 500 | 700 | 900;

/** One palette colour: a hex colour and its accessible name. */
export interface ColorPickerSwatch {
  /** "#rrggbb". */
  color: string;
  /** For example "Red 500". */
  label: string;
}

/** A colour and its opacity: what the picker edits. */
export interface ColorPickerValue {
  /** "#rrggbb". */
  color: string;
  /** 0 (transparent) to 1 (opaque). */
  opacity: number;
}

/** Hue columns in palette order. */
export const COLOR_PALETTE_HUES: readonly ColorPaletteHue[] = [
  "red",
  "orange",
  "yellow",
  "green",
  "teal",
  "cyan",
  "blue",
  "violet",
  "purple",
  "pink",
];

const HUE_NAMES: Readonly<Record<ColorPaletteHue, string>> = {
  red: "Red",
  orange: "Orange",
  yellow: "Yellow",
  green: "Green",
  teal: "Teal",
  cyan: "Cyan",
  blue: "Blue",
  violet: "Violet",
  purple: "Purple",
  pink: "Pink",
};

/**
 * The kit's Tailwind palette in hex, the scale the kit tokens come from (for example
 * `--brand-primary` is teal 500 and `--trading-short-color` red 400; see Design System/Colors).
 */
export const COLOR_PALETTE: Readonly<
  Record<ColorPaletteHue, Readonly<Record<ColorPaletteShade, string>>>
> = {
  red: {
    100: "#fee2e2",
    200: "#fecaca",
    300: "#fca5a5",
    400: "#f87171",
    500: "#ef4444",
    700: "#b91c1c",
    900: "#7f1d1d",
  },
  orange: {
    100: "#ffedd5",
    200: "#fed7aa",
    300: "#fdba74",
    400: "#fb923c",
    500: "#f97316",
    700: "#c2410c",
    900: "#7c2d12",
  },
  yellow: {
    100: "#fef9c3",
    200: "#fef08a",
    300: "#fde047",
    400: "#facc15",
    500: "#eab308",
    700: "#a16207",
    900: "#713f12",
  },
  green: {
    100: "#dcfce7",
    200: "#bbf7d0",
    300: "#86efac",
    400: "#4ade80",
    500: "#22c55e",
    700: "#15803d",
    900: "#14532d",
  },
  teal: {
    100: "#ccfbf1",
    200: "#99f6e4",
    300: "#5eead4",
    400: "#2dd4bf",
    500: "#14b8a6",
    700: "#0f766e",
    900: "#134e4a",
  },
  cyan: {
    100: "#cffafe",
    200: "#a5f3fc",
    300: "#67e8f9",
    400: "#22d3ee",
    500: "#06b6d4",
    700: "#0e7490",
    900: "#164e63",
  },
  blue: {
    100: "#dbeafe",
    200: "#bfdbfe",
    300: "#93c5fd",
    400: "#60a5fa",
    500: "#3b82f6",
    700: "#1d4ed8",
    900: "#1e3a8a",
  },
  violet: {
    100: "#ede9fe",
    200: "#ddd6fe",
    300: "#c4b5fd",
    400: "#a78bfa",
    500: "#8b5cf6",
    700: "#6d28d9",
    900: "#4c1d95",
  },
  purple: {
    100: "#f3e8ff",
    200: "#e9d5ff",
    300: "#d8b4fe",
    400: "#c084fc",
    500: "#a855f7",
    700: "#7e22ce",
    900: "#581c87",
  },
  pink: {
    100: "#fce7f3",
    200: "#fbcfe8",
    300: "#f9a8d4",
    400: "#f472b6",
    500: "#ec4899",
    700: "#be185d",
    900: "#831843",
  },
};

/** The neutral row: white, the gray scale, black. */
const NEUTRAL_SWATCHES: readonly ColorPickerSwatch[] = [
  { color: "#ffffff", label: "White" },
  { color: "#e5e7eb", label: "Gray 200" },
  { color: "#d1d5db", label: "Gray 300" },
  { color: "#9ca3af", label: "Gray 400" },
  { color: "#6b7280", label: "Gray 500" },
  { color: "#4b5563", label: "Gray 600" },
  { color: "#374151", label: "Gray 700" },
  { color: "#1f2937", label: "Gray 800" },
  { color: "#111827", label: "Gray 900" },
  { color: "#000000", label: "Black" },
];

/** Rows under the neutral row: the main shade, then lighter to darker. */
const SHADE_ROWS: readonly ColorPaletteShade[] = [500, 100, 200, 300, 400, 700, 900];

/** Swatches per palette row. */
export const COLOR_PICKER_COLUMNS = 10;

/**
 * The picker's default palette, row by row: neutrals, the main shade of every hue, then four
 * lighter and two darker shades.
 */
export const COLOR_PICKER_PALETTE: readonly ColorPickerSwatch[] = [
  ...NEUTRAL_SWATCHES,
  ...SHADE_ROWS.flatMap((shade) =>
    COLOR_PALETTE_HUES.map((hue) => ({
      color: COLOR_PALETTE[hue][shade],
      label: `${HUE_NAMES[hue]} ${shade}`,
    })),
  ),
];

const SHORT_HEX = /^#?([0-9a-f])([0-9a-f])([0-9a-f])$/i;
const LONG_HEX = /^#?[0-9a-f]{6}$/i;

/** "#rrggbb" for a six-digit hex colour, with or without "#"; `null` otherwise. */
export function parseHexColor(input: string): string | null {
  const value = input.trim();
  return LONG_HEX.test(value) ? `#${value.replace("#", "").toLowerCase()}` : null;
}

/** "#rrggbb" for a three- or six-digit hex colour, with or without "#"; `null` otherwise. */
export function normalizeHexColor(input: string): string | null {
  const value = input.trim();
  const short = SHORT_HEX.exec(value);
  if (short === null) return parseHexColor(value);
  const [, red, green, blue] = short;
  return `#${red}${red}${green}${green}${blue}${blue}`.toLowerCase();
}

/** Opacity within 0 to 1; a non-finite value is opaque. */
export function clampOpacity(opacity: number): number {
  return Number.isFinite(opacity) ? Math.min(1, Math.max(0, opacity)) : 1;
}

/** Opacity as a whole percent (the opacity slider's value). */
export function opacityPercent(opacity: number): number {
  return Math.round(clampOpacity(opacity) * 100);
}

/** The CSS colour of a value: `rgba()` for a hex colour, else the colour as given. */
export function cssColor({ color, opacity }: ColorPickerValue): string {
  const hex = normalizeHexColor(color);
  if (hex === null) return color;
  const channel = (start: number) => Number.parseInt(hex.slice(start, start + 2), 16);
  return `rgba(${channel(1)}, ${channel(3)}, ${channel(5)}, ${clampOpacity(opacity)})`;
}

/** Whether two colours are the same hex colour. */
export function isSameColor(first: string, second: string): boolean {
  const left = normalizeHexColor(first);
  return left !== null && left === normalizeHexColor(second);
}

/**
 * The swatch index an arrow, Home or End key moves to in a grid of `columns`; `null` for any
 * other key. Left and right wrap through the rows; up and down stay in the column.
 */
export function swatchKeyTarget(
  index: number,
  key: string,
  count: number,
  columns: number,
): number | null {
  if (count === 0) return null;
  switch (key) {
    case "ArrowRight":
      return (index + 1) % count;
    case "ArrowLeft":
      return (index - 1 + count) % count;
    case "ArrowDown":
      return index + columns < count ? index + columns : index;
    case "ArrowUp":
      return index - columns >= 0 ? index - columns : index;
    case "Home":
      return 0;
    case "End":
      return count - 1;
    default:
      return null;
  }
}

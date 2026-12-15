/** Story-only media: generated images and audio, so stories need no network or binary files. */

export interface SampleImageOptions {
  width: number;
  height: number;
  label: string;
  /** Background colour. */
  background?: string;
  /** Text and grid colour. */
  foreground?: string;
  /** Label size in px; small text shows the difference between Fit and Actual size. */
  fontSize?: number;
}

/** An SVG image (data URL) with a grid and a centred label. */
export function sampleImage({
  width,
  height,
  label,
  background = "#1f2937",
  foreground = "#e5e7eb",
  fontSize = Math.round(Math.min(width, height) / 8),
}: SampleImageOptions): string {
  const lines: string[] = [];
  for (let x = 40; x < width; x += 40) {
    lines.push(`<line x1='${x}' y1='0' x2='${x}' y2='${height}'/>`);
  }
  for (let y = 40; y < height; y += 40) {
    lines.push(`<line x1='0' y1='${y}' x2='${width}' y2='${y}'/>`);
  }
  const svg =
    `<svg xmlns='http://www.w3.org/2000/svg' width='${width}' height='${height}' viewBox='0 0 ${width} ${height}'>` +
    `<rect width='100%' height='100%' fill='${background}'/>` +
    `<g stroke='${foreground}' stroke-opacity='0.15'>${lines.join("")}</g>` +
    `<text x='50%' y='50%' fill='${foreground}' font-family='sans-serif' font-size='${fontSize}' text-anchor='middle' dominant-baseline='middle'>${label}</text>` +
    `</svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

/** A short sine tone as a 16-bit mono WAV (data URL). */
export function sampleToneWav(seconds = 2, frequency = 440): string {
  const sampleRate = 8000;
  const count = Math.round(seconds * sampleRate);
  const view = new DataView(new ArrayBuffer(44 + count * 2));
  const writeText = (offset: number, text: string) => {
    for (let index = 0; index < text.length; index += 1) {
      view.setUint8(offset + index, text.charCodeAt(index));
    }
  };

  writeText(0, "RIFF");
  view.setUint32(4, 36 + count * 2, true);
  writeText(8, "WAVE");
  writeText(12, "fmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeText(36, "data");
  view.setUint32(40, count * 2, true);
  for (let index = 0; index < count; index += 1) {
    // Short fades avoid clicks at the start and end.
    const fade = Math.min(1, index / 400, (count - index) / 400);
    const sample = Math.sin((2 * Math.PI * frequency * index) / sampleRate) * 0.2 * fade;
    view.setInt16(44 + index * 2, Math.round(sample * 32767), true);
  }

  let binary = "";
  for (let index = 0; index < view.byteLength; index += 1) {
    binary += String.fromCharCode(view.getUint8(index));
  }
  return `data:audio/wav;base64,${btoa(binary)}`;
}

/** A source no browser can decode, to show the "can't play" state. */
export const BROKEN_VIDEO_SOURCE = "data:video/mp4;base64,AAAAAAAA";
export const BROKEN_AUDIO_SOURCE = "data:audio/ogg;base64,AAAAAAAA";

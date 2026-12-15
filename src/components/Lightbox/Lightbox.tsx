"use client";

import { LightboxPanel } from "./LightboxPanel";
import type { LightboxProps } from "./types";

export type { LightboxItem, LightboxProps, LightboxZoom } from "./types";

/**
 * Full-screen viewer for images and videos, on the kit `Dialog` (a native modal `<dialog>`):
 * focus stays inside while it is open and returns to the element that opened it. Prev and Next
 * buttons; Left/Right and Home/End move between items while focus is not in a video or audio
 * player (where the arrows seek), a slider (where they move it) or the actual-size stage (where
 * they scroll). Esc closes.
 * Zoomable items get a Fit / Actual size toggle. It always uses the dark theme.
 */
export function Lightbox({ open, ...props }: LightboxProps) {
  // The panel mounts on every open, so zoom and announcements start fresh each time.
  return open ? <LightboxPanel {...props} /> : null;
}

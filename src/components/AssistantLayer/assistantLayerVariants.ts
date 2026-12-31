import { cva } from "class-variance-authority";

/**
 * The assistant layer's host: a fixed full-viewport box above drawers and popovers (z-50) and
 * floating panels (z-40), below toasts and the app's bottom navigation (z-60) and tooltips
 * (z-70). It takes no pointer events itself; each child that should take them opts in with
 * `pointer-events-auto`.
 */
export const assistantLayerHostVariants = cva("pointer-events-none fixed inset-0 z-[55]");

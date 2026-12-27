import { cva } from "class-variance-authority";

/**
 * A colour key square in a series toggle or a tooltip row. The classes repeat `CHART_COLOR`
 * (token with its dark fallback) because Tailwind needs literal class names.
 */
export const chartSwatchVariants = cva("inline-block h-2 w-2 shrink-0", {
  variants: {
    color: {
      profit: "bg-[color:var(--ltx-chart-profit,#34d399)]",
      loss: "bg-[color:var(--ltx-chart-loss,#f87171)]",
      profitMuted: "bg-[color:var(--ltx-chart-profit-muted,#6ee7b7)]",
      lossMuted: "bg-[color:var(--ltx-chart-loss-muted,#fca5a5)]",
      long: "bg-[color:var(--ltx-chart-long,#047857)]",
      short: "bg-[color:var(--ltx-chart-short,#b91c1c)]",
      funding: "bg-[color:var(--ltx-chart-funding,#fbbf24)]",
      volume: "bg-[color:var(--ltx-chart-volume,#60a5fa)]",
      volumeMuted: "bg-[color:var(--ltx-chart-volume-muted,#93c5fd)]",
      grid: "bg-[color:var(--ltx-chart-grid,#1f2937)]",
      axis: "bg-[color:var(--ltx-chart-axis,#9ca3af)]",
      crosshair: "bg-[color:var(--ltx-chart-crosshair,#4b5563)]",
      dotRing: "bg-[color:var(--ltx-chart-dot-ring,#f8fafc)]",
    },
  },
});

/**
 * The tooltip card of every chart: the kit's popover surface.
 * Square corners by design (first release): no `rounded-*` on the tooltip card.
 */
export const chartTooltipVariants = cva(
  "flex min-w-36 flex-col gap-1.5 border border-gray-200 bg-white px-3 py-2 shadow-lg dark:border-gray-700 dark:bg-gray-950",
);

/** Tooltip rows: swatch, name and value. */
export const chartTooltipRowsVariants = cva(
  "grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-2 gap-y-0.5",
);

/** The wrapper of a chart while it waits for data, at the plot size. */
export const chartSkeletonFrameVariants = cva("relative");

/** The skeleton that fills the frame. */
export const chartSkeletonVariants = cva("absolute inset-0");

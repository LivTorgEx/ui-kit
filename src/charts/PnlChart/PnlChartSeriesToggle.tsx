"use client";

import { Button } from "../../components/Button/Button";
import type { ChartColorName } from "../chartColors";
import { chartSwatchVariants } from "../chartVariants";
import { pnlChartToggleVariants } from "./pnlChartVariants";

export interface PnlChartSeriesToggleProps {
  label: string;
  color: ChartColorName;
  shown: boolean;
  onToggle: () => void;
}

/** Shows or hides one series: a toggle button with the series colour and name. */
export function PnlChartSeriesToggle({ label, color, shown, onToggle }: PnlChartSeriesToggleProps) {
  return (
    <Button
      type="button"
      size="xs"
      variant={shown ? "choice-selected" : "choice"}
      aria-pressed={shown}
      onClick={onToggle}
      className={pnlChartToggleVariants()}
    >
      <span aria-hidden="true" className={chartSwatchVariants({ color })} />
      {label}
    </Button>
  );
}

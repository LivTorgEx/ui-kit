"use client";

import { Badge } from "../../components/Badge/Badge";
import { Button } from "../../components/Button/Button";
import { Text } from "../../components/Text/Text";
import type { BarChartItem } from "./barChartTypes";
import {
  barChartRowContentVariants,
  barChartRowTextVariants,
  barChartRowVariants,
} from "./barChartVariants";

export interface BarChartRowLabelProps {
  item: BarChartItem;
  /** Set for selectable rows: the row is a toggle button. */
  onToggle?: (id: string) => void;
  selected?: boolean;
}

/** The label of one horizontal bar, with its detail badge; a toggle button when selectable. */
export function BarChartRowLabel({ item, onToggle, selected = false }: BarChartRowLabelProps) {
  const detail = item.detail !== undefined ? <Badge>{item.detail}</Badge> : null;

  if (onToggle === undefined) {
    return (
      <div className={barChartRowVariants({ selectable: false })}>
        <Text
          as="span"
          variant="body-sm"
          weight="semibold"
          truncate
          className={barChartRowTextVariants()}
        >
          {item.label}
        </Text>
        {detail}
      </div>
    );
  }

  return (
    <Button
      type="button"
      size="xs"
      block
      variant={selected ? "choice-selected" : "choice"}
      aria-pressed={selected}
      onClick={() => onToggle(item.id)}
      className={barChartRowVariants({ selectable: true })}
    >
      {/* The label takes the button's text colour, so a selected row reads in the selection tint. */}
      <span className={barChartRowContentVariants()}>
        <span className={barChartRowTextVariants({ weight: "semibold" })}>{item.label}</span>
        {detail}
      </span>
    </Button>
  );
}

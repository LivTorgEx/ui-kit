import { Text, type TextTone } from "../Text/Text";
import type { PickerLineCell } from "./PickerLines";
import type { PickerCellTone } from "./pickerOptions";
import { pickerTriggerValuesVariants } from "./pickerVariants";

export interface PickerTriggerValuesProps {
  /** One value per line, in order: the first on line 1, the second on line 2. */
  cells: readonly PickerLineCell[];
}

/** A cell tone on the trigger: `default` reads `inverse` there, like the trigger's line 1. */
const TRIGGER_TONES: Readonly<Record<PickerCellTone, TextTone>> = {
  default: "inverse",
  positive: "positive",
  negative: "negative",
  loss: "loss",
  muted: "muted",
};

/**
 * The trigger's value column (the `side` layout): the cells stacked in tight 16px lines,
 * right-aligned, each in its tone; values never truncate.
 */
export function PickerTriggerValues({ cells }: PickerTriggerValuesProps) {
  return (
    <span className={pickerTriggerValuesVariants()}>
      {cells.map((cell) => (
        <Text
          key={cell.key}
          as="span"
          variant="caption"
          leading="tight"
          tone={TRIGGER_TONES[cell.tone]}
          align="right"
          className="whitespace-nowrap"
        >
          {cell.text}
        </Text>
      ))}
    </span>
  );
}

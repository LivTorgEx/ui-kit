import { useId } from "react";
import { Text } from "../Text/Text";
import { TimeframePickerChip } from "./TimeframePickerChip";
import {
  timeframeMenuLabel,
  type TimeframeMenuBlock,
  type TimeframeMenuChip,
} from "./timeframePickerOptions";
import {
  timeframePickerChipGridVariants,
  timeframePickerHeadingVariants,
  timeframePickerNoteVariants,
  timeframePickerSectionVariants,
} from "./timeframePickerVariants";

export interface TimeframePickerMenuSectionProps {
  block: TimeframeMenuBlock;
  /** Picks a chip's entry. */
  onSelect: (chip: TimeframeMenuChip) => void;
  /** Toggles a timeframe's favorite star. */
  onToggleFavorite?: (value: string) => void;
  /** Removes a timeframe in edit mode. */
  onRemove?: (value: string) => void;
}

/**
 * One menu section: its heading (the typed results at the top have none), its chips four per
 * row, and under them the reasons of its disabled chips.
 */
export function TimeframePickerMenuSection({
  block,
  onSelect,
  onToggleFavorite,
  onRemove,
}: TimeframePickerMenuSectionProps) {
  const id = useId();
  const headingId = `${id}-heading`;
  const reasonId = (reason: string) => `${id}-reason-${block.reasons.indexOf(reason)}`;

  return (
    <div
      role="group"
      aria-labelledby={block.label === null ? undefined : headingId}
      className={timeframePickerSectionVariants()}
    >
      {block.label === null ? null : (
        <Text
          as="div"
          id={headingId}
          variant="label"
          tone="muted"
          className={timeframePickerHeadingVariants()}
        >
          {block.label}
        </Text>
      )}
      <div className={timeframePickerChipGridVariants()}>
        {block.chips.map((chip) => {
          const { entry, target } = chip;
          const reason = entry.disabled ? entry.disabledReason : undefined;
          return (
            <TimeframePickerChip
              key={chip.key}
              label={entry.label}
              longLabel={timeframeMenuLabel(entry)}
              selected={chip.selected}
              active={chip.active}
              disabled={entry.disabled === true}
              describedBy={reason ? reasonId(reason) : undefined}
              add={target.kind === "add"}
              onSelect={() => onSelect(chip)}
              action={chip.action}
              onToggleFavorite={onToggleFavorite ? () => onToggleFavorite(target.value) : undefined}
              onRemove={onRemove ? () => onRemove(target.value) : undefined}
            />
          );
        })}
      </div>
      {block.reasons.map((reason) => (
        <Text
          key={reason}
          as="p"
          id={reasonId(reason)}
          variant="caption"
          tone="muted"
          className={timeframePickerNoteVariants()}
        >
          {reason}
        </Text>
      ))}
    </div>
  );
}

import type { ReactNode } from "react";
import { Text, type TextTone } from "../Text/Text";
import type { PickerCellTone } from "./pickerOptions";

/** A value after line 2's details, in its own tone, for example "uPnL +1.20". */
export interface PickerLineCell {
  /** React key; unique on the line. */
  key: string;
  /** Text after a "·" separator, shown exactly as given. */
  text: string;
  tone: PickerCellTone;
}

export interface PickerLinesProps {
  /** Line 1: the option label or a summary. */
  title: string;
  /** A small marker before line 1, for example a mode icon. */
  marker?: ReactNode;
  /** Line 2, muted; omitted when empty and there are no `detailCells`. */
  details?: string;
  /** Values after line 2's details, each in its tone; they never truncate. */
  detailCells?: readonly PickerLineCell[];
  /** Tone of line 1: `inverse` on the trigger, `default` in the popover list. */
  titleTone?: Extract<TextTone, "inverse" | "default" | "muted">;
}

const NO_CELLS: readonly PickerLineCell[] = [];

/** Two tight text lines that fit one 36px control: the title, then muted details. */
export function PickerLines({
  title,
  marker,
  details,
  detailCells = NO_CELLS,
  titleTone = "inverse",
}: PickerLinesProps) {
  const titleText = (
    <Text as="span" variant="body-sm" leading="tight" tone={titleTone} weight="medium" truncate>
      {title}
    </Text>
  );
  const detailsText = details ? (
    <Text as="span" variant="caption" leading="tight" tone="muted" truncate>
      {details}
    </Text>
  ) : null;

  return (
    <span className="flex min-w-0 flex-1 flex-col text-left">
      {marker ? (
        <span className="flex min-w-0 items-center gap-1">
          {marker}
          {titleText}
        </span>
      ) : (
        titleText
      )}
      {detailCells.length ? (
        <span className="flex min-w-0 items-baseline">
          {detailsText}
          {detailCells.map((cell, index) => (
            <Text
              key={cell.key}
              as="span"
              variant="caption"
              leading="tight"
              tone={cell.tone}
              className="shrink-0"
            >
              {`${details || index > 0 ? "\u00a0· " : ""}${cell.text}`}
            </Text>
          ))}
        </span>
      ) : (
        detailsText
      )}
    </span>
  );
}

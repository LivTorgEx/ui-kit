import type { CSSProperties } from "react";
import { Text } from "../Text/Text";
import { pickerHeadingVariants } from "./pickerVariants";

export interface PickerHeadingProps {
  label: string;
  /** Position and height in the virtual list (or in the pinned layer). */
  style: CSSProperties;
  /**
   * The pinned copy at the top of the viewport: opaque and hidden from assistive technology (the
   * heading row itself stays in the list).
   */
  pinned?: boolean;
}

/** A section heading row of the picker list, for example "Spot (12)" or "Recent". */
export function PickerHeading({ label, style, pinned = false }: PickerHeadingProps) {
  return (
    <div
      role="presentation"
      aria-hidden={pinned || undefined}
      style={style}
      className={pickerHeadingVariants({ pinned })}
    >
      <Text as="span" variant="label" tone="muted">
        {label}
      </Text>
    </div>
  );
}

"use client";

import type { ReactNode } from "react";
import { Button, type ButtonSize } from "../Button/Button";
import { Popover, PopoverContent, PopoverTrigger } from "../Popover/Popover";
import { ColorPickerPanel } from "./ColorPickerPanel";
import {
  cssColor,
  opacityPercent,
  type ColorPickerSwatch,
  type ColorPickerValue,
} from "./colorPickerColors";
import {
  colorPickerBarVariants,
  colorPickerPopoverVariants,
  colorPickerPreviewVariants,
} from "./colorPickerVariants";

export {
  COLOR_PALETTE,
  COLOR_PALETTE_HUES,
  COLOR_PICKER_COLUMNS,
  COLOR_PICKER_PALETTE,
  cssColor,
  normalizeHexColor,
  type ColorPaletteHue,
  type ColorPaletteShade,
  type ColorPickerSwatch,
  type ColorPickerValue,
} from "./colorPickerColors";
export { ColorPickerPanel, type ColorPickerPanelProps } from "./ColorPickerPanel";

/** Trigger sizes (the kit's dense toolbar sizes and the 36px control). */
export type ColorPickerSize = Extract<ButtonSize, "xs" | "sm" | "md">;

export interface ColorPickerProps {
  value: ColorPickerValue;
  onChange: (value: ColorPickerValue) => void;
  /** Accessible name of the trigger and the palette, for example "Line color". */
  ariaLabel: string;
  /** Swatches, ten per row; defaults to the kit palette (`COLOR_PICKER_PALETTE`). */
  palette?: readonly ColorPickerSwatch[];
  size?: ColorPickerSize;
  /**
   * Toolbar look: the icon with a bar in the current colour under it (a drawing toolbar's line,
   * fill or text colour). Without it the trigger is a colour swatch.
   */
  icon?: ReactNode;
  disabled?: boolean;
  /** Opens the picker on mount. */
  defaultOpen?: boolean;
  /** Whether the picker is open, for a picker the host opens and closes itself. */
  open?: boolean;
  /**
   * The picker opened or closed (a click on the trigger, Esc, a click outside). A host that
   * applies the colour once per visit reads the close here, for example to save the last pick.
   */
  onOpenChange?: (open: boolean) => void;
  /** Accessible name of the hex field. */
  hexLabel?: string;
  /** Label of the opacity slider. */
  opacityLabel?: string;
}

/**
 * Colour picker for user colours (drawings, chart styles): a trigger that shows the colour and
 * opens a popover with the palette, a hex field for a custom colour and an opacity slider. The
 * value is a hex colour with an opacity from 0 to 1; changes apply at once and the popover
 * stays open until Esc or a click outside. `open` and `onOpenChange` let the host follow the
 * popover, for example to preview the picks and save the last one on close.
 */
export function ColorPicker({
  value,
  onChange,
  ariaLabel,
  palette,
  size = "sm",
  icon,
  disabled = false,
  defaultOpen,
  open,
  onOpenChange,
  hexLabel,
  opacityLabel,
}: ColorPickerProps) {
  const color = cssColor(value);
  const triggerLabel = `${ariaLabel}: ${value.color}, ${opacityPercent(value.opacity)}%`;

  return (
    <Popover defaultOpen={defaultOpen} open={open} onOpenChange={onOpenChange}>
      <PopoverTrigger asChild>
        <Button
          type="button"
          variant={icon === undefined ? "icon" : "icon-ghost"}
          size={size}
          aria-label={triggerLabel}
          disabled={disabled}
        >
          {icon === undefined ? (
            <span
              aria-hidden="true"
              className={colorPickerPreviewVariants({ size })}
              style={{ backgroundColor: color }}
            />
          ) : (
            <span aria-hidden="true" className="flex flex-col items-center gap-0.5">
              {icon}
              <span className={colorPickerBarVariants()} style={{ backgroundColor: color }} />
            </span>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent align="start" aria-label={ariaLabel} className={colorPickerPopoverVariants()}>
        <ColorPickerPanel
          value={value}
          onChange={onChange}
          ariaLabel={ariaLabel}
          palette={palette}
          hexLabel={hexLabel}
          opacityLabel={opacityLabel}
        />
      </PopoverContent>
    </Popover>
  );
}

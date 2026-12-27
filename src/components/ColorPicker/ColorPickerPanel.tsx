"use client";

import { useState } from "react";
import type { KeyboardEvent } from "react";
import { cn } from "../../utils/cn";
import { TextField } from "../Field/TextField";
import { Slider } from "../Slider/Slider";
import { Text } from "../Text/Text";
import {
  COLOR_PICKER_COLUMNS,
  COLOR_PICKER_PALETTE,
  cssColor,
  isSameColor,
  normalizeHexColor,
  opacityPercent,
  parseHexColor,
  swatchKeyTarget,
  type ColorPickerSwatch,
  type ColorPickerValue,
} from "./colorPickerColors";
import {
  colorPickerGridVariants,
  colorPickerPreviewVariants,
  colorPickerSwatchVariants,
} from "./colorPickerVariants";

export interface ColorPickerPanelProps {
  value: ColorPickerValue;
  onChange: (value: ColorPickerValue) => void;
  /** Accessible name of the palette. */
  ariaLabel: string;
  /** Swatches, ten per row; defaults to the kit palette (`COLOR_PICKER_PALETTE`). */
  palette?: readonly ColorPickerSwatch[];
  /** Accessible name of the hex field. */
  hexLabel?: string;
  /** Label of the opacity slider. */
  opacityLabel?: string;
}

/**
 * The colour picker's content: the palette grid (a radio group; arrows move and pick, Home and
 * End go to the ends), the current colour with a hex field for a custom colour (a six-digit
 * value applies while typing, a three-digit one on leaving the field), and the opacity slider
 * in percent. Every change keeps the other part of the value.
 */
export function ColorPickerPanel({
  value,
  onChange,
  ariaLabel,
  palette = COLOR_PICKER_PALETTE,
  hexLabel = "Hex color",
  opacityLabel = "Opacity",
}: ColorPickerPanelProps) {
  const [draft, setDraft] = useState<string | null>(null);
  const selectedIndex = palette.findIndex((swatch) => isSameColor(swatch.color, value.color));
  const tabStop = selectedIndex < 0 ? 0 : selectedIndex;
  const percent = opacityPercent(value.opacity);
  const draftInvalid = draft !== null && draft.trim() !== "" && normalizeHexColor(draft) === null;

  const pickColor = (color: string) => {
    if (!isSameColor(color, value.color)) onChange({ color, opacity: value.opacity });
  };

  const moveSwatch = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const target = swatchKeyTarget(index, event.key, palette.length, COLOR_PICKER_COLUMNS);
    const swatch = target === null ? undefined : palette[target];
    if (target === null || swatch === undefined) return;
    event.preventDefault();
    pickColor(swatch.color);
    event.currentTarget.parentElement
      ?.querySelectorAll<HTMLButtonElement>('button[role="radio"]')
      .item(target)
      ?.focus();
  };

  return (
    <div className="flex w-max flex-col gap-3">
      <div role="radiogroup" aria-label={ariaLabel} className={colorPickerGridVariants()}>
        {palette.map((swatch, index) => {
          const selected = index === selectedIndex;
          return (
            <button
              key={`${swatch.color}-${index}`}
              type="button"
              role="radio"
              aria-checked={selected}
              aria-label={swatch.label}
              tabIndex={index === tabStop ? 0 : -1}
              onClick={() => pickColor(swatch.color)}
              onKeyDown={(event) => moveSwatch(event, index)}
              className={cn(colorPickerSwatchVariants({ selected }))}
              style={{ backgroundColor: swatch.color }}
            />
          );
        })}
      </div>

      <div className="flex items-center gap-2">
        <span
          aria-hidden="true"
          className={colorPickerPreviewVariants({ size: "field" })}
          style={{ backgroundColor: cssColor(value) }}
        />
        <div className="w-28">
          <TextField
            variant="trading"
            monospace
            aria-label={hexLabel}
            placeholder="#RRGGBB"
            maxLength={7}
            spellCheck={false}
            autoComplete="off"
            value={draft ?? value.color}
            aria-invalid={draftInvalid ? true : undefined}
            onChange={(event) => {
              const next = event.target.value;
              setDraft(next);
              const hex = parseHexColor(next);
              if (hex !== null) pickColor(hex);
            }}
            onBlur={() => {
              const hex = draft === null ? null : normalizeHexColor(draft);
              if (hex !== null) pickColor(hex);
              setDraft(null);
            }}
          />
        </div>
      </div>

      <div className="flex flex-col gap-1">
        <Text as="span" variant="caption" tone="muted">
          {opacityLabel}
        </Text>
        <Slider
          aria-label={opacityLabel}
          size="sm"
          min={0}
          max={100}
          step={1}
          value={percent}
          valueInput
          valueSuffix="%"
          onChange={(event) =>
            onChange({ color: value.color, opacity: Number(event.target.value) / 100 })
          }
        />
      </div>
    </div>
  );
}

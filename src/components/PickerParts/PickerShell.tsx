import type { ReactNode } from "react";
import type { VariantProps } from "class-variance-authority";
import { ChevronDown } from "lucide-react";
import { Button } from "../Button/Button";
import { FieldWrapper, useFieldControlIds } from "../Field/FieldWrapper";
import { Icon } from "../Icon/Icon";
import { Popover, PopoverContent, PopoverTrigger } from "../Popover/Popover";
import {
  pickerPopoverVariants,
  pickerRootVariants,
  pickerStaticTriggerVariants,
} from "./pickerVariants";

/**
 * Popover width: `default` is a wide panel (about 720px with the provider pane); `full` takes the
 * trigger's width, but from `sm` never less than the layout needs.
 */
export type PickerPopoverSize = NonNullable<VariantProps<typeof pickerPopoverVariants>["size"]>;

/** Trigger look; both keep the 36px control height. */
export type PickerVariant = "text" | "field";

export interface PickerShellProps {
  /** Field label above the trigger; an empty string or `undefined` hides it. */
  label?: string;
  /** Hint below the trigger, linked with `aria-describedby`. */
  hint?: string;
  /** Error below the trigger (instead of the hint); sets `aria-invalid`. */
  error?: string;
  /** Fill the parent's width and height. */
  block: boolean;
  variant: PickerVariant;
  popoverSize: PickerPopoverSize;
  /** The panel has a provider pane (a wider popover). */
  pane: boolean;
  /** Accessible name of the trigger. */
  ariaLabel?: string;
  /** Show `selection` without a picker. */
  isStatic: boolean;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** The trigger content: two lines or a placeholder. */
  selection: ReactNode;
  /** The popover body. */
  children: ReactNode;
}

/**
 * The picker field: label, hint and error around a 36px trigger (or a static display) that opens
 * the popover panel.
 */
export function PickerShell({
  label,
  hint,
  error,
  block,
  variant,
  popoverSize,
  pane,
  ariaLabel,
  isStatic,
  open,
  onOpenChange,
  selection,
  children,
}: PickerShellProps) {
  const field = useFieldControlIds({ error, hint });
  const triggerId = field.controlId;

  return (
    <FieldWrapper
      label={label || undefined}
      htmlFor={isStatic ? undefined : triggerId}
      hint={hint}
      hintId={field.hintId}
      error={error}
      errorId={field.errorId}
      className={pickerRootVariants({ block })}
    >
      {isStatic ? (
        <div
          id={triggerId}
          aria-describedby={field.describedBy}
          className={pickerStaticTriggerVariants({ block })}
        >
          {selection}
        </div>
      ) : (
        <Popover open={open} onOpenChange={onOpenChange}>
          <PopoverTrigger asChild>
            <Button
              id={triggerId}
              type="button"
              role="combobox"
              aria-expanded={open}
              aria-label={ariaLabel}
              aria-describedby={field.describedBy}
              aria-invalid={error ? true : undefined}
              variant={variant}
              className="w-full justify-between gap-3 text-left"
            >
              {selection}
              <Icon icon={ChevronDown} size="sm" tone="muted" />
            </Button>
          </PopoverTrigger>
          <PopoverContent
            className={pickerPopoverVariants({ size: popoverSize, pane })}
            align="start"
            sideOffset={4}
          >
            {children}
          </PopoverContent>
        </Popover>
      )}
    </FieldWrapper>
  );
}

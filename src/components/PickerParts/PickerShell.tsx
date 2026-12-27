import type { ReactNode } from "react";
import type { VariantProps } from "class-variance-authority";
import { ChevronDown } from "lucide-react";
import { Button } from "../Button/Button";
import { FieldWrapper, useFieldControlIds } from "../Field/FieldWrapper";
import { Icon, type IconComponent } from "../Icon/Icon";
import { Popover, PopoverContent, PopoverTrigger } from "../Popover/Popover";
import {
  pickerPopoverVariants,
  pickerRootVariants,
  pickerStaticTriggerVariants,
  pickerTriggerVariants,
} from "./pickerVariants";

/**
 * Popover width: `default` is a wide panel (about 720px with the provider pane); `full` takes the
 * trigger's width, but from `sm` never less than the layout needs.
 */
export type PickerPopoverSize = NonNullable<VariantProps<typeof pickerPopoverVariants>["size"]>;

/** Trigger look; both keep the control height of `PickerSize`. */
export type PickerVariant = "text" | "field";

/** Trigger height: `md` the 36px Trade control (default), `sm` the 32px toolbar size. */
export type PickerSize = NonNullable<VariantProps<typeof pickerStaticTriggerVariants>["size"]>;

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
  /** Trigger height; `md` by default. */
  size?: PickerSize;
  popoverSize: PickerPopoverSize;
  /** The panel has a provider pane (a wider popover). */
  pane: boolean;
  /** Accessible name of the trigger. */
  ariaLabel?: string;
  /**
   * An icon-only trigger with this icon instead of `selection` and the chevron, for a toolbar
   * item; `ariaLabel` names it and is its tooltip. While static it is a disabled button.
   */
  icon?: IconComponent;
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
 * The picker field: label, hint and error around a trigger of `size` (or a static display) that
 * opens the popover panel. With `icon` the trigger is a square `icon-ghost` button of that icon.
 */
export function PickerShell({
  label,
  hint,
  error,
  block,
  variant,
  size = "md",
  popoverSize,
  pane,
  ariaLabel,
  icon,
  isStatic,
  open,
  onOpenChange,
  selection,
  children,
}: PickerShellProps) {
  const field = useFieldControlIds({ error, hint });
  const triggerId = field.controlId;
  const iconOnly = icon !== undefined;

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
      {isStatic && !iconOnly ? (
        <div
          id={triggerId}
          aria-describedby={field.describedBy}
          className={pickerStaticTriggerVariants({ block, size })}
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
              title={iconOnly ? ariaLabel : undefined}
              variant={iconOnly ? "icon-ghost" : variant}
              size={size}
              disabled={isStatic}
              className={pickerTriggerVariants({ iconOnly })}
            >
              {iconOnly ? (
                <Icon icon={icon} size="sm" tone="current" />
              ) : (
                <>
                  {selection}
                  <Icon icon={ChevronDown} size="sm" tone="muted" />
                </>
              )}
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

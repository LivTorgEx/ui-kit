import type { ReactNode, RefObject } from "react";
import { Search } from "lucide-react";
import { Button } from "../Button/Button";
import { Dialog } from "../Dialog/Dialog";
import { FieldWrapper, useFieldControlIds } from "../Field/FieldWrapper";
import { Icon, type IconComponent } from "../Icon/Icon";
import type { PickerSize, PickerVariant } from "../PickerParts/PickerShell";
import { pickerRootVariants, pickerTriggerVariants } from "../PickerParts/pickerVariants";
import { symbolPickerDialogContentVariants } from "./symbolPickerVariants";

export interface SymbolPickerDialogProps {
  /** Field label above the trigger; an empty string or `undefined` hides it. */
  label?: string;
  /** Hint below the trigger, linked with `aria-describedby`. */
  hint?: string;
  /** Error below the trigger (instead of the hint); sets `aria-invalid`. */
  error?: string;
  /** Fill the parent's width and height. */
  block: boolean;
  variant: PickerVariant;
  /** Trigger height. */
  size: PickerSize;
  /**
   * An icon-only trigger with this icon instead of `selection` and the search icon; `ariaLabel`
   * names it and is its tooltip.
   */
  icon?: IconComponent;
  /** The trigger cannot open the dialog (an icon trigger while there is nothing to pick). */
  disabled: boolean;
  /** Accessible name of the trigger. */
  ariaLabel?: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** The trigger content: two lines or a placeholder. */
  selection: ReactNode;
  /** The dialog title, for example "Symbol search". */
  title: ReactNode;
  /** The search field, focused when the dialog opens. */
  searchRef: RefObject<HTMLInputElement | null>;
  /** The dialog body. */
  children: ReactNode;
}

/**
 * The picker field of the `dialog` presentation: label, hint and error around a trigger of
 * `size` with a trailing search icon that opens the modal symbol search (full screen on small screens).
 * With `icon` the trigger is a square `icon-ghost` button of that icon, for a toolbar item.
 * Focus moves to the search field and returns to the trigger when the dialog closes.
 */
export function SymbolPickerDialog({
  label,
  hint,
  error,
  block,
  variant,
  size,
  icon,
  disabled,
  ariaLabel,
  open,
  onOpenChange,
  selection,
  title,
  searchRef,
  children,
}: SymbolPickerDialogProps) {
  const field = useFieldControlIds({ error, hint });

  return (
    <FieldWrapper
      label={label || undefined}
      htmlFor={field.controlId}
      hint={hint}
      hintId={field.hintId}
      error={error}
      errorId={field.errorId}
      className={pickerRootVariants({ block })}
    >
      <Button
        id={field.controlId}
        type="button"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label={ariaLabel}
        aria-describedby={field.describedBy}
        aria-invalid={error ? true : undefined}
        title={icon === undefined ? undefined : ariaLabel}
        variant={icon === undefined ? variant : "icon-ghost"}
        size={size}
        disabled={disabled}
        className={pickerTriggerVariants({ iconOnly: icon !== undefined })}
        onClick={() => onOpenChange(!open)}
      >
        {icon === undefined ? (
          <>
            {selection}
            <Icon icon={Search} size="sm" tone="muted" />
          </>
        ) : (
          <Icon icon={icon} size="sm" tone="current" />
        )}
      </Button>
      <Dialog
        open={open}
        onOpenChange={onOpenChange}
        title={title}
        size="lg"
        fullScreen="auto"
        initialFocusRef={searchRef}
        restoreFocus
        contentClassName={symbolPickerDialogContentVariants()}
      >
        {children}
      </Dialog>
    </FieldWrapper>
  );
}

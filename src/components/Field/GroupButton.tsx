import { useId, type KeyboardEvent, type ReactNode } from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { Button, type ButtonSize, type ButtonVariant } from "../Button/Button";
import { cn } from "../../utils/cn";
import { FieldWrapper, useFieldControlIds } from "./FieldWrapper";
import type { FieldSize, FieldVariant } from "./_base";

// A joined row of options: dividers between them, the selected one in the kit's emerald selection
// style. Its height follows `size`. With `wrap` the options fill the width and wrap onto more rows,
// with dividers between the rows too. For tab navigation use `Tabs` / `Tab` instead.
const groupButtonVariants = cva(
  "[&>button:focus-visible]:relative [&>button:focus-visible]:z-10 [&>button:focus-visible]:outline-none [&>button:focus-visible]:ring-2 [&>button:focus-visible]:ring-inset [&>button:focus-visible]:ring-emerald-400",
  {
    variants: {
      bordered: {
        true: "border border-gray-700 bg-black",
        false: "",
      },
      // Wrapped options draw their divider on the left and top and overlap the previous option by
      // 1px; the clipped group hides the dividers at the start of each row and on the first row.
      // `overflow-clip`, not `overflow-hidden`: a scroll container would reserve a scrollbar gutter
      // where an app sets `scrollbar-gutter: stable`, and the rows would stop short of the border.
      wrap: {
        true: "flex w-full flex-wrap overflow-clip [&>button]:-ml-px [&>button]:-mt-px [&>button]:grow [&>button]:border-l [&>button]:border-t [&>button]:border-gray-700",
        false:
          "inline-flex max-w-full [&>button:not(:last-child)]:border-r [&>button:not(:last-child)]:border-gray-700",
      },
    },
    defaultVariants: {
      bordered: true,
      wrap: false,
    },
  },
);

type SelectionState = "selected" | "unselected";

const optionButtonVariants: Record<SelectionState, ButtonVariant> = {
  selected: "choice-selected",
  unselected: "choice",
};

export interface GroupButtonOption<Value extends string = string> {
  value: Value;
  label: ReactNode;
}

export interface GroupButtonProps<Value extends string = string> extends VariantProps<
  typeof groupButtonVariants
> {
  options: readonly GroupButtonOption<Value>[];
  value: Value;
  onChange: (value: Value) => void;
  label?: ReactNode;
  hint?: string;
  error?: string;
  fieldSize?: FieldSize;
  fieldVariant?: FieldVariant;
  size?: ButtonSize;
  ariaLabel?: string;
  name?: string;
  disabled?: boolean;
  className?: string;
  controlClassName?: string;
}

export function GroupButton<Value extends string = string>({
  options,
  value,
  onChange,
  label,
  hint,
  error,
  fieldSize = "sm",
  fieldVariant = "default",
  size,
  bordered = true,
  wrap = false,
  ariaLabel,
  name,
  disabled = false,
  className,
  controlClassName,
}: GroupButtonProps<Value>) {
  const generatedId = useId();
  const groupId = `${generatedId}-group`;
  const labelId = `${generatedId}-label`;
  const field = useFieldControlIds({ error, hint });
  const selectedIndex = options.findIndex((option) => option.value === value);

  const handleOptionKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    if (options.length === 0) return;

    let nextIndex: number;
    switch (event.key) {
      case "ArrowRight":
      case "ArrowDown":
        nextIndex = (index + 1) % options.length;
        break;
      case "ArrowLeft":
      case "ArrowUp":
        nextIndex = (index - 1 + options.length) % options.length;
        break;
      case "Home":
        nextIndex = 0;
        break;
      case "End":
        nextIndex = options.length - 1;
        break;
      default:
        return;
    }

    event.preventDefault();
    onChange(options[nextIndex].value);
    event.currentTarget.parentElement
      ?.querySelectorAll<HTMLButtonElement>('button[role="radio"]')
      .item(nextIndex)
      ?.focus();
  };

  return (
    <FieldWrapper
      label={label}
      labelId={label ? labelId : undefined}
      hint={hint}
      hintId={field.hintId}
      error={error}
      errorId={field.errorId}
      fieldSize={fieldSize}
      variant={fieldVariant}
      className={className}
    >
      <div
        id={groupId}
        className={cn(groupButtonVariants({ bordered, wrap }), controlClassName)}
        role="radiogroup"
        aria-label={ariaLabel}
        aria-labelledby={label ? labelId : undefined}
        aria-describedby={field.describedBy}
        aria-invalid={error ? true : undefined}
        aria-orientation="horizontal"
      >
        {options.map((option, index) => {
          const selected = value === option.value;
          const selectionState: SelectionState = selected ? "selected" : "unselected";

          return (
            <Button
              key={option.value}
              variant={optionButtonVariants[selectionState]}
              size={size}
              type="button"
              role="radio"
              aria-checked={selected}
              tabIndex={index === (selectedIndex < 0 ? 0 : selectedIndex) ? 0 : -1}
              disabled={disabled}
              onKeyDown={(event) => handleOptionKeyDown(event, index)}
              onClick={() => onChange(option.value)}
            >
              {option.label}
            </Button>
          );
        })}
      </div>
      {name ? <input type="hidden" name={name} value={value} disabled={disabled} /> : null}
    </FieldWrapper>
  );
}

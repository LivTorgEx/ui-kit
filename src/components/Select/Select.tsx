import type { SelectHTMLAttributes } from "react";
import { cn } from "../../utils/cn";
import { SelectControl } from "./SelectControl";

export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

/**
 * A kit option list over a hidden native select (see `SelectControl`): `name`, `value`,
 * `defaultValue`, `required`, `onChange` and `onBlur` work as on a native select. One value only.
 */
export interface SelectProps extends Omit<
  SelectHTMLAttributes<HTMLSelectElement>,
  "multiple" | "size"
> {
  label?: string;
  options: SelectOption[];
  error?: boolean;
  helperText?: string;
  variant?: "default" | "compact";
}

export function Select({
  label,
  options,
  error = false,
  helperText,
  variant = "default",
  className = "",
  id,
  ...props
}: SelectProps) {
  const selectId = id ?? label?.toLowerCase().replace(/\s+/g, "-");
  const labelId = label && selectId ? `${selectId}-label` : undefined;
  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label
          id={labelId}
          htmlFor={selectId}
          className={cn(
            "text-sm font-medium",
            error ? "text-rose-400" : "text-gray-700 dark:text-white",
          )}
        >
          {label}
        </label>
      )}
      <SelectControl
        id={selectId}
        labelId={labelId}
        triggerClassName={cn(
          // Square corners by design (first release): no `rounded-*` on the select trigger.
          "h-9 w-full rounded-none border bg-[#0b0d0f] px-2.5 py-0 text-sm text-gray-100 transition-all focus:outline-none focus:ring-2",
          error
            ? "border-rose-400 focus:border-rose-400 focus:ring-rose-400/20"
            : "border-gray-700 focus:border-emerald-400 focus:ring-emerald-400/20",
          variant === "compact" &&
            "w-auto min-w-0 border-transparent bg-transparent px-0 dark:bg-transparent focus:ring-0",
          className,
        )}
        options={options}
        {...props}
      />
      {helperText && (
        <p className={cn("text-xs", error ? "text-rose-400" : "text-gray-500 dark:text-gray-400")}>
          {helperText}
        </p>
      )}
    </div>
  );
}

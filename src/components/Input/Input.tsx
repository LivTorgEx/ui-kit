import type { InputHTMLAttributes } from "react";
import { cn } from "../../utils/cn";

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: boolean;
  helperText?: string;
  variant?: "default" | "range";
}

export function Input({
  label,
  error = false,
  helperText,
  variant = "default",
  className = "",
  id,
  ...props
}: InputProps) {
  const inputId = id ?? label?.toLowerCase().replace(/\s+/g, "-");
  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label
          htmlFor={inputId}
          className={cn(
            "text-sm font-medium",
            error ? "text-rose-400" : "text-gray-700 dark:text-white",
          )}
        >
          {label}
        </label>
      )}
      <input
        id={inputId}
        {...props}
        className={cn(
          // Square corners by design (first release): no `rounded-*` on inputs.
          "h-9 w-full rounded-none border bg-[#0b0d0f] px-2.5 py-0 text-sm text-gray-100 transition-all placeholder:text-gray-400 focus:outline-none focus:ring-2",
          error
            ? "border-rose-400 focus:border-rose-400 focus:ring-rose-400/20"
            : "border-gray-700 focus:border-emerald-400 focus:ring-emerald-400/20",
          variant === "range" &&
            "h-auto appearance-none border-0 bg-transparent px-0 py-1.5 accent-emerald-400 focus:ring-0 dark:bg-transparent",
          className,
        )}
      />
      {helperText && (
        <p className={cn("text-xs", error ? "text-rose-400" : "text-gray-500 dark:text-gray-400")}>
          {helperText}
        </p>
      )}
    </div>
  );
}

"use client";

import { useState, type ReactElement, type ReactNode } from "react";
import { cva } from "class-variance-authority";
import { Check } from "lucide-react";
import { cn } from "../../utils/cn";
import { Popover, PopoverContent, PopoverTrigger } from "../Popover/Popover";
import { menuContentVariants, menuOptionVariants } from "./menuVariants";

export type DropdownMenuOption<Value extends string> = {
  value: Value;
  label: ReactNode;
  description?: ReactNode;
  disabled?: boolean;
};

export type DropdownMenuProps<Value extends string> = {
  value: Value;
  options: readonly DropdownMenuOption<Value>[];
  onValueChange: (value: Value) => void;
  renderTrigger: (state: { open: boolean }) => ReactElement;
  align?: "start" | "center" | "end";
  size?: "default" | "compact";
  itemAppearance?: "buttons" | "list";
  menuLabel?: string;
  contentClassName?: string;
};

const menuListVariants = cva("flex flex-col", {
  variants: {
    itemAppearance: {
      buttons: "gap-0.5",
      list: "gap-0",
    },
  },
});

export function DropdownMenu<Value extends string>({
  value,
  options,
  onValueChange,
  renderTrigger,
  align = "start",
  size = "default",
  itemAppearance = "list",
  menuLabel,
  contentClassName,
}: DropdownMenuProps<Value>) {
  const [open, setOpen] = useState(false);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>{renderTrigger({ open })}</PopoverTrigger>
      <PopoverContent
        align={align}
        sideOffset={0}
        className={cn(menuContentVariants({ size }), contentClassName)}
      >
        <div className={menuListVariants({ itemAppearance })} role="menu" aria-label={menuLabel}>
          {options.map((option) => {
            const selected = option.value === value;
            return (
              <button
                key={option.value}
                type="button"
                role="menuitemradio"
                aria-checked={selected}
                disabled={option.disabled}
                className={menuOptionVariants({
                  size,
                  itemAppearance,
                  selected,
                })}
                onClick={() => {
                  if (option.disabled) return;
                  onValueChange(option.value);
                  setOpen(false);
                }}
              >
                <span className="flex min-w-0 flex-col items-start">
                  <span className="font-semibold leading-4">{option.label}</span>
                  {option.description ? (
                    <span className="mt-0.5 text-[10px] font-normal leading-4 text-gray-500 transition-colors group-hover:text-gray-400">
                      {option.description}
                    </span>
                  ) : null}
                </span>
                {selected ? (
                  <Check size={14} className="shrink-0 text-emerald-300" aria-hidden="true" />
                ) : null}
              </button>
            );
          })}
        </div>
      </PopoverContent>
    </Popover>
  );
}
